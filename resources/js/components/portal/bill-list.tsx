import { money, monthName } from '@/lib/bangla';
import { Link } from '@inertiajs/react';

export type BillStatus = 'unpaid' | 'partially_paid' | 'paid';

export interface BillSummary {
    id: number;
    month: string;
    total: number;
    due: number;
    status: BillStatus;
}

const STATUS: Record<BillStatus, { label: string; className: string }> = {
    paid: { label: 'পরিশোধিত', className: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-100' },
    partially_paid: { label: 'আংশিক', className: 'bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-100' },
    unpaid: { label: 'বকেয়া', className: 'bg-rose-100 text-rose-900 dark:bg-rose-900/60 dark:text-rose-100' },
};

export function StatusLabel({ status }: { status: BillStatus }) {
    return <span className={`rounded px-2 py-0.5 text-xs font-semibold ${STATUS[status].className}`}>{STATUS[status].label}</span>;
}

export default function BillList({ bills }: { bills: BillSummary[] }) {
    return (
        <ul className="divide-y divide-slate-200 rounded-lg bg-white dark:divide-slate-800 dark:bg-slate-900">
            {bills.map((bill) => (
                <li key={bill.id}>
                    <Link href={`/my/bills/${bill.id}`} className="flex items-center justify-between gap-3 px-4 py-3.5">
                        <span>
                            <span className="block font-semibold">{monthName(bill.month)}</span>
                            <span className="text-sm text-slate-600 dark:text-slate-300">মোট {money(bill.total)}</span>
                        </span>
                        <span className="text-right">
                            <StatusLabel status={bill.status} />
                            {bill.due > 0 && <span className="mt-1 block text-sm font-semibold">বাকি {money(bill.due)}</span>}
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
