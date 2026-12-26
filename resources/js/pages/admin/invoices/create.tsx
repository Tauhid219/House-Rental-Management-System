import AdminCard from '@/components/admin/admin-card';
import Can from '@/components/can';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Lock, Receipt, Save, Zap } from 'lucide-react';
import React from 'react';

interface LeaseOption {
    id: number;
    agreed_monthly_rent: number | string;
    default_water_bill?: number | string;
    default_service_charge?: number | string;
    default_gas_type?: string;
    default_electricity_type?: string;
    default_internet_bill?: number | string;
    default_guard_bill?: number | string;
    start_date?: string;
    advance_balance: number;
    renewals: { rent_from: string; previous_rent: number | string }[];
    tenant?: {
        id: number;
        name: string;
        phone: string;
    };
    flat?: {
        id: number;
        flat_number: string;
        floor: string;
        electricity_meter_no?: string;
        electricity_card_no?: string;
        water_meter_no?: string;
        gas_meter_no?: string;
        gas_card_no?: string;
    };
}

interface CreateInvoiceProps {
    activeLeases: LeaseOption[];
    defaultBillingMonth: string;
    defaultDueDate: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Invoices', href: '/admin/invoices' },
    { title: 'Create Single Invoice', href: '/admin/invoices/create' },
];

/** The rent for a billing month; a renewal's new rent starts only from its own month. The server decides the same way. */
function rentFor(lease: LeaseOption, billingMonth: string): number {
    const upcoming = lease.renewals.find((renewal) => renewal.rent_from > billingMonth);

    return Number(upcoming?.previous_rent ?? lease.agreed_monthly_rent);
}

