import { env } from 'cloudflare:workers';

export interface FestivalSettings {
  id: string;
  festival_year: number;
  id_year_code: string;
  festival_title_en: string;
  festival_title_hi: string;
  tagline_en: string;
  tagline_hi: string;
  start_date: string;
  end_date: string;
  dates_display_en: string;
  dates_display_hi: string;
  venue_name_en: string;
  venue_name_hi: string;
  venue_address_en: string;
  venue_address_hi: string;
  school_reg_deadline: string;
  student_reg_deadline: string;
  registration_status: string;
  target_schools: number;
  target_students: number;
  day1_theme_en: string;
  day1_theme_hi: string;
  day2_theme_en: string;
  day2_theme_hi: string;
  day3_theme_en: string;
  day3_theme_hi: string;
  contact_email: string;
  contact_phone: string;
  upi_id?: string;
  upi_payee_name?: string;
  upi_note?: string;
  upi_amount?: string;
}

export interface FestivalZone {
  id: string;
  zone_code: string;
  name_hi: string;
  subtitle_en: string;
  description_en: string;
  description_hi: string;
  badge_bg: string;
  badge_text: string;
  badge_icon: string;
  sort_order: number;
}

export interface Speaker {
  id: string;
  slug: string;
  name_en: string;
  name_hi: string;
  role_en: string;
  role_hi: string;
  bio_en: string;
  bio_hi: string;
  portrait_url: string | null;
  featured: number;
  is_demo: number;
  sort_order: number;
}

export interface SessionItem {
  id: string;
  session_code: string;
  title_en: string;
  title_hi: string;
  description_en: string;
  description_hi: string;
  day_number: number;
  time_slot: string;
  venue_code: string;
  venue_name_en: string;
  venue_name_hi: string;
  zone_code: string;
  speaker_id: string | null;
  speaker_name_en?: string;
  speaker_name_hi?: string;
  target_group: string;
  session_language: string;
}

export interface WorkshopItem {
  id: string;
  workshop_code: string;
  title_en: string;
  title_hi: string;
  description_en: string;
  description_hi: string;
  day_number: number;
  time_slot: string;
  zone_code: string;
  facilitator_id: string | null;
  facilitator_name_en?: string;
  facilitator_name_hi?: string;
  eligible_group: string;
  capacity_cap: number;
  filled_seats: number;
  remaining_seats: number;
}

export interface Announcement {
  id: string;
  slug: string;
  title_en: string;
  title_hi: string;
  body_en: string;
  body_hi: string;
  published_at: string;
  is_pinned: number;
  is_demo: number;
}

export interface GalleryItem {
  id: string;
  title_en: string;
  title_hi: string;
  image_url: string;
  category: string;
  festival_year: number;
  is_demo: number;
}

export interface SchoolPublic {
  id: string;
  school_code: string;
  school_name: string;
  city: string;
  total_students: number;
  is_demo: number;
}

export interface DemoStudentLookup {
  student_code: string;
  student_name: string;
  school_name: string;
  class_grade: string;
  class_bracket: string;
  status: string;
  qr_token: string;
  is_demo: number;
  workshops: string[];
}

const DEFAULT_SETTINGS: FestivalSettings = {
  id: 'default',
  festival_year: 2026,
  id_year_code: '26',
  festival_title_en: "RES Inter-School Children's Literature Festival 2026",
  festival_title_hi: 'आरईएस अंतर-विद्यालयी बाल साहित्य महोत्सव 2026',
  tagline_en: 'Where Young Minds Meet Stories, Ideas & Imagination',
  tagline_hi: 'जहाँ नन्हे मन कहानियों, विचारों और कल्पना से मिलते हैं',
  start_date: '2026-12-25',
  end_date: '2026-12-27',
  dates_display_en: '25–27 December 2026',
  dates_display_hi: '25–27 दिसम्बर 2026',
  venue_name_en: 'Ramesh English Sr. Sec. School',
  venue_name_hi: 'रमेश इंग्लिश सी. सै. स्कूल',
  venue_address_en: 'Antyodaya Nagar, Bikaner, Rajasthan',
  venue_address_hi: 'अंत्योदय नगर, बीकानेर, राजस्थान',
  school_reg_deadline: '2026-12-10T23:59:59+05:30',
  student_reg_deadline: '2026-12-15T23:59:59+05:30',
  registration_status: 'open',
  target_schools: 30,
  target_students: 400,
  day1_theme_en: 'READ & DISCOVER',
  day1_theme_hi: 'पठन और अन्वेषण',
  day2_theme_en: 'THINK & IMAGINE',
  day2_theme_hi: 'चिंतन और कल्पना',
  day3_theme_en: 'CREATE & CELEBRATE',
  day3_theme_hi: 'सृजन और उत्सव',
  contact_email: 'festival@rameshenglishschool.edu.in',
  contact_phone: '+91-151-2200000',
};

