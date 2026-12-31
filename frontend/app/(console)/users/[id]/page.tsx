import { cookies } from 'next/headers';
import Link from 'next/link';
import { ActionForm } from '@/components/ui/ActionForm';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { deleteUserAndLeave } from '@/features/users/actions';
import { EditUserForm } from '@/features/users/components/EditUserForm';
import { UserTeams } from '@/features/users/components/UserTeams';
import type { User } from '@/features/users/types';
import { UserRole } from '@/generics/enums';
import type { Paginated } from '@/generics/types/paginated';
import { api } from '@/lib/api-client';
import { AUTH_COOKIE, readSession } from '@/proxy';
import { notFound } from 'next/navigation';

const card = 'rounded-lg border border-line bg-surface p-5';

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!/^\d+$/.test(id)) notFound();

    const session = readSession((await cookies()).get(AUTH_COOKIE)?.value);
    const [user, teams, allTeams] = await Promise.all([
        api<User>(`/user/${id}`),
        api<User['teams']>(`/user/${id}/team`),
        api<Paginated<User['teams'][number]>>('/team?limit=100'),
    ]);
    const roleTone = {
        [UserRole.ADMIN]: 'ok',
        [UserRole.DEVOPS]: 'warn',
        [UserRole.VIEWER]: 'bad',
    } satisfies Record<UserRole, 'ok' | 'warn' | 'bad'>;

    return (
        <>
            <Link href="/users" className="text-[13px] text-accent">← Back to users</Link>
            <header className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <h1 className="text-[26px] font-semibold">{user.fullName}</h1>
                    <Badge tone={roleTone[user.role as UserRole]}>{user.role}</Badge>
                </div>
                {user.id !== session?.id && (
                    <ActionForm action={deleteUserAndLeave.bind(null, user.id)} confirmMessage={`Delete ${user.fullName}?`}>
                        <Button className="bg-bad!">Delete user</Button>
                    </ActionForm>
                )}
            </header>

            <section className={card}>
                <h2 className="mb-3 text-[15px] font-semibold">Personal information</h2>
                <EditUserForm key={user.id} user={user} />
            </section>

            <section className={card}>
                <h2 className="mb-3 text-[15px] font-semibold">Teams</h2>
                <UserTeams userId={user.id} teams={teams} allTeams={allTeams.data} />
            </section>
        </>
    );
}