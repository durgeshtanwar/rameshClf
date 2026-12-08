import type { APIRoute } from 'astro';
import { getDB, getFestivalSettings } from '../../../lib/festivalData';
import {
  logFestivalAudit,
  nextSequentialCode,
  normalizeSchoolFingerprint,
} from '../../../lib/registration';
import { sendSchoolRegistrationEmail } from '../../../lib/email';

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

  // Section A — School Information
  const schoolName = String(body.school_name ?? '').trim();
  const schoolAddress = String(body.school_address ?? '').trim();
  const city = String(body.city ?? 'Bikaner').trim() || 'Bikaner';
  const principalName = String(body.principal_name ?? '').trim();
  const coordinatorPhone = String(body.coordinator_phone ?? '').trim();
  const coordinatorEmail = String(body.coordinator_email ?? '').trim();
  const affiliationBoard = String(body.affiliation_board ?? '').trim();

  // Section B — School Coordinator Details
  const coordinatorName = String(body.coordinator_name ?? '').trim();
  const coordinatorDesignation = String(body.coordinator_designation ?? '').trim();
  const escortTeachers = Number(body.escort_teachers ?? 0);

  // Section C — Student Participation
  const countViViii = Number(body.count_vi_viii ?? 0);
  const countIxX = Number(body.count_ix_x ?? 0);
  const countXiXii = Number(body.count_xi_xii ?? 0);
  const totalStudents = Number(body.total_students ?? 0);
  const preferredDates = Array.isArray(body.preferred_dates) ? body.preferred_dates.map(String) : [];
  const preferredLanguage = String(body.preferred_language ?? 'Both').trim();

  // Section D — Areas of Interest
  const interests = Array.isArray(body.interests) ? body.interests.map(String) : [];

  // Section E — Transportation & Declaration
  const transportMode = String(body.transport_mode ?? '').trim();
  const specialRequirements = String(body.special_requirements ?? '').trim();
  const declarationConfirmed = body.declaration_confirmed === true || body.declaration_confirmed === 'true';

  if (
    !schoolName ||
    !schoolAddress ||
    !principalName ||
    !coordinatorPhone ||
    !coordinatorEmail ||
    !coordinatorName ||
    !coordinatorDesignation
  ) {
    return Response.json(
      {
        ok: false,
        error_en: 'Please fill in all mandatory fields in Sections A and B.',
        error_hi: 'कृपया अनुभाग A और B के सभी अनिवार्य विवरण भरें।',
      },
      { status: 400 }
    );
  }

  if (!declarationConfirmed) {
    return Response.json(
      {
        ok: false,
        error_en: 'Please confirm the declaration in Section E before submitting.',
        error_hi: 'कृपया सबमिट करने से पहले अनुभाग E की घोषणा की पुष्टि करें।',
      },
      { status: 400 }
    );
  }

  if (
    !Number.isInteger(countViViii) || countViViii < 0 ||
    !Number.isInteger(countIxX) || countIxX < 0 ||
    !Number.isInteger(countXiXii) || countXiXii < 0 ||
    !Number.isInteger(totalStudents) || totalStudents < 1 ||
    countViViii + countIxX + countXiXii !== totalStudents
  ) {
    return Response.json(
      {
        ok: false,
        error_en: 'Class-sum mismatch: Class VI–VIII + IX–X + XI–XII must equal Total Participating Students (minimum 1).',
        error_hi: 'कक्षा-योग त्रुटि: कक्षा VI–VIII + IX–X + XI–XII का योग कुल छात्रों के बराबर होना चाहिए।',
      },
      { status: 400 }
    );
  }

  const fingerprint = normalizeSchoolFingerprint(schoolName, city, coordinatorPhone, coordinatorEmail);
  const existing = await db
    .prepare(`SELECT school_code, status FROM schools WHERE duplicate_fingerprint = ?`)
    .bind(fingerprint)
    .first<{ school_code: string; status: string }>();

  if (existing) {
    return Response.json(
      {
        ok: false,
        duplicate_school_code: existing.school_code,
        error_en: `A registration for this school already exists (${existing.school_code}, status: ${existing.status}).`,
        error_hi: `इस विद्यालय का पंजीकरण पहले से मौजूद है (${existing.school_code}, स्थिति: ${existing.status})।`,
      },
      { status: 409 }
    );
  }

  const settings = await getFestivalSettings(db);
  const schoolCode = await nextSequentialCode(db, settings, 'SCH');
  const schoolId = crypto.randomUUID();
  const now = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO schools (
        id, school_code, festival_year, school_name, city,
        coordinator_name, coordinator_phone, coordinator_email,
        count_vi_viii, count_ix_x, count_xi_xii, total_students,
        status, is_public, is_demo, duplicate_fingerprint,
        school_address, principal_name, affiliation_board,
        coordinator_designation, escort_teachers,
        preferred_dates_json, preferred_language, interests_json,
        transport_mode, special_requirements, declaration_confirmed,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    )
    .bind(
      schoolId,
      schoolCode,
      settings.festival_year,
      schoolName,
      city,
      coordinatorName,
      coordinatorPhone,
      coordinatorEmail,
      countViViii,
      countIxX,
      countXiXii,
      totalStudents,
      fingerprint,
      schoolAddress,
      principalName,
      affiliationBoard,
      coordinatorDesignation,
      Number.isFinite(escortTeachers) && escortTeachers >= 0 ? escortTeachers : 0,
      JSON.stringify(preferredDates),
      preferredLanguage,
      JSON.stringify(interests),
      transportMode,
      specialRequirements,
      now
    )
    .run();

  await logFestivalAudit(db, schoolId, 'public_school', 'school.register', 'school', schoolCode, {
    school_name: schoolName,
    affiliation_board: affiliationBoard,
    total_students: totalStudents,
  });

  await sendSchoolRegistrationEmail({
    origin: new URL(request.url).origin,
    toEmail: coordinatorEmail,
    coordinatorName,
    schoolName,
    schoolCode,
    totalStudents,
    replyTo: settings.contact_email,
  });

  return Response.json(
    {
      ok: true,
      school_code: schoolCode,
      school_name: schoolName,
      status: 'pending',
    },
    { status: 201 }
  );
};
