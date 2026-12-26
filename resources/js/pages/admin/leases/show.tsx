import AdminCard from '@/components/admin/admin-card';
import DocumentsCard, { type DocumentItem, type DocumentOptions } from '@/components/admin/documents-card';
import RenewLeaseDialog from '@/components/admin/renew-lease-dialog';
import VoidRecordDialog from '@/components/admin/void-record-dialog';
import Can from '@/components/can';
import { useCan } from '@/hooks/use-can';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Pencil } from 'lucide-react';
import React from 'react';

interface LeaseInvoice {
    id: number;
    invoice_no: string;
    billing_month: string;
    advance_adjustment: number | string;
    total_payable: number | string;
    paid_amount: number | string;
    status: 'paid' | 'partially_paid' | 'unpaid';
}

interface AdvanceReceipt {
    id: number;
    advance_no: string;
    amount: number | string;
    payment_method: string;
    payment_date: string;
}

interface Refund {
    id: number;
    refund_no: string;
    amount: number | string;
    payment_method: string;
    transaction_id: string | null;
    refund_date: string;
    notes: string | null;
    refunded_by: { name: string } | null;
    voided_at: string | null;
    voided_by: { name: string } | null;
    void_reason: string | null;
}

interface Renewal {
    id: number;
    previous_end_date: string | null;
    end_date: string | null;
    previous_rent: number | string;
    monthly_rent: number | string;
    rent_from: string;
    notes: string | null;
    created_at: string;
    renewed_by: { name: string } | null;
}

interface LeaseShowProps {
    lease: {
        id: number;
        start_date: string;
        end_date: string | null;
        agreed_monthly_rent: number | string;
        current_rent: number;
        status: 'active' | 'closed';
        tenant?: { name: string; phone: string };
        flat?: { flat_number: string; floor: string };
        invoices: LeaseInvoice[];
        advance_invoices: AdvanceReceipt[];
        advance_refunds: Refund[];
        renewals: Renewal[];
        documents: DocumentItem[];
    };
    advance: { received: number; adjusted: number; refunded: number; balance: number };
    today: string;
    documentOptions: DocumentOptions;
}

const PAYMENT_METHODS: Record<string, string> = {
    cash: 'Cash',
    mfs: 'Mobile banking (bKash, Nagad)',
    bank: 'Bank transfer',
    cheque: 'Cheque',
    other: 'Other',
};

const INVOICE_STATUS: Record<LeaseInvoice['status'], string> = { paid: 'Paid', partially_paid: 'Partially paid', unpaid: 'Unpaid' };

const taka = (amount: number | string) => `৳${Number(amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

const inputClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300';
const headClass =
    'border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60';

/** Sets the total advance used by one invoice. */
function AdjustmentForm({ invoice, balance }: { invoice: LeaseInvoice; balance: number }) {
    const current = Number(invoice.advance_adjustment);
    const due = Number(invoice.total_payable) - Number(invoice.paid_amount);
    const max = Math.round((current + Math.max(0, Math.min(due, balance))) * 100) / 100;
    const { data, setData, put, processing, errors } = useForm({ amount: String(current) });

    if (max <= 0) {
        return <span className="text-slate-400">{taka(current)}</span>;
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/invoices/${invoice.id}/advance-adjustment`, { preserveScroll: true });
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-end gap-2">
                <input
                    type="number"
                    min="0"
                    max={max}
                    step="0.01"
                    value={data.amount}
                    onChange={(e) => setData('amount', e.target.value)}
                    aria-label={`Advance used on ${invoice.invoice_no}`}
                    className={`${inputClass} max-w-28 min-w-20 text-right`}
                    required
                />
                <button
                    type="submit"
                    disabled={processing || Number(data.amount) === current}
                    className="rounded bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-40"
                >
                    Save
                </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Up to {taka(max)}</p>
            {errors.amount && <p className="mt-1 text-[11px] text-rose-600">{errors.amount}</p>}
        </form>
    );
}

