import BillList, { type BillSummary } from '@/components/portal/bill-list';
import PortalLayout from '@/layouts/portal-layout';

export default function PortalBills({ bills }: { bills: BillSummary[] }) {
    return (
        <PortalLayout title="বিল">
            <h1 className="mb-4 text-2xl font-bold">বিল</h1>
            {bills.length > 0 ? <BillList bills={bills} /> : <p className="text-slate-600 dark:text-slate-300">এখনো কোনো বিল হয়নি।</p>}
        </PortalLayout>
    );
}
