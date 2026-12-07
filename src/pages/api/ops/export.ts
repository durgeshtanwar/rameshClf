import type { APIRoute } from 'astro';
import * as XLSX from 'xlsx';
import { getStaffContext, hasRole } from '../../../lib/auth';
import { getDB } from '../../../lib/festivalData';

export const GET: APIRoute = async ({ request, url, locals }) => {
  const staff = await getStaffContext(request, url.origin);
  if (!hasRole(staff, ['super_admin', 'programme_admin', 'school_coordinator'])) {
    return Response.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const db = getDB(locals);
  if (!db) return Response.json({ ok: false, error: 'DB unavailable' }, { status: 503 });

  const type = url.searchParams.get('type') || 'students';
  const format = url.searchParams.get('format') === 'csv' ? 'csv' : 'xlsx';

  let rows: Record<string, unknown>[] = [];
  if (type === 'schools' && staff.role !== 'school_coordinator') {
    const res = await db.prepare(`SELECT school_code, school_name, school_address, city, principal_name, affiliation_board, coordinator_name, coordinator_designation, coordinator_phone, coordinator_email, escort_teachers, count_vi_viii, count_ix_x, count_xi_xii, total_students, preferred_dates_json, preferred_language, interests_json, transport_mode, special_requirements, status, created_at FROM schools ORDER BY school_code ASC`).all<Record<string, unknown>>();
    rows = res.results ?? [];
  } else if (type === 'allocations' && staff.role !== 'school_coordinator') {
    const res = await db.prepare(`SELECT w.workshop_code, w.title_en, w.day_number, w.time_slot, w.eligible_group, w.capacity_cap, COUNT(a.id) AS filled_seats FROM workshops w LEFT JOIN allocations a ON a.target_code = w.workshop_code AND a.target_type = 'workshop' AND a.status = 'confirmed' GROUP BY w.workshop_code ORDER BY w.day_number ASC, w.workshop_code ASC`).all<Record<string, unknown>>();
    rows = res.results ?? [];
  } else if (type === 'attendance' && staff.role !== 'school_coordinator') {
    const res = await db.prepare(`SELECT st.student_code, st.student_name, sc.school_name, att.checkpoint_type, att.checkpoint_code, att.day_number, att.scanned_at FROM attendance att JOIN students st ON att.student_id = st.id LEFT JOIN schools sc ON st.school_id = sc.id ORDER BY att.scanned_at DESC`).all<Record<string, unknown>>();
    rows = res.results ?? [];
  } else {
    const query = staff.role === 'school_coordinator' && staff.schoolId
      ? db.prepare(`SELECT st.student_code, st.student_name, st.class_grade, st.class_bracket, st.guardian_phone, COALESCE(w.title_en, st.allocated_workshop_slug, '') AS workshop_name, st.allocated_workshop_slug AS workshop_code, st.status, st.created_at FROM students st LEFT JOIN workshops w ON st.allocated_workshop_slug = w.workshop_code WHERE st.school_id = ? ORDER BY st.student_code ASC`).bind(staff.schoolId)
      : db.prepare(`SELECT st.student_code, st.student_name, sc.school_code, sc.school_name, st.class_grade, st.class_bracket, st.guardian_phone, COALESCE(w.title_en, st.allocated_workshop_slug, '') AS workshop_name, st.allocated_workshop_slug AS workshop_code, st.status, st.created_at FROM students st LEFT JOIN schools sc ON st.school_id = sc.id LEFT JOIN workshops w ON st.allocated_workshop_slug = w.workshop_code ORDER BY st.student_code ASC`);
    const res = await query.all<Record<string, unknown>>();
    rows = res.results ?? [];
  }

  const ws = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{ message: 'No records' }]);
  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(ws);
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="res-clf-2026-${type}.csv"`,
      },
    });
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, type.slice(0, 31));
  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return new Response(buf, {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="res-clf-2026-${type}.xlsx"`,
    },
  });
};
