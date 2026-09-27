import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Building2, CheckCircle2, FileCheck, Phone, Printer, ShieldCheck, UserCheck, Zap } from 'lucide-react';
import React from 'react';

interface AdvanceInvoiceShowProps {
    advanceInvoice: {
        id: number;
        advance_no: string;
        amount: number | string;
        amount_in_words?: string;
        payment_method: string;
        transaction_id?: string;
        payment_date: string;
        electricity_meter_no?: string;
        electricity_card_no?: string;
        water_meter_no?: string;
        gas_meter_no?: string;
        gas_card_no?: string;
        notes?: string;
        created_at: string;
        tenant?: {
            id: number;
            name: string;
            phone: string;
            nid_passport: string;
            occupation?: string;
            job_office_name?: string;
        };
        flat?: {
            id: number;
            flat_number: string;
            floor: string;
            bedrooms: number;
        };
        lease?: {
            id: number;
            start_date: string;
            agreed_monthly_rent: number | string;
        };
        received_by?: {
            name: string;
        };
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Advance Invoices', href: '/admin/advance-invoices' },
    { title: 'Official Receipt', href: '#' },
];

export default function AdvanceInvoiceShow({ advanceInvoice }: AdvanceInvoiceShowProps) {
    const handlePrint = () => {
        window.print();
    };

    return (
        <AdminLayout title={`Advance Receipt #${advanceInvoice.advance_no}`} breadcrumbs={breadcrumbs}>
            <Head title={`Advance Invoice ${advanceInvoice.advance_no} • Skyline Heights`} />

            <style
                dangerouslySetInnerHTML={{
                    __html: `
                    @media print {
                        @page {
                            size: A4 portrait;
                            margin: 10mm;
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
                            margin: 0 !important;
                            width: 100% !important;
                            max-width: 100% !important;
                        }
                    }
                `,
                }}
            />

            {/* Action Bar (Screen Only) */}
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/admin/advance-invoices"
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                    <ArrowLeft size={14} />
                    <span>Back to Advance Invoices</span>
                </Link>

                <button
                    onClick={handlePrint}
                    className="inline-flex items-center gap-2 rounded bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                    <Printer size={15} />
                    <span>Print Official Receipt (ইনভয়েস প্রিন্ট করুন)</span>
                </button>
            </div>

            {/* Official Printable Advance Invoice & Receipt Document */}
            <div className="print-area mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 font-sans text-slate-800 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {/* Header */}
                <div className="border-b-2 border-slate-900 pb-4 text-center dark:border-white">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase">
                        <span>OFFICIAL MONEY RECEIPT</span>
                        <span className="font-mono text-blue-600 dark:text-blue-400">INVOICE #{advanceInvoice.advance_no}</span>
                    </div>
                    <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 uppercase dark:text-white">SKYLINE HEIGHTS</h2>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Plot No. 54, Road No. 10, Sector No. 10, Uttara Model Town, Dhaka-1230
                    </p>
                    <div className="mt-2 inline-block rounded bg-slate-900 px-3 py-1 text-xs font-bold text-white uppercase dark:bg-white dark:text-slate-900">
                        ADVANCE RENT INVOICE &amp; METER ALLOCATION RECEIPT
                    </div>
                </div>

                {/* Metadata Row */}
                <div className="grid grid-cols-2 gap-4 border-b border-slate-200 py-4 text-xs dark:border-slate-800">
                    <div>
                        <span className="text-[11px] text-slate-400">Date of Payment:</span>
                        <p className="font-bold text-slate-900 dark:text-white">{advanceInvoice.payment_date}</p>
                    </div>
                    <div className="text-right">
                        <span className="text-[11px] text-slate-400">Received By (Authorized):</span>
                        <p className="font-bold text-slate-900 dark:text-white">{advanceInvoice.received_by?.name || 'Property Management'}</p>
                    </div>
                </div>

                {/* Tenant & Flat Information */}
                <div className="grid grid-cols-1 gap-4 border-b border-slate-200 py-4 text-xs sm:grid-cols-2 dark:border-slate-800">
                    <div className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/40">
                        <span className="font-bold tracking-wide text-slate-500 uppercase">Tenant Information (ভাড়াটিয়ার বিবরণ):</span>
                        <div className="mt-2 space-y-1">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{advanceInvoice.tenant?.name}</p>
                            <p>Phone: {advanceInvoice.tenant?.phone}</p>
                            <p className="font-mono">NID: {advanceInvoice.tenant?.nid_passport}</p>
                            {advanceInvoice.tenant?.job_office_name && <p>Workplace: {advanceInvoice.tenant.job_office_name}</p>}
                        </div>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/40">
                        <span className="font-bold tracking-wide text-slate-500 uppercase">Assigned Flat Unit (ফ্ল্যাটের বিবরণ):</span>
                        <div className="mt-2 space-y-1">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                                Flat {advanceInvoice.flat?.flat_number} ({advanceInvoice.flat?.floor})
                            </p>
                            <p>Unit Type: {advanceInvoice.flat?.bedrooms || 3} BHK Residential Suite</p>
                            {advanceInvoice.lease && (
                                <p>Agreed Monthly Rent: ৳{Number(advanceInvoice.lease.agreed_monthly_rent).toLocaleString()} BDT</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Advance Amount Breakdown Box */}
                <div className="my-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/50">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-700">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Advance Rent Amount Paid (অগ্রিম ভাড়ার পরিমাণ):</span>
                        <span className="font-mono text-2xl font-black text-slate-900 dark:text-white">
                            ৳{Number(advanceInvoice.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })} BDT
                        </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                        <div>
                            <span className="text-slate-500">Payment Mode: </span>
                            <span className="font-bold uppercase">{advanceInvoice.payment_method}</span>
                        </div>
                        <div className="text-right">
                            {advanceInvoice.transaction_id && (
                                <>
                                    <span className="text-slate-500">Reference / Txn / Cheque: </span>
                                    <span className="font-mono font-bold">{advanceInvoice.transaction_id}</span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="mt-3 rounded bg-white p-2.5 text-xs text-slate-700 italic dark:bg-slate-900 dark:text-slate-300">
                        <strong>Amount in Words: </strong>
                        {advanceInvoice.amount_in_words || 'Taka Only'}
                    </div>
                </div>

                {/* CRITICAL CLIENT REQUIREMENT: METER ALLOCATION NOTICE BOX */}
                <div className="my-6 rounded-lg border-2 border-blue-500 bg-blue-50/50 p-4 dark:border-blue-700 dark:bg-blue-950/30 print:border-black print:bg-white">
                    <div className="mb-2 flex items-center gap-2 font-bold text-blue-900 dark:text-blue-200 print:text-black">
                        <Zap size={16} className="text-amber-500" />
                        <span className="text-xs uppercase">Utility Meter Numbers Specification (ফ্ল্যাটের বিদ্যুৎ ও পানির মিটার নং)</span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 border-y border-blue-200 py-3 text-xs dark:border-blue-900 print:border-black">
                        <div>
                            <span className="block text-[11px] text-slate-500">Electricity Meter No:</span>
                            <strong className="font-mono text-sm font-bold text-slate-900 dark:text-white print:text-black">
                                {advanceInvoice.electricity_meter_no || 'Prepaid Meter'}
                            </strong>
                            {advanceInvoice.electricity_card_no && (
                                <span className="block text-[10px] text-slate-500">Card: {advanceInvoice.electricity_card_no}</span>
                            )}
                        </div>

                        <div>
                            <span className="block text-[11px] text-slate-500">Water Meter No:</span>
                            <strong className="font-mono text-sm font-bold text-slate-900 dark:text-white print:text-black">
                                {advanceInvoice.water_meter_no || 'Assigned Meter'}
                            </strong>
                        </div>

                        <div>
                            <span className="block text-[11px] text-slate-500">Gas Meter No:</span>
                            <strong className="font-mono text-sm font-bold text-slate-900 dark:text-white print:text-black">
                                {advanceInvoice.gas_meter_no || 'Prepaid Meter'}
                            </strong>
                            {advanceInvoice.gas_card_no && (
                                <span className="block text-[10px] text-slate-500">Card: {advanceInvoice.gas_card_no}</span>
                            )}
                        </div>
                    </div>

                    <div className="mt-3 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 print:text-black">
                        <strong>মিটার সংক্রান্ত নিশ্চয়তা ও চুক্তি শর্ত:</strong> অত্র ফ্ল্যাট #{advanceInvoice.flat?.flat_number}-এর জন্য
                        বরাদ্দকৃত কারেন্ট মিটার নং <strong>({advanceInvoice.electricity_meter_no || 'Prepaid'})</strong> এবং পানির মিটার নং{' '}
                        <strong>({advanceInvoice.water_meter_no || 'Assigned'})</strong> সুনির্দিষ্টভাবে চিহ্নিত করে ভাড়াটিয়াকে বুঝিয়ে দেওয়া
                        হলো। এই মিটারসমূহ শুধুমাত্র এই ফ্ল্যাটের জন্য সম্পূর্ণ পৃথক ও সুরক্ষিত; অন্য কোনো ফ্ল্যাটের সাথে সংযুক্ত নয় এবং একজনের
                        বিদ্যুৎ বা পানি অন্যজনের ব্যবহার করার কোনো সুযোগ নেই।
                    </div>
                </div>

                {advanceInvoice.notes && (
                    <div className="mb-6 rounded bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/40 dark:text-slate-400">
                        <strong>Additional Notes:</strong> {advanceInvoice.notes}
                    </div>
                )}

                {/* Signatures */}
                <div className="mt-14 flex items-end justify-between pt-6 text-xs">
                    <div className="text-center">
                        <div className="mb-2 w-48 border-b border-black"></div>
                        <span className="font-bold uppercase">Tenant Signature</span>
                        <p className="text-[10px] text-slate-400">(ভাড়াটিয়ার স্বাক্ষর)</p>
                    </div>

                    <div className="text-center">
                        <div className="mb-2 w-48 border-b border-black"></div>
                        <span className="font-bold uppercase">Authorized Landlord / Manager</span>
                        <p className="text-[10px] text-slate-400">(বাড়িওয়ালা / কর্তৃপক্ষের স্বাক্ষর)</p>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
