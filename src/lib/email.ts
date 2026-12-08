import { env } from 'cloudflare:workers';

const FROM_EMAIL = 'festival@rameshenglishschool.com';
const FROM_NAME = 'RES CLF 2026 — Ramesh English Sr. Sec. School';

interface SendParams {
  toEmail: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

/**
 * Send a transactional email via the Cloudflare Workers EMAIL binding.
 * Never throws so registration/approval transactions remain resilient.
 */
async function sendTransactionalEmail(params: SendParams): Promise<boolean> {
  const e = env as any;
  if (!e?.EMAIL || typeof e.EMAIL.send !== 'function') return false;
  if (!params.toEmail || !params.toEmail.includes('@')) return false;

  try {
    await e.EMAIL.send({
      from: { email: FROM_EMAIL, name: FROM_NAME },
      to: [{ email: params.toEmail.trim(), name: params.toName?.trim() || undefined }],
      replyTo: params.replyTo ? { email: params.replyTo.trim() } : undefined,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
    return true;
  } catch (err) {
    console.warn('[email] send failed:', err);
    return false;
  }
}

export async function sendSchoolRegistrationEmail(opts: {
  origin: string;
  toEmail: string;
  coordinatorName: string;
  schoolName: string;
  schoolCode: string;
  totalStudents: number;
  replyTo?: string;
}) {
  const statusUrl = `${opts.origin}/en/register/school?code=${encodeURIComponent(opts.schoolCode)}`;
  const subject = `RES CLF 2026 — School Registration Received (${opts.schoolCode})`;
  const text = [
    `Dear ${opts.coordinatorName || 'Coordinator'},`,
    '',
    `Thank you for registering ${opts.schoolName} for RES CLF 2026 (25–27 December 2026, Bikaner).`,
    '',
    `School Reference ID: ${opts.schoolCode}`,
    `Total Students Declared: ${opts.totalStudents}`,
    `Status: Pending Review`,
    '',
    `Check status anytime: ${statusUrl}`,
    '',
    'Regards,',
    'RES CLF 2026 Organising Committee',
    'Ramesh English Sr. Sec. School, Antyodaya Nagar, Bikaner',
  ].join('\n');

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#111827;line-height:1.6;">
      <h2 style="color:#14532d;margin-bottom:8px;">RES CLF 2026 — School Registration Received</h2>
      <p>Dear ${opts.coordinatorName || 'Coordinator'},</p>
      <p>Thank you for registering <strong>${opts.schoolName}</strong> for <strong>RES CLF 2026</strong> (25–27 December 2026, Bikaner).</p>
      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:14px 16px;margin:16px 0;">
        <div><strong>School Reference ID:</strong> ${opts.schoolCode}</div>
        <div><strong>Total Students Declared:</strong> ${opts.totalStudents}</div>
        <div><strong>Status:</strong> Pending Review</div>
      </div>
      <p><a href="${statusUrl}" style="display:inline-block;background:#14532d;color:#ffffff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:700;">Check Registration Status</a></p>
      <p style="font-size:13px;color:#475569;margin-top:24px;">RES CLF 2026 Organising Committee · Ramesh English Sr. Sec. School, Antyodaya Nagar, Bikaner</p>
    </div>
  `;

  return sendTransactionalEmail({
    toEmail: opts.toEmail,
    toName: opts.coordinatorName,
    subject,
    html,
    text,
    replyTo: opts.replyTo,
  });
}

export async function sendSchoolStatusEmail(opts: {
  origin: string;
  toEmail: string;
  coordinatorName: string;
  schoolName: string;
  schoolCode: string;
  status: 'approved' | 'rejected';
  reason?: string;
  replyTo?: string;
}) {
  const loginUrl = `${opts.origin}/en/login`;
  const isApproved = opts.status === 'approved';
  const subject = isApproved
    ? `RES CLF 2026 — School Approved (${opts.schoolCode})`
    : `RES CLF 2026 — Registration Update (${opts.schoolCode})`;

  const text = isApproved
    ? [
        `Dear ${opts.coordinatorName || 'Coordinator'},`,
        '',
        `Your school ${opts.schoolName} (${opts.schoolCode}) has been APPROVED for RES CLF 2026!`,
        '',
        `You can now sign in to the School Coordinator Portal using your School ID (${opts.schoolCode}) and your registered Email or Mobile (no password required):`,
        loginUrl,
        '',
        'Regards,',
        'RES CLF 2026 Organising Committee',
      ].join('\n')
    : [
        `Dear ${opts.coordinatorName || 'Coordinator'},`,
        '',
        `Update regarding your registration for ${opts.schoolName} (${opts.schoolCode}): status is now ${opts.status}.`,
        opts.reason ? `Note: ${opts.reason}` : '',
        '',
        'Regards,',
        'RES CLF 2026 Organising Committee',
      ]
        .filter(Boolean)
        .join('\n');

  const html = isApproved
    ? `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#111827;line-height:1.6;">
        <h2 style="color:#14532d;margin-bottom:8px;">RES CLF 2026 — School Approved</h2>
        <p>Dear ${opts.coordinatorName || 'Coordinator'},</p>
        <p>Your school <strong>${opts.schoolName}</strong> (<strong>${opts.schoolCode}</strong>) has been <strong>approved</strong> for RES CLF 2026!</p>
        <p>Sign in to the School Coordinator Portal using your <strong>School ID (${opts.schoolCode})</strong> and registered <strong>Email or Mobile</strong> (no password required) to register students or upload your student Excel sheet.</p>
        <p><a href="${loginUrl}" style="display:inline-block;background:#14532d;color:#ffffff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:700;">Open School Portal</a></p>
      </div>
    `
    : `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#111827;line-height:1.6;">
        <h2 style="color:#991b1b;margin-bottom:8px;">RES CLF 2026 — Registration Update</h2>
        <p>Dear ${opts.coordinatorName || 'Coordinator'},</p>
        <p>Registration status for <strong>${opts.schoolName}</strong> (${opts.schoolCode}): <strong>${opts.status}</strong>.</p>
        ${opts.reason ? `<p><strong>Note:</strong> ${opts.reason}</p>` : ''}
      </div>
    `;

  return sendTransactionalEmail({
    toEmail: opts.toEmail,
    toName: opts.coordinatorName,
    subject,
    html,
    text,
    replyTo: opts.replyTo,
  });
}
