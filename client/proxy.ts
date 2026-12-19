import { UserRole } from '@/features/users';
import { NextRequest, NextResponse } from 'next/server';

const ROUTE_PERMISSIONS = [
  {
    pattern: '/app',
    roles: [UserRole.CREATOR, UserRole.ADMIN],
  },
  {
    pattern: '/app/create-poll',
    roles: [UserRole.CREATOR, UserRole.ADMIN],
  },
  {
    pattern: '/app/my-polls',
    roles: [UserRole.CREATOR, UserRole.ADMIN],
  },
  {
    pattern: '/app/polls',
    roles: [UserRole.CREATOR, UserRole.ADMIN, UserRole.VIEWER],
  },
  {
    pattern: '/app/admin',
    roles: [UserRole.ADMIN],
  },
];

const API_URL = process.env.API_URL!;

async function getUserFromRequest(request: NextRequest) {
  const cookie = request.headers.get('cookie');

  if (!cookie) {
    return null;
  }

  const response = await fetch(`${API_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Cookie: cookie,
    },
    cache: 'no-store',
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Authentication service failed: ${response.status}`);
  }

  return response.json();
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // try {
  //   const user = await getUserFromRequest(request);

  //   if (pathname === '/login') {
  //     if (user) {
  //       return NextResponse.redirect(new URL('/app', request.url));
  //     }

  //     return NextResponse.next();
  //   }

  //   // Protect application routes
  //   if (!user) {
  //     return NextResponse.redirect(new URL('/login', request.url));
  //   }

  //   const route = ROUTE_PERMISSIONS.find((item) =>
  //     pathname.startsWith(item.pattern),
  //   );

  //   if (route && !route.roles.includes(user.role)) {
  //     return NextResponse.redirect(new URL('/app', request.url));
  //   }

  //   return NextResponse.next();
  // } catch {
  //   return new NextResponse('Authentication service unavailable', {
  //     status: 503,
  //   });
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*', '/login/:path*'],
};
