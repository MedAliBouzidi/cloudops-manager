import { cookies } from 'next/headers';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { AlertHistory } from '@/features/alerts/components/AlertHistory';
import { RuleList } from '@/features/alerts/components/RuleList';
import type { Alert, AlertRule, ServerOption } from '@/features/alerts/types';
import { UserRole } from '@/generics/enums';
import type { Paginated } from '@/generics/types/paginated';
import { api } from '@/lib/api-client';
import { AUTH_COOKIE, readSession } from '@/proxy';
import { NewRule } from '@/features/alerts/components/NewRule';
import { Paginator } from '@/components/ui/Paginator';
import { pageCount, toPage } from '@/lib/pagination';

const PAGE_SIZE = 10;
const card = 'rounded-lg border border-line bg-surface p-5';

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ page?: string; rulesPage?: string }> }) {
  const role = readSession((await cookies()).get(AUTH_COOKIE)?.value)?.role;

  const params = await searchParams;
  const page = toPage(params.page);
  const rulesPage = toPage(params.rulesPage);

  const canAct = role === UserRole.ADMIN || role === UserRole.DEVOPS;

  const [alerts, rules, servers] = await Promise.all([
    api<Paginated<Alert>>(`/alert?page=${page}&limit=${PAGE_SIZE}`),
    canAct ? api<Paginated<AlertRule>>(`/alert-rule?page=${rulesPage}&limit=${PAGE_SIZE}`) : null,
    canAct ? api<Paginated<ServerOption>>('/server?limit=100') : null,
  ]);
  const pages = pageCount(alerts.meta.totalItems, PAGE_SIZE)
  const rulesPages = rules ? pageCount(rules.meta.totalItems, PAGE_SIZE) : 0;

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
        <Paginator page={page} pages={pages} path="/alerts" params={params} />
      </section>

      {rules && (
        <section className={card}>
          <h2 className="mb-3 text-[15px] font-semibold">Threshold rules</h2>
          <RuleList rules={rules.data} />
          <Paginator
            page={rulesPage}
            pages={rulesPages}
            path="/alerts"
            params={params}
            param="rulesPage" />
        </section>
      )}
    </>
  );
}