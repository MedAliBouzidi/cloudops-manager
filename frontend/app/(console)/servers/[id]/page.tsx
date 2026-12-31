import { cookies } from 'next/headers';
import { Badge } from '@/components/ui/Badge';
import { getMonitoring } from '@/features/monitoring/api';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { StatCard } from '@/components/ui/StatCard';
import { UsageChart } from '@/features/monitoring/components/UsageChart';
import { ApplicationStatus, MetricType, ServerStatus, UserRole } from '@/generics/enums';
import { AUTH_COOKIE, readSession } from '@/proxy';
import { notFound } from 'next/navigation';

export default async function ServerMonitoringPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const role = readSession((await cookies()).get(AUTH_COOKIE)?.value)?.role;
  const { server, metrics, applications, rules } = await getMonitoring(id, role !== UserRole.VIEWER);

  const latest = metrics.at(-1);
  const limit = (type: MetricType) => {
    const thresholds = rules.filter((r) => r.metricType === type).map((r) => r.threshold);
    return thresholds.length ? Math.min(...thresholds) : undefined;
  };
  const cpuLimit = limit(MetricType.CPU_USAGE);
  const ramLimit = limit(MetricType.MEMORY_USAGE);
  const availability = metrics.length
    ? `${((metrics.filter((m) => m.isUp).length / metrics.length) * 100).toFixed(1)}%`
    : '–';

  return (
    <>
      <AutoRefresh seconds={5} />
      <header>
        <h1 className="text-[26px] font-semibold">{server.name}</h1>
        <p className="text-sm text-muted">
          {server.provider}, {server.region}. {server.cpu} vCPU, {server.ram} GB RAM, {server.storage} GB.{' '}
          {server.ip}. Project: {server.project?.name ?? 'none'}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="CPU" value={latest ? `${latest.cpuUsage}%` : '–'} hint="Latest measure"
          alert={!!latest && cpuLimit !== undefined && latest.cpuUsage > cpuLimit} />
        <StatCard label="RAM" value={latest ? `${latest.ramUsage}%` : '–'} hint="Latest measure"
          alert={!!latest && ramLimit !== undefined && latest.ramUsage > ramLimit} />
        <StatCard label="Availability" value={availability} hint={`Last ${metrics.length} measures`} />
        <StatCard label="Status" value={server.status} hint="From the server record"
          alert={server.status === ServerStatus.DOWN} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <UsageChart title="CPU usage" values={metrics.map((m) => m.cpuUsage)} threshold={cpuLimit} className="stroke-accent" />
        <UsageChart title="RAM usage" values={metrics.map((m) => m.ramUsage)} threshold={ramLimit} className="stroke-ink" />
      </div>

      <section className="rounded-lg border border-line bg-surface p-5">
        <h2 className="mb-3 text-[15px] font-semibold">Applications on this server</h2>
        {applications.length === 0 ? (
          <p className="text-sm text-muted">No application is declared on this server.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead className="text-xs text-muted">
              <tr>{['Name', 'Version', 'Environment', 'Status'].map((h) => <th key={h} className="py-2 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id} className="border-t border-line">
                  <td className="py-3">{app.name}</td>
                  <td>{app.version}</td>
                  <td>{app.environment?.name ?? '–'}</td>
                  <td>
                    <Badge tone={app.status === ApplicationStatus.RUNNING ? 'ok' : app.status === ApplicationStatus.FAILED ? 'bad' : 'warn'}>
                      {app.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}