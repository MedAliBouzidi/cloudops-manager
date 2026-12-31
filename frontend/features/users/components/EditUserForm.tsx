'use client';

import { useState } from 'react';
import { ActionForm } from '@/components/ui/ActionForm';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { updateUser } from '../actions';
import type { User } from '../types';

export function EditUserForm({ user }: { user: User }) {
    const [saved, setSaved] = useState(false);

    return (
        <div onChange={() => setSaved(false)}>
            <ActionForm action={updateUser.bind(null, user.id)} onSuccess={() => setSaved(true)}>
                <div className="flex w-full max-w-md flex-col gap-4">
                    <Input
                        label="Full name"
                        name="fullName"
                        defaultValue={user.fullName}
                        required />
                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        defaultValue={user.email}
                        required />
                    <Input
                        label="New password"
                        name="newPassword"
                        type="password"
                        minLength={6}
                        autoComplete="new-password"
                        placeholder="Leave empty to keep the current one" />
                    <Input
                        label="Confirm new password"
                        name="confirmPassword"
                        type="password"
                        minLength={6}
                        autoComplete="new-password"
                        placeholder="Leave empty to keep the current one" />
                    <Button className="self-start">Save changes</Button>
                    {saved && <p role="status" className="text-sm text-ok">Saved.</p>}
                </div>
            </ActionForm>
        </div>
    );
}