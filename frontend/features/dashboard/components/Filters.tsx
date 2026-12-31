'use client';

import Form from 'next/form';
import { EnvironmentType } from '@/generics/enums';
import type { DashboardFilters } from '../types';

const field = 'rounded-md border border-line bg-surface px-3 py-2 text-[13px]';

type Props = { projects: { id: number; name: string }[]; values: DashboardFilters };

export function Filters({ projects, values }: Props) {
    return (
        <Form action="/dashboard" onChange={(e) => e.currentTarget.requestSubmit()} className="flex flex-wrap gap-2">
            <select name="projectId" aria-label="Project" defaultValue={values.projectId ?? ''} className={field}>
                <option value="">All projects</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select name="environment" aria-label="Environment" defaultValue={values.environment ?? ''} className={field}>
                <option value="">All environments</option>
                {Object.values(EnvironmentType).map((e) => <option key={e}>{e}</option>)}
            </select>
            <select name="hours" aria-label="Alert time range" defaultValue={values.hours ?? ''} className={field}>
                <option value="">All alerts</option>
                <option value="1">Alerts: last hour</option>
                <option value="24">Alerts: last 24 hours</option>
                <option value="168">Alerts: last 7 days</option>
            </select>
        </Form>
    );
}