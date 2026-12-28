import { type Invoice } from '@/components/admin/invoice/amounts';
import BillSlip from '@/components/admin/invoice/bill-slip';
import FormalInvoice from '@/components/admin/invoice/formal-invoice';
import Can from '@/components/can';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CreditCard, FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { useState } from 'react';

export default function InvoiceShow({ invoice }: { invoice: Invoice }) {
    const [viewMode, setViewMode] = useState<'dual_slip' | 'formal_invoice'>('dual_slip');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Invoices', href: '/admin/invoices' },
        { title: invoice.invoice_no, href: `/admin/invoices/${invoice.id}` },
    ];

    const handlePrint = () => {
        window.print();
    };

    return (
        <AdminLayout title={`Bill #${invoice.invoice_no}`} breadcrumbs={breadcrumbs}>
            <Head title={`Invoice #${invoice.invoice_no} • Skyline Heights`} />

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                    @media print {
                        @page {
                            size: A4 landscape;
                            margin: 8mm;
                        }
                        body {
                            background: white !important;
                            color: black !important;
                        }
                        .print\\:hidden {
                            display: none !important;
                        }
                        .print-area {
                            width: 100% !important;
                            box-shadow: none !important;
                            border: none !important;
                            padding: 0 !important;
                            margin: 0 !important;
                        }
                    }
                `,
                }}
            />

            {/* Action Bar (Hidden in Print) */}
            <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between print:hidden">
                <Link
                    href="/admin/invoices"
                    className="inline-flex items-center gap-1.5 self-start rounded border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                    <ArrowLeft size={14} />
                    <span>Back to Invoices</span>
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                    {/* View Switcher Toggle */}
                    <div className="inline-flex w-full rounded-lg border border-slate-200 bg-slate-100 p-0.5 sm:w-auto dark:border-slate-700 dark:bg-slate-800">
                        <button
                            type="button"
                            onClick={() => setViewMode('dual_slip')}
                            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-bold transition sm:flex-none sm:px-3 ${
                                viewMode === 'dual_slip'
                                    ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-900 dark:text-blue-300'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                            }`}
                        >
                            <FileSpreadsheet size={14} />
                            <span>
                                Dual Slip <span className="hidden sm:inline">(Excel Format)</span>
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('formal_invoice')}
                            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-bold transition sm:flex-none sm:px-3 ${
                                viewMode === 'formal_invoice'
                                    ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-900 dark:text-blue-300'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                            }`}
                        >
                            <FileText size={14} />
                            <span>Formal Invoice</span>
                        </button>
                    </div>

                    {invoice.status !== 'paid' && (
                        <Can permission="create payments">
                            <Link
                                href={`/admin/payments/create?invoice_id=${invoice.id}`}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 sm:flex-none"
                            >
                                <CreditCard size={15} />
                                <span>Record Payment</span>
                            </Link>
                        </Can>
                    )}

                    <button
                        onClick={handlePrint}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700 sm:flex-none"
                    >
                        <Printer size={15} />
                        <span>Print / Save PDF</span>
                    </button>
                </div>
            </div>

            {/* View Mode 1: Client Rent Bill Slip (Exact Replica of Client's Excel Sheet with Side-by-Side Dual Copies) */}
            {viewMode === 'dual_slip' ? (
                <div className="print-area mx-auto max-w-5xl rounded-lg border border-slate-200 bg-slate-100 p-3 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-950 print:border-none print:bg-white print:p-0">
                    <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 print:hidden">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">• Client Format: Dual Slip (Tenant Copy + Office Copy)</span>
                        <span className="hidden text-[11px] sm:inline">Ready for printing / PDF</span>
                    </div>

                    <div className="flex flex-col gap-4 md:flex-row print:flex-row print:gap-3">
                        <BillSlip invoice={invoice} copyType="TENANT COPY" />

                        {/* Dashed Cut Line */}
                        <div className="hidden flex-col items-center justify-center px-1 text-slate-400 md:flex print:flex">
                            <div className="h-full border-r-2 border-dashed border-slate-300 print:border-black"></div>
                            <span className="my-2 rotate-90 font-mono text-[9px] tracking-widest text-slate-400 uppercase print:text-black">
                                ✂ CUT HERE
                            </span>
                            <div className="h-full border-r-2 border-dashed border-slate-300 print:border-black"></div>
                        </div>

                        <BillSlip invoice={invoice} copyType="OFFICE COPY" />
                    </div>
                </div>
            ) : (
                <FormalInvoice invoice={invoice} />
            )}
        </AdminLayout>
    );
}
