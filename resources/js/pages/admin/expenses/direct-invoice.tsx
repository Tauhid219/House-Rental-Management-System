import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Coins, FileText, Printer } from 'lucide-react';
import React, { useState } from 'react';

interface ExpenseItem {
    id: number;
    title: string;
    amount: number | string;
    expense_date: string;
    category: string;
    notes?: string;
}

interface DirectInvoiceProps {
    expenses: ExpenseItem[];
    month: string;
    totalAmount: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Expenses', href: '/admin/expenses' },
    { title: 'Direct Expenses Invoice', href: '#' },
];

export default function DirectExpensesInvoice({ expenses, month, totalAmount }: DirectInvoiceProps) {
    const [selectedMonth, setSelectedMonth] = useState(month);

    const handleMonthChange = (newMonth: string) => {
        setSelectedMonth(newMonth);
        router.get('/admin/expenses/direct-invoice', { month: newMonth }, { preserveState: true });
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <AdminLayout title={`Direct Expenses Invoice • ${month}`} breadcrumbs={breadcrumbs}>
            <Head title={`Direct Expenses Statement ${month} • Skyline Heights`} />

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                    @media print {
                        @page {
                            size: A4 portrait;
                            margin: 12mm;
                        }
                        body {
                            background: white !important;
                            color: black !important;
                        }
                        nav, aside, header, .no-print {
                            display: none !important;
                        }
                        .print-area {
                            border: 2px solid #000 !important;
                            padding: 24px !important;
                            box-shadow: none !important;
                            width: 100% !important;
                            max-width: 100% !important;
                        }
                    }
                `,
                }}
            />

            {/* Action Bar (Screen Only) */}
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/expenses"
                        className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <ArrowLeft size={14} />
                        <span>Back to Expenses</span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Statement Month:</label>
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => handleMonthChange(e.target.value)}
                            className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Link
                        href={`/admin/expenses/indirect-invoice?month=${selectedMonth}`}
                        className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        Switch to Indirect Expenses Invoice
                    </Link>
                    <button
                        onClick={handlePrint}
                        className="inline-flex items-center gap-2 rounded bg-blue-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
                    >
                        <Printer size={14} />
                        <span>Print Direct Expense Invoice</span>
                    </button>
                </div>
            </div>

            {/* Printable Statement Document */}
            <div className="print-area mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 font-sans text-slate-800 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {/* Header */}
                <div className="border-b-2 border-slate-900 pb-4 text-center dark:border-white">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase">
                        <span>STATEMENT #1: DIRECT OPERATIONAL EXPENSES</span>
                        <span className="font-mono text-blue-600 dark:text-blue-400">PERIOD: {month}</span>
                    </div>
                    <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 uppercase dark:text-white">SKYLINE HEIGHTS</h2>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Plot No. 54, Road No. 10, Sector No. 10, Uttara Model Town, Dhaka-1230
                    </p>
                    <div className="mt-2 inline-block rounded bg-blue-700 px-3 py-1 text-xs font-bold text-white uppercase print:bg-black">
                        DIRECT EXPENSES INVOICE &amp; MONTHLY STATEMENT (প্রত্যক্ষ খরচ হিসাব)
                    </div>
                </div>

                {/* Subtitle / Scope Note */}
                <div className="border-b border-slate-200 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    <strong>খরচের বিবরণ ও খাত:</strong> কল্যাণ সমিতি, ডিশ বিল, ম্যানেজার বেতন, বুয়া বেতন, স্যানিটারি মিস্ত্রি, ইলেকট্রিক
                    মিস্ত্রি, লিফট সার্ভিস চার্জ, জেনারেটর সার্ভিস চার্জ ইত্যাদি ভবনের প্রত্যক্ষ পরিচালন সংক্রান্ত ব্যয়সমূহ।
                </div>

                {/* Expenses Table */}
                <div className="py-4">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b-2 border-slate-800 text-[11px] font-bold uppercase dark:border-slate-200">
                            <tr>
                                <th className="py-2.5">SL #</th>
                                <th className="py-2.5">Description (খরচের বিবরণ)</th>
                                <th className="py-2.5">Category</th>
                                <th className="py-2.5">Date</th>
                                <th className="py-2.5 text-right">Amount (৳ BDT)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {expenses.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-slate-400">
                                        No direct expenses logged for {month}.
                                    </td>
                                </tr>
                            ) : (
                                expenses.map((item, index) => (
                                    <tr key={item.id}>
                                        <td className="py-2.5 font-mono text-slate-500">{index + 1}</td>
                                        <td className="py-2.5 font-bold text-slate-900 dark:text-white">
                                            {item.title}
                                            {item.notes && <span className="block text-[10px] font-normal text-slate-500">{item.notes}</span>}
                                        </td>
                                        <td className="py-2.5 capitalize text-slate-600 dark:text-slate-400">{item.category}</td>
                                        <td className="py-2.5 text-slate-600 dark:text-slate-400">{item.expense_date}</td>
                                        <td className="py-2.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                                            ৳{Number(item.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        <tfoot className="border-t-2 border-slate-900 dark:border-white">
                            <tr>
                                <td colSpan={4} className="py-3 text-right font-black uppercase">
                                    Total Direct Expenses (মোট প্রত্যক্ষ খরচ):
                                </td>
                                <td className="py-3 text-right font-mono text-base font-black text-slate-900 dark:text-white">
                                    ৳{totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} BDT
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Signatures */}
                <div className="mt-16 flex items-end justify-between pt-6 text-xs">
                    <div className="text-center">
                        <div className="mb-2 w-44 border-b border-black"></div>
                        <span className="font-bold uppercase">Prepared By (Manager)</span>
                    </div>

                    <div className="text-center">
                        <div className="mb-2 w-44 border-b border-black"></div>
                        <span className="font-bold uppercase">Audited &amp; Approved By (Owner)</span>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
