import { env } from 'cloudflare:workers';
import type { FestivalSettings } from './festivalData';

export type ClassBracket = 'VI-VIII' | 'IX-X' | 'XI-XII';

const ROMAN_MAP: Record<number, string> = {
  6: 'VI',
  7: 'VII',
  8: 'VIII',
  9: 'IX',
  10: 'X',
  11: 'XI',
  12: 'XII',
};

const REVERSE_ROMAN: Record<string, number> = {
  VI: 6,
  VII: 7,
  VIII: 8,
  IX: 9,
  X: 10,
  XI: 11,
  XII: 12,
};

export function parseClassGrade(input: string | number): { num: number; roman: string; bracket: ClassBracket } | null {
  const raw = String(input ?? '').trim().toUpperCase().replace(/^CLASS\s*/i, '');
  let num = Number(raw);
  if (Number.isNaN(num) && raw in REVERSE_ROMAN) {
    num = REVERSE_ROMAN[raw];
  }
  if (!Number.isInteger(num) || num < 6 || num > 12) {
    return null;
  }
  const bracket: ClassBracket = num <= 8 ? 'VI-VIII' : num <= 10 ? 'IX-X' : 'XI-XII';
  return { num, roman: ROMAN_MAP[num], bracket };
}

export function isWorkshopEligible(eligibleGroup: string, bracket: ClassBracket): boolean {
  if (eligibleGroup === 'All') return true;
  if (eligibleGroup === bracket) return true;
  if (eligibleGroup === 'VI-X' && (bracket === 'VI-VIII' || bracket === 'IX-X')) return true;
  if (eligibleGroup === 'IX-XII' && (bracket === 'IX-X' || bracket === 'XI-XII')) return true;
  return false;
}

export function normalizeSchoolFingerprint(schoolName: string, city: string, phone: string, email: string): string {
  const cleanName = schoolName.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const cleanCity = city.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  const cleanEmail = email.trim().toLowerCase();
  return `${cleanName}|${cleanCity}|${cleanPhone}|${cleanEmail}`;
}

export async function generateOpaqueQrToken(studentCode: string, secret?: string): Promise<{ qrToken: string; qrSignature: string }> {
  const e = env as Record<string, unknown>;
  const hmacSecret = secret || (e.QR_HMAC_SECRET as string) || 'resclf-2026-hmac-dev-key';
  const qrToken = crypto.randomUUID();
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(hmacSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(`${studentCode}:${qrToken}`));
  const qrSignature = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return { qrToken, qrSignature };
}

type D1Like = {
  prepare(query: string): {
    bind(...values: unknown[]): {
      first<T = unknown>(col?: string): Promise<T | null>;
      all<T = unknown>(): Promise<{ results?: T[] }>;
      run?(): Promise<{ meta?: { changes?: number } }>;
    };
  };
};

export async function nextSequentialCode(
  db: D1Like,
  settings: FestivalSettings,
  entity: 'SCH' | 'STU'
): Promise<string> {
  const prefix = `RESCLF${settings.id_year_code}`;
  const scope = `${prefix}-${entity}`;
  const row = await db
    .prepare(
      `INSERT INTO id_sequences (scope, last_value) VALUES (?, 1)
       ON CONFLICT(scope) DO UPDATE SET last_value = last_value + 1
       RETURNING last_value`
    )
    .bind(scope)
    .first<{ last_value: number }>();

  const seq = row?.last_value ?? 1;
  const padLen = entity === 'SCH' ? 4 : 6;
  return `${scope}-${String(seq).padStart(padLen, '0')}`;
}

export async function logFestivalAudit(
  db: D1Like,
  actorId: string,
  actorRole: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown>
): Promise<void> {
  try {
    const stmt = db
      .prepare(
        `INSERT INTO festival_audit_logs (id, actor_id, actor_role, action, entity_type, entity_id, metadata_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        crypto.randomUUID(),
        actorId,
        actorRole,
        action,
        entityType,
        entityId,
        JSON.stringify(metadata),
        new Date().toISOString()
      );
    if (stmt.run) {
      await stmt.run();
    } else {
      await stmt.first();
    }
  } catch {
    // Audit logging should not silently crash user flow if log insert fails
  }
}

export async function allocateFirstAvailableWorkshop(
  db: D1Like,
  studentId: string,
  prefs: string[],
  allocatedBy: string
): Promise<string | null> {
  const uniquePrefs = Array.from(new Set(prefs.map((p) => p.trim()).filter(Boolean)));
  for (const code of uniquePrefs) {
    const ws = await db
      .prepare(`SELECT workshop_code, capacity_cap FROM workshops WHERE workshop_code = ?`)
      .bind(code)
      .first<{ workshop_code: string; capacity_cap: number }>();
    if (!ws) continue;

    // Atomic capacity-guarded insert: never exceeds capacity_cap
    const allocId = crypto.randomUUID();
    const now = new Date().toISOString();
    const stmt = db
      .prepare(
        `INSERT INTO allocations (id, student_id, target_type, target_code, status, allocated_by, created_at)
         SELECT ?, ?, 'workshop', ?, 'confirmed', ?, ?
         WHERE (
           SELECT COUNT(*) FROM allocations
           WHERE target_type = 'workshop' AND target_code = ? AND status = 'confirmed'
         ) < ?`
      )
      .bind(allocId, studentId, code, allocatedBy, now, code, ws.capacity_cap);

    const res = stmt.run ? await stmt.run() : null;
    const inserted = (res?.meta?.changes ?? 0) > 0;
    if (inserted) {
      return code;
    }
  }
  return null;
}
