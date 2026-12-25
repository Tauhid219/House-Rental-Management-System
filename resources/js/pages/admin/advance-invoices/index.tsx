import AdminCard from '@/components/admin/admin-card';
import Can from '@/components/can';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, router } from '@inertiajs/react';
import { Building2, Eye, FileCheck, PlusCircle, Trash2 } from 'lucide-react';
import React, { useState } from 'react';

interface AdvanceInvoiceItem {
    id: number;
    advance_no: string;
    amount: number | string;
    payment_method: string;
    transaction_id?: string;
    payment_date: string;
    electricity_meter_no?: string;
    water_meter_no?: string;
    gas_meter_no?: string;
    tenant?: {
        id: number;
        name: string;
        phone: string;
    };
    flat?: {
        id: number;
        flat_number: string;
        floor: string;
    };
    received_by?: {
        name: string;
    };
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface AdvanceInvoicesIndexProps {
    advanceInvoices: {
        data: AdvanceInvoiceItem[];
        links: PaginationLink[];
        total: number;
        current_page: number;
        last_page: number;
    };
    filters: {
        search?: string;
        payment_method?: string;
        month?: string;
    };
    stats: {
        total_count: number;
        total_amount: number;
        cash_amount: number;
        digital_amount: number;
        cheque_amount: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Advance Invoices', href: '/admin/advance-invoices' },
];

export default function AdvanceInvoicesIndex({ advanceInvoices, filters, stats }: AdvanceInvoicesIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [paymentMethod, setPaymentMethod] = useState(filters.payment_method || 'all');
    const [month, setMonth] = useState(filters.month || '');

    const handleFilterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/advance-invoices',
            {
                search,
                payment_method: paymentMethod,
                month,
            },
            { preserveState: true },
        );
    };

    const handleDelete = (inv: AdvanceInvoiceItem) => {
        if (confirm(`Are you sure you want to delete Advance Invoice ${inv.advance_no}?`)) {
            router.delete(`/admin/advance-invoices/${inv.id}`);
        }
    };

    return (
        <AdminLayout title="Advance Invoices & Meter Receipts • Skyline Heights" breadcrumbs={breadcrumbs}>
            {/* Stats Overview */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-semibold text-slate-400 uppercase">Total Advance Invoices</div>
                    <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{stats.total_count}</div>
                </div>
                <div className="rounded-md border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm dark:border-emerald-950 dark:bg-emerald-950/20">
                    <div className="text-xs font-semibold text-emerald-600 uppercase dark:text-emerald-400">Total Advance Paid</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                        ৳{stats.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                </div>
                <div className="rounded-md border border-blue-200 bg-blue-50/50 p-4 shadow-sm dark:border-blue-950 dark:bg-blue-950/20">
                    <div className="text-xs font-semibold text-blue-600 uppercase dark:text-blue-400">Cash Advance</div>
                    <div className="mt-1 text-2xl font-bold text-blue-700 dark:text-blue-300">
                        ৳{stats.cash_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                </div>
                <div className="rounded-md border border-indigo-200 bg-indigo-50/50 p-4 shadow-sm dark:border-indigo-950 dark:bg-indigo-950/20">
                    <div className="text-xs font-semibold text-indigo-600 uppercase dark:text-indigo-400">MFS & Bank / Cheque</div>
                    <div className="mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                        ৳{(stats.digital_amount + stats.cheque_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <AdminCard variant="default" className="mb-6">
                <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-4">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Search (Invoice #, Tenant, Flat)
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. ADV-, Hasan, 501..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">Payment Mode</label>
                        <select
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                            <option value="all">All Payment Methods</option>
                            <option value="cash">Cash (নগদ)</option>
                            <option value="cheque">Cheque (চেক)</option>
                            <option value="mfs">MFS (bKash/Nagad)</option>
                            <option value="bank">Bank Transfer</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">Payment Month</label>
                        <input
                            type="month"
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="w-full rounded bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                        >
                            Filter Results
                        </button>
                    </div>
                </form>
            </AdminCard>

            {/* Advance Invoices Table */}
            <AdminCard
                title={
                    <div className="flex items-center gap-2">
                        <FileCheck size={18} className="text-blue-600" />
                        <span>Advance Rent Invoices ({advanceInvoices.total})</span>
                    </div>
                }
                tools={
                    <Can permission="create invoices">
                        <Link
                            href="/admin/advance-invoices/create"
                            className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                        >
                            <PlusCircle size={14} />
                            <span>Issue Advance Invoice (এডভান্স ইনভয়েস)</span>
                        </Link>
                    </Can>
                }
                variant="primary"
                noPadding
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                        <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-5 py-3.5">Invoice #</th>
                                <th className="px-5 py-3.5">Tenant Details</th>
                                <th className="px-5 py-3.5">Assigned Flat</th>
                                <th className="px-5 py-3.5">Assigned Meter No (বিদ্যুৎ ও পানি)</th>
                                <th className="px-5 py-3.5 text-right">Advance Amount</th>
                                <th className="px-5 py-3.5 text-center">Payment Method</th>
                                <th className="px-5 py-3.5 text-center">Date</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {advanceInvoices.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-8 text-center text-slate-400">
                                        No advance payment invoices issued yet.
                                    </td>
                                </tr>
                            ) : (
                                advanceInvoices.data.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                        <td className="px-5 py-3.5 font-mono font-bold text-blue-600 dark:text-blue-400">{inv.advance_no}</td>
                                        <td className="px-5 py-3.5">
                                            <div className="font-bold text-slate-900 dark:text-white">{inv.tenant?.name || 'Resident'}</div>
                                            <span className="text-[11px] text-slate-400">{inv.tenant?.phone}</span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                                                <Building2 size={12} className="text-slate-400" />
                                                Flat {inv.flat?.flat_number} ({inv.flat?.floor})
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex flex-col gap-0.5 text-[11px]">
                                                <span className="font-medium text-amber-700 dark:text-amber-300">
                                                    ⚡ Elec Meter: {inv.electricity_meter_no || 'Prepaid'}
                                                </span>
                                                <span className="font-medium text-blue-700 dark:text-blue-300">
                                                    💧 Water Meter: {inv.water_meter_no || 'Individual'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono text-sm font-black text-slate-900 dark:text-white">
                                            ৳{Number(inv.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 uppercase dark:bg-slate-800 dark:text-slate-300">
                                                {inv.payment_method}
                                            </span>
                                            {inv.transaction_id && (
                                                <span className="mt-0.5 block font-mono text-[10px] text-slate-400">{inv.transaction_id}</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-center text-[11px] text-slate-500">{inv.payment_date}</td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/admin/advance-invoices/${inv.id}`}
                                                    className="inline-flex items-center gap-1 rounded bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-300"
                                                    title="View & Print Official Advance Receipt"
                                                >
                                                    <Eye size={13} />
                                                    <span>View Invoice</span>
                                                </Link>
                                                <Can permission="delete invoices">
                                                    <button
                                                        onClick={() => handleDelete(inv)}
                                                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                                                        title="Delete invoice"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </Can>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {advanceInvoices.links.length > 3 && (
                    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 dark:border-slate-800">
                        <span className="text-xs text-slate-500">
                            Showing page {advanceInvoices.current_page} of {advanceInvoices.last_page} ({advanceInvoices.total} records)
                        </span>
                        <div className="flex gap-1">
                            {advanceInvoices.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                                        link.active
                                            ? 'bg-blue-600 text-white'
                                            : !link.url
                                              ? 'cursor-not-allowed text-slate-300 dark:text-slate-600'
                                              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </AdminCard>
        </AdminLayout>
    );
}
