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
      return new Response(null, {
        status: 302,
        headers: {
          Location: `/login?next=${encodeURIComponent(pathname + context.url.search)}`,
          'Cache-Control': 'no-store',
        },
      });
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

  const isPrivateRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/school-portal') ||
    pathname.startsWith('/gate-scanner') ||
    pathname.startsWith('/_emdash') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api/') ||
    pathname === '/login';

  const cookieHeader = context.request.headers.get('cookie') || '';
  const hasStaffSession = cookieHeader.includes('res_clf_staff') || cookieHeader.includes('better-auth');
  const isCacheablePublicGet =
    context.request.method === 'GET' &&
    !isPrivateRoute &&
    !hasStaffSession &&
    langParam !== 'en' &&
    langParam !== 'hi';

  const langMatch = cookieHeader.match(/(?:^|;\s*)res_clf_lang=(en|hi)/);
  const effectiveLang = langMatch ? langMatch[1] : 'en';

  let edgeCache: Cache | null = null;
  let cacheKey: Request | null = null;
  if (isCacheablePublicGet) {
    try {
      const cacheStorage = (globalThis as any).caches;
      if (cacheStorage?.default) {
        edgeCache = cacheStorage.default as Cache;
        const cacheUrl = new URL(context.url.toString());
        cacheUrl.searchParams.set('__lang', effectiveLang);
        cacheKey = new Request(cacheUrl.toString(), { method: 'GET' });
        const cached = await edgeCache.match(cacheKey);
        if (cached) {
          return cached;
        }
      }
    } catch {
      edgeCache = null;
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
      headers.set('Cache-Control', 'no-store');
      return new Response(html, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store');
    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  if (isPrivateRoute || hasStaffSession) {
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  if (isCacheablePublicGet && response.status === 200) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      const headers = new Headers(response.headers);
      headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
      const cachedResponse = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
      if (edgeCache && cacheKey) {
        try {
          const cfCtx = (context.locals as any)?.cfContext;
          const putPromise = edgeCache.put(cacheKey, cachedResponse.clone()).catch(() => {});
          if (typeof cfCtx?.waitUntil === 'function') {
            cfCtx.waitUntil(putPromise);
          }
        } catch {
          // ignore cache write failures
        }
      }
      return cachedResponse;
    }
  }

  return response;
});
