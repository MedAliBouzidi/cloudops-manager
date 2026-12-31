'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { AlertSeverity, MetricType } from '@/generics/enums';
import { deleteRule, updateRule } from '../actions';
import type { AlertRule } from '../types';
import { ActionForm } from '@/components/ui/ActionForm';
import { SeveritySelect, ThresholdInput } from './RuleFields';

const link = 'cursor-pointer hover:text-accent';

export function RuleList({ rules }: { rules: AlertRule[] }) {
    const [editing, setEditing] = useState<number | null>(null);

    if (!rules.length) return <p className="text-sm text-muted">No rules yet.</p>;

    return (
        <table className="w-full table-fixed text-left text-[13px]">
            <thead className="text-xs text-muted">
                <tr className="border-b border-line">
                    {['Server', 'Metric', 'Threshold', 'Severity', 'Action'].map((h) => <th key={h} className="py-3 font-medium">{h}</th>)}
                </tr>
            </thead>
            <tbody>
                {rules.map((rule) => (
                    <tr key={rule.id} className="h-[60px] border-b border-line">
                        <td>{rule.server?.name ?? 'Deleted server'}</td>
                        <td>{rule.metricType}</td>
                        {editing === rule.id ? (
                            <td colSpan={3}>
                                <ActionForm action={updateRule.bind(null, rule.id)} onSuccess={() => setEditing(null)}>
                                    <ThresholdInput value={rule.threshold} metric={rule.metricType} />
                                    <SeveritySelect value={rule.severity} />
                                    <button className={`${link} font-medium`}>Save</button>
                                    <button type="button" onClick={() => setEditing(null)} className={link}>Cancel</button>
                                </ActionForm>
                            </td>
                        ) : (
                            <>
                                <td>{rule.metricType === MetricType.IS_UP ? '–' : `${rule.threshold}%`}</td>
                                <td>
                                    <Badge tone={rule.severity === AlertSeverity.HIGH || rule.severity === AlertSeverity.CRITICAL ? 'bad' : 'warn'}>
                                        {rule.severity}
                                    </Badge>
                                </td>
                                <td>
                                    <div className="flex items-center gap-1">
                                        <button type="button" onClick={() => setEditing(rule.id)} className={link}>Edit</button>
                                        <span>·</span>
                                        <ActionForm action={deleteRule.bind(null, rule.id)} confirmMessage="Delete this rule? Its incident history is deleted too.">
                                            <button className={link}>Delete</button>
                                        </ActionForm>
                                    </div>
                                </td>
                            </>
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}