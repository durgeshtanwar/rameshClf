import type { APIRoute } from 'astro';
import QRCode from 'qrcode';
import { getDB, getFestivalSettings } from '../../lib/festivalData';

export const prerender = false;

export const GET: APIRoute = async ({ url, locals }) => {
  const db = getDB(locals);
  const settings = await getFestivalSettings(db);
  const upiId = (settings.upi_id || '').trim();

  if (!upiId) {
    return new Response('UPI ID not configured', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const code = (url.searchParams.get('code') || '').trim().toUpperCase();
  const payeeName = (settings.upi_payee_name || settings.venue_name_en || 'RES CLF').trim();
  const noteParts = [settings.upi_note?.trim(), code].filter(Boolean);
  const note = noteParts.join(' - ') || `RES CLF ${settings.festival_year}`;

  const rawFee = (settings.upi_amount || '').trim();
  const perStudentFee = Number(rawFee);
  let studentCount = 1;

  // Authoritatively look up school's total_students from D1 when a school code is provided
  if (code && db && code.includes('-SCH-')) {
    try {
      const row = await db
        .prepare(`SELECT total_students FROM schools WHERE UPPER(school_code) = ? LIMIT 1`)
        .bind(code)
        .first<{ total_students: number }>();
      if (row && Number(row.total_students) > 0) {
        studentCount = Math.floor(Number(row.total_students));
      }
    } catch {
      // Fallback below
    }
  } else {
    const qsStudents = Number(url.searchParams.get('students') || '');
    if (Number.isFinite(qsStudents) && qsStudents >= 1 && qsStudents <= 500) {
      studentCount = Math.floor(qsStudents);
    }
  }

  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    tn: note,
    cu: 'INR',
  });

  if (rawFee && Number.isFinite(perStudentFee) && perStudentFee > 0) {
    const totalAmount = perStudentFee * studentCount;
    params.set('am', totalAmount.toFixed(2));
  }

  const upiUri = `upi://pay?${params.toString()}`;

  const svg = await QRCode.toString(upiUri, {
    type: 'svg',
    margin: 1,
    width: 192,
    color: {
      dark: '#1E1B18',
      light: '#FFFFFF',
    },
  });

  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
};
