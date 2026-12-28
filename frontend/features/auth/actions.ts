'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AUTH_COOKIE } from '@/proxy';

export type LoginState = { error?: string; email?: string };

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
    const email = String(formData.get('email') ?? '');
    const password = String(formData.get('password') ?? '');

    let res: Response;
    try {
        res = await fetch(`${process.env.API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            cache: 'no-store',
        });
    } catch {
        return { email, error: 'Cannot reach the server. Try again in a moment.' };
    }

    if (!res.ok) {
        const error = res.status < 500 ? 'Wrong email or password.' : 'Server error. Try again.';
        return { email, error };
    }

    const { access_token } = await res.json();
    (await cookies()).set(AUTH_COOKIE, access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
    });
    redirect('/dashboard');
}