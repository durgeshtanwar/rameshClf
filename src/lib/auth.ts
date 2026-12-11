import { betterAuth } from 'better-auth';
import { admin } from 'better-auth/plugins';
import { Kysely } from 'kysely';
import { D1Dialect } from 'kysely-d1';
import { env } from 'cloudflare:workers';
import { getDB } from './festivalData';

export type StaffRole = 'super_admin' | 'programme_admin' | 'school_coordinator' | 'checkin_staff';

export interface StaffContext {
  userId: string;
  email: string;
  name: string;
  role: StaffRole;
  schoolId: string | null;
  schoolCode: string | null;
  schoolName: string | null;
}

function resolveAuthSecret(e: Record<string, unknown>): string {
  const configured = typeof e?.BETTER_AUTH_SECRET === 'string' ? e.BETTER_AUTH_SECRET.trim() : '';
  if (configured) return configured;
  if (import.meta.env.DEV) {
    const g = globalThis as Record<string, unknown>;
    if (!g.__tectromDevAuthSecret) g.__tectromDevAuthSecret = crypto.randomUUID();
    return g.__tectromDevAuthSecret as string;
  }
  throw new Error('Missing BETTER_AUTH_SECRET environment variable in production.');
}

export function getAuth(baseURL?: string) {
  const e = env as Record<string, unknown>;
  const db = new Kysely({
    dialect: new D1Dialect({ database: e.DB as never }),
  });

  return betterAuth({
    database: {
      db,
      type: 'sqlite',
    },
    secret: resolveAuthSecret(e),
    baseURL: baseURL || (e.BETTER_AUTH_URL as string) || 'http://localhost:4321',
    trustedOrigins: [
      'http://localhost:4321',
      'http://localhost:4322',
      'https://res-clf-2026-site.durgeshprojects.workers.dev',
      'https://resclf.in',
      ...(baseURL ? [baseURL] : []),
    ],
    user: { modelName: 'ba_user' },
    session: { modelName: 'ba_session' },
    account: { modelName: 'ba_account' },
    verification: { modelName: 'ba_verification' },
    emailAndPassword: {
      enabled: true,
    },
    plugins: [admin()],
  });
}

export async function getStaffContext(request: Request, origin: string): Promise<StaffContext | null> {
  try {
    const auth = getAuth(origin);
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) return null;

    const db = getDB();
    if (!db) return null;

    const profile = await db
      .prepare(
        `SELECT sp.role, sp.school_id, sp.is_active, sc.school_code, sc.school_name
         FROM staff_profiles sp
         LEFT JOIN schools sc ON sp.school_id = sc.id
         WHERE sp.user_id = ?`
      )
      .bind(session.user.id)
      .first<{
        role: StaffRole;
        school_id: string | null;
        is_active: number;
        school_code: string | null;
        school_name: string | null;
      }>();

    if (!profile || profile.is_active !== 1) return null;

    return {
      userId: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: profile.role,
      schoolId: profile.school_id,
      schoolCode: profile.school_code,
      schoolName: profile.school_name,
    };
  } catch {
    return null;
  }
}

export function hasRole(ctx: StaffContext | null, allowed: StaffRole[]): ctx is StaffContext {
  return Boolean(ctx && allowed.includes(ctx.role));
}
