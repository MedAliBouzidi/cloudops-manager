import type { Paginated } from '@/generics/types/paginated';
import type { AlertRule, Application, Metric, Server } from './types';
import { api } from '@/lib/api-client';

export async function getMonitoring(id: string, canSeeRules: boolean) {
    const [server, metrics, applications, rules] = await Promise.all([
        api<Server>(`/server/${id}`),
        api<Paginated<Metric>>(`/server/${id}/metric?limit=100`),
        api<Paginated<Application>>(`/server/${id}/application?limit=100`),
        // the backend allows only Admin and DevOps to read rules
        canSeeRules ? api<Paginated<AlertRule>>(`/server/${id}/alert-rule?limit=100`) : null,
    ]);

    return {
        server,
        metrics: [...metrics.data].reverse(), // API sends newest first
        applications: applications.data,
        rules: rules?.data ?? [],
    };
}