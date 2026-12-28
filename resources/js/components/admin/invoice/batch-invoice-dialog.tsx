import { toDateInput } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { X, Zap } from 'lucide-react';
import React from 'react';

/** Bills every active lease for one month. */
export default function BatchInvoiceDialog({ currentMonth, onClose }: { currentMonth: string; onClose: () => void }) {
    const { data, setData, post, processing, errors } = useForm({
        billing_month: currentMonth,
        due_date: toDateInput(new Date(new Date().getFullYear(), new Date().getMonth(), 7)),
        other_charges: 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/invoices/batch', {
            onSuccess: onClose,
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                        <Zap size={18} className="text-indigo-600" />
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">Batch Generate Monthly Invoices</h3>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        Automatically creates monthly rent invoices for <strong>all currently active leases</strong>. Active units that already have
                        an invoice generated for the selected month will be safely skipped. Rent, service charge and the other fixed charges come from
                        each lease.
                    </p>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Billing Month (YYYY-MM) *</label>
                            <input
                                type="month"
                                value={data.billing_month}
                                onChange={(e) => setData('billing_month', e.target.value)}
                                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                required
                            />
                            {errors.billing_month && <p className="mt-1 text-[11px] text-rose-600">{errors.billing_month}</p>}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Payment Due Date *</label>
                            <input
                                type="date"
                                value={data.due_date}
                                onChange={(e) => setData('due_date', e.target.value)}
                                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                required
                            />
                            {errors.due_date && <p className="mt-1 text-[11px] text-rose-600">{errors.due_date}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Other Charges for Every Bill (৳)
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="100"
                                value={data.other_charges}
                                onChange={(e) => setData('other_charges', Number(e.target.value))}
                                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-1.5 rounded bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                        >
                            <Zap size={14} />
                            <span>{processing ? 'Generating Invoices...' : 'Generate Invoices'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