export default function InvoiceCreate({ activeLeases, defaultBillingMonth, defaultDueDate }: CreateInvoiceProps) {
    const firstLease = activeLeases.length > 0 ? activeLeases[0] : null;

    const { data, setData, post, processing, errors } = useForm({
        lease_id: firstLease ? firstLease.id : '',
        billing_month: defaultBillingMonth,
        rent_amount: firstLease ? rentFor(firstLease, defaultBillingMonth) : 0,
        water_bill: firstLease?.default_water_bill !== undefined ? Number(firstLease.default_water_bill) : 1000,
        service_charge: firstLease?.default_service_charge !== undefined ? Number(firstLease.default_service_charge) : 3500,
        gas_bill: 0,
        gas_type: firstLease?.default_gas_type || 'prepaid',
        electricity_bill: 0,
        electricity_type: firstLease?.default_electricity_type || 'prepaid',
        internet_bill: firstLease?.default_internet_bill !== undefined ? Number(firstLease.default_internet_bill) : 0,
        guard_bill: firstLease?.default_guard_bill !== undefined ? Number(firstLease.default_guard_bill) : 0,
        other_charges: 0,
        other_charges_description: '',
        advance_adjustment: 0,
        discount: 0,
        due_date: defaultDueDate,
    });

    const handleLeaseChange = (leaseId: number) => {
        const selected = activeLeases.find((l) => l.id === leaseId);
        if (selected) {
            setData((prev) => ({
                ...prev,
                lease_id: leaseId,
                advance_adjustment: 0,
                rent_amount: rentFor(selected, prev.billing_month),
                water_bill: selected.default_water_bill !== undefined ? Number(selected.default_water_bill) : prev.water_bill,
                service_charge: selected.default_service_charge !== undefined ? Number(selected.default_service_charge) : 3500,
                gas_type: selected.default_gas_type || prev.gas_type,
                electricity_type: selected.default_electricity_type || prev.electricity_type,
                internet_bill: selected.default_internet_bill !== undefined ? Number(selected.default_internet_bill) : prev.internet_bill,
                guard_bill: selected.default_guard_bill !== undefined ? Number(selected.default_guard_bill) : prev.guard_bill,
            }));
        }
    };

    const totalUtility =
        Number(data.water_bill || 0) +
        Number(data.service_charge || 0) +
        Number(data.gas_bill || 0) +
        Number(data.electricity_bill || 0) +
        Number(data.internet_bill || 0) +
        Number(data.guard_bill || 0);

    const calculatedTotal = Math.max(
        0,
        Number(data.rent_amount || 0) +
            totalUtility +
            Number(data.other_charges || 0) -
            Number(data.advance_adjustment || 0) -
            Number(data.discount || 0),
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/invoices');
    };

    const selectedLease = activeLeases.find((l) => l.id === Number(data.lease_id));

    const advanceBalance = Math.max(0, selectedLease?.advance_balance ?? 0);

    return (
        <AdminLayout title="Issue Single Rent Invoice • Skyline Heights" breadcrumbs={breadcrumbs}>
            <div className="max-w-4xl">
                {activeLeases.length === 0 ? (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-6 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                        <div className="flex items-center gap-2 text-sm font-bold">
                            <AlertCircle size={18} className="text-amber-600" />
                            <span>No Active Leases Available</span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed">
                            Rent invoices can only be issued for active residential lease agreements. Please execute a lease agreement first before
                            billing.
                        </p>
                        <div className="mt-4">
                            <Can permission="create leases">
                                <Link
                                    href="/admin/leases/create"
                                    className="rounded bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                                >
                                    Create Lease Agreement
                                </Link>
                            </Can>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <AdminCard
                            title={
                                <div className="flex items-center gap-2">
                                    <Receipt size={18} className="text-blue-600" />
                                    <span>Issue Rent Invoice (মাসিক ভাড়ার ইনভয়েস)</span>
                                </div>
                            }
                            tools={
                                <Link
                                    href="/admin/invoices"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                                >
                                    <ArrowLeft size={14} />
                                    <span>Cancel</span>
                                </Link>
                            }
                        >
                            {/* Target Unit & Tenant Selection */}
                            <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-2 dark:border-slate-700/60 dark:bg-slate-800/30">
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                        Select Flat Unit & Tenant <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        value={data.lease_id}
                                        onChange={(e) => handleLeaseChange(Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                    >
                                        {activeLeases.map((l) => (
                                            <option key={l.id} value={l.id}>
                                                Flat {l.flat?.flat_number} ({l.flat?.floor}) — {l.tenant?.name} [Agreed Rent: ৳
                                                {rentFor(l, data.billing_month).toLocaleString()}]
                                            </option>
                                        ))}
                                    </select>
                                    {errors.lease_id && <p className="mt-1 text-xs text-rose-500">{errors.lease_id}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            Billing Month <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="month"
                                            value={data.billing_month}
                                            onChange={(e) =>
                                                setData((prev) => ({
                                                    ...prev,
                                                    billing_month: e.target.value,
                                                    rent_amount: selectedLease ? rentFor(selectedLease, e.target.value) : prev.rent_amount,
                                                }))
                                            }
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                            required
                                        />
                                        {errors.billing_month && <p className="mt-1 text-xs text-rose-500">{errors.billing_month}</p>}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            Payment Due Date <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            value={data.due_date}
                                            onChange={(e) => setData('due_date', e.target.value)}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                            required
                                        />
                                        <span className="text-[10px] text-slate-400">Standard due: By 7th of the month</span>
                                    </div>
                                </div>

                                {selectedLease?.flat && (
                                    <div className="col-span-full rounded border border-blue-100 bg-blue-50/60 p-3 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
                                        <div className="flex items-center gap-1.5 font-bold">
                                            <Zap size={14} className="text-amber-500" />
                                            <span>Flat Meter Identification (মিটারে বিদ্যুৎ ও পানির বরাদ্দ):</span>
                                        </div>
                                        <div className="mt-1.5 flex flex-wrap gap-4 text-[11px]">
                                            <span>
                                                <strong>Electricity Meter:</strong> {selectedLease.flat.electricity_meter_no || 'Prepaid'} (Card:{' '}
                                                {selectedLease.flat.electricity_card_no || 'N/A'})
                                            </span>
                                            <span>
                                                <strong>Water Meter:</strong> {selectedLease.flat.water_meter_no || 'Individual'}
                                            </span>
                                            <span>
                                                <strong>Gas Meter:</strong> {selectedLease.flat.gas_meter_no || 'Prepaid'} (Card:{' '}
                                                {selectedLease.flat.gas_card_no || 'N/A'})
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Line-Item Breakdown (Matching Client Feedback & CSV) */}
                            <div className="mt-6 space-y-4">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-700">
                                    <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                                        House Rent Bill Breakdown (মাসিক ভাড়ার বিস্তারিত বিবরণ)
                                    </h4>
                                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                        ✓ Rent is fixed from lease contract
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {/* 1. Monthly Rent (LOCKED & FIXED) */}
                                    <div className="rounded border border-blue-200 bg-blue-50/40 p-3 dark:border-blue-900/50 dark:bg-blue-950/20">
                                        <div className="mb-1 flex items-center justify-between">
                                            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                                1. Flat Monthly Rent (মাসিক ভাড়া)
                                            </label>
                                            <span className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                <Lock size={10} /> Fixed Rent
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-500">৳</span>
                                            <input
                                                type="number"
                                                readOnly
                                                disabled
                                                value={data.rent_amount}
                                                className="w-full cursor-not-allowed rounded border border-blue-300 bg-blue-100/60 py-1.5 pr-3 pl-8 text-xs font-bold text-blue-900 dark:border-blue-800 dark:bg-blue-900/40 dark:text-blue-100"
                                            />
                                        </div>
                                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                            চুক্তিপত্র অনুযায়ী ভাড়াটিয়ার মাসিক মূল বাড়িভাড়া নির্ধারিত রয়েছে
                                        </span>
                                    </div>

                                    {/* 2. Service Charge */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            2. Service Charge (সার্ভিস চার্জ)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.service_charge}
                                                onChange={(e) => setData('service_charge', Number(e.target.value))}
                                                className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                            />
                                        </div>
                                        <span className="text-[10px] text-slate-400">Standard residential: ৳3,500</span>
                                    </div>

                                    {/* 3. Water Bill */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            3. Water Bill (পানির বিল)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.water_bill}
                                                onChange={(e) => setData('water_bill', Number(e.target.value))}
                                                className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                            />
                                        </div>
                                        <span className="text-[10px] text-slate-400">Individual unit usage bill</span>
                                    </div>

                                    {/* 4. Internet Bill */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            4. Internet Bill (ইন্টারনেট বিল)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.internet_bill}
                                                onChange={(e) => setData('internet_bill', Number(e.target.value))}
                                                placeholder="0.00"
                                                className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                            />
                                        </div>
                                        <span className="text-[10px] text-slate-400">Broadband fiber connection</span>
                                    </div>

                                    {/* 5. Guard Bill */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            5. Guard Bill (সিকিউরিটি গার্ড বিল)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.guard_bill}
                                                onChange={(e) => setData('guard_bill', Number(e.target.value))}
                                                placeholder="0.00"
                                                className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                            />
                                        </div>
                                        <span className="text-[10px] text-slate-400">Building security guard share</span>
                                    </div>

                                    {/* 6. GAS Bill & Type */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <div className="mb-1 flex items-center justify-between">
                                            <label className="text-xs font-bold text-slate-700 dark:text-slate-200">6. GAS Bill (গ্যাস বিল)</label>
                                            <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={data.gas_type === 'prepaid'}
                                                    onChange={(e) => setData('gas_type', e.target.checked ? 'prepaid' : 'billed')}
                                                    className="size-3.5 rounded text-blue-600"
                                                />
                                                <span>Prepaid Card</span>
                                            </label>
                                        </div>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                disabled={data.gas_type === 'prepaid'}
                                                value={data.gas_bill}
                                                onChange={(e) => setData('gas_bill', Number(e.target.value))}
                                                placeholder={data.gas_type === 'prepaid' ? 'Prepaid (0.00)' : 'Amount'}
                                                className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:disabled:bg-slate-900"
                                            />
                                        </div>
                                    </div>

                                    {/* 7. Electric Bill & Type */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <div className="mb-1 flex items-center justify-between">
                                            <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                                7. Electric Bill (বিদ্যুৎ বিল)
                                            </label>
                                            <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={data.electricity_type === 'prepaid'}
                                                    onChange={(e) => setData('electricity_type', e.target.checked ? 'prepaid' : 'billed')}
                                                    className="size-3.5 rounded text-blue-600"
                                                />
                                                <span>Prepaid Meter</span>
                                            </label>
                                        </div>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                disabled={data.electricity_type === 'prepaid'}
                                                value={data.electricity_bill}
                                                onChange={(e) => setData('electricity_bill', Number(e.target.value))}
                                                placeholder={data.electricity_type === 'prepaid' ? 'Prepaid (0.00)' : 'Amount'}
                                                className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:disabled:bg-slate-900"
                                            />
                                        </div>
                                    </div>

                                    {/* 8. Others / Commercial Rent */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            8. Other Charges (অন্যান্য / বকেয়া)
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="relative">
                                                <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={data.other_charges}
                                                    onChange={(e) => setData('other_charges', Number(e.target.value))}
                                                    placeholder="0.00"
                                                    className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                                />
                                            </div>
                                            <input
                                                type="text"
                                                value={data.other_charges_description}
                                                onChange={(e) => setData('other_charges_description', e.target.value)}
                                                placeholder="Description e.g. Fine"
                                                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                                            />
                                        </div>
                                    </div>

                                    {/* 9. Advance Adjustment */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            9. Advance Adjustment (এডভান্স কর্তন)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                max={advanceBalance}
                                                value={data.advance_adjustment}
                                                onChange={(e) => setData('advance_adjustment', Number(e.target.value))}
                                                placeholder="0.00"
                                                className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-rose-600 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-rose-400"
                                            />
                                        </div>
                                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                            Advance left: ৳{advanceBalance.toLocaleString()}
                                        </p>
                                        {errors.advance_adjustment && <p className="mt-1 text-xs text-rose-500">{errors.advance_adjustment}</p>}
                                    </div>

                                    {/* 10. Discount Waiver */}
                                    <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
                                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                                            10. Discount / Waiver (ছাড়)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute top-2 left-3 text-xs font-bold text-slate-400">৳</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.discount}
                                                onChange={(e) => setData('discount', Number(e.target.value))}
                                                placeholder="0.00"
                                                className="w-full rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs font-semibold text-emerald-600 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-emerald-400"
                                            />
                                        </div>
                                        {errors.discount && <p className="mt-1 text-xs text-rose-500">{errors.discount}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Total Payable Summary Card */}
                            <div className="mt-6 rounded-xl border border-slate-200 bg-gradient-to-br from-slate-900 to-blue-950 p-6 text-white shadow-lg">
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div>
                                        <span className="text-xs font-semibold tracking-wider text-blue-300 uppercase">Total Bill Summary</span>
                                        <p className="mt-0.5 text-xs text-slate-300">
                                            Rent (৳{Number(data.rent_amount).toLocaleString()}) + Utilities (৳
                                            {Number(totalUtility).toLocaleString()})
                                            {Number(data.other_charges) > 0 && ` + Other (৳${Number(data.other_charges).toLocaleString()})`}
                                            {Number(data.advance_adjustment) > 0 &&
                                                ` - Advance (৳${Number(data.advance_adjustment).toLocaleString()})`}
                                            {Number(data.discount) > 0 && ` - Discount (৳${Number(data.discount).toLocaleString()})`}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs text-blue-200">Net Payable Amount</span>
                                        <div className="text-3xl font-black tracking-tight text-white">
                                            ৳{calculatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Actions */}
                            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                                <Link
                                    href="/admin/invoices"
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
                                    <span>{processing ? 'Generating...' : 'Issue Rent Invoice'}</span>
                                </button>
                            </div>
                        </AdminCard>
                    </form>
                )}
            </div>
        </AdminLayout>
    );
}
