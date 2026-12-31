import Link from 'next/link';

export default function ServerNotFound() {
    return (
        <section className="flex flex-col items-start gap-3 rounded-lg border border-line bg-surface p-8">
            <h1 className="text-[26px] font-semibold">Server not found</h1>
            <p className="text-sm text-muted">This server doesn&apos;t exist or has been deleted.</p>
            <Link href="/servers" className="text-[13px] font-medium text-accent">← Back to servers</Link>
        </section>
    );
}