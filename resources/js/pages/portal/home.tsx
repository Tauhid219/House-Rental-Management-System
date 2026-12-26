import PortalLayout from '@/layouts/portal-layout';
import { Link } from '@inertiajs/react';

export default function PortalHome({ flat }: { flat: string | null }) {
    return (
        <PortalLayout title="হোম">
            <h1 className="text-2xl font-bold">{flat ? `ফ্ল্যাট ${flat}` : 'এখন কোনো ফ্ল্যাট নেই'}</h1>
            <Link href="/my/password" className="mt-6 inline-block py-2 text-sm font-semibold text-blue-700 underline dark:text-blue-400">
                পাসওয়ার্ড বদলান
            </Link>
        </PortalLayout>
    );
}
