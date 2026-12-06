import type { APIRoute } from 'astro';
import { getDB } from '../../lib/festivalData';

export const GET: APIRoute = async ({ url, locals }) => {
  const code = (url.searchParams.get('code') ?? '').trim().toUpperCase();
  if (!code) {
    return Response.json({ ok: false, error_en: 'Please enter a School ID or Student ID.', error_hi: 'कृपया विद्यालय या छात्र आईडी दर्ज करें।' }, { status: 400 });
  }

  const db = getDB(locals);
  if (!db) {
    return Response.json({ ok: false, error_en: 'Database unavailable', error_hi: 'डेटाबेस उपलब्ध नहीं है' }, { status: 503 });
  }

  if (code.includes('-SCH-')) {
    const school = await db
      .prepare(
        `SELECT id, school_code, school_name, city, count_vi_viii, count_ix_x, count_xi_xii, total_students, status, is_demo
         FROM schools WHERE UPPER(school_code) = ?`
      )
      .bind(code)
      .first<{
        id: string;
        school_code: string;
        school_name: string;
        city: string;
        count_vi_viii: number;
        count_ix_x: number;
        count_xi_xii: number;
        total_students: number;
        status: string;
        is_demo: number;
      }>();

    if (!school) {
      return Response.json({ ok: false, error_en: `No school found for ${code}.`, error_hi: `${code} के लिए कोई विद्यालय नहीं मिला।` }, { status: 404 });
    }

    const cntRow = await db
      .prepare(`SELECT COUNT(*) AS cnt FROM students WHERE school_id = ?`)
      .bind(school.id)
      .first<{ cnt: number }>();

    return Response.json({
      ok: true,
      type: 'school',
      school: {
        ...school,
        registered_students_count: cntRow?.cnt ?? 0,
      },
    });
  }

  const student = await db
    .prepare(
      `SELECT st.id, st.student_code, st.student_name, st.class_grade, st.class_bracket,
              st.status, st.qr_token, st.is_demo, st.allocated_workshop_slug,
              COALESCE(sc.school_name, 'Independent Delegate') AS school_name,
              COALESCE(sc.city, 'Bikaner') AS city
       FROM students st
       LEFT JOIN schools sc ON st.school_id = sc.id
       WHERE UPPER(st.student_code) = ?`
    )
    .bind(code)
    .first<{
      id: string;
      student_code: string;
      student_name: string;
      class_grade: string;
      class_bracket: string;
      status: string;
      qr_token: string;
      is_demo: number;
      allocated_workshop_slug: string | null;
      school_name: string;
      city: string;
    }>();

  if (!student) {
    return Response.json({ ok: false, error_en: `No student found for ${code}.`, error_hi: `${code} के लिए कोई छात्र नहीं मिला।` }, { status: 404 });
  }

  const alloc = await db
    .prepare(
      `SELECT a.target_code, w.title_en, w.title_hi, w.day_number, w.time_slot, w.zone_code
       FROM allocations a
       JOIN workshops w ON a.target_code = w.workshop_code
       WHERE a.student_id = ? AND a.target_type = 'workshop' AND a.status = 'confirmed'
       LIMIT 1`
    )
    .bind(student.id)
    .first<{ target_code: string; title_en: string; title_hi: string; day_number: number; time_slot: string; zone_code: string }>();

  return Response.json({
    ok: true,
    type: 'student',
    student: {
      student_code: student.student_code,
      student_name: student.student_name,
      school_name: student.school_name,
      city: student.city,
      class_grade: student.class_grade,
      class_bracket: student.class_bracket,
      status: student.status,
      qr_token: student.qr_token,
      is_demo: student.is_demo,
      allocated_workshop: alloc ?? null,
      pass_url: `/pass/${student.student_code}`,
    },
  });
};
