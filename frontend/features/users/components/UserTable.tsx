'use client';

import { useState } from 'react';
import { ActionForm } from '@/components/ui/ActionForm';
import { Badge } from '@/components/ui/Badge';
import { UserRole } from '@/generics/enums';
import { deleteUser, updateRole } from '../actions';
import type { User } from '../types';
import Link from 'next/link';

const link = 'cursor-pointer hover:text-accent';

export function UserTable({ users, currentUserId }: { users: User[]; currentUserId: number }) {
    const [editing, setEditing] = useState<number | null>(null);

    const roleTone = {
        [UserRole.ADMIN]: 'ok',
        [UserRole.DEVOPS]: 'warn',
        [UserRole.VIEWER]: 'bad',
    } satisfies Record<UserRole, 'ok' | 'warn' | 'bad'>;

    return (
        <table className="w-full table-fixed text-left text-[13px]">
            <thead className="text-xs text-muted">
                <tr>
                    {['Full name', 'Email', 'Teams', 'Role', 'Action']
                        .map((h) => <th key={h} className="py-3 font-medium">{h}</th>)}
                </tr>
            </thead>
            <tbody>
                {users.map((user) => (
                    <tr key={user.id} className="h-[60px] border-t border-line">
                        <td>{user.fullName}</td>
                        <td className="truncate pr-3">{user.email}</td>
                        <td>{user.teams.map((team) => team.name).join(', ') || '–'}</td>
                        <td>
                            {editing === user.id ? (
                                <ActionForm action={updateRole.bind(null, user.id)} onSuccess={() => setEditing(null)}>
                                    <select
                                        name="role"
                                        aria-label="Role"
                                        defaultValue={user.role}
                                        className="rounded-md border border-line bg-surface px-2 py-1">
                                        {Object.values(UserRole).map((role) => <option key={role}>{role}</option>)}
                                    </select>
                                    <button className={`${link} font-medium`}>Save</button>
                                </ActionForm>
                            ) : (
                                <Badge tone={roleTone[user.role]}>{user.role}</Badge>
                            )}
                        </td>
                        <td>
                            {user.id === currentUserId ? (
                                <span className="text-muted">You</span>
                            ) : (
                                <div className="flex items-center gap-1">
                                    <Link href={`/users/${user.id}`} className={link}>View</Link>
                                    <span>·</span>
                                    <button type="button" onClick={() => setEditing(editing === user.id ? null : user.id)} className={link}>
                                        {editing === user.id ? 'Cancel' : 'Edit role'}
                                    </button>
                                    <span>·</span>
                                    <ActionForm action={deleteUser.bind(null, user.id)} confirmMessage={`Delete ${user.fullName}?`}>
                                        <button className={link}>Delete</button>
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