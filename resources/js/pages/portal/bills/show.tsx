import { type BillStatus, StatusLabel } from '@/components/portal/bill-list';
import Details from '@/components/portal/details';
import PortalLayout from '@/layouts/portal-layout';
import { fullDate, money, monthName } from '@/lib/bangla';
import { Link } from '@inertiajs/react';

interface PortalBillProps {
    bill: {
        number: string;
        month: string;
        flat: string | null;
        due_date: string | null;
        status: BillStatus;
        lines: { type: string; amount: number }[];
        other_description: string | null;
        total: number;
        paid: number;
        due: number;
        payments: { id: number; date: string; amount: number }[];
    };
}

const LINE_LABELS: Record<string, string> = {
    rent: 'বাসা ভাড়া',
    water: 'পানি',
    service: 'সার্ভিস চার্জ',
    gas: 'গ্যাস',
    electricity: 'বিদ্যুৎ',
    internet: 'ইন্টারনেট',
    guard: 'গার্ড',
    utility: 'ইউটিলিটি',
    other: 'অন্যান্য',
    discount: 'ছাড়',
    advance: 'এডভান্স থেকে কাটা',
};

export default function PortalBill({ bill }: PortalBillProps) {
    const lineLabel = (type: string) => (type === 'other' && bill.other_description ? `অন্যান্য (${bill.other_description})` : LINE_LABELS[type]);

    return (
        <PortalLayout title={`${monthName(bill.month)} বিল`} back={{ href: '/my/bills', label: 'সব বিল' }}>
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">{monthName(bill.month)}</h1>
                <StatusLabel status={bill.status} />
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {bill.number}
                {bill.flat && `, ফ্ল্যাট ${bill.flat}`}
            </p>

            <section className="mt-5 rounded-lg bg-white px-4 py-2 dark:bg-slate-900">
                <Details rows={bill.lines.map((line) => [lineLabel(line.type), money(line.amount)])} />
                <div className="border-t-2 border-slate-300 dark:border-slate-600">
                    <Details
                        rows={[
                            ['মোট', money(bill.total)],
                            ['দেওয়া হয়েছে', money(bill.paid)],
                            ['বাকি', <span className="text-xl font-bold">{money(bill.due)}</span>],
                            ['শেষ তারিখ', bill.due > 0 && bill.due_date ? fullDate(bill.due_date) : null],
                        ]}
                    />
                </div>
            </section>

            {bill.payments.length > 0 && (
                <>
                    <h2 className="mt-8 mb-3 text-lg font-bold">এই বিলের পেমেন্ট</h2>
                    <ul className="divide-y divide-slate-200 rounded-lg bg-white dark:divide-slate-800 dark:bg-slate-900">
                        {bill.payments.map((payment) => (
                            <li key={payment.id}>
                                <Link href={`/my/payments/${payment.id}`} className="flex justify-between gap-3 px-4 py-3.5">
                                    <span>{fullDate(payment.date)}</span>
                                    <span className="font-semibold">{money(payment.amount)}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </PortalLayout>
    );
}
