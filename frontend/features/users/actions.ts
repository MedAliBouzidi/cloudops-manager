'use server';

import { revalidatePath } from 'next/cache';
import { redirect, unstable_rethrow } from 'next/navigation';
import type { ActionState } from '@/generics/types/action-state';
import { api } from '@/lib/api-client';

async function mutate(path: string, method: string, error: string, body?: unknown): Promise<ActionState> {
    try {
        await api(path, method, body);
    } catch (e) {
        unstable_rethrow(e);
        return { error };
    }
    revalidatePath('/users');
    return {};
}

export async function createUser(_state: ActionState, form: FormData) {
    return mutate('/user', 'POST', 'Could not create the user. The email may already be used.', {
        fullName: form.get('fullName'),
        email: form.get('email'),
        password: form.get('password'),
    });
}

export async function updateUser(id: number, _state: ActionState, form: FormData) {
    const newPassword = String(form.get('password') ?? '');
    const confirmPassword = String(form.get('confirmPassword') ?? '');
    const result = await mutate(`/user/${id}`, 'PATCH', 'Could not save. The email may already be used.', {
        fullName: form.get('fullName'),
        email: form.get('email'),
        ...(newPassword === confirmPassword && { password: newPassword, confirmPassword }),
    });
    if (!result.error) revalidatePath(`/users/${id}`);
    return result;
}

export async function updateRole(id: number, _state: ActionState, form: FormData) {
    return mutate(`/user/${id}/role`, 'PATCH', 'Could not change the role.', { role: form.get('role') });
}

export async function deleteUser(id: number) {
    return mutate(`/user/${id}`, 'DELETE', 'Could not delete the user.');
}

export async function deleteUserAndLeave(id: number) {
    const result = await deleteUser(id);
    if (result.error) return result;
    redirect('/users');
}

export async function assignTeam(userId: number, _state: ActionState, form: FormData) {
    const teamId = Number(form.get('teamId'));
    const result = await mutate(`/team/${teamId}/user/${userId}`, 'POST', 'Could not add the user to this team.');
    if (!result.error) revalidatePath(`/users/${userId}`);
    return result;
}

export async function removeFromTeam(userId: number, teamId: number) {
    const result = await mutate(`/team/${teamId}/user/${userId}`, 'DELETE', 'Could not remove the user from this team.');
    if (!result.error) revalidatePath(`/users/${userId}`);
    return result;
}