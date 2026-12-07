import type { APIRoute } from 'astro';
import * as XLSX from 'xlsx';
import { getDB, getFestivalSettings, getWorkshops } from '../../../lib/festivalData';
import {
  allocateFirstAvailableWorkshop,
  generateOpaqueQrToken,
  isWorkshopEligible,
  logFestivalAudit,
  nextSequentialCode,
  parseClassGrade,
} from '../../../lib/registration';

interface ParsedBulkRow {
  rowNumber: number;
  student_name: string;
  class_grade: string;
  class_bracket: string;
  parent_name: string;
  guardian_phone: string;
  pref_1: string;
  pref_2: string;
  pref_3: string;
  valid: boolean;
  error?: string;
}

export const POST: APIRoute = async ({ request, locals }) => {
  const db = getDB(locals);
  if (!db) {
    return Response.json({ ok: false, error_en: 'Database unavailable', error_hi: 'डेटाबेस उपलब्ध नहीं है' }, { status: 503 });
  }

  const form = await request.formData();
  const schoolCode = String(form.get('school_code') ?? '').trim().toUpperCase();
  const coordinatorContact = String(form.get('coordinator_contact') ?? '').trim();
  const mode = String(form.get('mode') ?? 'preview');
  const file = form.get('file');

  if (!schoolCode || !coordinatorContact || !(file instanceof File)) {
    return Response.json(
      {
        ok: false,
        error_en: 'School ID, Coordinator Phone/Email, and an .xlsx file are required.',
        error_hi: 'विद्यालय आईडी, समन्वयक फ़ोन/ईमेल और .xlsx फ़ाइल अनिवार्य हैं।',
      },
      { status: 400 }
    );
  }

  const school = await db
    .prepare(
      `SELECT id, school_code, school_name, coordinator_phone, coordinator_email, status
       FROM schools WHERE UPPER(school_code) = ?`
    )
    .bind(schoolCode)
    .first<{
      id: string;
      school_code: string;
      school_name: string;
      coordinator_phone: string;
      coordinator_email: string;
      status: string;
    }>();

  if (!school || school.status !== 'approved') {
    return Response.json(
      {
        ok: false,
        error_en: 'Approved School ID not found.',
        error_hi: 'स्वीकृत विद्यालय आईडी नहीं मिली।',
      },
      { status: 403 }
    );
  }

  const contactNorm = coordinatorContact.toLowerCase();
  const phoneMatches = school.coordinator_phone.replace(/\D/g, '').slice(-10) === coordinatorContact.replace(/\D/g, '').slice(-10) && coordinatorContact.replace(/\D/g, '').length >= 8;
  const emailMatches = school.coordinator_email.toLowerCase() === contactNorm;
  if (!phoneMatches && !emailMatches) {
    return Response.json(
      {
        ok: false,
        error_en: 'Coordinator phone or email does not match the registered school record.',
        error_hi: 'समन्वयक का फ़ोन या ईमेल पंजीकृत विद्यालय रिकॉर्ड से मेल नहीं खाता।',
      },
      { status: 403 }
    );
  }

  const arrayBuf = await file.arrayBuffer();
  const wb = XLSX.read(arrayBuf, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) {
    return Response.json({ ok: false, error_en: 'Empty Excel workbook.', error_hi: 'Excel फ़ाइल खाली है।' }, { status: 400 });
  }
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName]);
  if (rawRows.length === 0) {
    return Response.json({ ok: false, error_en: 'No student rows found in Excel sheet.', error_hi: 'शीट में कोई छात्र पंक्ति नहीं मिली।' }, { status: 400 });
  }

  const allWorkshops = await getWorkshops(db);
  const wsMap = new Map(allWorkshops.map((w) => [w.workshop_code, w]));
  const resolveWorkshopCode = (input: string): string => {
    const clean = input.trim();
    if (!clean) return '';
    const byCode = wsMap.get(clean.toUpperCase());
    if (byCode) return byCode.workshop_code;
    const lower = clean.toLowerCase();
    const byTitle = allWorkshops.find(
      (w) => w.title_en.toLowerCase() === lower || w.title_hi.toLowerCase() === lower
    );
    return byTitle ? byTitle.workshop_code : clean.toUpperCase();
  };

  const parsedRows: ParsedBulkRow[] = rawRows.map((r, idx) => {
    const rowNum = idx + 2;
    const studentName = String(r.student_name ?? '').trim();
    const parentName = String(r.parent_name ?? '').trim();
    const guardianPhone = String(r.guardian_phone ?? '').trim();
    const parsedGrade = parseClassGrade(String(r.class_grade ?? ''));
    const p1 = resolveWorkshopCode(String(r.workshop_pref_1 ?? ''));
    const p2 = resolveWorkshopCode(String(r.workshop_pref_2 ?? ''));
    const p3 = resolveWorkshopCode(String(r.workshop_pref_3 ?? ''));
    const c1 = String(r.parent_consent ?? '').trim().toUpperCase();
    const c2 = String(r.photo_video_consent ?? '').trim().toUpperCase();

    if (!studentName || studentName.toLowerCase().includes('sample student')) {
      return {
        rowNumber: rowNum,
        student_name: studentName || '(blank)',
        class_grade: String(r.class_grade ?? ''),
        class_bracket: '',
        parent_name: parentName,
        guardian_phone: guardianPhone,
        pref_1: p1,
        pref_2: p2,
        pref_3: p3,
        valid: false,
        error: 'Missing or sample student_name',
      };
    }

    if (!parsedGrade) {
      return {
        rowNumber: rowNum,
        student_name: studentName,
        class_grade: String(r.class_grade ?? ''),
        class_bracket: '',
        parent_name: parentName,
        guardian_phone: guardianPhone,
        pref_1: p1,
        pref_2: p2,
        pref_3: p3,
        valid: false,
        error: 'Invalid class_grade (must be 6–12 or VI–XII)',
      };
    }

    if (!guardianPhone) {
      return {
        rowNumber: rowNum,
        student_name: studentName,
        class_grade: parsedGrade.roman,
        class_bracket: parsedGrade.bracket,
        parent_name: parentName,
        guardian_phone: '',
        pref_1: p1,
        pref_2: p2,
        pref_3: p3,
        valid: false,
        error: 'Missing guardian_phone',
      };
    }

    if (c1 !== 'YES' || c2 !== 'YES') {
      return {
        rowNumber: rowNum,
        student_name: studentName,
        class_grade: parsedGrade.roman,
        class_bracket: parsedGrade.bracket,
        parent_name: parentName,
        guardian_phone: guardianPhone,
        pref_1: p1,
        pref_2: p2,
        pref_3: p3,
        valid: false,
        error: 'parent_consent and photo_video_consent must be YES',
      };
    }

    const prefs = [p1, p2, p3].filter(Boolean);
    if (prefs.length !== 3 || new Set(prefs).size !== 3) {
      return {
        rowNumber: rowNum,
        student_name: studentName,
        class_grade: parsedGrade.roman,
        class_bracket: parsedGrade.bracket,
        parent_name: parentName,
        guardian_phone: guardianPhone,
        pref_1: p1,
        pref_2: p2,
        pref_3: p3,
        valid: false,
        error: 'Requires 3 distinct workshop codes',
      };
    }

    for (const p of prefs) {
      const ws = wsMap.get(p);
      if (!ws || !isWorkshopEligible(ws.eligible_group, parsedGrade.bracket)) {
        return {
          rowNumber: rowNum,
          student_name: studentName,
          class_grade: parsedGrade.roman,
          class_bracket: parsedGrade.bracket,
          parent_name: parentName,
          guardian_phone: guardianPhone,
          pref_1: p1,
          pref_2: p2,
          pref_3: p3,
          valid: false,
          error: `Workshop ${p} ineligible for ${parsedGrade.bracket}`,
        };
      }
    }

    return {
      rowNumber: rowNum,
      student_name: studentName,
      class_grade: parsedGrade.roman,
      class_bracket: parsedGrade.bracket,
      parent_name: parentName,
      guardian_phone: guardianPhone,
      pref_1: p1,
      pref_2: p2,
      pref_3: p3,
      valid: true,
    };
  });

  const validRows = parsedRows.filter((r) => r.valid);
  const invalidRows = parsedRows.filter((r) => !r.valid);

  if (mode !== 'commit') {
    return Response.json({
      ok: true,
      mode: 'preview',
      school_name: school.school_name,
      total_rows: parsedRows.length,
      valid_count: validRows.length,
      invalid_count: invalidRows.length,
      rows: parsedRows,
    });
  }

  if (validRows.length === 0) {
    return Response.json(
      {
        ok: false,
        error_en: 'No valid rows to commit.',
        error_hi: 'सहेजने के लिए कोई वैध पंक्ति नहीं मिली।',
      },
      { status: 400 }
    );
  }

  const settings = await getFestivalSettings(db);
  const created: Array<{ student_code: string; student_name: string; allocated_workshop_slug: string | null; pass_url: string }> = [];

  for (const row of validRows) {
    const studentCode = await nextSequentialCode(db, settings, 'STU');
    const studentId = crypto.randomUUID();
    const { qrToken, qrSignature } = await generateOpaqueQrToken(studentCode);
    const now = new Date().toISOString();

    await db
      .prepare(
        `INSERT INTO students (
          id, student_code, school_id, festival_year, student_name,
          class_grade, class_bracket, guardian_phone, qr_token, qr_signature,
          status, is_demo, parent_name, parent_consent, photo_video_consent,
          pref_1, pref_2, pref_3, allocated_workshop_slug, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', 0, ?, 1, 1, ?, ?, ?, NULL, ?)`
      )
      .bind(
        studentId,
        studentCode,
        school.id,
        settings.festival_year,
        row.student_name,
        row.class_grade,
        row.class_bracket,
        row.guardian_phone,
        qrToken,
        qrSignature,
        row.parent_name,
        row.pref_1,
        row.pref_2,
        row.pref_3,
        now
      )
      .run?.();

    const allocated = await allocateFirstAvailableWorkshop(db, studentId, [row.pref_1, row.pref_2, row.pref_3], 'bulk_upload');
    if (allocated) {
      await db.prepare(`UPDATE students SET allocated_workshop_slug = ? WHERE id = ?`).bind(allocated, studentId).run?.();
    }

    created.push({
      student_code: studentCode,
      student_name: row.student_name,
      allocated_workshop_slug: allocated,
      pass_url: `/pass/${studentCode}`,
    });
  }

  await logFestivalAudit(db, school.id, 'school_coordinator', 'student.bulk_upload', 'school', school.school_code, {
    committed_count: created.length,
    skipped_invalid_count: invalidRows.length,
  });

  return Response.json({
    ok: true,
    mode: 'commit',
    school_code: school.school_code,
    school_name: school.school_name,
    committed_count: created.length,
    skipped_invalid_count: invalidRows.length,
    created,
  });
};
