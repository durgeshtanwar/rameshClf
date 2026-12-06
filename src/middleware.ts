import { defineMiddleware } from 'astro:middleware';
import { getStaffContext } from './lib/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, origin, searchParams } = context.url;
  const langParam = searchParams.get('lang');

  if (pathname === '/admin' || pathname === '/admin/') {
    return context.redirect('/_emdash/admin', 302);
  }

  // RBAC Route Guards for Operations Pages & APIs
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/school-portal') ||
    pathname.startsWith('/gate-scanner') ||
    pathname.startsWith('/_emdash/admin')
  ) {
    const staff = await getStaffContext(context.request, origin);
    if (!staff) {
      return context.redirect(`/login?next=${encodeURIComponent(pathname + context.url.search)}`, 302);
    }
    if (pathname.startsWith('/_emdash/admin') && staff.role !== 'super_admin') {
      return new Response('Forbidden: Super Admin only', { status: 403 });
    }
    if (pathname.startsWith('/dashboard') && !['super_admin', 'programme_admin'].includes(staff.role)) {
      return context.redirect(staff.role === 'school_coordinator' ? '/school-portal' : '/gate-scanner', 302);
    }
    if (pathname.startsWith('/school-portal') && !['school_coordinator', 'super_admin'].includes(staff.role)) {
      return new Response('Forbidden: School Coordinator only', { status: 403 });
    }
    if (pathname.startsWith('/gate-scanner') && !['checkin_staff', 'programme_admin', 'super_admin'].includes(staff.role)) {
      return new Response('Forbidden: Check-in Staff only', { status: 403 });
    }
  }

  if (pathname.startsWith('/api/ops/')) {
    const staff = await getStaffContext(context.request, origin);
    if (!staff) {
      return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
  }

  const response = await next();

  if (langParam === 'en' || langParam === 'hi') {
    const headers = new Headers(response.headers);
    headers.append('Set-Cookie', `res_clf_lang=${langParam}; Path=/; Max-Age=31536000; SameSite=Lax`);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  if (
    pathname.startsWith('/_emdash/admin') &&
    response.headers.get('content-type')?.includes('text/html')
  ) {
    let html = await response.text();
    let modified = false;

    if (/<title>[\s\S]*?<\/title>/i.test(html)) {
      html = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>Tectrom CMS — RES CLF 2026</title>');
      modified = true;
    }

    if (html.includes('</head>')) {
      html = html.replace(
        '</head>',
        [
          '<meta name="theme-color" content="#1D4ED8" />',
          '<link rel="stylesheet" href="/tectrom-admin.css" />',
          '</head>',
        ].join('\n')
      );
      modified = true;
    }

    if (html.includes('</body>')) {
      html = html.replace('</body>', '<script src="/tectrom-admin.js" defer></script>\n</body>');
      modified = true;
    }

    if (modified) {
      const headers = new Headers(response.headers);
      headers.delete('content-length');
      return new Response(html, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    return new Response(html, response);
  }

  return response;
});
