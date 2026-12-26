import BillList, { type BillSummary } from '@/components/portal/bill-list';
import PortalLayout from '@/layouts/portal-layout';
import { fullDate, money } from '@/lib/bangla';
import { Link } from '@inertiajs/react';

interface PortalHomeProps {
    flat: string | null;
    due: { total: number; date: string | null; overdue: boolean };
    bills: BillSummary[];
}

export default function PortalHome({ flat, due, bills }: PortalHomeProps) {
    return (
        <PortalLayout title="হোম">
            <section className="rounded-lg bg-white p-5 dark:bg-slate-900">
                {flat && <p className="text-sm text-slate-600 dark:text-slate-300">ফ্ল্যাট {flat}</p>}
                <h1 className="mt-1 text-base font-semibold">{due.total > 0 ? 'মোট বকেয়া' : 'কোনো বকেয়া নেই'}</h1>
                {due.total > 0 && <p className="mt-1 text-4xl font-bold">{money(due.total)}</p>}
                {due.total > 0 && due.date && (
                    <p className={`mt-2 text-sm font-semibold ${due.overdue ? 'text-rose-700 dark:text-rose-400' : ''}`}>
                        {due.overdue ? `শেষ তারিখ পেরিয়ে গেছে: ${fullDate(due.date)}` : `শেষ তারিখ: ${fullDate(due.date)}`}
                    </p>
                )}
            </section>

            <div className="mt-8 mb-3 flex items-baseline justify-between">
                <h2 className="text-lg font-bold">সাম্প্রতিক বিল</h2>
                {bills.length > 0 && (
                    <Link href="/my/bills" className="py-1 text-sm font-semibold text-blue-700 underline dark:text-blue-400">
                        সব বিল
                    </Link>
                )}
            </div>
            {bills.length > 0 ? <BillList bills={bills} /> : <p className="text-slate-600 dark:text-slate-300">এখনো কোনো বিল হয়নি।</p>}
        </PortalLayout>
    );
}
