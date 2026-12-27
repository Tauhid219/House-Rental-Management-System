import TextField from '@/components/portal/text-field';
import PortalLayout from '@/layouts/portal-layout';
import { deviceEndpoint } from '@/lib/push';
import { Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

export default function PortalPassword({ firstTime }: { firstTime: boolean }) {
    const { data, setData, transform, put, processing, errors, reset } = useForm({ current_password: '', password: '', password_confirmation: '' });

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        // Notifications end on the other devices, but not on this one
        const endpoint = await deviceEndpoint();
        transform((fields) => ({ ...fields, endpoint }));
        put('/my/password', { onError: () => reset() });
    };

    return (
        <PortalLayout title="পাসওয়ার্ড বদলান" navigation={!firstTime}>
            <h1 className="text-2xl font-bold">{firstTime ? 'নিজের পাসওয়ার্ড দিন' : 'পাসওয়ার্ড বদলান'}</h1>
            {firstTime && (
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    অফিসের দেওয়া পাসওয়ার্ডটি অস্থায়ী। এগোতে হলে নিজের একটি পাসওয়ার্ড দিন।
                </p>
            )}

            <form onSubmit={submit} className="mt-6 space-y-5">
                {!firstTime && (
                    <TextField
                        id="current_password"
                        label="এখনকার পাসওয়ার্ড"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        error={errors.current_password}
                    />
                )}
                <TextField
                    id="password"
                    label="নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                />
                <TextField
                    id="password_confirmation"
                    label="নতুন পাসওয়ার্ড আবার লিখুন"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={data.password_confirmation}
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                />
                <button
                    type="submit"
                    disabled={processing}
                    className="w-full rounded-lg bg-blue-600 py-3 text-base font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    সেভ করুন
                </button>
            </form>

            {!firstTime && (
                <Link href="/my/account" className="mt-6 inline-block py-2 text-sm font-semibold text-blue-700 underline dark:text-blue-400">
                    ফিরে যান
                </Link>
            )}
        </PortalLayout>
    );
}
