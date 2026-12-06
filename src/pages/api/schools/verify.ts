import type { APIRoute } from 'astro';
import { getDB } from '../../../lib/festivalData';

export const GET: APIRoute = async ({ url, locals }) => {
  const code = (url.searchParams.get('code') ?? '').trim().toUpperCase();
  if (!code) {
    return Response.json({ ok: false, error_en: 'School code is required.', error_hi: 'विद्यालय कोड आवश्यक है।' }, { status: 400 });
  }

  const db = getDB(locals);
  if (!db) {
    return Response.json({ ok: false, error_en: 'Database unavailable', error_hi: 'डेटाबेस उपलब्ध नहीं है' }, { status: 503 });
  }

  const school = await db
    .prepare(`SELECT school_code, school_name, city, status FROM schools WHERE UPPER(school_code) = ?`)
    .bind(code)
    .first<{ school_code: string; school_name: string; city: string; status: string }>();

  if (!school) {
    return Response.json(
      { ok: false, error_en: 'School ID not found.', error_hi: 'विद्यालय आईडी नहीं मिली।' },
      { status: 404 }
    );
  }

  if (school.status !== 'approved') {
    return Response.json(
      {
        ok: false,
        status: school.status,
        school_name: school.school_name,
        error_en: `School ${school.school_code} is currently "${school.status}". Only approved schools can register students.`,
        error_hi: `विद्यालय ${school.school_code} की स्थिति अभी "${school.status}" है। केवल स्वीकृत विद्यालय ही छात्रों का पंजीकरण कर सकते हैं।`,
      },
      { status: 403 }
    );
  }

  return Response.json({
    ok: true,
    school_code: school.school_code,
    school_name: school.school_name,
    city: school.city,
    status: school.status,
  });
};
