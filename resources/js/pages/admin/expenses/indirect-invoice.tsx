import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Building2, Coins, FileText, Printer } from 'lucide-react';
import React, { useState } from 'react';

interface ExpenseItem {
    id: number;
    title: string;
    amount: number | string;
    expense_date: string;
    category: string;
    notes?: string;
}

interface IndirectInvoiceProps {
    expenses: ExpenseItem[];
    month: string;
    totalAmount: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Expenses', href: '/admin/expenses' },
    { title: 'Indirect Expenses Invoice', href: '#' },
];

export default function IndirectExpensesInvoice({ expenses, month, totalAmount }: IndirectInvoiceProps) {
    const [selectedMonth, setSelectedMonth] = useState(month);

    const handleMonthChange = (newMonth: string) => {
        setSelectedMonth(newMonth);
        router.get('/admin/expenses/indirect-invoice', { month: newMonth }, { preserveState: true });
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <AdminLayout title={`Indirect Expenses Invoice • ${month}`} breadcrumbs={breadcrumbs}>
            <Head title={`Indirect Expenses Statement ${month} • Skyline Heights`} />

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
                            box-shadow: none !important;
                            border: none !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            width: 100% !important;
                            max-width: 100% !important;
                        }
                    }
                    `,
                }}
            />

            <div className="space-y-6">
                {/* Control Bar (No Print) */}
                <div className="no-print flex flex-col gap-4 rounded-xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/admin/expenses"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Expenses
                        </Link>
                        <Link
                            href="/admin/expenses/direct-invoice"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-400"
                        >
                            <FileText className="h-4 w-4" />
                            View Direct Expenses Invoice
                        </Link>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>Select Month:</span>
                            <input
                                type="month"
                                value={selectedMonth}
                                onChange={(e) => handleMonthChange(e.target.value)}
                                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground focus:border-primary focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrint}
                            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
                        >
                            <Printer className="h-4 w-4" />
                            Print Indirect Statement
                        </button>
                    </div>
                </div>

                {/* Printable Invoice Container */}
                <div className="print-area mx-auto max-w-4xl rounded-2xl border border-border/70 bg-card p-8 shadow-sm">
                    {/* Header */}
                    <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-start">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-white shadow-sm">
                                    <Building2 className="h-5 w-5" />
                                </span>
                                <div>
                                    <h1 className="text-xl font-bold tracking-tight text-foreground">Skyline Heights Luxury Living</h1>
                                    <p className="text-xs text-muted-foreground">House Property & Financial Management</p>
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-muted-foreground">
                                Sector 11, Uttara, Dhaka-1230 • Contact: +880 1711-000000
                            </p>
                        </div>
                        <div className="text-left sm:text-right">
                            <span className="inline-block rounded-md bg-purple-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">
                                Statement #2 • Indirect Expenses
                            </span>
                            <h2 className="mt-2 text-lg font-bold text-foreground">মাসিক পরোক্ষ খরচ বিবরণী</h2>
                            <p className="text-sm font-medium text-muted-foreground">Statement Period: {month}</p>
                            <p className="text-xs text-muted-foreground">
                                Generated: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </p>
                        </div>
                    </div>

                    {/* Explanatory Banner */}
                    <div className="mt-4 rounded-xl border border-purple-200 bg-purple-50/70 p-3.5 text-xs text-purple-900 dark:border-purple-900/50 dark:bg-purple-950/20 dark:text-purple-300">
                        <span className="font-semibold">সারসংক্ষেপ (পরোক্ষ খরচ):</span> এই ইনভয়েসে বাড়ির প্রাতিষ্ঠানিক ও দীর্ঘমেয়াদী পরোক্ষ খরচসমূহ অন্তর্ভুক্ত (যেমন: ব্যাংক কিস্তি, ইমাম সাহেবের হাদিয়া/বেতন, কেয়ারটেকার, দান/সদকা, মেইন বিদ্যুৎ/পানি মিটার বিল, সিটি কর্পোরেশন ট্যাক্স, ইনকাম ট্যাক্স, শিক্ষা/চিকিৎসা ইত্যাদি)।
                    </div>

                    {/* Items Table */}
                    <div className="mt-6 overflow-hidden rounded-xl border border-border">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border bg-muted/60 text-xs font-semibold uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">#</th>
                                    <th className="px-4 py-3">Expense Item / Details</th>
                                    <th className="px-4 py-3">Category</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3 text-right">Amount (BDT)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                                {expenses.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted-foreground">
                                            No indirect expenses recorded for {month}.
                                        </td>
                                    </tr>
                                ) : (
                                    expenses.map((item, index) => (
                                        <tr key={item.id} className="hover:bg-muted/30">
                                            <td className="px-4 py-3 font-medium text-muted-foreground">{index + 1}</td>
                                            <td className="px-4 py-3">
                                                <div className="font-semibold text-foreground">{item.title}</div>
                                                {item.notes && <p className="text-xs text-muted-foreground">{item.notes}</p>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                                                    {item.category}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {new Date(item.expense_date).toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold text-foreground">
                                                ৳ {Number(item.amount).toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                            <tfoot className="border-t-2 border-border bg-muted/30 font-bold">
                                <tr>
                                    <td colSpan={4} className="px-4 py-3 text-right text-foreground">
                                        Total Indirect Expenses (সর্বমোট পরোক্ষ খরচ):
                                    </td>
                                    <td className="px-4 py-3 text-right text-base text-purple-700 dark:text-purple-400">
                                        ৳ {Number(totalAmount).toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Summary Statistics Card */}
                    <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-border/70 bg-muted/20 p-4 text-xs">
                        <div>
                            <span className="text-muted-foreground">Total Indirect Expense Entries:</span>{' '}
                            <span className="font-bold text-foreground">{expenses.length} Items</span>
                        </div>
                        <div className="text-right">
                            <span className="text-muted-foreground">Category Type:</span>{' '}
                            <span className="font-bold text-foreground">Indirect Operational & Property (Statement #2)</span>
                        </div>
                    </div>

                    {/* Signatures */}
                    <div className="mt-16 grid grid-cols-2 gap-8 pt-8">
                        <div className="text-center">
                            <div className="mx-auto w-48 border-t border-dashed border-border pt-2 text-xs font-semibold text-muted-foreground">
                                Prepared By / Accountant
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="mx-auto w-48 border-t border-dashed border-border pt-2 text-xs font-semibold text-muted-foreground">
                                Approved By / Property Owner
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
