import type { APIRoute } from 'astro';
import { getStaffContext, hasRole } from '../../../lib/auth';
import { getDB } from '../../../lib/festivalData';
import { logFestivalAudit } from '../../../lib/registration';

export const POST: APIRoute = async ({ request, url, locals }) => {
  const staff = await getStaffContext(request, url.origin);
  if (!hasRole(staff, ['checkin_staff', 'programme_admin', 'super_admin'])) {
    return Response.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const db = getDB(locals);
  if (!db) return Response.json({ ok: false, error: 'DB unavailable' }, { status: 503 });

  const body = await request.json() as Record<string, unknown>;
  const tokenOrCode = String(body.token ?? '').trim();
  const checkpointType = String(body.checkpoint_type ?? 'gate').trim();
  const checkpointCode = String(body.checkpoint_code ?? 'MAIN_GATE').trim().toUpperCase();
  const dayNumber = Number(body.day_number ?? 1);

  if (!tokenOrCode) {
    return Response.json({ ok: false, result: 'invalid', message: 'Empty QR token or Student ID' }, { status: 400 });
  }

  // Lookup by opaque qr_token first, or fallback manual RESCLF26-STU-XXXXXX
  const student = await db
    .prepare(
      `SELECT st.id, st.student_code, st.student_name, st.class_grade, st.allocated_workshop_slug,
              COALESCE(sc.school_name, 'Independent Delegate') AS school_name
       FROM students st
       LEFT JOIN schools sc ON st.school_id = sc.id
       WHERE st.qr_token = ? OR UPPER(st.student_code) = UPPER(?)`
    )
    .bind(tokenOrCode, tokenOrCode)
    .first<{
      id: string;
      student_code: string;
      student_name: string;
      class_grade: string;
      allocated_workshop_slug: string | null;
      school_name: string;
    }>();

  if (!student) {
    return Response.json({
      ok: false,
      result: 'invalid',
      message: `Invalid QR token or Student ID: ${tokenOrCode}`,
    }, { status: 404 });
  }

  const existing = await db
    .prepare(
      `SELECT scanned_at FROM attendance
       WHERE student_id = ? AND checkpoint_type = ? AND checkpoint_code = ? AND day_number = ?`
    )
    .bind(student.id, checkpointType, checkpointCode, dayNumber)
    .first<{ scanned_at: string }>();

  if (existing) {
    return Response.json({
      ok: true,
      result: 'duplicate',
      scanned_at: existing.scanned_at,
      student,
    });
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO attendance (id, student_id, checkpoint_type, checkpoint_code, day_number, scanned_by, scanned_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(crypto.randomUUID(), student.id, checkpointType, checkpointCode, dayNumber, staff.userId, now)
    .run();

  await logFestivalAudit(db, staff.userId, staff.role, 'gate.checkin', 'student', student.student_code, {
    checkpoint_type: checkpointType,
    checkpoint_code: checkpointCode,
    day_number: dayNumber,
  });

  return Response.json({
    ok: true,
    result: 'valid',
    scanned_at: now,
    student,
  });
};
