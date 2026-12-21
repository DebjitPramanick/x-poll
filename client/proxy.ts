import { getUserFromRequest } from '@/lib/auth';
import { getMatchedRoute } from '@/lib/routes';
import { NextRequest, NextResponse } from 'next/server';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  try {
    const { user, cookies } = await getUserFromRequest(request);
    const requestHeaders = new Headers(request.headers);

    if (cookies.length > 0) {
      requestHeaders.set(
        'cookie',
        mergeCookieHeader(request.headers.get('cookie') ?? '', cookies),
      );
    }

    let response: NextResponse;

    if (pathname === '/login') {
      if (user) {
        response = NextResponse.redirect(new URL('/app', request.url));
      } else {
        response = NextResponse.next({ request: { headers: requestHeaders } });
      }
    } else if (!user) {
      response = NextResponse.redirect(new URL('/login', request.url));
    } else {
      const route = getMatchedRoute(pathname);

      if (route && !route.roles.includes(user.role)) {
        response = NextResponse.redirect(new URL('/app', request.url));
      } else {
        response = NextResponse.next({
          request: { headers: requestHeaders },
        });
      }
    }

    for (const cookie of cookies) {
      response.headers.append('set-cookie', cookie);
    }

    return response;
  } catch {
    return new NextResponse('Authentication service unavailable', {
      status: 503,
    });
  }
}

export const config = {
  matcher: ['/app/:path*', '/login/:path*'],
};

function mergeCookieHeader(cookieHeader: string, setCookies: string[]): string {
  const cookies = new Map<string, string>();

  for (const cookie of cookieHeader.split(';')) {
    const separatorIndex = cookie.indexOf('=');
    if (separatorIndex < 0) continue;

    const name = cookie.slice(0, separatorIndex).trim();
    const value = cookie.slice(separatorIndex + 1).trim();
    if (name) cookies.set(name, value);
  }

  for (const setCookie of setCookies) {
    const cookiePair = setCookie.split(';', 1)[0];
    const separatorIndex = cookiePair.indexOf('=');
    if (separatorIndex < 0) continue;

    const name = cookiePair.slice(0, separatorIndex).trim();
    const value = cookiePair.slice(separatorIndex + 1).trim();
    if (name) cookies.set(name, value);
  }

  return [...cookies].map(([name, value]) => `${name}=${value}`).join('; ');
}
