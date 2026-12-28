'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/features/auth/logout';

const links = [
    ['/dashboard', 'Dashboard'],
    ['/projects', 'Projects'],
    ['/servers', 'Servers'],
    ['/applications', 'Applications'],
    ['/alerts', 'Alerts'],
    ['/users', 'Users & teams'],
];

export function Sidebar({ fullName, role }: { fullName: string; role: string }) {
    const pathname = usePathname();

    return (
        <aside className="flex w-56 shrink-0 flex-col gap-1 bg-ink px-4 py-6">
            <p className="mb-6 text-[17px] font-semibold text-surface">CloudOps Manager</p>
            {links
                .filter(([href]) => href !== '/users' || role === 'ADMIN')
                .map(([href, label]) => (
                    <Link
                        key={href}
                        href={href}
                        className={`rounded-md px-3 py-2.5 text-sm font-medium 
                            ${pathname.startsWith(href)
                                ? 'bg-accent text-surface'
                                : 'text-nav-muted hover:text-surface'
                            }`}>
                        {label}
                    </Link>
                ))}
            <div className="mt-6 px-3 text-xs text-nav-muted">
                <p className="truncate text-[13px] font-medium text-surface">{fullName}</p>
                <div className="flex items-center gap-2">
                    <p>{role}</p> -
                    <Link href="/profile" className="hover:text-surface">Profile</Link> -
                    <button onClick={() => logout()} className="cursor-pointer hover:text-surface">Sign out</button>
                </div>

            </div>
        </aside>
    );
}