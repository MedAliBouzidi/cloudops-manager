'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { MetricType } from '@/generics/enums';
import { createRule } from '../actions';
import type { ServerOption } from '../types';
import { ActionForm } from '@/components/ui/ActionForm';
import { field, SeveritySelect, ThresholdInput } from './RuleFields';

export function NewRule({ servers }: { servers: ServerOption[] }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex flex-col items-end gap-3">
            <Button onClick={() => setOpen(!open)} disabled={!servers.length}>{open ? 'Cancel' : 'New rule'}</Button>
            {open && (
                <ActionForm action={createRule} onSuccess={() => setOpen(false)}>
                    <select name="serverId" aria-label="Server" className={field}>
                        {servers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <select name="metricType" aria-label="Metric" className={field}>
                        {Object.values(MetricType).map((m) => <option key={m}>{m}</option>)}
                    </select>
                    <ThresholdInput value={90} />
                    <SeveritySelect />
                    <Button>Add rule</Button>
                </ActionForm>
            )}
        </div>
    );
}