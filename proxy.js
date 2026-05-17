import { auth } from './lib/auth';
import { NextResponse } from 'next/server';

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  const isLoginPage = pathname === '/admin/login';
  const isAuthApi = pathname.startsWith('/api/auth');

  if (isLoginPage || isAuthApi) return NextResponse.next();

  const session = await auth();
  if (!session) {
    const loginUrl = new URL('/admin/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
