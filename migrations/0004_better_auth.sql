-- Phase 3: Better Auth tables (ba_user, ba_session, ba_account, ba_verification) + staff_profiles
CREATE TABLE IF NOT EXISTS ba_user (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  emailVerified INTEGER NOT NULL DEFAULT 0,
  image TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  banned INTEGER DEFAULT 0,
  banReason TEXT,
  banExpires TEXT
);

CREATE TABLE IF NOT EXISTS ba_session (
  id TEXT PRIMARY KEY,
  expiresAt TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  ipAddress TEXT,
  userAgent TEXT,
  userId TEXT NOT NULL REFERENCES ba_user(id) ON DELETE CASCADE,
  impersonatedBy TEXT
);

CREATE TABLE IF NOT EXISTS ba_account (
  id TEXT PRIMARY KEY,
  accountId TEXT NOT NULL,
  providerId TEXT NOT NULL,
  userId TEXT NOT NULL REFERENCES ba_user(id) ON DELETE CASCADE,
  accessToken TEXT,
  refreshToken TEXT,
  idToken TEXT,
  accessTokenExpiresAt TEXT,
  refreshTokenExpiresAt TEXT,
  scope TEXT,
  password TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ba_verification (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  createdAt TEXT,
  updatedAt TEXT
);

CREATE TABLE IF NOT EXISTS staff_profiles (
  user_id TEXT PRIMARY KEY REFERENCES ba_user(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('super_admin', 'programme_admin', 'school_coordinator', 'checkin_staff')),
  school_id TEXT REFERENCES schools(id),
  is_active INTEGER NOT NULL DEFAULT 1,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

-- Allow Better Auth ba_user.id in attendance.scanned_by without legacy staff_users FK mismatch
DROP TABLE IF EXISTS attendance;
CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id),
  checkpoint_type TEXT NOT NULL,
  checkpoint_code TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  scanned_by TEXT NOT NULL,
  scanned_at TEXT NOT NULL,
  UNIQUE(student_id, checkpoint_type, checkpoint_code, day_number)
);
