import { NextResponse, type NextRequest } from 'next/server';

export const AUTH_COOKIE = 'access_token';

const PUBLIC_ROUTES = ['/login'];
const ADMIN_ROUTES = ['/users'];

type Session = {
    id: number;
    fullName: string;
    email: string;
    role: 'ADMIN' | 'DEVOPS' | 'VIEWER';
    exp?: number
};

// No signature check: only for redirects. The NestJS guards protect the data.
export function readSession(token?: string): Session | null {
    if (!token) return null;
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const session = JSON.parse(atob(base64)) as Session;
        if (session.exp && session.exp * 1000 < Date.now()) return null;
        return session;
    } catch {
        return null;
    }
}

const matches = (path: string, routes: string[]) =>
    routes.some((route) => path === route || path.startsWith(`${route}/`));

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get(AUTH_COOKIE)?.value;
    const session = readSession(token);
    const redirect = (path: string) => NextResponse.redirect(new URL(path, request.url));

    if (matches(pathname, PUBLIC_ROUTES)) {
        return session ? redirect('/dashboard') : NextResponse.next();
    }
    if (!session) {
        const response = redirect('/login');
        if (token) response.cookies.delete(AUTH_COOKIE);
        return response;
    }
    if (pathname === '/') return redirect('/dashboard');
    if (matches(pathname, ADMIN_ROUTES) && session.role !== 'ADMIN') return redirect('/dashboard');

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
};