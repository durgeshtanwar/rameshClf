import type { APIRoute } from 'astro';
import { getAuth } from '../../../lib/auth';
import { getDB } from '../../../lib/festivalData';

export const POST: APIRoute = async ({ request, url, locals }) => {
  const db = getDB(locals);
  if (!db) return Response.json({ ok: false, error: 'Database unavailable' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }

  const schoolCode = String(body.school_code ?? '').trim().toUpperCase();
  const contact = String(body.contact ?? '').trim();

  if (!schoolCode || !contact) {
    return Response.json({ ok: false, error: 'School ID and Registered Email/Phone are required.' }, { status: 400 });
  }

  const school = await db
    .prepare(
      `SELECT id, school_code, school_name, coordinator_name, coordinator_phone, coordinator_email, status
       FROM schools WHERE UPPER(school_code) = ?`
    )
    .bind(schoolCode)
    .first<{
      id: string;
      school_code: string;
      school_name: string;
      coordinator_name: string;
      coordinator_phone: string;
      coordinator_email: string;
      status: string;
    }>();

  if (!school) {
    return Response.json({ ok: false, error: `School ID ${schoolCode} not found.` }, { status: 404 });
  }

  if (school.status !== 'approved') {
    return Response.json(
      { ok: false, error: `School ${schoolCode} is currently "${school.status}". Please wait for organizer approval.` },
      { status: 403 }
    );
  }

  const cleanPhone = contact.replace(/\D/g, '').slice(-10);
  const schoolPhone = school.coordinator_phone.replace(/\D/g, '').slice(-10);
  const emailMatch = school.coordinator_email.toLowerCase() === contact.toLowerCase();
  const phoneMatch = cleanPhone.length >= 8 && cleanPhone === schoolPhone;

  if (!emailMatch && !phoneMatch) {
    return Response.json(
      { ok: false, error: 'Email or phone does not match the registered coordinator for this school.' },
      { status: 403 }
    );
  }

  const auth = getAuth(url.origin);
  const coordEmail = school.coordinator_email || `${school.school_code.toLowerCase()}@school.resclf.local`;
  const derivedPassword = `ResClfQuick#${school.id.slice(0, 12)}`;

  // Ensure Better Auth user + staff_profiles row exists for this coordinator
  try {
    const created = await auth.api.signUpEmail({
      body: {
        email: coordEmail,
        password: derivedPassword,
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
    }
  } catch {
    // User already exists; make sure staff_profiles is linked
    const existingUser = await db
      .prepare(`SELECT id FROM ba_user WHERE LOWER(email) = LOWER(?)`)
      .bind(coordEmail)
      .first<{ id: string }>();
    if (existingUser) {
      await db
        .prepare(
          `INSERT OR REPLACE INTO staff_profiles (user_id, role, school_id, is_active, is_demo, created_at)
           VALUES (?, 'school_coordinator', ?, 1, 0, ?)`
        )
        .bind(existingUser.id, school.id, new Date().toISOString())
        .run();
    }
  }

  // Sign in via Better Auth to mint a standard session cookie
  let signInRes = await auth.api.signInEmail({
    body: { email: coordEmail, password: derivedPassword },
    asResponse: true,
  });

  if (!signInRes.ok) {
    const legacyProvisionedPassword = `ResClf@${school.school_code.slice(-4)}`;
    signInRes = await auth.api.signInEmail({
      body: { email: coordEmail, password: legacyProvisionedPassword },
      asResponse: true,
    });
  }

  if (!signInRes.ok) {
    return Response.json(
      { ok: false, error: 'Unable to sign in automatically. Please contact the festival organizer.' },
      { status: 401 }
    );
  }

  const headers = new Headers({ 'Content-Type': 'application/json' });
  const setCookies = signInRes.headers.getSetCookie?.() ?? [];
  for (const c of setCookies) {
    headers.append('Set-Cookie', c);
  }

  return new Response(JSON.stringify({ ok: true, redirect: '/school-portal' }), {
    status: 200,
    headers,
  });
};
