import { NextRequest, NextResponse } from 'next/server';

const ROUTE_PERMISSIONS = [
  {
    pattern: /^\/create-poll(?:\/.*)?$/,
    roles: ['CREATOR', 'ADMIN'],
  },
  {
    pattern: /^\/my-polls(?:\/.*)?$/,
    roles: ['CREATOR', 'ADMIN'],
  },
  {
    pattern: /^\/polls\/[^/]+$/,
    roles: ['CREATOR', 'ADMIN', 'VIEWER'],
  },
  {
    pattern: /^\/admin(?:\/.*)?$/,
    roles: ['ADMIN'],
  },
];

// const API_URL = process.env.API_URL!;

// async function getCurrentUser() {
//   const cookieStore = await cookies();

//   const response = await fetch(`${API_URL}/auth/me`, {
//     headers: {
//       Cookie: cookieStore.toString(),
//     },
//     cache: 'no-store',
//   });

//   if (!response.ok) {
//     return null;
//   }

//   return response.json();
// }

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // const user = await getCurrentUser();

  // if (!user) {
  //   return NextResponse.redirect(new URL('/login', request.url));
  // }

  console.log('pathname', pathname);

  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*'],
};
