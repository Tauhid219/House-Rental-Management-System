import TextField from '@/components/portal/text-field';
import PortalLayout from '@/layouts/portal-layout';
import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

export default function PortalLogin() {
    const { data, setData, post, processing, errors, reset } = useForm({ phone: '', password: '', remember: true as boolean });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/my/login', { onFinish: () => reset('password') });
    };

    return (
        <PortalLayout title="ভাড়াটিয়া লগইন" navigation={false}>
            <h1 className="text-2xl font-bold">ভাড়াটিয়া লগইন</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">নিজের বিল, পেমেন্ট ও নোটিশ দেখতে লগইন করুন।</p>

            <form onSubmit={submit} className="mt-6 space-y-5">
                <TextField
                    id="phone"
                    label="মোবাইল নম্বর"
                    type="tel"
                    autoComplete="username"
                    placeholder="01XXXXXXXXX"
                    required
                    value={data.phone}
                    onChange={(e) => setData('phone', e.target.value)}
                    error={errors.phone}
                />
                <TextField
                    id="password"
                    label="পাসওয়ার্ড"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                />
                <label className="flex items-center gap-2.5 py-1 text-sm">
                    <input
                        type="checkbox"
                        checked={data.remember}
                        onChange={(e) => setData('remember', e.target.checked)}
                        className="size-5 rounded accent-blue-600"
                    />
                    এই ফোনে লগইন রাখুন
                </label>
                <button
                    type="submit"
                    disabled={processing}
                    className="w-full rounded-lg bg-blue-600 py-3 text-base font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    লগইন
                </button>
            </form>

            <p className="mt-6 text-sm text-slate-600 dark:text-slate-300">
                পাসওয়ার্ড ভুলে গেলে বা এখনো না পেলে অফিসে যোগাযোগ করুন। অফিসের কর্মীরা{' '}
                <a href="/login" className="font-semibold text-blue-700 underline dark:text-blue-400">
                    এখানে লগইন
                </a>{' '}
                করবেন।
            </p>
        </PortalLayout>
    );
}
