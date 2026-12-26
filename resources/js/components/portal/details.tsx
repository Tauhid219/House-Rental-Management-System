import { type ReactNode } from 'react';

/** Label and value pairs, one per line. Rows without a value are left out. */
export default function Details({ rows }: { rows: [label: string, value: ReactNode][] }) {
    return (
        <dl className="divide-y divide-slate-200 dark:divide-slate-800 print:divide-slate-300">
            {rows
                .filter(([, value]) => value !== null && value !== undefined && value !== '')
                .map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 py-2.5">
                        <dt className="shrink-0 text-slate-600 dark:text-slate-300 print:text-slate-700">{label}</dt>
                        <dd className="min-w-0 text-right font-semibold break-words">{value}</dd>
                    </div>
                ))}
        </dl>
    );
}
