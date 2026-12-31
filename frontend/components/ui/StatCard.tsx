export function StatCard(
    { label, value, hint, alert }: { label: string; value: string; hint: string; alert?: boolean }
) {
    return (
        <div className="rounded-lg border border-line bg-surface p-5">
            <p className="text-[13px] text-muted">{label}</p>
            <p className={`text-3xl font-semibold ${alert ? 'text-bad' : ''}`}>{value}</p>
            <p className="text-xs text-muted">{hint}</p>
        </div>
    );
}