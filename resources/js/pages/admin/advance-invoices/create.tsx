import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Building2, FileCheck, Save, ShieldCheck, Zap } from 'lucide-react';
import React, { useEffect } from 'react';

interface FlatOption {
    id: number;
    flat_number: string;
    floor: string;
    rent_cost: number | string;
    electricity_meter_no?: string;
    electricity_card_no?: string;
    water_meter_no?: string;
    gas_meter_no?: string;
    gas_card_no?: string;
}

interface TenantOption {
    id: number;
    name: string;
    phone: string;
    nid_passport: string;
}

interface LeaseOption {
    id: number;
    tenant_id: number;
    flat_id: number;
    agreed_monthly_rent: number | string;
    tenant?: TenantOption;
    flat?: FlatOption;
}

interface CreateAdvanceInvoiceProps {
    activeLeases: LeaseOption[];
    allTenants: TenantOption[];
    allFlats: FlatOption[];
    preselectedLeaseId?: number | null;
    today: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Advance Invoices', href: '/admin/advance-invoices' },
    { title: 'Issue Advance Invoice', href: '/admin/advance-invoices/create' },
];

export default function AdvanceInvoiceCreate({
    activeLeases,
    allTenants,
    allFlats,
    preselectedLeaseId,
    today,
}: CreateAdvanceInvoiceProps) {
    const defaultLease = preselectedLeaseId ? activeLeases.find((l) => l.id === preselectedLeaseId) : activeLeases[0] || null;

    const { data, setData, post, processing, errors } = useForm({
        lease_id: defaultLease ? defaultLease.id : '',
        tenant_id: defaultLease ? defaultLease.tenant_id : (allTenants[0]?.id ?? ''),
        flat_id: defaultLease ? defaultLease.flat_id : (allFlats[0]?.id ?? ''),
        amount: defaultLease ? Number(defaultLease.agreed_monthly_rent) * 2 : 50000,
        payment_method: 'cash',
        transaction_id: '',
        payment_date: today,
        electricity_meter_no: defaultLease?.flat?.electricity_meter_no || allFlats[0]?.electricity_meter_no || '',
        electricity_card_no: defaultLease?.flat?.electricity_card_no || allFlats[0]?.electricity_card_no || '',
        water_meter_no: defaultLease?.flat?.water_meter_no || allFlats[0]?.water_meter_no || '',
        gas_meter_no: defaultLease?.flat?.gas_meter_no || allFlats[0]?.gas_meter_no || '',
        gas_card_no: defaultLease?.flat?.gas_card_no || allFlats[0]?.gas_card_no || '',
        notes: '',
    });

    const handleLeaseChange = (leaseId: number) => {
        const lease = activeLeases.find((l) => l.id === leaseId);
        if (lease) {
            setData((prev) => ({
                ...prev,
                lease_id: lease.id,
                tenant_id: lease.tenant_id,
                flat_id: lease.flat_id,
                amount: Number(lease.agreed_monthly_rent) * 2,
                electricity_meter_no: lease.flat?.electricity_meter_no || '',
                electricity_card_no: lease.flat?.electricity_card_no || '',
                water_meter_no: lease.flat?.water_meter_no || '',
                gas_meter_no: lease.flat?.gas_meter_no || '',
                gas_card_no: lease.flat?.gas_card_no || '',
            }));
        }
    };

    const handleFlatChange = (flatId: number) => {
        const flat = allFlats.find((f) => f.id === flatId);
        if (flat) {
            setData((prev) => ({
                ...prev,
                flat_id: flat.id,
                electricity_meter_no: flat.electricity_meter_no || '',
                electricity_card_no: flat.electricity_card_no || '',
                water_meter_no: flat.water_meter_no || '',
                gas_meter_no: flat.gas_meter_no || '',
                gas_card_no: flat.gas_card_no || '',
            }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/advance-invoices');
    };

    return (
        <AdminLayout title="Issue Advance Invoice & Meter Allocation • Skyline Heights" breadcrumbs={breadcrumbs}>
            <div className="max-w-4xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <AdminCard
                        title={
                            <div className="flex items-center gap-2">
                                <FileCheck size={18} className="text-blue-600" />
                                <span>Advance Payment Invoice & Meter Assignment (অগ্রিম ভাড়ার ইনভয়েস)</span>
                            </div>
                        }
                        tools={
                            <Link
                                href="/admin/advance-invoices"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                            >
                                <ArrowLeft size={14} />
                                <span>Back to List</span>
                            </Link>
                        }
                        variant="primary"
                    >
                        <div className="space-y-5">
                            {/* Option 1: Select Active Lease */}
                            {activeLeases.length > 0 && (
                                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700/60 dark:bg-slate-800/30">
                                    <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                        Select from Active Lease Agreement (চুক্তিপত্র নির্বাচন করুন)
                                    </label>
                                    <select
                                        value={data.lease_id}
                                        onChange={(e) => handleLeaseChange(Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                    >
                                        <option value="">-- Or Select Tenant &amp; Flat Individually Below --</option>
                                        {activeLeases.map((l) => (
                                            <option key={l.id} value={l.id}>
                                                Flat {l.flat?.flat_number} ({l.flat?.floor}) — {l.tenant?.name} [Monthly Rent: ৳
                                                {Number(l.agreed_monthly_rent).toLocaleString()}]
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Section 2: Tenant & Flat Selectors */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Select Tenant (ভাড়াটিয়ার নাম) *
                                    </label>
                                    <select
                                        value={data.tenant_id}
                                        onChange={(e) => setData('tenant_id', Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    >
                                        {allTenants.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name} ({t.phone} • NID: {t.nid_passport})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.tenant_id && <p className="mt-1 text-xs text-rose-500">{errors.tenant_id}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Select Flat Unit (ফ্ল্যাট নং) *
                                    </label>
                                    <select
                                        value={data.flat_id}
                                        onChange={(e) => handleFlatChange(Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    >
                                        {allFlats.map((f) => (
                                            <option key={f.id} value={f.id}>
                                                Flat {f.flat_number} ({f.floor}) — ৳{Number(f.rent_cost).toLocaleString()}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.flat_id && <p className="mt-1 text-xs text-rose-500">{errors.flat_id}</p>}
                                </div>
                            </div>

                            {/* Section 3: Financials & Payment Method (CSV Advance Form) */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Advance Amount (এডভান্স টাকার পরিমাণ ৳) *
                                    </label>
                                    <div className="relative">
                                        <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                        <input
                                            type="number"
                                            step="500"
                                            min="1000"
                                            value={data.amount}
                                            onChange={(e) => setData('amount', Number(e.target.value))}
                                            className="w-full rounded border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                            required
                                        />
                                    </div>
                                    {errors.amount && <p className="mt-1 text-xs text-rose-500">{errors.amount}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Payment Method (পেমেন্ট মাধ্যম) *
                                    </label>
                                    <select
                                        value={data.payment_method}
                                        onChange={(e) => setData('payment_method', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    >
                                        <option value="cash">Cash (নগদ)</option>
                                        <option value="cheque">Cheque (চেক)</option>
                                        <option value="mfs">MFS (bKash / Nagad / Rocket)</option>
                                        <option value="bank">Bank Transfer</option>
                                        <option value="other">Other</option>
                                    </select>
                                    {errors.payment_method && <p className="mt-1 text-xs text-rose-500">{errors.payment_method}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Payment Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.payment_date}
                                        onChange={(e) => setData('payment_date', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.payment_date && <p className="mt-1 text-xs text-rose-500">{errors.payment_date}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Cheque No / Transaction ID / Bank Reference (চেক নং / ট্রানজেকশন আইডি)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Cheque #4928190 or TrxID #8AK3920"
                                    value={data.transaction_id}
                                    onChange={(e) => setData('transaction_id', e.target.value)}
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                />
                            </div>

                            {/* Section 4: Flat Utility Meters Specification */}
                            <div className="rounded-lg border border-blue-300 bg-gradient-to-r from-blue-50/70 to-indigo-50/70 p-4 dark:border-blue-800 dark:from-blue-950/30 dark:to-indigo-950/30">
                                <div className="mb-2 flex items-center gap-2 text-xs font-bold text-blue-900 dark:text-blue-200">
                                    <ShieldCheck size={18} className="text-blue-600" />
                                    <span>
                                        ফ্ল্যাট ইউটিলিটি মিটার শনাক্তকরণ বিবরণী (Dedicated Meter Specification)
                                    </span>
                                </div>
                                <p className="mb-3 text-[11px] leading-relaxed text-blue-800 dark:text-blue-300">
                                    অত্র ফ্ল্যাটের নির্ধারিত বিদ্যুৎ, পানি ও গ্যাস মিটার নম্বরসমূহ অগ্রিম ইনভয়েসে অন্তর্ভুক্ত করা হচ্ছে, যাতে প্রতিটি ফ্ল্যাটের স্বতন্ত্র ইউটিলিটি ব্যবহার নিশ্চিত থাকে এবং বিলিং সম্পর্কিত স্বচ্ছতা বজায় থাকে।
                                </p>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-200">
                                            Electricity Prepaid Meter No *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. ELEC-101A"
                                            value={data.electricity_meter_no}
                                            onChange={(e) => setData('electricity_meter_no', e.target.value)}
                                            className="w-full rounded border border-blue-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-200">
                                            Water Meter No *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. WTR-101"
                                            value={data.water_meter_no}
                                            onChange={(e) => setData('water_meter_no', e.target.value)}
                                            className="w-full rounded border border-blue-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-slate-200">
                                            Gas Prepaid Meter No
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. GAS-101"
                                            value={data.gas_meter_no}
                                            onChange={(e) => setData('gas_meter_no', e.target.value)}
                                            className="w-full rounded border border-blue-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section 5: Notes */}
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Terms &amp; Notes (এডভান্স ভাড়ার শর্ত বা বিশেষ বিবরণ)
                                </label>
                                <textarea
                                    rows={2}
                                    placeholder="e.g. Non-refundable advance rent / adjusted against final lease months..."
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                />
                            </div>

                            {/* Submit Actions */}
                            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                                <Link
                                    href="/admin/advance-invoices"
                                    className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-2 rounded bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
                                >
                                    <Save size={15} />
                                    <span>{processing ? 'Generating Invoice...' : 'Generate Advance Invoice & Receipt'}</span>
                                </button>
                            </div>
                        </div>
                    </AdminCard>
                </form>
            </div>
        </AdminLayout>
    );
}
