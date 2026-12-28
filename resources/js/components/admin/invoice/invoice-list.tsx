import Can from '@/components/can';
import { Link, router } from '@inertiajs/react';
import { CreditCard, ExternalLink, Trash2 } from 'lucide-react';

export interface InvoiceItem {
    id: number;
    invoice_no: string;
    billing_month: string;
    rent_amount: number | string;
    utility_charges: number | string;
    other_charges: number | string;
    discount: number | string;
    total_payable: number | string;
    paid_amount: number | string;
    due_amount: number;
    due_date?: string;
    status: 'unpaid' | 'partially_paid' | 'paid';
    tenant?: {
        id: number;
        name: string;
        phone: string;
    };
    lease?: {
        flat?: {
            id: number;
            flat_number: string;
            floor: string;
        };
    };
}

/** The bills as cards on a phone and as a table on a wider screen. */
export default function InvoiceList({ invoices }: { invoices: InvoiceItem[] }) {
    const handleDelete = (invoice: InvoiceItem) => {
        if (confirm(`Are you sure you want to delete Invoice ${invoice.invoice_no}? This cannot be undone.`)) {
            router.delete(`/admin/invoices/${invoice.id}`);
        }
    };

    return (
        <>
            {/* Mobile Card View (md:hidden) */}
            <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
                {invoices.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">No invoices matching the selected criteria.</div>
                ) : (
                    invoices.map((inv) => (
                        <div key={inv.id} className="space-y-3 p-4">
                            {/* Header: Invoice # + Status Badge */}
                            <div className="flex items-start justify-between">
                                <div>
                                    <Link href={`/admin/invoices/${inv.id}`} className="font-mono text-xs font-bold text-blue-600 hover:underline">
                                        {inv.invoice_no}
                                    </Link>
                                    <span className="block text-[11px] text-slate-400">Month: {inv.billing_month}</span>
                                </div>
                                <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                                        inv.status === 'paid'
                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                            : inv.status === 'partially_paid'
                                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                    }`}
                                >
                                    {inv.status.replace('_', ' ')}
                                </span>
                            </div>

                            {/* Resident & Flat */}
                            <div className="text-xs">
                                <span className="font-semibold text-slate-900 dark:text-white">{inv.tenant?.name || 'Unassigned'}</span>
                                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                                    Flat {inv.lease?.flat?.flat_number} ({inv.lease?.flat?.floor})
                                </span>
                            </div>

                            {/* Financial Micro-Grid */}
                            <div className="grid grid-cols-3 gap-2 rounded-md bg-slate-50 p-2 text-center text-xs dark:bg-slate-800/60">
                                <div>
                                    <span className="block text-[10px] font-medium text-slate-400 uppercase">Total</span>
                                    <span className="font-bold text-slate-900 dark:text-white">৳{Number(inv.total_payable).toLocaleString()}</span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-medium text-emerald-600 uppercase">Paid</span>
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                        ৳{Number(inv.paid_amount).toLocaleString()}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-medium text-rose-600 uppercase">Due</span>
                                    <span className="font-bold text-rose-600 dark:text-rose-400">৳{Number(inv.due_amount).toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 pt-1">
                                <Link
                                    href={`/admin/invoices/${inv.id}`}
                                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                                >
                                    <ExternalLink size={14} />
                                    <span>View / PDF</span>
                                </Link>
                                {inv.status !== 'paid' && (
                                    <Can permission="create payments">
                                        <Link
                                            href={`/admin/payments/create?invoice_id=${inv.id}`}
                                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-emerald-600 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                                        >
                                            <CreditCard size={14} />
                                            <span>Collect</span>
                                        </Link>
                                    </Can>
                                )}
                                {Number(inv.paid_amount) === 0 && (
                                    <Can permission="delete invoices">
                                        <button
                                            onClick={() => handleDelete(inv)}
                                            title="Delete Invoice"
                                            className="rounded p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </Can>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Desktop Table View (hidden md:block) */}
            <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                    <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60">
                        <tr>
                            <th className="px-5 py-3.5">Invoice # & Month</th>
                            <th className="px-5 py-3.5">Resident & Flat</th>
                            <th className="px-5 py-3.5">Total Invoiced</th>
                            <th className="px-5 py-3.5">Paid Amount</th>
                            <th className="px-5 py-3.5">Balance Due</th>
                            <th className="px-5 py-3.5 text-center">Status</th>
                            <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {invoices.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                    No invoices matching the selected criteria.
                                </td>
                            </tr>
                        ) : (
                            invoices.map((inv) => (
                                <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                    <td className="px-5 py-3.5">
                                        <Link
                                            href={`/admin/invoices/${inv.id}`}
                                            className="block font-mono text-xs font-bold text-blue-600 hover:underline"
                                        >
                                            {inv.invoice_no}
                                        </Link>
                                        <span className="text-[11px] text-slate-400">Month: {inv.billing_month}</span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="font-semibold text-slate-900 dark:text-white">{inv.tenant?.name || 'Unassigned'}</div>
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                            Flat {inv.lease?.flat?.flat_number} ({inv.lease?.flat?.floor})
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                                        ৳{Number(inv.total_payable).toLocaleString()}
                                    </td>
                                    <td className="px-5 py-3.5 font-medium text-emerald-600 dark:text-emerald-400">
                                        ৳{Number(inv.paid_amount).toLocaleString()}
                                    </td>
                                    <td className="px-5 py-3.5 font-bold text-rose-600 dark:text-rose-400">
                                        ৳{Number(inv.due_amount).toLocaleString()}
                                    </td>
                                    <td className="px-5 py-3.5 text-center">
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                                                inv.status === 'paid'
                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                    : inv.status === 'partially_paid'
                                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                            }`}
                                        >
                                            {inv.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        <div className="flex items-center justify-end gap-1.5">
                                            <Link
                                                href={`/admin/invoices/${inv.id}`}
                                                title="View Printable Invoice"
                                                className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                                            >
                                                <ExternalLink size={13} />
                                                <span>View</span>
                                            </Link>
                                            {inv.status !== 'paid' && (
                                                <Can permission="create payments">
                                                    <Link
                                                        href={`/admin/payments/create?invoice_id=${inv.id}`}
                                                        title="Collect Payment"
                                                        className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                                                    >
                                                        <CreditCard size={13} />
                                                        <span>Collect</span>
                                                    </Link>
                                                </Can>
                                            )}
                                            {Number(inv.paid_amount) === 0 && (
                                                <Can permission="delete invoices">
                                                    <button
                                                        onClick={() => handleDelete(inv)}
                                                        title="Delete Invoice"
                                                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </Can>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
}
