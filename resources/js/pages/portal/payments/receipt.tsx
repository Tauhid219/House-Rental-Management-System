import Details from '@/components/portal/details';
import PortalLayout from '@/layouts/portal-layout';
import { fullDate, money, monthName, paymentMethod } from '@/lib/bangla';

interface ReceiptProps {
    receipt: {
        type: 'rent' | 'advance';
        number: string;
        date: string;
        tenant: string;
        flat: string | null;
        bill_number: string | null;
        month: string | null;
        amount: number;
        method: string;
        transaction_id: string | null;
    };
}

export default function PortalReceipt({ receipt }: ReceiptProps) {
    const title = receipt.type === 'advance' ? 'এডভান্সের রসিদ' : 'ভাড়ার রসিদ';

    return (
        <PortalLayout title={title} back={{ href: '/my/payments', label: 'সব পেমেন্ট' }}>
            <section className="rounded-lg bg-white p-5 dark:bg-slate-900 print:border print:border-slate-400 print:bg-white print:text-black">
                <p className="text-sm text-slate-600 dark:text-slate-300 print:text-slate-700">Skyline Heights Residency</p>
                <h1 className="mt-1 text-2xl font-bold">{title}</h1>
                <p className="my-4 text-4xl font-bold">{money(receipt.amount)}</p>
                <Details
                    rows={[
                        ['রসিদ নম্বর', receipt.number],
                        ['তারিখ', fullDate(receipt.date)],
                        ['ভাড়াটিয়া', receipt.tenant],
                        ['ফ্ল্যাট', receipt.flat],
                        ['বিলের মাস', receipt.month && monthName(receipt.month)],
                        ['বিল নম্বর', receipt.bill_number],
                        ['মাধ্যম', paymentMethod(receipt.method)],
                        ['ট্রানজেকশন আইডি', receipt.transaction_id],
                    ]}
                />
            </section>
            <button
                type="button"
                onClick={() => window.print()}
                className="mt-5 w-full rounded-lg border border-slate-400 py-3 font-semibold hover:bg-white dark:border-slate-600 dark:hover:bg-slate-900 print:hidden"
            >
                প্রিন্ট বা PDF
            </button>
        </PortalLayout>
    );
}
