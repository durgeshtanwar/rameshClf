-- Client Form Fields (Sections A-E on School Registration + Section/Age on Student Registration)
ALTER TABLE schools ADD COLUMN school_address TEXT DEFAULT '';
ALTER TABLE schools ADD COLUMN principal_name TEXT DEFAULT '';
ALTER TABLE schools ADD COLUMN affiliation_board TEXT DEFAULT '';
ALTER TABLE schools ADD COLUMN coordinator_designation TEXT DEFAULT '';
ALTER TABLE schools ADD COLUMN escort_teachers INTEGER NOT NULL DEFAULT 0;
ALTER TABLE schools ADD COLUMN preferred_dates_json TEXT DEFAULT '[]';
ALTER TABLE schools ADD COLUMN preferred_language TEXT DEFAULT 'Both';
ALTER TABLE schools ADD COLUMN interests_json TEXT DEFAULT '[]';
ALTER TABLE schools ADD COLUMN transport_mode TEXT DEFAULT '';
ALTER TABLE schools ADD COLUMN special_requirements TEXT DEFAULT '';
ALTER TABLE schools ADD COLUMN declaration_confirmed INTEGER NOT NULL DEFAULT 0;

ALTER TABLE students ADD COLUMN class_section TEXT DEFAULT '';
ALTER TABLE students ADD COLUMN student_age INTEGER;
