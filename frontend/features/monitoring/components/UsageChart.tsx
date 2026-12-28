type Props = { title: string; values: number[]; threshold?: number; className: string };

export function UsageChart({ title, values, threshold, className }: Props) {
    const step = 500 / Math.max(values.length - 1, 1);
    const y = (value: number) => 180 - value * 1.8;
    const points = values.map((value, i) => `${i * step},${y(value)}`).join(' ');

    return (
        <section className="rounded-lg border border-line bg-surface p-5">
            <h2 className="mb-3 text-[15px] font-semibold">{title}</h2>
            <svg viewBox="0 0 500 181" role="img" aria-label={`${title} over time`} className="w-full">
                {[0, 33, 66, 100].map((v) => (
                    <line key={v} x1="0" x2="500" y1={y(v)} y2={y(v)} className="stroke-line" />
                ))}
                {threshold !== undefined && (
                    <line x1="0" x2="500" y1={y(threshold)} y2={y(threshold)} strokeDasharray="6 6" className="stroke-bad" />
                )}
                <polyline points={points} fill="none" strokeWidth="2.5" className={className} />
            </svg>
            <p className="mt-2 text-xs text-muted">
                Last {values.length} measures.{threshold !== undefined && ` Dashed line: ${threshold}% threshold.`}
            </p>
        </section>
    );
}