export function getDB(_locals?: App.Locals): DBHandle {
  try {
    return (env as unknown as { DB?: DBHandle }).DB ?? null;
  } catch {
    return null;
  }
}

type DBHandle = NonNullable<App.Locals['runtime']>['env']['DB'] | null;

export async function getFestivalSettings(db: DBHandle): Promise<FestivalSettings> {
  if (!db) return DEFAULT_SETTINGS;
  try {
    const row = await db.prepare('SELECT * FROM festival_settings WHERE id = ?').bind('default').first<FestivalSettings>();
    return row ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getZones(db: DBHandle): Promise<FestivalZone[]> {
  if (!db) return [];
  try {
    const res = await db.prepare('SELECT * FROM festival_zones ORDER BY sort_order ASC').all<FestivalZone>();
    return res.results ?? [];
  } catch {
    return [];
  }
}

export async function getSpeakers(db: DBHandle): Promise<Speaker[]> {
  if (!db) return [];
  try {
    const res = await db.prepare('SELECT * FROM speakers ORDER BY sort_order ASC').all<Speaker>();
    return res.results ?? [];
  } catch {
    return [];
  }
}

export async function getSessions(db: DBHandle): Promise<SessionItem[]> {
  if (!db) return [];
  try {
    const res = await db
      .prepare(
        `SELECT s.*, sp.name_en AS speaker_name_en, sp.name_hi AS speaker_name_hi
         FROM sessions s
         LEFT JOIN speakers sp ON s.speaker_id = sp.id
         ORDER BY s.day_number ASC, s.time_slot ASC, s.venue_code ASC`
      )
      .all<SessionItem>();
    return res.results ?? [];
  } catch {
    return [];
  }
}

export async function getWorkshops(db: DBHandle): Promise<WorkshopItem[]> {
  if (!db) return [];
  try {
    const res = await db
      .prepare(
        `SELECT w.*,
                sp.name_en AS facilitator_name_en,
                sp.name_hi AS facilitator_name_hi,
                COALESCE((
                  SELECT COUNT(*) FROM allocations a
                  WHERE a.target_type = 'workshop' AND a.target_code = w.workshop_code AND a.status = 'confirmed'
                ), 0) AS filled_seats
         FROM workshops w
         LEFT JOIN speakers sp ON w.facilitator_id = sp.id
         ORDER BY w.day_number ASC, w.time_slot ASC, w.workshop_code ASC`
      )
      .all<Omit<WorkshopItem, 'remaining_seats'>>();
    return (res.results ?? []).map((w) => ({
      ...w,
      remaining_seats: Math.max(0, w.capacity_cap - w.filled_seats),
    }));
  } catch {
    return [];
  }
}

export async function getAnnouncements(db: DBHandle): Promise<Announcement[]> {
  if (!db) return [];
  try {
    const res = await db
      .prepare('SELECT * FROM announcements ORDER BY is_pinned DESC, published_at DESC')
      .all<Announcement>();
    return res.results ?? [];
  } catch {
    return [];
  }
}

export async function getGallery(db: DBHandle): Promise<GalleryItem[]> {
  if (!db) return [];
  try {
    const res = await db.prepare('SELECT * FROM gallery ORDER BY id ASC').all<GalleryItem>();
    return res.results ?? [];
  } catch {
    return [];
  }
}

export async function getPublicSchools(db: DBHandle): Promise<SchoolPublic[]> {
  if (!db) return [];
  try {
    const res = await db
      .prepare(
        `SELECT id, school_code, school_name, city, total_students, is_demo
         FROM schools
         WHERE status = 'approved' AND is_public = 1
         ORDER BY school_code ASC`
      )
      .all<SchoolPublic>();
    return res.results ?? [];
  } catch {
    return [];
  }
}

export async function lookupDemoStudent(db: DBHandle, code: string): Promise<DemoStudentLookup | null> {
  if (!db || !code.trim()) return null;
  try {
    const student = await db
      .prepare(
        `SELECT st.id, st.student_code, st.student_name, st.class_grade, st.class_bracket, st.status, st.qr_token, st.is_demo,
                COALESCE(sc.school_name, 'Independent Delegate') AS school_name
         FROM students st
         LEFT JOIN schools sc ON st.school_id = sc.id
         WHERE UPPER(st.student_code) = UPPER(?)`
      )
      .bind(code.trim())
      .first<DemoStudentLookup & { id: string }>();
    if (!student) return null;

    const allocs = await db
      .prepare(`SELECT target_code FROM allocations WHERE student_id = ? AND status = 'confirmed'`)
      .bind(student.id)
      .all<{ target_code: string }>();

    return {
      student_code: student.student_code,
      student_name: student.student_name,
      school_name: student.school_name,
      class_grade: student.class_grade,
      class_bracket: student.class_bracket,
      status: student.status,
      qr_token: student.qr_token,
      is_demo: student.is_demo,
      workshops: (allocs.results ?? []).map((a) => a.target_code),
    };
  } catch {
    return null;
  }
}
