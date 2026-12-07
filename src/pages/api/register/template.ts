import type { APIRoute } from 'astro';
import * as XLSX from 'xlsx';
import { getDB, getWorkshops } from '../../../lib/festivalData';

export const GET: APIRoute = async ({ locals }) => {
  const db = getDB(locals);
  const workshops = await getWorkshops(db);

  const studentRows = [
    {
      student_name: 'Sample Student Name (Replace Row)',
      class_grade: 8,
      parent_name: 'Sample Parent Name',
      guardian_phone: '9829000000',
      workshop_pref_1: workshops[0]?.title_en || 'W1.01',
      workshop_pref_2: workshops[1]?.title_en || 'W1.03',
      workshop_pref_3: workshops[2]?.title_en || 'W2.04',
      parent_consent: 'YES',
      photo_video_consent: 'YES',
    },
  ];

  const wsStudents = XLSX.utils.json_to_sheet(studentRows);
  const wsWorkshops = XLSX.utils.json_to_sheet(
    workshops.map((w) => ({
      workshop_name: w.title_en,
      workshop_code: w.workshop_code,
      day: w.day_number,
      time_slot: w.time_slot,
      eligible_group: w.eligible_group,
      capacity_cap: w.capacity_cap,
      remaining_seats: w.remaining_seats,
    }))
  );

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsStudents, 'Students');
  XLSX.utils.book_append_sheet(wb, wsWorkshops, 'ValidWorkshops');

  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;

  return new Response(buf, {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="RES-CLF-2026-Student-Upload-Template.xlsx"',
    },
  });
};
