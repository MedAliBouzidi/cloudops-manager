'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect, unstable_rethrow } from 'next/navigation';
import type { ActionState } from '@/generics/types/action-state';
import { api } from '@/lib/api-client';
import { AUTH_COOKIE, readSession } from '@/proxy';

async function updateSelf(body: object, error: string): Promise<ActionState> {
    const session = readSession((await cookies()).get(AUTH_COOKIE)?.value);
    if (!session) redirect('/login');
    try {
        await api(`/user/${session.id}`, 'PATCH', body);
    } catch (e) {
        unstable_rethrow(e);
        return { error };
    }
    revalidatePath('/profile');
    return {};
}

export async function updateInfo(_state: ActionState, form: FormData) {
    return updateSelf(
        {
            fullName: form.get('fullName'),
            email: form.get('email')
        },
        'Could not save. The email may already be used.',
    );
}

export async function changePassword(_state: ActionState, form: FormData) {
    const password = String(form.get('password'));
    const newPassword = String(form.get('newPassword'));
    if (newPassword !== form.get('confirmPassword')) return { error: 'The new passwords do not match.' };
    return updateSelf({ password, newPassword }, 'Could not change the password. Check your current one.');
}