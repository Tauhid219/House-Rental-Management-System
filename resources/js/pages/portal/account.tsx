import Details from '@/components/portal/details';
import LogoutButton from '@/components/portal/logout-button';
import PushSettings from '@/components/portal/push-settings';
import PortalLayout from '@/layouts/portal-layout';
import { fullDate, money } from '@/lib/bangla';
import { Link } from '@inertiajs/react';

interface LeaseItem {
    flat: string | null;
    active: boolean;
    start: string;
    end: string | null;
    rent: number;
    advance: { received: number; adjusted: number; refunded: number; balance: number };
}

export default function PortalAccount({ pushKey, leases }: { pushKey: string | null; leases: LeaseItem[] }) {
    return (
        <PortalLayout title="অ্যাকাউন্ট">
            <h1 className="mb-4 text-2xl font-bold">অ্যাকাউন্ট</h1>

            {leases.length === 0 && <p className="text-slate-600 dark:text-slate-300">কোনো চুক্তির তথ্য নেই।</p>}
            <div className="space-y-5">
                {leases.map((lease) => (
                    <section key={`${lease.flat}-${lease.start}`} className="rounded-lg bg-white px-4 py-3 dark:bg-slate-900">
                        <h2 className="py-1 text-lg font-bold">
                            ফ্ল্যাট {lease.flat}
                            {!lease.active && <span className="text-sm font-normal text-slate-600 dark:text-slate-300"> (চুক্তি শেষ)</span>}
                        </h2>
                        <Details
                            rows={[
                                ['চুক্তি শুরু', fullDate(lease.start)],
                                ['চুক্তির মেয়াদ শেষ', lease.end && fullDate(lease.end)],
                                ['মাসিক ভাড়া', money(lease.rent)],
                                ['এডভান্স জমা', money(lease.advance.received)],
                                ['বিল থেকে কাটা', lease.advance.adjusted > 0 ? money(lease.advance.adjusted) : null],
                                ['ফেরত দেওয়া', lease.advance.refunded > 0 ? money(lease.advance.refunded) : null],
                                ['এডভান্সের বাকি', money(lease.advance.balance)],
                            ]}
                        />
                    </section>
                ))}
            </div>

            <PushSettings pushKey={pushKey} />

            <section className="mt-6 text-sm text-slate-600 dark:text-slate-300 [@media(display-mode:standalone)]:hidden">
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">ফোনে অ্যাপের মতো রাখুন</h2>
                <p className="mt-1">
                    Android-এ Chrome-এর মেনু (⋮) থেকে "Add to Home screen" বাছুন। iPhone-এ Safari-র Share বোতাম থেকে "Add to Home Screen" বাছুন।
                </p>
            </section>

            <div className="mt-6 grid gap-3">
                <Link href="/my/password" className="rounded-lg border border-slate-400 py-3 text-center font-semibold dark:border-slate-600">
                    পাসওয়ার্ড বদলান
                </Link>
                <LogoutButton className="rounded-lg border border-slate-400 py-3 text-center font-semibold dark:border-slate-600" />
            </div>
        </PortalLayout>
    );
}
