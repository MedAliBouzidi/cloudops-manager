import { Badge } from '@/components/ui/Badge';
import { AlertSeverity, AlertStatus } from '@/generics/enums';
import type { Dashboard } from '../types';

export function RecentAlerts({ alerts }: { alerts: Dashboard['alerts']['recent'] }) {
    if (!alerts.length) return <p className="text-sm text-muted">No active alerts.</p>;

    return (
        <table className="w-full table-fixed text-left text-[13px]">
            <thead className="text-xs text-muted">
                <tr>
                    {['Alert', 'Server', 'Severity', 'Status', 'Raised']
                        .map((h) => <th key={h} className="py-3 font-medium">{h}</th>)}
                </tr>
            </thead>
            <tbody>
                {alerts.map((alert) => (
                    <tr key={alert.id} className="h-[60px] border-t border-line">
                        <td className="pr-3">{alert.message}</td>
                        <td>{alert.serverName}</td>
                        <td>
                            <Badge tone={alert.severity === AlertSeverity.HIGH || alert.severity === AlertSeverity.CRITICAL ? 'bad' : 'warn'}>
                                {alert.severity}
                            </Badge>
                        </td>
                        <td><Badge tone={alert.status === AlertStatus.PENDING ? 'bad' : 'warn'}>{alert.status}</Badge></td>
                        <td>{new Date(alert.createdAt).toLocaleString('en-GB', { timeZone: 'Africa/Tunis' })}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}