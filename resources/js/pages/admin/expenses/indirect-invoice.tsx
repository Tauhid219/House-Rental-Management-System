import AdminLayout from '@/layouts/admin-layout';
import { building } from '@/lib/building';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Building2, FileText, Printer } from 'lucide-react';
import { useState } from 'react';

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
                <div className="no-print border-border/80 bg-card flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/admin/expenses"
                            className="border-border text-foreground hover:bg-muted inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium"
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
                        <div className="text-muted-foreground flex items-center gap-2 text-sm">
                            <span>Select Month:</span>
                            <input
                                type="month"
                                value={selectedMonth}
                                onChange={(e) => handleMonthChange(e.target.value)}
                                className="border-border bg-background text-foreground focus:border-primary rounded-lg border px-3 py-1.5 text-sm font-medium focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrint}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm"
                        >
                            <Printer className="h-4 w-4" />
                            Print Indirect Statement
                        </button>
                    </div>
                </div>

                {/* Printable Invoice Container */}
                <div className="print-area border-border/70 bg-card mx-auto max-w-4xl rounded-2xl border p-8 shadow-sm">
                    {/* Header */}
                    <div className="border-border flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-start">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-white shadow-sm">
                                    <Building2 className="h-5 w-5" />
                                </span>
                                <div>
                                    <h1 className="text-foreground text-xl font-bold tracking-tight">Skyline Heights Luxury Living</h1>
                                    <p className="text-muted-foreground text-xs">House Property & Financial Management</p>
                                </div>
                            </div>
                            <p className="text-muted-foreground mt-3 text-xs">
                                {building.address} • Contact: {building.phone}
                            </p>
                        </div>
                        <div className="text-left sm:text-right">
                            <span className="inline-block rounded-md bg-purple-100 px-3 py-1 text-xs font-bold tracking-wider text-purple-800 uppercase dark:bg-purple-900/50 dark:text-purple-300">
                                Statement #2 • Indirect Expenses
                            </span>
                            <h2 className="text-foreground mt-2 text-lg font-bold">মাসিক পরোক্ষ খরচ বিবরণী</h2>
                            <p className="text-muted-foreground text-sm font-medium">Statement Period: {month}</p>
                            <p className="text-muted-foreground text-xs">
                                Generated: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </p>
                        </div>
                    </div>

                    {/* Explanatory Banner */}
                    <div className="mt-4 rounded-xl border border-purple-200 bg-purple-50/70 p-3.5 text-xs text-purple-900 dark:border-purple-900/50 dark:bg-purple-950/20 dark:text-purple-300">
                        <span className="font-semibold">সারসংক্ষেপ (পরোক্ষ খরচ):</span> এই ইনভয়েসে বাড়ির প্রাতিষ্ঠানিক ও দীর্ঘমেয়াদী পরোক্ষ খরচসমূহ
                        অন্তর্ভুক্ত (যেমন: ব্যাংক কিস্তি, ইমাম সাহেবের হাদিয়া/বেতন, কেয়ারটেকার, দান/সদকা, মেইন বিদ্যুৎ/পানি মিটার বিল, সিটি কর্পোরেশন
                        ট্যাক্স, ইনকাম ট্যাক্স, শিক্ষা/চিকিৎসা ইত্যাদি)।
                    </div>

                    {/* Items Table */}
                    <div className="border-border mt-6 overflow-hidden rounded-xl border">
                        <table className="w-full text-left text-sm">
                            <thead className="border-border bg-muted/60 text-muted-foreground border-b text-xs font-semibold uppercase">
                                <tr>
                                    <th className="px-4 py-3">#</th>
                                    <th className="px-4 py-3">Expense Item / Details</th>
                                    <th className="px-4 py-3">Category</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3 text-right">Amount (BDT)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-border/60 divide-y">
                                {expenses.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-muted-foreground px-4 py-8 text-center text-sm">
                                            No indirect expenses recorded for {month}.
                                        </td>
                                    </tr>
                                ) : (
                                    expenses.map((item, index) => (
                                        <tr key={item.id} className="hover:bg-muted/30">
                                            <td className="text-muted-foreground px-4 py-3 font-medium">{index + 1}</td>
                                            <td className="px-4 py-3">
                                                <div className="text-foreground font-semibold">{item.title}</div>
                                                {item.notes && <p className="text-muted-foreground text-xs">{item.notes}</p>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="bg-muted text-foreground inline-flex rounded-md px-2 py-0.5 text-xs font-medium">
                                                    {item.category}
                                                </span>
                                            </td>
                                            <td className="text-muted-foreground px-4 py-3 text-xs">
                                                {new Date(item.expense_date).toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </td>
                                            <td className="text-foreground px-4 py-3 text-right font-semibold">
                                                ৳ {Number(item.amount).toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                            <tfoot className="border-border bg-muted/30 border-t-2 font-bold">
                                <tr>
                                    <td colSpan={4} className="text-foreground px-4 py-3 text-right">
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
                    <div className="border-border/70 bg-muted/20 mt-6 grid grid-cols-2 gap-4 rounded-xl border p-4 text-xs">
                        <div>
                            <span className="text-muted-foreground">Total Indirect Expense Entries:</span>{' '}
                            <span className="text-foreground font-bold">{expenses.length} Items</span>
                        </div>
                        <div className="text-right">
                            <span className="text-muted-foreground">Category Type:</span>{' '}
                            <span className="text-foreground font-bold">Indirect Operational & Property (Statement #2)</span>
                        </div>
                    </div>

                    {/* Signatures */}
                    <div className="mt-16 grid grid-cols-2 gap-8 pt-8">
                        <div className="text-center">
                            <div className="border-border text-muted-foreground mx-auto w-48 border-t border-dashed pt-2 text-xs font-semibold">
                                Prepared By / Accountant
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="border-border text-muted-foreground mx-auto w-48 border-t border-dashed pt-2 text-xs font-semibold">
                                Approved By / Property Owner
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
