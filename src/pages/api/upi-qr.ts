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

  const code = (url.searchParams.get('code') || '').trim();
  const payeeName = (settings.upi_payee_name || settings.venue_name_en || 'RES CLF').trim();
  const noteParts = [settings.upi_note?.trim(), code].filter(Boolean);
  const note = noteParts.join(' - ') || `RES CLF ${settings.festival_year}`;

  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    tn: note,
    cu: 'INR',
  });
  const rawAmount = (settings.upi_amount || '').trim();
  const parsedAmount = Number(rawAmount);
  if (rawAmount && Number.isFinite(parsedAmount) && parsedAmount > 0) {
    params.set('am', parsedAmount.toFixed(2));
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
