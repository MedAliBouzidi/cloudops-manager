'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import type { AlertStatus } from '@/generics/enums';
import { api } from '@/lib/api-client';
import type { ActionState } from './types';

async function mutate(path: string, method: string, body?: unknown): Promise<ActionState> {
  try {
    await api(path, method, body);
  } catch (error) {
    unstable_rethrow(error); // let redirect() and notFound() through
    return { error: 'The action failed. Check the values and your role.' };
  }
  revalidatePath('/alerts');
  return {};
}

export async function setAlertStatus(id: number, status: AlertStatus) {
  return mutate(`/alert/${id}/status`, 'PATCH', { status });
}

export async function createRule(_state: ActionState, form: FormData) {
  return mutate(`/server/${Number(form.get('serverId'))}/alert-rule`, 'POST', {
    metricType: form.get('metricType'),
    threshold: Number(form.get('threshold')),
    severity: form.get('severity'),
  });
}

export async function updateRule(id: number, _state: ActionState, form: FormData) {
  return mutate(`/alert-rule/${id}`, 'PATCH', {
    threshold: Number(form.get('threshold')),
    severity: form.get('severity'),
  });
}

export async function deleteRule(id: number) {
  return mutate(`/alert-rule/${id}`, 'DELETE');
}