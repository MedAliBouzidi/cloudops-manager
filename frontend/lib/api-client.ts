import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { AUTH_COOKIE } from '@/proxy';

export async function api<T>(path: string): Promise<T> {
    const token = (await cookies()).get(AUTH_COOKIE)?.value;
    const res = await fetch(`${process.env.API_URL}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
    });

    if (res.status === 401) redirect('/login');
    if (res.status === 404) notFound();
    if (!res.ok) throw new Error(`API ${res.status} on ${path}`);

    return res.json();
}