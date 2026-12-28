import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { AUTH_COOKIE, readSession } from '@/proxy';

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const session = readSession((await cookies()).get(AUTH_COOKIE)?.value);
  if (!session) redirect('/login');

  return (
    <div className="flex min-h-screen">
      <Sidebar fullName={session.fullName} role={session.role} />
      <main className="flex min-w-0 flex-1 flex-col gap-5 px-8 py-7">{children}</main>
    </div>
  );
}