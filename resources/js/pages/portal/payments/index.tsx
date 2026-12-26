import PortalLayout from '@/layouts/portal-layout';
import { fullDate, money, monthName, paymentMethod } from '@/lib/bangla';
import { Link } from '@inertiajs/react';

interface PaymentItem {
    type: 'rent' | 'advance';
    id: number;
    date: string;
    amount: number;
    method: string;
    month: string | null;
}

export default function PortalPayments({ payments }: { payments: PaymentItem[] }) {
    return (
        <PortalLayout title="পেমেন্ট">
            <h1 className="mb-4 text-2xl font-bold">পেমেন্ট</h1>
            {payments.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-300">এখনো কোনো পেমেন্ট জমা হয়নি।</p>
            ) : (
                <ul className="divide-y divide-slate-200 rounded-lg bg-white dark:divide-slate-800 dark:bg-slate-900">
                    {payments.map((payment) => (
                        <li key={`${payment.type}-${payment.id}`}>
                            <Link
                                href={payment.type === 'rent' ? `/my/payments/${payment.id}` : `/my/advances/${payment.id}`}
                                className="flex items-center justify-between gap-3 px-4 py-3.5"
                            >
                                <span>
                                    <span className="block font-semibold">{payment.month ? `${monthName(payment.month)} বিল` : 'এডভান্স'}</span>
                                    <span className="text-sm text-slate-600 dark:text-slate-300">
                                        {fullDate(payment.date)}, {paymentMethod(payment.method)}
                                    </span>
                                </span>
                                <span className="shrink-0 font-semibold">{money(payment.amount)}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </PortalLayout>
    );
}
