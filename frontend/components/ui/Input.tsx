import type { ComponentProps } from 'react';

type InputProps = ComponentProps<'input'> & { label: string };

export function Input({ label, ...props }: InputProps) {
    return (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
            {label}
            <input
                className="rounded-md border border-line 
                bg-surface px-3 py-2.5 font-normal 
                placeholder:text-muted focus:border-accent 
                focus:outline-2 focus:outline-accent"
                {...props}
            />
        </label>
    );
}