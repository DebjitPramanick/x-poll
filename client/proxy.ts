import { UserRole } from '@/features/users';
import { getUserFromRequest } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

const ROUTE_PERMISSIONS = [
  {
    pattern: '/app',
    roles: [UserRole.CREATOR, UserRole.ADMIN, UserRole.VIEWER],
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

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  try {
    const user = await getUserFromRequest(request);

    if (pathname === '/login') {
      if (user) {
        return NextResponse.redirect(new URL('/app', request.url));
      }

      return NextResponse.next();
    }

    // Protect application routes
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const route = ROUTE_PERMISSIONS.filter(
      (item) =>
        pathname === item.pattern || pathname.startsWith(`${item.pattern}/`),
    ).sort((first, second) => second.pattern.length - first.pattern.length)[0];

    if (route && !route.roles.includes(user.role)) {
      return NextResponse.redirect(new URL('/app', request.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.log('Outside', error);

    return new NextResponse('Authentication service unavailable', {
      status: 503,
    });
  }
}

export const config = {
  matcher: ['/app/:path*', '/login/:path*'],
};
