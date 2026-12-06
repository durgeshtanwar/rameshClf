-- RES CLF 2026 — D1 Schema Migration (Phase 1)
-- Combines the 7 EmDash/CMS content collections and the 6 high-concurrency operational tables + id_sequences

-- 1. EmDash / CMS Collections
CREATE TABLE IF NOT EXISTS festival_settings (
  id TEXT PRIMARY KEY,
  festival_year INTEGER NOT NULL,
  id_year_code TEXT NOT NULL,
  festival_title_en TEXT NOT NULL,
  festival_title_hi TEXT NOT NULL,
  tagline_en TEXT NOT NULL,
  tagline_hi TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  dates_display_en TEXT NOT NULL,
  dates_display_hi TEXT NOT NULL,
  venue_name_en TEXT NOT NULL,
  venue_name_hi TEXT NOT NULL,
  venue_address_en TEXT NOT NULL,
  venue_address_hi TEXT NOT NULL,
  school_reg_deadline TEXT NOT NULL,
  student_reg_deadline TEXT NOT NULL,
  registration_status TEXT NOT NULL DEFAULT 'open',
  target_schools INTEGER NOT NULL DEFAULT 30,
  target_students INTEGER NOT NULL DEFAULT 400,
  day1_theme_en TEXT NOT NULL,
  day1_theme_hi TEXT NOT NULL,
  day2_theme_en TEXT NOT NULL,
  day2_theme_hi TEXT NOT NULL,
  day3_theme_en TEXT NOT NULL,
  day3_theme_hi TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS festival_zones (
  id TEXT PRIMARY KEY,
  zone_code TEXT UNIQUE NOT NULL,
  name_hi TEXT NOT NULL,
  subtitle_en TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_hi TEXT NOT NULL,
  badge_bg TEXT NOT NULL,
  badge_text TEXT NOT NULL,
  badge_icon TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS speakers (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  role_en TEXT NOT NULL,
  role_hi TEXT NOT NULL,
  bio_en TEXT NOT NULL,
  bio_hi TEXT NOT NULL,
  portrait_url TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  session_code TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_hi TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  time_slot TEXT NOT NULL,
  venue_code TEXT NOT NULL,
  venue_name_en TEXT NOT NULL,
  venue_name_hi TEXT NOT NULL,
  zone_code TEXT NOT NULL,
  speaker_id TEXT,
  target_group TEXT NOT NULL,
  session_language TEXT NOT NULL DEFAULT 'Bilingual',
  festival_year INTEGER NOT NULL DEFAULT 2026
);

CREATE TABLE IF NOT EXISTS workshops (
  id TEXT PRIMARY KEY,
  workshop_code TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_hi TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  time_slot TEXT NOT NULL,
  zone_code TEXT NOT NULL,
  facilitator_id TEXT,
  eligible_group TEXT NOT NULL,
  capacity_cap INTEGER NOT NULL,
  festival_year INTEGER NOT NULL DEFAULT 2026
);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_hi TEXT NOT NULL,
  published_at TEXT NOT NULL,
  is_pinned INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS gallery (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  festival_year INTEGER NOT NULL DEFAULT 2026,
  is_demo INTEGER NOT NULL DEFAULT 1
);

-- 2. High-Concurrency Operational Tables + Atomic Sequence Counter
CREATE TABLE IF NOT EXISTS id_sequences (
  scope TEXT PRIMARY KEY,
  last_value INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY,
  school_code TEXT UNIQUE NOT NULL,
  festival_year INTEGER NOT NULL DEFAULT 2026,
  school_name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Bikaner',
  coordinator_name TEXT NOT NULL,
  coordinator_phone TEXT NOT NULL,
  coordinator_email TEXT NOT NULL,
  count_vi_viii INTEGER NOT NULL DEFAULT 0,
  count_ix_x INTEGER NOT NULL DEFAULT 0,
  count_xi_xii INTEGER NOT NULL DEFAULT 0,
  total_students INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  is_public INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  student_code TEXT UNIQUE NOT NULL,
  school_id TEXT REFERENCES schools(id),
  festival_year INTEGER NOT NULL DEFAULT 2026,
  student_name TEXT NOT NULL,
  class_grade TEXT NOT NULL,
  class_bracket TEXT NOT NULL,
  guardian_phone TEXT NOT NULL,
  qr_token TEXT UNIQUE NOT NULL,
  qr_signature TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'registered',
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS allocations (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id),
  target_type TEXT NOT NULL,
  target_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed',
  allocated_by TEXT DEFAULT 'self',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS staff_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  school_id TEXT REFERENCES schools(id),
  password_hash TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id),
  checkpoint_type TEXT NOT NULL,
  checkpoint_code TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  scanned_by TEXT NOT NULL REFERENCES staff_users(id),
  scanned_at TEXT NOT NULL,
  UNIQUE(student_id, checkpoint_type, checkpoint_code, day_number)
);

CREATE TABLE IF NOT EXISTS festival_audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  metadata_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_day ON sessions(day_number);
CREATE INDEX IF NOT EXISTS idx_workshops_day ON workshops(day_number);
CREATE INDEX IF NOT EXISTS idx_allocations_target ON allocations(target_type, target_code, status);
CREATE INDEX IF NOT EXISTS idx_schools_public ON schools(status, is_public);
