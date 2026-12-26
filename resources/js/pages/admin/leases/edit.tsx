import AdminCard from '@/components/admin/admin-card';
import LeaseChargesFields, { type LeaseCharges } from '@/components/admin/lease-charges-fields';
import { useCan } from '@/hooks/use-can';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import React from 'react';

interface LeaseEditProps {
    lease: LeaseCharges & {
        id: number;
        start_date: string;
        end_date: string | null;
        agreed_monthly_rent: number | string;
        current_rent: number;
        advance_paid: number | string;
        tenant?: { name: string };
        flat?: { flat_number: string };
    };
}

const inputClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-900';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300';

export default function LeaseEdit({ lease }: LeaseEditProps) {
    const can = useCan();
    const mayChangeAdvance = can('refund advances');
    const { data, setData, put, processing, errors } = useForm({
        start_date: lease.start_date,
        end_date: lease.end_date ?? '',
        agreed_monthly_rent: String(lease.agreed_monthly_rent),
        advance_paid: String(lease.advance_paid),
        default_water_bill: String(lease.default_water_bill),
        default_service_charge: String(lease.default_service_charge),
        default_internet_bill: String(lease.default_internet_bill),
        default_guard_bill: String(lease.default_guard_bill),
        default_gas_type: lease.default_gas_type,
        default_electricity_type: lease.default_electricity_type,
    });
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Leases', href: '/admin/leases' },
        { title: `Lease #${lease.id}`, href: `/admin/leases/${lease.id}` },
        { title: 'Edit', href: `/admin/leases/${lease.id}/edit` },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/admin/leases/${lease.id}`);
    };

    return (
        <AdminLayout title={`Edit lease #${lease.id}`} breadcrumbs={breadcrumbs}>
            <form onSubmit={handleSubmit} className="max-w-3xl">
                <AdminCard title={`Flat ${lease.flat?.flat_number ?? 'N/A'}: ${lease.tenant?.name ?? 'Unassigned'}`}>
                    <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
                        Use this to correct the terms. Bills already issued keep their amounts. For a new term or a rent increase, renew the lease
                        instead.
                    </p>
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="start_date" className={labelClass}>
                                    Start date *
                                </label>
                                <input
                                    id="start_date"
                                    type="date"
                                    value={data.start_date}
                                    onChange={(e) => setData('start_date', e.target.value)}
                                    className={inputClass}
                                    required
                                />
                                {errors.start_date && <p className="mt-1 text-[11px] text-rose-600">{errors.start_date}</p>}
                            </div>
                            <div>
                                <label htmlFor="end_date" className={labelClass}>
                                    End date (optional)
                                </label>
                                <input
                                    id="end_date"
                                    type="date"
                                    value={data.end_date}
                                    onChange={(e) => setData('end_date', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.end_date && <p className="mt-1 text-[11px] text-rose-600">{errors.end_date}</p>}
                            </div>
                            <div>
                                <label htmlFor="agreed_monthly_rent" className={labelClass}>
                                    Monthly rent (৳) *
                                </label>
                                <input
                                    id="agreed_monthly_rent"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.agreed_monthly_rent}
                                    onChange={(e) => setData('agreed_monthly_rent', e.target.value)}
                                    className={inputClass}
                                    required
                                />
                                {Number(lease.agreed_monthly_rent) !== lease.current_rent && (
                                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                        This is the renewed rent. Until it starts, bills use ৳{lease.current_rent.toLocaleString()}.
                                    </p>
                                )}
                                {errors.agreed_monthly_rent && <p className="mt-1 text-[11px] text-rose-600">{errors.agreed_monthly_rent}</p>}
                            </div>
                            <div>
                                <label htmlFor="advance_paid" className={labelClass}>
                                    Advance / security deposit received (৳) *
                                </label>
                                <input
                                    id="advance_paid"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.advance_paid}
                                    onChange={(e) => setData('advance_paid', e.target.value)}
                                    disabled={!mayChangeAdvance}
                                    className={inputClass}
                                    required
                                />
                                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                    {mayChangeAdvance
                                        ? 'Only to correct a mistake. For new money, issue an advance receipt.'
                                        : 'Only someone who may refund advances can change this.'}
                                </p>
                                {errors.advance_paid && <p className="mt-1 text-[11px] text-rose-600">{errors.advance_paid}</p>}
                            </div>
                        </div>
                        <LeaseChargesFields data={data} errors={errors} onChange={setData} />
                    </div>
                    <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                        <Link
                            href={`/admin/leases/${lease.id}`}
                            className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            <Save size={15} />
                            <span>{processing ? 'Saving...' : 'Save changes'}</span>
                        </button>
                    </div>
                </AdminCard>
            </form>
        </AdminLayout>
    );
}
