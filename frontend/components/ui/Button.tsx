import type { ComponentProps } from 'react';

export function Button({ className = '', ...props }: ComponentProps<'button'>) {
    return (
        <button
            className={`rounded-md bg-accent px-4 
                py-2.5 text-sm font-medium text-surface 
                hover:opacity-90 focus-visible:outline-2 
                focus-visible:outline-offset-2 
                focus-visible:outline-accent disabled:opacity-60 ${className}`}
            {...props}
        />
    );
}