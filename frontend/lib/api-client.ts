import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { AUTH_COOKIE } from '@/proxy';

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const token = (await cookies()).get(AUTH_COOKIE)?.value;
    const res = await fetch(`${process.env.API_URL}${path}`, {
        method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store',
    });

    if (res.status === 401) redirect('/login');
    if (res.status === 404) notFound();
    if (!res.ok) throw new Error(`API ${res.status} on ${path}`);
    const text = await res.text();
    return (text ? JSON.parse(text) : null) as T;
}