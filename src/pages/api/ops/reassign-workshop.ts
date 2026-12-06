import type { APIRoute } from 'astro';
import { getStaffContext, hasRole } from '../../../lib/auth';
import { getDB } from '../../../lib/festivalData';
import { allocateFirstAvailableWorkshop, logFestivalAudit } from '../../../lib/registration';

export const POST: APIRoute = async ({ request, url, locals }) => {
  const staff = await getStaffContext(request, url.origin);
  if (!hasRole(staff, ['super_admin', 'programme_admin'])) {
    return Response.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const db = getDB(locals);
  if (!db) return Response.json({ ok: false, error: 'DB unavailable' }, { status: 503 });

  const body = await request.json() as Record<string, unknown>;
  const studentCode = String(body.student_code ?? '').trim().toUpperCase();
  const workshopCode = String(body.workshop_code ?? '').trim().toUpperCase();

  if (!studentCode) {
    return Response.json({ ok: false, error: 'student_code is required' }, { status: 400 });
  }

  const student = await db
    .prepare(`SELECT id, student_code FROM students WHERE UPPER(student_code) = ?`)
    .bind(studentCode)
    .first<{ id: string; student_code: string }>();

  if (!student) {
    return Response.json({ ok: false, error: 'Student not found' }, { status: 404 });
  }

  // Cancel previous confirmed workshop allocation
  await db
    .prepare(`UPDATE allocations SET status = 'cancelled' WHERE student_id = ? AND target_type = 'workshop' AND status = 'confirmed'`)
    .bind(student.id)
    .run();

  let assigned: string | null = null;
  if (workshopCode && workshopCode !== 'NONE') {
    assigned = await allocateFirstAvailableWorkshop(db, student.id, [workshopCode], staff.userId);
    if (!assigned) {
      return Response.json({ ok: false, error: `Workshop ${workshopCode} is full or invalid.` }, { status: 409 });
    }
  }

  await db
    .prepare(`UPDATE students SET allocated_workshop_slug = ? WHERE id = ?`)
    .bind(assigned, student.id)
    .run();

  await logFestivalAudit(db, staff.userId, staff.role, 'allocation.reassign', 'student', student.student_code, {
    workshop_code: assigned,
  });

  return Response.json({ ok: true, student_code: student.student_code, allocated_workshop_slug: assigned });
};