function RefundForm({ leaseId, balance, today }: { leaseId: number; balance: number; today: string }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        amount: '',
        payment_method: 'cash',
        transaction_id: '',
        refund_date: today,
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/admin/leases/${leaseId}/advance-refunds`, { preserveScroll: true, onSuccess: () => reset() });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                    <label htmlFor="amount" className={labelClass}>
                        Amount (৳) *
                    </label>
                    <input
                        id="amount"
                        type="number"
                        min="0.01"
                        max={balance}
                        step="0.01"
                        value={data.amount}
                        onChange={(e) => setData('amount', e.target.value)}
                        className={inputClass}
                        required
                    />
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Up to {taka(balance)}</p>
                    {errors.amount && <p className="mt-1 text-[11px] text-rose-600">{errors.amount}</p>}
                </div>
                <div>
                    <label htmlFor="payment_method" className={labelClass}>
                        Paid by *
                    </label>
                    <select
                        id="payment_method"
                        value={data.payment_method}
                        onChange={(e) => setData('payment_method', e.target.value)}
                        className={inputClass}
                    >
                        {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                    {errors.payment_method && <p className="mt-1 text-[11px] text-rose-600">{errors.payment_method}</p>}
                </div>
                <div>
                    <label htmlFor="transaction_id" className={labelClass}>
                        Transaction or cheque no.
                    </label>
                    <input
                        id="transaction_id"
                        type="text"
                        maxLength={100}
                        value={data.transaction_id}
                        onChange={(e) => setData('transaction_id', e.target.value)}
                        className={inputClass}
                    />
                    {errors.transaction_id && <p className="mt-1 text-[11px] text-rose-600">{errors.transaction_id}</p>}
                </div>
                <div>
                    <label htmlFor="refund_date" className={labelClass}>
                        Refund date *
                    </label>
                    <input
                        id="refund_date"
                        type="date"
                        value={data.refund_date}
                        onChange={(e) => setData('refund_date', e.target.value)}
                        className={inputClass}
                        required
                    />
                    {errors.refund_date && <p className="mt-1 text-[11px] text-rose-600">{errors.refund_date}</p>}
                </div>
            </div>
            <div>
                <label htmlFor="notes" className={labelClass}>
                    Notes
                </label>
                <input
                    id="notes"
                    type="text"
                    maxLength={1000}
                    value={data.notes}
                    onChange={(e) => setData('notes', e.target.value)}
                    className={inputClass}
                />
                {errors.notes && <p className="mt-1 text-[11px] text-rose-600">{errors.notes}</p>}
            </div>
            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={processing}
                    className="rounded bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {processing ? 'Recording...' : 'Record refund'}
                </button>
            </div>
        </form>
    );
}

export default function LeaseShow({ lease, advance, today, documentOptions }: LeaseShowProps) {
    const can = useCan();
    const flatNumber = lease.flat?.flat_number ?? 'N/A';
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Leases', href: '/admin/leases' },
        { title: `Lease #${lease.id}`, href: `/admin/leases/${lease.id}` },
    ];
    const summary = [
        { label: 'Advance received', value: advance.received },
        { label: 'Used on invoices', value: advance.adjusted },
        { label: 'Refunded', value: advance.refunded },
        { label: 'Balance left', value: advance.balance },
    ];

    return (
        <AdminLayout title={`Lease #${lease.id} • Skyline Heights`} breadcrumbs={breadcrumbs}>
            <div className="space-y-6">
                <Link
                    href="/admin/leases"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                    <ArrowLeft size={14} />
                    <span>All leases</span>
                </Link>
                <AdminCard
                    title={`Flat ${flatNumber}: ${lease.tenant?.name ?? 'Unassigned'}`}
                    tools={
                        lease.status === 'active' && (
                            <Can permission="edit leases">
                                <Link
                                    href={`/admin/leases/${lease.id}/edit`}
                                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    <Pencil size={13} />
                                    <span>Edit</span>
                                </Link>
                                <RenewLeaseDialog key={`${lease.end_date}-${lease.agreed_monthly_rent}`} lease={lease} today={today} />
                            </Can>
                        )
                    }
                >
                    <dl className="grid grid-cols-2 gap-4 text-xs text-slate-800 lg:grid-cols-4 dark:text-slate-200">
                        <div>
                            <dt className="text-slate-500 dark:text-slate-400">Phone</dt>
                            <dd className="mt-0.5 font-semibold">{lease.tenant?.phone ?? 'N/A'}</dd>
                        </div>
                        <div>
                            <dt className="text-slate-500 dark:text-slate-400">Term</dt>
                            <dd className="mt-0.5 font-semibold">
                                {lease.start_date} to {lease.end_date ?? 'open-ended'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-slate-500 dark:text-slate-400">Monthly rent</dt>
                            <dd className="mt-0.5 font-semibold">{taka(lease.current_rent)}</dd>
                            {Number(lease.agreed_monthly_rent) !== lease.current_rent && (
                                <dd className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {taka(lease.agreed_monthly_rent)} from {lease.renewals.at(-1)?.rent_from}
                                </dd>
                            )}
                        </div>
                        <div>
                            <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                            <dd className="mt-0.5 font-semibold">{lease.status === 'active' ? 'Active' : 'Closed'}</dd>
                        </div>
                    </dl>
                    {lease.renewals.length > 0 && (
                        <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                            <h3 className="font-semibold text-slate-900 dark:text-white">Renewals</h3>
                            <ul className="mt-2 space-y-1.5">
                                {lease.renewals.map((renewal) => (
                                    <li key={renewal.id}>
                                        {new Date(renewal.created_at).toLocaleDateString()}: end date {renewal.previous_end_date ?? 'open-ended'} to{' '}
                                        {renewal.end_date ?? 'open-ended'}, rent {taka(renewal.previous_rent)} to {taka(renewal.monthly_rent)} from{' '}
                                        {renewal.rent_from}
                                        {renewal.renewed_by && `, by ${renewal.renewed_by.name}`}
                                        {renewal.notes && ` (${renewal.notes})`}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </AdminCard>

                <AdminCard title="Advance / security deposit (এডভান্স)">
                    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {summary.map((item) => (
                            <div key={item.label}>
                                <dt className="text-xs text-slate-500 dark:text-slate-400">{item.label}</dt>
                                <dd className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{taka(item.value)}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                        When the tenant leaves, use the balance on unpaid invoices, refund it, or do some of each.
                    </p>
                    {lease.advance_invoices.length > 0 && (
                        <ul className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                            {lease.advance_invoices.map((receipt) => (
                                <li key={receipt.id}>
                                    Receipt {receipt.advance_no}: {taka(receipt.amount)} on {receipt.payment_date} (
                                    {PAYMENT_METHODS[receipt.payment_method] ?? receipt.payment_method})
                                </li>
                            ))}
                        </ul>
                    )}
                </AdminCard>

                <AdminCard title="Use advance on invoices" noPadding>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                            <thead className={headClass}>
                                <tr>
                                    <th className="px-5 py-3.5">Invoice</th>
                                    <th className="px-5 py-3.5 text-right">Payable</th>
                                    <th className="px-5 py-3.5 text-right">Paid</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Advance used (৳)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {lease.invoices.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-8 text-center text-slate-400">
                                            No invoices for this lease yet.
                                        </td>
                                    </tr>
                                )}
                                {lease.invoices.map((invoice) => (
                                    <tr key={invoice.id}>
                                        <td className="px-5 py-3.5">
                                            {can('view invoices') ? (
                                                <Link
                                                    href={`/admin/invoices/${invoice.id}`}
                                                    className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                                                >
                                                    {invoice.invoice_no}
                                                </Link>
                                            ) : (
                                                <span className="font-semibold">{invoice.invoice_no}</span>
                                            )}
                                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{invoice.billing_month}</div>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">{taka(invoice.total_payable)}</td>
                                        <td className="px-5 py-3.5 text-right">{taka(invoice.paid_amount)}</td>
                                        <td className="px-5 py-3.5">{INVOICE_STATUS[invoice.status]}</td>
                                        <td className="px-5 py-3.5 text-right">
                                            {can('edit invoices') ? (
                                                <AdjustmentForm
                                                    key={`${invoice.id}-${invoice.advance_adjustment}`}
                                                    invoice={invoice}
                                                    balance={advance.balance}
                                                />
                                            ) : (
                                                taka(invoice.advance_adjustment)
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </AdminCard>

                <Can permission="refund advances">
                    <AdminCard title="Refund to tenant">
                        {advance.balance > 0 ? (
                            <RefundForm leaseId={lease.id} balance={advance.balance} today={today} />
                        ) : (
                            <p className="text-xs text-slate-500 dark:text-slate-400">There is no advance left to refund.</p>
                        )}
                    </AdminCard>
                </Can>

                {lease.advance_refunds.length > 0 && (
                    <AdminCard title="Refund history" noPadding>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                                <thead className={headClass}>
                                    <tr>
                                        <th className="px-5 py-3.5">Refund</th>
                                        <th className="px-5 py-3.5">Method</th>
                                        <th className="px-5 py-3.5">Notes</th>
                                        <th className="px-5 py-3.5 text-right">Amount</th>
                                        <th className="px-5 py-3.5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {lease.advance_refunds.map((refund) => (
                                        <tr key={refund.id}>
                                            <td className="px-5 py-3.5">
                                                <div className="font-semibold text-slate-900 dark:text-white">{refund.refund_no}</div>
                                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                    {refund.refund_date}
                                                    {refund.refunded_by && `, by ${refund.refunded_by.name}`}
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {PAYMENT_METHODS[refund.payment_method] ?? refund.payment_method}
                                                {refund.transaction_id && <div className="text-[11px]">{refund.transaction_id}</div>}
                                            </td>
                                            <td className="px-5 py-3.5">{refund.notes ?? '-'}</td>
                                            <td
                                                className={`px-5 py-3.5 text-right font-bold ${refund.voided_at ? 'text-slate-400 line-through' : ''}`}
                                            >
                                                {taka(refund.amount)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                {refund.voided_at ? (
                                                    <span className="text-rose-700 dark:text-rose-300">
                                                        Void: {refund.void_reason}
                                                        {refund.voided_by && ` (${refund.voided_by.name})`}
                                                    </span>
                                                ) : (
                                                    <Can permission="refund advances">
                                                        <VoidRecordDialog
                                                            recordNo={refund.refund_no}
                                                            consequence="The amount goes back to the advance balance."
                                                            url={`/admin/advance-refunds/${refund.id}/void`}
                                                        />
                                                    </Can>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </AdminCard>
                )}

                <DocumentsCard
                    documents={lease.documents}
                    options={documentOptions}
                    baseUrl={`/admin/leases/${lease.id}/documents`}
                    defaultCategory="agreement"
                    editPermission="edit leases"
                    deletePermission="delete leases"
                />
            </div>
        </AdminLayout>
    );
}
