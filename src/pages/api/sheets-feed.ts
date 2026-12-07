import type { APIRoute } from 'astro';
import * as XLSX from 'xlsx';
import { env } from 'cloudflare:workers';
import { getDB } from '../../lib/festivalData';

export const GET: APIRoute = async ({ url, locals }) => {
  const e = env as Record<string, unknown>;
  const expected = String(e.SHEETS_FEED_TOKEN ?? '').trim();
  const provided = String(url.searchParams.get('token') ?? '').trim();

  if (!expected || !provided || provided !== expected) {
    return new Response('Unauthorized: Invalid or missing sheets feed token', { status: 401 });
  }

  const db = getDB(locals);
  if (!db) {
    return new Response('Database unavailable', { status: 503 });
  }

  const type = url.searchParams.get('type') || 'schools';
  let rows: Record<string, unknown>[] = [];

  if (type === 'schools') {
    const res = await db
      .prepare(
        `SELECT school_code, school_name, school_address, city, principal_name, affiliation_board,
                coordinator_name, coordinator_designation, coordinator_phone, coordinator_email,
                escort_teachers, total_students, count_vi_viii, count_ix_x, count_xi_xii,
                preferred_dates_json AS preferred_dates, preferred_language,
                interests_json AS areas_of_interest, transport_mode, special_requirements,
                status, created_at
         FROM schools ORDER BY school_code ASC`
      )
      .all<Record<string, unknown>>();
    rows = res.results ?? [];
  } else if (type === 'allocations') {
    const res = await db
      .prepare(
        `SELECT w.workshop_code, w.title_en, w.day_number, w.time_slot, w.eligible_group, w.capacity_cap,
                COUNT(a.id) AS filled_seats
         FROM workshops w
         LEFT JOIN allocations a ON a.target_code = w.workshop_code AND a.target_type = 'workshop' AND a.status = 'confirmed'
         GROUP BY w.workshop_code ORDER BY w.day_number ASC, w.workshop_code ASC`
      )
      .all<Record<string, unknown>>();
    rows = res.results ?? [];
  } else if (type === 'attendance') {
    const res = await db
      .prepare(
        `SELECT st.student_code, st.student_name, sc.school_name, att.checkpoint_type, att.checkpoint_code, att.day_number, att.scanned_at
         FROM attendance att
         JOIN students st ON att.student_id = st.id
         LEFT JOIN schools sc ON st.school_id = sc.id
         ORDER BY att.scanned_at DESC`
      )
      .all<Record<string, unknown>>();
    rows = res.results ?? [];
  } else {
    const res = await db
      .prepare(
        `SELECT st.student_code, st.student_name, sc.school_code, sc.school_name,
                st.class_grade, st.class_section, st.student_age, st.class_bracket,
                st.parent_name, st.guardian_phone,
                COALESCE(w.title_en, st.allocated_workshop_slug, '') AS workshop_name,
                st.allocated_workshop_slug AS workshop_code,
                st.status, st.created_at
         FROM students st
         LEFT JOIN schools sc ON st.school_id = sc.id
         LEFT JOIN workshops w ON st.allocated_workshop_slug = w.workshop_code
         ORDER BY st.student_code ASC`
      )
      .all<Record<string, unknown>>();
    rows = res.results ?? [];
  }

  const ws = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{ status: 'No records yet' }]);
  const csv = XLSX.utils.sheet_to_csv(ws);

  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
};
