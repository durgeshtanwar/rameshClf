import type { APIRoute } from 'astro';
import { getAuth, getStaffContext, hasRole } from '../../../lib/auth';
import { getDB } from '../../../lib/festivalData';
import { logFestivalAudit } from '../../../lib/registration';
import { sendSchoolStatusEmail } from '../../../lib/email';

export const POST: APIRoute = async ({ request, url, locals }) => {
  const staff = await getStaffContext(request, url.origin);
  if (!hasRole(staff, ['super_admin'])) {
    return Response.json({ ok: false, error: 'Forbidden: Super Admin only' }, { status: 403 });
  }

  const db = getDB(locals);
  if (!db) return Response.json({ ok: false, error: 'DB unavailable' }, { status: 503 });

  const body = await request.json() as Record<string, unknown>;
  const schoolCode = String(body.school_code ?? '').trim().toUpperCase();
  const action = String(body.action ?? '').trim();
  const reason = String(body.reason ?? '').trim();
  const provisionCoordinator = body.provision_coordinator === true;

  if (!schoolCode || !['approve', 'reject', 'resend_email'].includes(action)) {
    return Response.json({ ok: false, error: 'Invalid school_code or action' }, { status: 400 });
  }

  const school = await db
    .prepare(`SELECT id, school_code, school_name, coordinator_name, coordinator_email, total_students, status FROM schools WHERE UPPER(school_code) = ?`)
    .bind(schoolCode)
    .first<{
      id: string;
      school_code: string;
      school_name: string;
      coordinator_name: string;
      coordinator_email: string;
      total_students: number;
      status: string;
    }>();

  if (!school) {
    return Response.json({ ok: false, error: 'School not found' }, { status: 404 });
  }

  if (action === 'resend_email') {
    if (!school.coordinator_email) {
      return Response.json({ ok: false, error: 'No coordinator email on file for this school' }, { status: 400 });
    }
    const { sendSchoolRegistrationEmail } = await import('../../../lib/email');
    const sent =
      school.status === 'approved' || school.status === 'rejected'
        ? await sendSchoolStatusEmail({
            origin: url.origin,
            toEmail: school.coordinator_email,
            coordinatorName: school.coordinator_name,
            schoolName: school.school_name,
            schoolCode: school.school_code,
            status: school.status,
          })
        : await sendSchoolRegistrationEmail({
            origin: url.origin,
            toEmail: school.coordinator_email,
            coordinatorName: school.coordinator_name,
            schoolName: school.school_name,
            schoolCode: school.school_code,
            totalStudents: Number(school.total_students || 0),
          });

    await logFestivalAudit(db, staff.userId, staff.role, 'school.resend_email', 'school', school.school_code, {
      to: school.coordinator_email,
      status: school.status,
      sent,
    });

    return Response.json({
      ok: sent,
      school_code: school.school_code,
      status: school.status,
      email_sent: sent,
      to: school.coordinator_email,
      error: sent ? undefined : 'Email delivery failed; check Cloudflare Email Sending logs',
    });
  }

  const nextStatus = action === 'approve' ? 'approved' : 'rejected';
  const isPublic = action === 'approve' ? 1 : 0;

  await db
    .prepare(`UPDATE schools SET status = ?, is_public = ? WHERE id = ?`)
    .bind(nextStatus, isPublic, school.id)
    .run();

  let provisionedEmail: string | null = null;
  let tempPassword: string | null = null;

  if (action === 'approve' && provisionCoordinator && school.coordinator_email) {
    try {
      const auth = getAuth(url.origin);
      tempPassword = `ResClf@${school.school_code.slice(-4)}`;
      const created = await auth.api.signUpEmail({
        body: {
          email: school.coordinator_email,
          password: tempPassword,
          name: school.coordinator_name || school.school_name,
        },
      });
      if (created?.user?.id) {
        await db
          .prepare(
            `INSERT OR REPLACE INTO staff_profiles (user_id, role, school_id, is_active, is_demo, created_at)
             VALUES (?, 'school_coordinator', ?, 1, 0, ?)`
          )
          .bind(created.user.id, school.id, new Date().toISOString())
          .run();
        provisionedEmail = school.coordinator_email;
      }
    } catch {
      // User may already exist; ignore duplicate sign-up error
    }
  }

  await logFestivalAudit(db, staff.userId, staff.role, `school.${action}`, 'school', school.school_code, {
    reason: reason || null,
    provisioned_email: provisionedEmail,
  });

  if ((nextStatus === 'approved' || nextStatus === 'rejected') && school.coordinator_email) {
    await sendSchoolStatusEmail({
      origin: url.origin,
      toEmail: school.coordinator_email,
      coordinatorName: school.coordinator_name,
      schoolName: school.school_name,
      schoolCode: school.school_code,
      status: nextStatus,
      reason,
    });
  }

  return Response.json({
    ok: true,
    school_code: school.school_code,
    status: nextStatus,
    provisioned_email: provisionedEmail,
    temp_password: tempPassword,
  });
};

export const DELETE: APIRoute = async ({ request, url, locals }) => {
  const staff = await getStaffContext(request, url.origin);
  if (!hasRole(staff, ['super_admin'])) {
    return Response.json({ ok: false, error: 'Forbidden: Super Admin only' }, { status: 403 });
  }

  const db = getDB(locals);
  if (!db) return Response.json({ ok: false, error: 'DB unavailable' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const schoolCode = String(body.school_code ?? '').trim().toUpperCase();
  const confirmText = String(body.confirm ?? '').trim().toUpperCase();

  if (!schoolCode) {
    return Response.json({ ok: false, error: 'Missing school_code' }, { status: 400 });
  }
  if (confirmText !== 'DELETE') {
    return Response.json({ ok: false, error: 'Type DELETE to confirm permanent deletion.' }, { status: 400 });
  }

  const school = await db
    .prepare(`SELECT id, school_code, school_name FROM schools WHERE UPPER(school_code) = ?`)
    .bind(schoolCode)
    .first<{ id: string; school_code: string; school_name: string }>();

  if (!school) {
    return Response.json({ ok: false, error: 'School not found' }, { status: 404 });
  }

  const countRow = await db
    .prepare(`SELECT COUNT(*) AS cnt FROM students WHERE school_id = ?`)
    .bind(school.id)
    .first<{ cnt: number }>();
  const removedStudents = Number(countRow?.cnt ?? 0);

  await db.batch([
    db.prepare(`DELETE FROM attendance WHERE student_id IN (SELECT id FROM students WHERE school_id = ?)`).bind(school.id),
    db.prepare(`DELETE FROM allocations WHERE student_id IN (SELECT id FROM students WHERE school_id = ?)`).bind(school.id),
    db.prepare(`DELETE FROM students WHERE school_id = ?`).bind(school.id),
    db.prepare(`DELETE FROM staff_profiles WHERE school_id = ?`).bind(school.id),
    db.prepare(`UPDATE staff_users SET school_id = NULL WHERE school_id = ?`).bind(school.id),
    db.prepare(`DELETE FROM schools WHERE id = ?`).bind(school.id),
  ]);

  await logFestivalAudit(db, staff.userId, staff.role, 'school.delete', 'school', school.school_code, {
    school_name: school.school_name,
    removed_students: removedStudents,
  });

  return Response.json({
    ok: true,
    deleted_school_code: school.school_code,
    removed_students: removedStudents,
  });
};
