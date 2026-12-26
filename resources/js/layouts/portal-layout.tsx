import { Head, Link, usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';

interface PortalLayoutProps {
    title: string;
    children: ReactNode;
}

interface PortalSharedProps {
    auth: { user: { name: string } | null };
    flash: { success: string | null };
    [key: string]: unknown;
}

/** The tenant portal, made for a phone first. */
export default function PortalLayout({ title, children }: PortalLayoutProps) {
    const { auth, flash } = usePage<PortalSharedProps>().props;

    return (
        <div lang="bn" className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <Head title={title} />
            <header className="bg-slate-800 text-white">
                <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                        <p className="text-xs text-slate-300">Skyline Heights</p>
                        {auth.user && <p className="truncate font-semibold">{auth.user.name}</p>}
                    </div>
                    {auth.user && (
                        <Link
                            href="/my/logout"
                            method="post"
                            as="button"
                            className="shrink-0 rounded-lg border border-slate-500 px-3 py-2 text-sm hover:bg-slate-700"
                        >
                            বের হোন
                        </Link>
                    )}
                </div>
            </header>
            <main className="mx-auto max-w-lg px-4 py-6">
                {flash.success && (
                    <p
                        role="status"
                        className="mb-4 rounded-lg bg-emerald-100 px-4 py-3 text-sm text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100"
                    >
                        {flash.success}
                    </p>
                )}
                {children}
            </main>
        </div>
    );
}
