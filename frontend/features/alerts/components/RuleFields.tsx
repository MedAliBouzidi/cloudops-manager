import { AlertSeverity, MetricType } from '@/generics/enums';

export const field = 'rounded-md border border-line bg-surface px-3 py-1.5 text-[13px]';

export function SeveritySelect({ value = AlertSeverity.MEDIUM }: { value?: AlertSeverity }) {
    return (
        <select name="severity" aria-label="Severity" defaultValue={value} className={field}>
            {Object.values(AlertSeverity).map((s) => <option key={s}>{s}</option>)}
        </select>
    );
}

export function ThresholdInput({ value, metric }: { value: number; metric?: MetricType }) {
    if (metric === MetricType.IS_UP) return <input type="hidden" name="threshold" value={value} />;
    return <input
        name="threshold"
        type="number"
        min={0} max={100}
        required
        defaultValue={value}
        aria-label="Threshold %"
        className={`${field} w-20`} />;
}