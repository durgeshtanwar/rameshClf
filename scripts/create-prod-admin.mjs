#!/usr/bin/env node
import { execSync } from 'node:child_process';

const [email, password, name = 'Festival Super Admin'] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: node scripts/create-prod-admin.mjs <email> <strong-password> [name]');
  process.exit(1);
}

const base = 'https://res-clf-2026-site.durgeshprojects.workers.dev';
const res = await fetch(`${base}/api/auth/sign-up/email`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: base },
  body: JSON.stringify({ email, password, name }),
});
const data = await res.json();
if (!res.ok || !data?.user?.id) {
  console.error('Failed to create user:', res.status, data);
  process.exit(1);
}

const sql = `INSERT OR REPLACE INTO staff_profiles (user_id, role, school_id, is_active, is_demo, created_at) VALUES ('${data.user.id}', 'super_admin', NULL, 1, 0, '${new Date().toISOString()}');`;
execSync(`yes | npx wrangler d1 execute res-clf-2026-db --remote --command "${sql}"`, { stdio: 'inherit' });
console.log(`Created production super_admin: ${email} (${data.user.id})`);
