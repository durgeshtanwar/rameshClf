-- Phase 2: Registration, Duplicate Fingerprints, Consent & Workshop Allocation Fields
ALTER TABLE schools ADD COLUMN duplicate_fingerprint TEXT;
CREATE INDEX IF NOT EXISTS idx_schools_fingerprint ON schools(duplicate_fingerprint);

ALTER TABLE students ADD COLUMN parent_name TEXT DEFAULT '';
ALTER TABLE students ADD COLUMN parent_consent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN photo_video_consent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN pref_1 TEXT;
ALTER TABLE students ADD COLUMN pref_2 TEXT;
ALTER TABLE students ADD COLUMN pref_3 TEXT;
ALTER TABLE students ADD COLUMN allocated_workshop_slug TEXT;
