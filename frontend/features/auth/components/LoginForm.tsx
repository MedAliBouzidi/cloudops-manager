'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { login, type LoginState } from '../actions';

export function LoginForm() {
    const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

    return (
        <form action={action} className="flex w-full max-w-[400px] flex-col gap-4 rounded-lg border border-line bg-surface p-8 text-ink">
            <h2 className="text-[15px] font-semibold">Sign in</h2>
            <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                defaultValue={state.email}
                required />
            <Input
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                minLength={6}
                required />
            {state.error && (
                <p role="alert" className="rounded-md bg-bad-bg px-3 py-2 text-sm text-bad">{state.error}</p>
            )}
            <Button type="submit" disabled={pending} className="self-start">
                {pending ? 'Signing in…' : 'Sign in'}
            </Button>
            <p className="text-[13px] text-muted">
                No account? <Link href="/register" className="font-medium text-accent hover:underline">Create one</Link>
            </p>
        </form>
    );
}