import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { ServerStatus } from '@/generics/enums';
import type { Dashboard } from '../types';

function Meter({ label, value }: { label: string; value: number | null }) {
    const color = value === null ? '' : value > 90 ? 'bg-bad' : value > 75 ? 'bg-warn' : 'bg-ok';

    return (
        <div>
            <p className="mb-1 text-[11px] text-muted">{label} {value === null ? '–' : `${value}%`}</p>
            <div className="h-1.5 rounded-full bg-line">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${value ?? 0}%` }} />
            </div>
        </div>
    );
}

export function ServerTile({ server }: { server: Dashboard['fleet'][number] }) {
    const tone = server.status === ServerStatus.UP ? 'ok' : server.status === ServerStatus.DOWN ? 'bad' : 'warn';

    return (
        <Link
            href={`/servers/${server.id}`}
            className="flex flex-col items-start gap-2 rounded-md border border-line p-3 hover:border-accent">
            <p className="text-[13px] font-medium">{server.name}</p>
            <Badge tone={tone}>{server.status}</Badge>
            <div className="flex w-full flex-col gap-2">
                <Meter label="CPU" value={server.cpu} />
                <Meter label="RAM" value={server.ram} />
            </div>
        </Link>
    );
}