'use client';

import { useState } from 'react';
import { ActionForm } from '@/components/ui/ActionForm';
import { Button } from '@/components/ui/Button';
import { createUser } from '../actions';

const field = 'rounded-md border border-line bg-surface px-3 py-2 text-[13px]';

export function NewUser() {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex flex-col items-end gap-3">
            <Button onClick={() => setOpen(!open)}>{open ? 'Cancel' : 'Create user'}</Button>
            {open && (
                <ActionForm action={createUser} onSuccess={() => setOpen(false)}>
                    <input
                        name="fullName"
                        required
                        placeholder="Full name"
                        aria-label="Full name"
                        className={field} />
                    <input
                        name="email"
                        type="email"
                        required
                        placeholder="Email"
                        aria-label="Email"
                        className={field} />
                    <input
                        name="password"
                        type="password"
                        required minLength={6}
                        autoComplete="new-password"
                        placeholder="Temporary password"
                        aria-label="Temporary password"
                        className={field} />
                    <Button>Create</Button>
                </ActionForm>
            )}
        </div>
    );
}