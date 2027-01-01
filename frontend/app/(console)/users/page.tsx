import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NewUser } from '@/features/users/components/NewUser';
import { UserTable } from '@/features/users/components/UserTable';
import type { User } from '@/features/users/types';
import type { Paginated } from '@/generics/types/paginated';
import { api } from '@/lib/api-client';
import { AUTH_COOKIE, readSession } from '@/proxy';
import { Paginator } from '@/components/ui/Paginator';
import { pageCount, toPage } from '@/lib/pagination';

const PAGE_SIZE = 10;

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = toPage((await searchParams).page);
  const session = readSession((await cookies()).get(AUTH_COOKIE)?.value);
  if (!session) redirect('/login');

  const users = await api<Paginated<User>>(`/user?page=${page}&limit=${PAGE_SIZE}`);
  const pages = pageCount(users.meta.totalItems, PAGE_SIZE)

  return (
    <>
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-[26px] font-semibold">Users</h1>
        <NewUser />
      </header>

      <section className="rounded-lg border border-line bg-surface p-5">
        <UserTable users={users.data} currentUserId={session.id} />
        <Paginator page={page} pages={pages} path="/users" />
      </section>
    </>
  );
}