import type { APIRoute } from 'astro';
import { getStaffContext, hasRole } from '../../../lib/auth';
import { getDB } from '../../../lib/festivalData';
import { logFestivalAudit } from '../../../lib/registration';

export const POST: APIRoute = async ({ request, url, locals }) => {
  const staff = await getStaffContext(request, url.origin);
  if (!hasRole(staff, ['super_admin', 'programme_admin'])) {
    return Response.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const db = getDB(locals);
  if (!db) return Response.json({ ok: false, error: 'DB unavailable' }, { status: 503 });

  const body = (await request.json()) as Record<string, unknown>;
  const entity = String(body.entity ?? '');
  const action = String(body.action ?? 'save');

  if (entity === 'festival_settings') {
    const year = Number(body.festival_year ?? 2026);
    const idCode = String(body.id_year_code ?? '26').trim();
    const datesEn = String(body.dates_display_en ?? '').trim();
    const datesHi = String(body.dates_display_hi ?? '').trim();
    const venueEn = String(body.venue_name_en ?? '').trim();
    const regStatus = String(body.registration_status ?? 'open').trim();
    const targetSchools = Number(body.target_schools ?? 30);
    const targetStudents = Number(body.target_students ?? 400);
    const upiId = String(body.upi_id ?? '').trim();
    const upiPayeeName = String(body.upi_payee_name ?? '').trim();
    const upiNote = String(body.upi_note ?? '').trim();
    const upiAmount = String(body.upi_amount ?? '').trim();

    await db
      .prepare(
        `UPDATE festival_settings
         SET festival_year = ?, id_year_code = ?, dates_display_en = ?, dates_display_hi = ?,
             venue_name_en = ?, registration_status = ?, target_schools = ?, target_students = ?,
             upi_id = ?, upi_payee_name = ?, upi_note = ?, upi_amount = ?, updated_at = ?
         WHERE id = 'default'`
      )
      .bind(year, idCode, datesEn, datesHi, venueEn, regStatus, targetSchools, targetStudents, upiId, upiPayeeName, upiNote, upiAmount, new Date().toISOString())
      .run();

    await logFestivalAudit(db, staff.userId, staff.role, 'cms.update_settings', 'festival_settings', 'default', { year, regStatus });
    return Response.json({ ok: true });
  }

  if (entity === 'schedule_themes') {
    const d1En = String(body.day1_theme_en ?? '').trim();
    const d1Hi = String(body.day1_theme_hi ?? '').trim() || d1En;
    const d2En = String(body.day2_theme_en ?? '').trim();
    const d2Hi = String(body.day2_theme_hi ?? '').trim() || d2En;
    const d3En = String(body.day3_theme_en ?? '').trim();
    const d3Hi = String(body.day3_theme_hi ?? '').trim() || d3En;

    await db
      .prepare(
        `UPDATE festival_settings
         SET day1_theme_en = ?, day1_theme_hi = ?,
             day2_theme_en = ?, day2_theme_hi = ?,
             day3_theme_en = ?, day3_theme_hi = ?,
             updated_at = ?
         WHERE id = 'default'`
      )
      .bind(d1En, d1Hi, d2En, d2Hi, d3En, d3Hi, new Date().toISOString())
      .run();

    await logFestivalAudit(db, staff.userId, staff.role, 'cms.update_schedule_themes', 'festival_settings', 'default', { d1En, d2En, d3En });
    return Response.json({ ok: true });
  }

  if (entity === 'schedule_day' && action === 'delete') {
    const dayNumber = Math.max(1, Math.min(3, Number(body.day_number ?? 0)));
    if (!dayNumber) {
      return Response.json({ ok: false, error: 'Valid day_number is required' }, { status: 400 });
    }
    await db.prepare(`DELETE FROM sessions WHERE day_number = ?`).bind(dayNumber).run();
    await db.prepare(`DELETE FROM workshops WHERE day_number = ?`).bind(dayNumber).run();
    await logFestivalAudit(db, staff.userId, staff.role, 'cms.clear_schedule_day', 'schedule', `day-${dayNumber}`, { dayNumber });
    return Response.json({ ok: true });
  }

  if (entity === 'speaker') {
    const id = String(body.id ?? '').trim();
    if (action === 'delete' && id) {
      await db.prepare(`DELETE FROM speakers WHERE id = ?`).bind(id).run();
      await logFestivalAudit(db, staff.userId, staff.role, 'cms.delete_speaker', 'speaker', id, {});
      return Response.json({ ok: true });
    }
    const nameEn = String(body.name_en ?? '').trim();
    const nameHi = String(body.name_hi ?? '').trim() || nameEn;
    const roleEn = String(body.role_en ?? '').trim();
    const roleHi = String(body.role_hi ?? '').trim() || roleEn;
    const bioEn = String(body.bio_en ?? '').trim();
    const bioHi = String(body.bio_hi ?? '').trim() || bioEn;
    const featured = body.featured === true || body.featured === 1 ? 1 : 0;

    if (!nameEn || !roleEn) {
      return Response.json({ ok: false, error: 'Speaker name and role are required' }, { status: 400 });
    }

    const spId = id || `spk-${Date.now()}`;
    const slug = `${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${spId.slice(-4)}`;

    if (id) {
      await db
        .prepare(
          `UPDATE speakers
           SET name_en = ?, name_hi = ?, role_en = ?, role_hi = ?, bio_en = ?, bio_hi = ?, featured = ?, is_demo = 0
           WHERE id = ?`
        )
        .bind(nameEn, nameHi, roleEn, roleHi, bioEn, bioHi, featured, id)
        .run();
    } else {
      await db
        .prepare(
          `INSERT INTO speakers (id, slug, name_en, name_hi, role_en, role_hi, bio_en, bio_hi, featured, is_demo, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 99)`
        )
        .bind(spId, slug, nameEn, nameHi, roleEn, roleHi, bioEn, bioHi, featured)
        .run();
    }

    await logFestivalAudit(db, staff.userId, staff.role, 'cms.save_speaker', 'speaker', spId, { name_en: nameEn });
    return Response.json({ ok: true, id: spId });
  }

  if (entity === 'session') {
    const id = String(body.id ?? '').trim();
    if (action === 'delete' && id) {
      await db.prepare(`DELETE FROM sessions WHERE id = ?`).bind(id).run();
      await logFestivalAudit(db, staff.userId, staff.role, 'cms.delete_session', 'session', id, {});
      return Response.json({ ok: true });
    }
    const titleEn = String(body.title_en ?? '').trim();
    const titleHi = String(body.title_hi ?? '').trim() || titleEn;
    const descEn = String(body.description_en ?? '').trim() || titleEn;
    const descHi = String(body.description_hi ?? '').trim() || descEn;
    const dayNumber = Math.max(1, Math.min(3, Number(body.day_number ?? 1) || 1));
    const timeSlot = String(body.time_slot ?? '').trim() || '10:00 AM - 11:00 AM';
    const venueCode = String(body.venue_code ?? 'V1').trim();
    const zoneCode = String(body.zone_code ?? 'Z1').trim();
    const speakerId = String(body.speaker_id ?? '').trim() || null;
    const targetGroup = String(body.target_group ?? 'All').trim();
    const sessionLang = String(body.session_language ?? 'Bilingual').trim();

    if (!titleEn) {
      return Response.json({ ok: false, error: 'Session title is required' }, { status: 400 });
    }

    const venueNames: Record<string, [string, string]> = {
      V1: ['Main Auditorium', 'मुख्य मंच'],
      V2: ['Literary Pavilion', 'साहित्य मंडप'],
      V3: ['Dialogue Hall', 'संवाद कक्ष'],
    };
    const [vEn, vHi] = venueNames[venueCode] ?? venueNames.V1;

    const sesId = id || `ses-${Date.now()}`;
    if (id) {
      await db
        .prepare(
          `UPDATE sessions
           SET title_en = ?, title_hi = ?, description_en = ?, description_hi = ?,
               day_number = ?, time_slot = ?, venue_code = ?, venue_name_en = ?, venue_name_hi = ?,
               zone_code = ?, speaker_id = ?, target_group = ?, session_language = ?
           WHERE id = ?`
        )
        .bind(titleEn, titleHi, descEn, descHi, dayNumber, timeSlot, venueCode, vEn, vHi, zoneCode, speakerId, targetGroup, sessionLang, id)
        .run();
    } else {
      const sesCode = `S-${Date.now().toString().slice(-4)}`;
      await db
        .prepare(
          `INSERT INTO sessions (id, session_code, title_en, title_hi, description_en, description_hi, day_number, time_slot, venue_code, venue_name_en, venue_name_hi, zone_code, speaker_id, target_group, session_language, festival_year)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 2026)`
        )
        .bind(sesId, sesCode, titleEn, titleHi, descEn, descHi, dayNumber, timeSlot, venueCode, vEn, vHi, zoneCode, speakerId, targetGroup, sessionLang)
        .run();
    }

    await logFestivalAudit(db, staff.userId, staff.role, 'cms.save_session', 'session', sesId, { title_en: titleEn });
    return Response.json({ ok: true, id: sesId });
  }

  if (entity === 'workshop') {
    const id = String(body.id ?? '').trim();
    if (action === 'delete' && id) {
      await db.prepare(`DELETE FROM workshops WHERE id = ?`).bind(id).run();
      await logFestivalAudit(db, staff.userId, staff.role, 'cms.delete_workshop', 'workshop', id, {});
      return Response.json({ ok: true });
    }
    const titleEn = String(body.title_en ?? '').trim();
    const titleHi = String(body.title_hi ?? '').trim() || titleEn;
    const descEn = String(body.description_en ?? '').trim() || titleEn;
    const descHi = String(body.description_hi ?? '').trim() || descEn;
    const dayNumber = Math.max(1, Math.min(3, Number(body.day_number ?? 1) || 1));
    const zoneCode = String(body.zone_code ?? 'Z1').trim();
    const timeSlot = String(body.time_slot ?? '').trim() || '11:30 AM - 01:00 PM';
    const eligibleGroup = String(body.eligible_group ?? 'All').trim();
    const capacityCap = Number(body.capacity_cap ?? 30);

    if (!titleEn || capacityCap < 1) {
      return Response.json({ ok: false, error: 'Workshop title and valid capacity are required' }, { status: 400 });
    }

    const wsId = id || `ws-${Date.now()}`;
    if (id) {
      await db
        .prepare(
          `UPDATE workshops
           SET title_en = ?, title_hi = ?, description_en = ?, description_hi = ?,
               day_number = ?, zone_code = ?, time_slot = ?, eligible_group = ?, capacity_cap = ?
           WHERE id = ?`
        )
        .bind(titleEn, titleHi, descEn, descHi, dayNumber, zoneCode, timeSlot, eligibleGroup, capacityCap, id)
        .run();
    } else {
      const wsCode = `W-${Date.now().toString().slice(-4)}`;
      await db
        .prepare(
          `INSERT INTO workshops (id, workshop_code, title_en, title_hi, description_en, description_hi, day_number, time_slot, zone_code, eligible_group, capacity_cap, festival_year)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 2026)`
        )
        .bind(wsId, wsCode, titleEn, titleHi, descEn, descHi, dayNumber, timeSlot, zoneCode, eligibleGroup, capacityCap)
        .run();
    }

    await logFestivalAudit(db, staff.userId, staff.role, 'cms.save_workshop', 'workshop', wsId, { title_en: titleEn, capacity_cap: capacityCap });
    return Response.json({ ok: true, id: wsId });
  }

  if (entity === 'announcement') {
    const id = String(body.id ?? '').trim();
    if (action === 'delete' && id) {
      await db.prepare(`DELETE FROM announcements WHERE id = ?`).bind(id).run();
      await logFestivalAudit(db, staff.userId, staff.role, 'cms.delete_announcement', 'announcement', id, {});
      return Response.json({ ok: true });
    }
    const titleEn = String(body.title_en ?? '').trim();
    const titleHi = String(body.title_hi ?? '').trim() || titleEn;
    const bodyEn = String(body.body_en ?? '').trim();
    const bodyHi = String(body.body_hi ?? '').trim() || bodyEn;
    if (!titleEn || !bodyEn) {
      return Response.json({ ok: false, error: 'Title and body are required' }, { status: 400 });
    }
    const annId = `ann-${Date.now()}`;
    const slug = `update-${Date.now()}`;
    await db
      .prepare(
        `INSERT INTO announcements (id, slug, title_en, title_hi, body_en, body_hi, published_at, is_pinned, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)`
      )
      .bind(annId, slug, titleEn, titleHi, bodyEn, bodyHi, new Date().toISOString())
      .run();

    await logFestivalAudit(db, staff.userId, staff.role, 'cms.create_announcement', 'announcement', annId, { title_en: titleEn });
    return Response.json({ ok: true, id: annId });
  }

  return Response.json({ ok: false, error: 'Unsupported entity' }, { status: 400 });
};
