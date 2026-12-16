import type { APIRoute } from 'astro';
import { getDB, getFestivalSettings, getWorkshops } from '../../../lib/festivalData';
import {
  allocateFirstAvailableWorkshop,
  generateOpaqueQrToken,
  isWorkshopEligible,
  logFestivalAudit,
  nextSequentialCode,
  parseClassGrade,
} from '../../../lib/registration';

export const POST: APIRoute = async ({ request, locals }) => {
  const db = getDB(locals);
  if (!db) {
    return Response.json({ ok: false, error_en: 'Database unavailable', error_hi: 'डेटाबेस उपलब्ध नहीं है' }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error_en: 'Invalid JSON payload', error_hi: 'अमान्य अनुरोध प्रारूप' }, { status: 400 });
  }

  const schoolCode = String(body.school_code ?? '').trim().toUpperCase();
  const studentName = String(body.student_name ?? '').trim();
  const classSection = String(body.class_section ?? '').trim();
  const studentAge = body.student_age ? Number(body.student_age) : null;
  const parentName = String(body.parent_name ?? '').trim();
  const guardianPhone = String(body.guardian_phone ?? '').trim();
  const parsedGrade = parseClassGrade(String(body.class_grade ?? ''));
  const parentConsent = body.parent_consent === true || body.parent_consent === 'true';
  const photoVideoConsent = body.photo_video_consent === true || body.photo_video_consent === 'true';
  const pref1 = String(body.pref_1 ?? '').trim().toUpperCase();
  const pref2 = String(body.pref_2 ?? '').trim().toUpperCase();
  const pref3 = String(body.pref_3 ?? '').trim().toUpperCase();

  if (!studentName || !guardianPhone || !parsedGrade) {
    return Response.json(
      {
        ok: false,
        error_en: 'Student Name, Class (6–12), and Guardian Phone are required.',
        error_hi: 'छात्र का नाम, कक्षा (6–12) और अभिभावक फ़ोन अनिवार्य हैं।',
      },
      { status: 400 }
    );
  }

  if (!parentConsent) {
    return Response.json(
      {
        ok: false,
        error_en: 'Parent/guardian consent is required to register.',
        error_hi: 'पंजीकरण के लिए अभिभावक सहमति अनिवार्य है।',
      },
      { status: 400 }
    );
  }

  let school: { id: string; school_code: string; school_name: string; status: string } | null = null;
  if (schoolCode) {
    school = await db
      .prepare(`SELECT id, school_code, school_name, status FROM schools WHERE UPPER(school_code) = ?`)
      .bind(schoolCode)
      .first<{ id: string; school_code: string; school_name: string; status: string }>();

    if (!school || school.status !== 'approved') {
      return Response.json(
        {
          ok: false,
          error_en: school ? `School ${schoolCode} is not approved yet (${school.status}).` : `School ${schoolCode} not found.`,
          error_hi: school ? `विद्यालय ${schoolCode} अभी स्वीकृत नहीं है (${school.status})।` : `विद्यालय ${schoolCode} नहीं मिला।`,
        },
        { status: 403 }
      );
    }
  }

  const prefs = Array.from(new Set([pref1, pref2, pref3].filter(Boolean)));
  if (prefs.length < 1) {
    return Response.json(
      {
        ok: false,
        error_en: 'Please select at least 1 workshop preference.',
        error_hi: 'कृपया कम से कम 1 कार्यशाला प्राथमिकता चुनें।',
      },
      { status: 400 }
    );
  }

  const allWorkshops = await getWorkshops(db);
  const wsMap = new Map(allWorkshops.map((w) => [w.workshop_code, w]));
  for (const p of prefs) {
    const ws = wsMap.get(p);
    if (!ws || !isWorkshopEligible(ws.eligible_group, parsedGrade.bracket)) {
      return Response.json(
        {
          ok: false,
          error_en: `Workshop ${p} is not eligible for Class ${parsedGrade.roman} (${parsedGrade.bracket}).`,
          error_hi: `कार्यशाला ${p} कक्षा ${parsedGrade.roman} (${parsedGrade.bracket}) के लिए पात्र नहीं है।`,
        },
        { status: 400 }
      );
    }
  }

  const settings = await getFestivalSettings(db);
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
        pref_1, pref_2, pref_3, allocated_workshop_slug, class_section, student_age, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', 0, ?, 1, 1, ?, ?, ?, NULL, ?, ?, ?)`
    )
    .bind(
      studentId,
      studentCode,
      school ? school.id : null,
      settings.festival_year,
      studentName,
      parsedGrade.roman,
      parsedGrade.bracket,
      guardianPhone,
      qrToken,
      qrSignature,
      parentName,
      prefs[0] || '',
      prefs[1] || '',
      prefs[2] || '',
      classSection,
      studentAge && Number.isFinite(studentAge) ? studentAge : null,
      now
    )
    .run();

  const allocatedCode = await allocateFirstAvailableWorkshop(db, studentId, prefs, 'self');
  if (allocatedCode) {
    await db
      .prepare(`UPDATE students SET allocated_workshop_slug = ? WHERE id = ?`)
      .bind(allocatedCode, studentId)
      .run?.();
  }

  await logFestivalAudit(db, studentId, 'public_student', 'student.register', 'student', studentCode, {
    school_code: school ? school.school_code : 'INDEPENDENT',
    class_bracket: parsedGrade.bracket,
    allocated_workshop: allocatedCode,
  });

  return Response.json(
    {
      ok: true,
      student_code: studentCode,
      student_name: studentName,
      school_name: school.school_name,
      class_grade: parsedGrade.roman,
      class_bracket: parsedGrade.bracket,
      allocated_workshop_slug: allocatedCode,
      pass_url: `/pass/${studentCode}`,
    },
    { status: 201 }
  );
};
