import { usePush } from '@/hooks/use-push';
import { type PushState } from '@/lib/push';

const EXPLANATION: Record<PushState, string> = {
    on: 'এই ফোনে নোটিফিকেশন চালু আছে।',
    off: 'নতুন নোটিশ বা বিলের রিমাইন্ডার এলে ফোনে জানতে পারবেন।',
    blocked: 'এই ব্রাউজারে নোটিফিকেশন বন্ধ করা আছে। ব্রাউজারের সেটিংস থেকে এই সাইটের নোটিফিকেশন চালু করুন, তারপর পাতাটি আবার খুলুন।',
    'needs-install':
        'iPhone-এ নোটিফিকেশন পেতে আগে নিচের নিয়মে পোর্টালটি হোম স্ক্রিনে রাখুন, তারপর সেখান থেকে খুলে চালু করুন। iOS 16.4 বা নতুন লাগবে।',
    unsupported: 'এই ব্রাউজারে নোটিফিকেশন চালু করা যায় না।',
};

/** Turns notifications on and off on the account page. */
export default function PushSettings({ pushKey }: { pushKey: string | null }) {
    const { state, busy, failed, turnOn, turnOff } = usePush(pushKey);

    if (state === null) return null;

    return (
        <section className="mt-6 rounded-lg bg-white p-4 dark:bg-slate-900">
            <h2 className="text-lg font-bold">নোটিফিকেশন</h2>
            <p role="status" className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {EXPLANATION[state]}
            </p>
            {state === 'off' && (
                <button
                    type="button"
                    onClick={turnOn}
                    disabled={busy}
                    className="mt-3 w-full rounded-lg bg-blue-600 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {busy ? 'চালু হচ্ছে…' : 'নোটিফিকেশন চালু করুন'}
                </button>
            )}
            {state === 'on' && (
                <button
                    type="button"
                    onClick={turnOff}
                    disabled={busy}
                    className="mt-3 w-full rounded-lg border border-slate-400 py-3 font-semibold disabled:opacity-60 dark:border-slate-600"
                >
                    নোটিফিকেশন বন্ধ করুন
                </button>
            )}
            {failed && (
                <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-400">
                    কাজটি হয়নি। একটু পর আবার চেষ্টা করুন।
                </p>
            )}
        </section>
    );
}
