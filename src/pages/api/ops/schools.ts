import type { APIRoute } from 'astro';
import { getAuth, getStaffContext, hasRole } from '../../../lib/auth';
import { getDB } from '../../../lib/festivalData';
import { logFestivalAudit } from '../../../lib/registration';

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

  if (!schoolCode || !['approve', 'reject'].includes(action)) {
    return Response.json({ ok: false, error: 'Invalid school_code or action' }, { status: 400 });
  }

  const school = await db
    .prepare(`SELECT id, school_code, school_name, coordinator_name, coordinator_email FROM schools WHERE UPPER(school_code) = ?`)
    .bind(schoolCode)
    .first<{ id: string; school_code: string; school_name: string; coordinator_name: string; coordinator_email: string }>();

  if (!school) {
    return Response.json({ ok: false, error: 'School not found' }, { status: 404 });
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

  return Response.json({
    ok: true,
    school_code: school.school_code,
    status: nextStatus,
    provisioned_email: provisionedEmail,
    temp_password: tempPassword,
  });
};
