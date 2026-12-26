import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toDateInput } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { RefreshCw } from 'lucide-react';
import React, { useState } from 'react';

interface RenewLeaseDialogProps {
    lease: { id: number; end_date: string | null; agreed_monthly_rent: number | string };
    today: string;
}

const inputClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300';

/** One more year, with the rent changing in the month after the current term. */
function suggestedTerms(endDate: string | null, today: string) {
    const [year, month, day] = (endDate ?? today).split('-').map(Number);
    // Day 0 of the next month is the last day of this one, so 29 February becomes 28
    const lastDay = new Date(year + 1, month, 0).getDate();

    return {
        end_date: toDateInput(new Date(year + 1, month - 1, Math.min(day, lastDay))),
        rent_from: toDateInput(new Date(year, month, 1)).slice(0, 7),
    };
}

export default function RenewLeaseDialog({ lease, today }: RenewLeaseDialogProps) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        ...suggestedTerms(lease.end_date, today),
        monthly_rent: String(Number(lease.agreed_monthly_rent)),
        notes: '',
    });

    const handleOpenChange = (next: boolean) => {
        setOpen(next);
        if (!next) {
            reset();
            clearErrors();
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/admin/leases/${lease.id}/renewals`, { preserveScroll: true, onSuccess: () => handleOpenChange(false) });
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                    <RefreshCw size={13} />
                    <span>Renew</span>
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Renew lease #{lease.id}</DialogTitle>
                <DialogDescription>
                    {lease.end_date ? `The current term ends on ${lease.end_date}.` : 'This lease has no end date.'} The advance and unpaid bills
                    carry on.
                </DialogDescription>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="renew_end_date" className={labelClass}>
                            New end date
                        </label>
                        <input
                            id="renew_end_date"
                            type="date"
                            value={data.end_date}
                            onChange={(e) => setData('end_date', e.target.value)}
                            className={inputClass}
                        />
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Clear it for a lease without an end date.</p>
                        {errors.end_date && <p className="mt-1 text-[11px] text-rose-600">{errors.end_date}</p>}
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="renew_rent" className={labelClass}>
                                Monthly rent (৳) *
                            </label>
                            <input
                                id="renew_rent"
                                type="number"
                                min="0"
                                step="0.01"
                                value={data.monthly_rent}
                                onChange={(e) => setData('monthly_rent', e.target.value)}
                                className={inputClass}
                                required
                            />
                            {errors.monthly_rent && <p className="mt-1 text-[11px] text-rose-600">{errors.monthly_rent}</p>}
                        </div>
                        <div>
                            <label htmlFor="renew_from" className={labelClass}>
                                Rent applies from *
                            </label>
                            <input
                                id="renew_from"
                                type="month"
                                value={data.rent_from}
                                onChange={(e) => setData('rent_from', e.target.value)}
                                className={inputClass}
                                required
                            />
                            {errors.rent_from && <p className="mt-1 text-[11px] text-rose-600">{errors.rent_from}</p>}
                        </div>
                    </div>
                    <div>
                        <label htmlFor="renew_notes" className={labelClass}>
                            Notes
                        </label>
                        <input
                            id="renew_notes"
                            type="text"
                            maxLength={1000}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            className={inputClass}
                        />
                        {errors.notes && <p className="mt-1 text-[11px] text-rose-600">{errors.notes}</p>}
                    </div>
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => handleOpenChange(false)}
                            className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {processing ? 'Renewing...' : 'Renew lease'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
