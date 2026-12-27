import { usePush } from '@/hooks/use-push';
import { useState } from 'react';

const DISMISSED = 'portal-push-offer-dismissed';

const wasDismissed = () => {
    try {
        return localStorage.getItem(DISMISSED) !== null;
    } catch {
        return true; // storage is blocked, so an answer could not be remembered
    }
};

/** Offers notifications on the home page until the tenant answers. The account page always has the button. */
export default function PushOffer({ pushKey }: { pushKey: string | null }) {
    const { state, busy, failed, turnOn } = usePush(pushKey);
    const [dismissed, setDismissed] = useState(wasDismissed);

    if (dismissed || state !== 'off') return null;

    const dismiss = () => {
        localStorage.setItem(DISMISSED, '1');
        setDismissed(true);
    };

    return (
        <section className="mb-4 rounded-lg bg-white p-4 dark:bg-slate-900">
            <h2 className="font-bold">ফোনে নোটিফিকেশন চান?</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">নতুন নোটিশ বা বিলের রিমাইন্ডার এলে জানতে পারবেন।</p>
            <div className="mt-3 flex gap-3">
                <button
                    type="button"
                    onClick={turnOn}
                    disabled={busy}
                    className="flex-1 rounded-lg bg-blue-600 py-2.5 font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {busy ? 'চালু হচ্ছে…' : 'চালু করুন'}
                </button>
                <button
                    type="button"
                    onClick={dismiss}
                    className="flex-1 rounded-lg border border-slate-400 py-2.5 font-semibold dark:border-slate-600"
                >
                    এখন না
                </button>
            </div>
            {failed && (
                <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-400">
                    কাজটি হয়নি। একটু পর আবার চেষ্টা করুন।
                </p>
            )}
        </section>
    );
}
