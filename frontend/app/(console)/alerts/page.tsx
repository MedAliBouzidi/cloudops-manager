import { cookies } from 'next/headers';
import Link from 'next/link';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { AlertHistory } from '@/features/alerts/components/AlertHistory';
import { RuleList } from '@/features/alerts/components/RuleList';
import type { Alert, AlertRule, ServerOption } from '@/features/alerts/types';
import { UserRole } from '@/generics/enums';
import type { Paginated } from '@/generics/types/paginated';
import { api } from '@/lib/api-client';
import { AUTH_COOKIE, readSession } from '@/proxy';
import { NewRule } from '@/features/alerts/components/NewRule';

const PAGE_SIZE = 20;
const card = 'rounded-lg border border-line bg-surface p-5';

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const role = readSession((await cookies()).get(AUTH_COOKIE)?.value)?.role;
  const canAct = role === UserRole.ADMIN || role === UserRole.DEVOPS;

  const [alerts, rules, servers] = await Promise.all([
    api<Paginated<Alert>>(`/alert?page=${page}&limit=${PAGE_SIZE}`),
    canAct ? api<Paginated<AlertRule>>('/alert-rule?limit=100') : null,
    canAct ? api<Paginated<ServerOption>>('/server?limit=100') : null,
  ]);
  const pages = Math.max(1, Math.ceil(alerts.meta.totalItems / PAGE_SIZE));

  return (
    <>
      <AutoRefresh seconds={10} />
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-[26px] font-semibold">Alerts</h1>
        {servers && <NewRule servers={servers.data} />}
      </header>

      <section className={card}>
        <h2 className="mb-3 text-[15px] font-semibold">Incident history</h2>
        <AlertHistory alerts={alerts.data} canAct={canAct} />
        <div className="mt-3 flex items-center justify-center gap-3 text-[13px] text-muted">
          {page > 1 && <Link href={`/alerts?page=${page - 1}`} className="text-accent">Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={`/alerts?page=${page + 1}`} className="text-accent">Next</Link>}
        </div>
      </section>

      {rules && (
        <section className={card}>
          <h2 className="mb-3 text-[15px] font-semibold">Threshold rules</h2>
          <RuleList rules={rules.data} />
        </section>
      )}
    </>
  );
}