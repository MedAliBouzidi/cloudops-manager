import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { StatCard } from '@/components/ui/StatCard';
import { Filters } from '@/features/dashboard/components/Filters';
import { RecentAlerts } from '@/features/dashboard/components/RecentAlerts';
import { ServerTile } from '@/features/dashboard/components/ServerTile';
import type { Dashboard, DashboardFilters } from '@/features/dashboard/types';
import type { Paginated } from '@/generics/types/paginated';
import { api } from '@/lib/api-client';
import Link from 'next/link';

const PAGE_SIZE = 8;
const card = 'rounded-lg border border-line bg-surface p-5';

export default async function DashboardPage({ searchParams }: {
  searchParams: Promise<DashboardFilters & { page?: string }>
}) {
  const { page: pageParam, ...filters } = await searchParams;
  // drop empty values: the API rejects "projectId="
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();

  const [data, projects] = await Promise.all([
    api<Dashboard>(`/dashboard?${query}`),
    api<Paginated<{ id: number; name: string }>>('/project?limit=100'),
  ]);
  const { counts, servers, usage, alerts, fleet } = data;
  const pages = Math.max(1, Math.ceil(fleet.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(pageParam)) || 1));
  const visible = fleet.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pageHref = (n: number) => `/dashboard?${new URLSearchParams({ ...filters, page: String(n) })}`;
  const percent = (value: number | null) => (value === null ? '–' : `${value}%`);

  const alertHint = `${alerts.bySeverity.CRITICAL} critical · ${alerts.bySeverity.HIGH} high · ${alerts.bySeverity.MEDIUM} medium · ${alerts.bySeverity.LOW} low`

  return (
    <>
      <AutoRefresh seconds={5} />
      <h1 className="text-[26px] font-semibold">Dashboard</h1>
      <Filters projects={projects.data} values={filters} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Projects" value={String(counts.projects)} hint="In this view" />
        <StatCard label="Servers" value={String(counts.servers)}
          hint={`${servers.up} up · ${servers.down} down · ${servers.maintenance} maintenance`} />
        <StatCard label="Applications" value={String(counts.applications)}
          hint={`Average CPU ${percent(usage.avgCpu)} · RAM ${percent(usage.avgRam)}`} />
        <StatCard label="Active alerts" value={String(alerts.active)} alert={alerts.active > 0}
          hint={alertHint} />
      </div>

      <section className={card}>
        <h2 className="mb-3 text-[15px] font-semibold">Server load now</h2>
        {fleet.length === 0 ? (
          <p className="text-sm text-muted">No server matches these filters.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {visible.map((server) => <ServerTile key={server.id} server={server} />)}
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="Server pages" className="mt-3 flex items-center justify-center gap-3 text-[13px] text-muted">
            {page > 1 && <Link href={pageHref(page - 1)} scroll={false} className="text-accent">Previous</Link>}
            <span>Page {page} of {pages}</span>
            {page < pages && <Link href={pageHref(page + 1)} scroll={false} className="text-accent">Next</Link>}
          </nav>
        )}
      </section>

      <section className={card}>
        <h2 className="mb-3 text-[15px] font-semibold">Recent active alerts</h2>
        <RecentAlerts alerts={alerts.recent} />
      </section>
    </>
  );
}