'use client';

import { useState } from 'react';
import { ActionForm } from '@/components/ui/ActionForm';
import type { ActionState } from '@/generics/types/action-state';

type Props = {
    action: (state: ActionState, form: FormData) => Promise<ActionState>;
    success: string;
    children: React.ReactNode;
};

export function ProfileForm({ action, success, children }: Props) {
    const [saved, setSaved] = useState(false);

    return (
        <div onChange={() => setSaved(false)}>
            <ActionForm action={action} onSuccess={() => setSaved(true)}>
                <div className="flex w-full max-w-md flex-col gap-4">
                    {children}
                    {saved && <p role="status" className="text-sm text-ok">{success}</p>}
                </div>
            </ActionForm>
        </div>
    );
}