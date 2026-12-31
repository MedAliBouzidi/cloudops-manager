'use client';

import { useActionState } from 'react';
import type { ActionState } from '@/generics/types/action-state';

type Props = {
    action: (state: ActionState, form: FormData) => Promise<ActionState>;
    onSuccess?: () => void;
    confirmMessage?: string;
    children: React.ReactNode;
};

export function ActionForm({ action, onSuccess, confirmMessage, children }: Props) {
    const [state, formAction, pending] = useActionState<ActionState, FormData>(async (previous, form) => {
        const result = await action(previous, form);
        if (!result.error) onSuccess?.();
        return result;
    }, {});

    return (
        <form
            action={formAction}
            onSubmit={(e) => {
                if (confirmMessage && !window.confirm(confirmMessage)) e.preventDefault();
            }}
        >
            <fieldset disabled={pending} className="flex flex-wrap items-center gap-2 disabled:opacity-60">
                {children}
                {state.error && <p role="alert" className="text-xs text-bad">{state.error}</p>}
            </fieldset>
        </form>
    );
}