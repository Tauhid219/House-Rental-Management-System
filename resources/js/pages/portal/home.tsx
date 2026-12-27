import BillList, { type BillSummary } from '@/components/portal/bill-list';
import PushOffer from '@/components/portal/push-offer';
import PortalLayout from '@/layouts/portal-layout';
import { fullDate, money, number } from '@/lib/bangla';
import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';

interface PortalHomeProps {
    pushKey: string | null;
    flat: string | null;
    due: { total: number; date: string | null; overdue: boolean };
    bills: BillSummary[];
}

export default function PortalHome({ pushKey, flat, due, bills }: PortalHomeProps) {
    const { unreadNotices } = usePage<{ unreadNotices: number }>().props;

    return (
        <PortalLayout title="হোম">
            {unreadNotices > 0 && (
                <Link
                    href="/my/notices"
                    className="mb-4 flex items-center gap-3 rounded-lg bg-blue-100 px-4 py-3 font-semibold text-blue-950 dark:bg-blue-900/60 dark:text-blue-50"
                >
                    <Bell size={18} aria-hidden />
                    {number(unreadNotices)}টি নতুন নোটিশ আছে
                </Link>
            )}
            <PushOffer pushKey={pushKey} />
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
