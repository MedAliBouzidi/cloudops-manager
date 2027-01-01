import Link from 'next/link';

type Props = {
    page: number;
    pages: number;
    path: string;
    /** other query parameters to keep, such as filters */
    params?: Record<string, string | undefined>;
    /** query parameter that holds the page number */
    param?: string;
};

export function Paginator({ page, pages, path, params = {}, param = 'page' }: Props) {
    // stay visible past the last page (after a delete) so there is a way back
    if (pages <= 1 && page <= 1) return null;

    const href = (target: number) => {
        const query = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
        query.set(param, String(target));
        return `${path}?${query}`;
    };

    const item = (label: string, target: number, enabled: boolean) =>
        enabled ? (
            <Link
                href={href(target)}
                scroll={false}
                className="rounded-md border border-line px-3 py-1.5 text-ink hover:border-accent hover:text-accent">
                {label}
            </Link>
        ) : (
            <span aria-disabled="true" className="rounded-md border border-line px-3 py-1.5 opacity-40">{label}</span>
        );

    return (
        <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-end gap-2 text-[13px] text-muted">
            {item('« First', 1, page > 1)}
            {item('‹ Previous', Math.min(page - 1, pages), page > 1)}
            <span className="px-2">Page {page} of {pages}</span>
            {item('Next ›', page + 1, page < pages)}
            {item('Last »', pages, page < pages)}
        </nav>
    );
}