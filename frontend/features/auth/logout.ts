'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AUTH_COOKIE } from '@/proxy';

export async function logout() {
    (await cookies()).delete(AUTH_COOKIE);
    redirect('/login');
}