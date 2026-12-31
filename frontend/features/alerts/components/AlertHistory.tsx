import { Badge } from '@/components/ui/Badge';
import { AlertSeverity, AlertStatus } from '@/generics/enums';
import { setAlertStatus } from '../actions';
import type { Alert } from '../types';
import { ActionForm } from '@/components/ui/ActionForm';

const statusTone = {
    [AlertStatus.PENDING]: 'bad',
    [AlertStatus.ACKNOWLEDGED]: 'warn',
    [AlertStatus.RESOLVED]: 'ok',
} as const;

const link = 'cursor-pointer hover:text-accent';

export function AlertHistory({ alerts, canAct }: { alerts: Alert[]; canAct: boolean }) {
    if (!alerts.length) return <p className="text-sm text-muted">No incidents yet.</p>;

    return (
        <table className="w-full table-fixed text-left text-[13px]">
            <thead className="text-xs text-muted">
                <tr>{['Alert', 'Server', 'Severity', 'Status', canAct ? 'Action' : 'Raised'].map((h) => <th key={h} className="py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
                {alerts.map((alert) => (
                    <tr key={alert.id} className="h-[60px] border-t border-line">
                        <td className="pr-3">{alert.message}</td>
                        <td>{alert.alertRule?.server?.name ?? '–'}</td>
                        <td>
                            <Badge tone={alert.severity === AlertSeverity.HIGH || alert.severity === AlertSeverity.CRITICAL ? 'bad' : 'warn'}>
                                {alert.severity}
                            </Badge>
                        </td>
                        <td><Badge tone={statusTone[alert.status]}>{alert.status}</Badge></td>
                        <td>
                            {!canAct ? (
                                new Date(alert.createdAt).toLocaleString('en-GB', { timeZone: 'Africa/Tunis' })
                            ) : alert.status === AlertStatus.RESOLVED ? (
                                '–'
                            ) : (
                                <div className="flex items-center gap-1">
                                    {alert.status === AlertStatus.PENDING && (
                                        <>
                                            <ActionForm action={setAlertStatus.bind(null, alert.id, AlertStatus.ACKNOWLEDGED)}>
                                                <button className={link}>Acknowledge</button>
                                            </ActionForm>
                                            <span>·</span>
                                        </>
                                    )}
                                    <ActionForm action={setAlertStatus.bind(null, alert.id, AlertStatus.RESOLVED)}>
                                        <button className={link}>Resolve</button>
                                    </ActionForm>
                                </div>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
