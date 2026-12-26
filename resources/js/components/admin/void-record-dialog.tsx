import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useForm } from '@inertiajs/react';
import { Ban } from 'lucide-react';
import React, { useState } from 'react';

interface VoidRecordDialogProps {
    /** Document number shown to the user, e.g. PAY-202612-0001 */
    recordNo: string;
    /** What voiding does to the related amounts */
    consequence: string;
    url: string;
}

/** Asks for a reason, then voids a money record. */
export default function VoidRecordDialog({ recordNo, consequence, url }: VoidRecordDialogProps) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({ void_reason: '' });

    const handleOpenChange = (next: boolean) => {
        setOpen(next);
        if (!next) {
            reset();
            clearErrors();
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(url, { preserveScroll: true, onSuccess: () => handleOpenChange(false) });
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <button
                    type="button"
                    aria-label={`Void ${recordNo}`}
                    className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                >
                    <Ban size={13} />
                    <span>Void</span>
                </button>
            </DialogTrigger>
            <DialogContent className="text-left whitespace-normal">
                <DialogTitle>Void {recordNo}?</DialogTitle>
                <DialogDescription>{consequence} The record is kept and marked as void. This cannot be undone.</DialogDescription>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="void_reason" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Reason *
                        </label>
                        <input
                            id="void_reason"
                            type="text"
                            maxLength={255}
                            value={data.void_reason}
                            onChange={(e) => setData('void_reason', e.target.value)}
                            placeholder="e.g. Entered against the wrong flat"
                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            required
                        />
                        {errors.void_reason && <p className="mt-1 text-[11px] text-rose-600">{errors.void_reason}</p>}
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
                            className="rounded bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                            {processing ? 'Voiding...' : 'Void record'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
