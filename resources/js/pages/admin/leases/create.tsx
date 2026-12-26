import AdminCard from '@/components/admin/admin-card';
import Can from '@/components/can';
import AdminLayout from '@/layouts/admin-layout';
import { toDateInput } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, FileText, Save } from 'lucide-react';
import React from 'react';

interface VacantFlat {
    id: number;
    flat_number: string;
    floor: string;
    bedrooms: number;
    rent_cost: number;
}

interface TenantOption {
    id: number;
    name: string;
    phone: string;
    nid_passport: string;
}

interface CreateLeaseProps {
    vacantFlats: VacantFlat[];
    tenants: TenantOption[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Leases', href: '/admin/leases' },
    { title: 'Create Lease Agreement', href: '/admin/leases/create' },
];

const MONTHLY_CHARGES = [
    { name: 'default_water_bill', label: 'Water bill (পানি)' },
    { name: 'default_service_charge', label: 'Service charge (সার্ভিস চার্জ)' },
    { name: 'default_internet_bill', label: 'Internet bill (ইন্টারনেট)' },
    { name: 'default_guard_bill', label: 'Guard bill (গার্ড)' },
] as const;

const METER_TYPES = [
    { name: 'default_gas_type', label: 'Gas (গ্যাস)' },
    { name: 'default_electricity_type', label: 'Electricity (বিদ্যুৎ)' },
] as const;

export default function LeaseCreate({ vacantFlats, tenants }: CreateLeaseProps) {
    const { data, setData, post, processing, errors } = useForm({
        tenant_id: tenants.length > 0 ? tenants[0].id : '',
        flat_id: vacantFlats.length > 0 ? vacantFlats[0].id : '',
        start_date: toDateInput(),
        end_date: '',
        agreed_monthly_rent: vacantFlats.length > 0 ? vacantFlats[0].rent_cost : 30000,
        advance_paid: 0,
        default_water_bill: 0,
        default_service_charge: 3500,
        default_internet_bill: 0,
        default_guard_bill: 0,
        default_gas_type: 'prepaid',
        default_electricity_type: 'prepaid',
        status: 'active',
    });

    const handleFlatChange = (flatId: number) => {
        setData((prev) => {
            const selected = vacantFlats.find((f) => f.id === flatId);
            const rent = selected ? Number(selected.rent_cost) : prev.agreed_monthly_rent;
            return {
                ...prev,
                flat_id: flatId,
                agreed_monthly_rent: rent,
            };
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/leases');
    };

    return (
        <AdminLayout title="New Lease Agreement • Skyline Heights" breadcrumbs={breadcrumbs}>
            <div className="max-w-3xl">
                {vacantFlats.length === 0 ? (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-6 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                        <div className="flex items-center gap-2 text-sm font-bold">
                            <AlertCircle size={18} className="text-amber-600" />
                            <span>No Vacant Flats Available</span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed">
                            All units in Skyline Heights are currently occupied or under maintenance. To create a new lease agreement, either add a
                            new flat unit or terminate an existing active lease.
                        </p>
                        <div className="mt-4 flex gap-3">
                            <Can permission="create flats">
                                <Link
                                    href="/admin/flats/create"
                                    className="rounded bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                                >
                                    Register New Flat
                                </Link>
                            </Can>
                            <Link
                                href="/admin/leases"
                                className="rounded border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-50"
                            >
                                Back to Leases
                            </Link>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <AdminCard
                            title={
                                <div className="flex items-center gap-2">
                                    <FileText size={18} className="text-blue-600" />
                                    <span>Execute New Residential Lease Contract</span>
                                </div>
                            }
                            tools={
                                <Link
                                    href="/admin/leases"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                                >
                                    <ArrowLeft size={14} />
                                    <span>Back to Leases</span>
                                </Link>
                            }
                            variant="primary"
                        >
                            <div className="space-y-5">
                                {/* Row 1: Assign Flat & Tenant */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Select Available Vacant Flat *
                                        </label>
                                        <select
                                            value={data.flat_id}
                                            onChange={(e) => handleFlatChange(Number(e.target.value))}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                            required
                                        >
                                            {vacantFlats.map((flat) => (
                                                <option key={flat.id} value={flat.id}>
                                                    Flat {flat.flat_number} ({flat.floor}, {flat.bedrooms} BHK - ৳
                                                    {Number(flat.rent_cost).toLocaleString()})
                                                </option>
                                            ))}
                                        </select>
                                        {errors.flat_id && <p className="mt-1 text-[11px] text-rose-600">{errors.flat_id}</p>}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Select Tenant / Resident *
                                        </label>
                                        <select
                                            value={data.tenant_id}
                                            onChange={(e) => setData('tenant_id', Number(e.target.value))}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                            required
                                        >
                                            {tenants.map((t) => (
                                                <option key={t.id} value={t.id}>
                                                    {t.name} ({t.phone} • NID: {t.nid_passport})
                                                </option>
                                            ))}
                                        </select>
                                        {errors.tenant_id && <p className="mt-1 text-[11px] text-rose-600">{errors.tenant_id}</p>}
                                    </div>
                                </div>

                                {/* Row 2: Contract Dates */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Lease Agreement Start Date *
                                        </label>
                                        <input
                                            type="date"
                                            value={data.start_date}
                                            onChange={(e) => setData('start_date', e.target.value)}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                            required
                                        />
                                        {errors.start_date && <p className="mt-1 text-[11px] text-rose-600">{errors.start_date}</p>}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Contract End Date (Optional)
                                        </label>
                                        <input
                                            type="date"
                                            value={data.end_date}
                                            onChange={(e) => setData('end_date', e.target.value)}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                        {errors.end_date && <p className="mt-1 text-[11px] text-rose-600">{errors.end_date}</p>}
                                    </div>
                                </div>

                                {/* Row 3: Financial Agreements */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Agreed Monthly Rent (৳ BDT) *
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="500"
                                            value={data.agreed_monthly_rent}
                                            onChange={(e) => setData('agreed_monthly_rent', Number(e.target.value))}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                            required
                                        />
                                        {errors.agreed_monthly_rent && <p className="mt-1 text-[11px] text-rose-600">{errors.agreed_monthly_rent}</p>}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Advance / Security Deposit Received (৳ BDT)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="500"
                                            value={data.advance_paid}
                                            onChange={(e) => setData('advance_paid', Number(e.target.value))}
                                            aria-describedby="advance_paid_hint"
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                        <p id="advance_paid_hint" className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                            Leave at 0 if you will issue an advance receipt; the receipt adds its amount.
                                        </p>
                                        {errors.advance_paid && <p className="mt-1 text-[11px] text-rose-600">{errors.advance_paid}</p>}
                                    </div>
                                </div>

                                {/* Row 4: Charges copied onto each monthly invoice */}
                                <fieldset>
                                    <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300">Monthly charges</legend>
                                    <p className="mt-0.5 mb-3 text-[11px] text-slate-500 dark:text-slate-400">
                                        Added to every monthly invoice for this lease.
                                    </p>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {MONTHLY_CHARGES.map(({ name, label }) => (
                                            <div key={name}>
                                                <label htmlFor={name} className="mb-1 block text-xs text-slate-700 dark:text-slate-300">
                                                    {label} ৳
                                                </label>
                                                <input
                                                    id={name}
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={data[name]}
                                                    onChange={(e) => setData(name, Number(e.target.value))}
                                                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                                    required
                                                />
                                                {errors[name] && <p className="mt-1 text-[11px] text-rose-600">{errors[name]}</p>}
                                            </div>
                                        ))}
                                        {METER_TYPES.map(({ name, label }) => (
                                            <div key={name}>
                                                <label htmlFor={name} className="mb-1 block text-xs text-slate-700 dark:text-slate-300">
                                                    {label}
                                                </label>
                                                <select
                                                    id={name}
                                                    value={data[name]}
                                                    onChange={(e) => setData(name, e.target.value)}
                                                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                                >
                                                    <option value="prepaid">Prepaid by tenant</option>
                                                    <option value="billed">Billed monthly</option>
                                                </select>
                                                {errors[name] && <p className="mt-1 text-[11px] text-rose-600">{errors[name]}</p>}
                                            </div>
                                        ))}
                                    </div>
                                </fieldset>

                                <div className="rounded border border-blue-100 bg-blue-50/60 p-4 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
                                    <strong>Automation Notice:</strong> Executing this lease contract will automatically change the flat's status from{' '}
                                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">vacant</span> to{' '}
                                    <span className="font-semibold text-blue-700 dark:text-blue-400">occupied</span> and assign the tenant as the
                                    registered occupant.
                                </div>
                            </div>

                            {/* Submit Actions */}
                            <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                                <Link
                                    href="/admin/leases"
                                    className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-2 rounded bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
                                >
                                    <Save size={15} />
                                    <span>{processing ? 'Creating Lease...' : 'Execute Agreement'}</span>
                                </button>
                            </div>
                        </AdminCard>
                    </form>
                )}
            </div>
        </AdminLayout>
    );
}
