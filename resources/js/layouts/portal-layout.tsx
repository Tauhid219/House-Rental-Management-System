import { number } from '@/lib/bangla';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Bell, CreditCard, FileText, House, UserRound } from 'lucide-react';
import { type ReactNode } from 'react';

interface PortalLayoutProps {
    title: string;
    children: ReactNode;
    back?: { href: string; label: string };
    /** Off where the tenant cannot go elsewhere yet: login and the first password. */
    navigation?: boolean;
}

interface PortalSharedProps {
    auth: { user: { name: string } | null };
    flash: { success: string | null };
    unreadNotices: number;
    [key: string]: unknown;
}

const TABS = [
    { href: '/my', label: 'হোম', icon: House },
    { href: '/my/bills', label: 'বিল', icon: FileText },
    { href: '/my/payments', label: 'পেমেন্ট', icon: CreditCard },
    { href: '/my/notices', label: 'নোটিশ', icon: Bell },
    { href: '/my/account', label: 'অ্যাকাউন্ট', icon: UserRound },
];

/** The tenant portal, made for a phone first. */
export default function PortalLayout({ title, children, back, navigation = true }: PortalLayoutProps) {
    const { props, url } = usePage<PortalSharedProps>();
    const { auth, flash, unreadNotices } = props;
    const path = url.split('?')[0];
    const isCurrent = (href: string) => path === href || (href !== '/my' && path.startsWith(`${href}/`));

    return (
        <div lang="bn" className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100 print:bg-white">
            <Head title={title} />
            <header className="bg-slate-800 text-white print:hidden">
                <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                        <p className="text-xs text-slate-300">Skyline Heights</p>
                        {auth.user && <p className="truncate font-semibold">{auth.user.name}</p>}
                    </div>
                    {auth.user && !navigation && (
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
            <main className={`mx-auto max-w-lg px-4 py-6 print:p-0 ${navigation ? 'pb-28' : ''}`}>
                {back && (
                    <Link
                        href={back.href}
                        className="mb-3 inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-blue-700 dark:text-blue-400 print:hidden"
                    >
                        <ArrowLeft size={16} aria-hidden />
                        {back.label}
                    </Link>
                )}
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
            {navigation && (
                <nav
                    aria-label="প্রধান মেনু"
                    className="fixed inset-x-0 bottom-0 border-t border-slate-300 bg-white pb-[env(safe-area-inset-bottom)] dark:border-slate-700 dark:bg-slate-900 print:hidden"
                >
                    <ul className="mx-auto flex max-w-lg">
                        {TABS.map(({ href, label, icon: Icon }) => (
                            <li key={href} className="flex-1">
                                <Link
                                    href={href}
                                    aria-current={isCurrent(href) ? 'page' : undefined}
                                    className="flex flex-col items-center gap-1 py-2.5 text-xs text-slate-600 aria-[current=page]:font-bold aria-[current=page]:text-blue-700 dark:text-slate-300 dark:aria-[current=page]:text-blue-400"
                                >
                                    <span className="relative">
                                        <Icon size={20} aria-hidden />
                                        {href === '/my/notices' && unreadNotices > 0 && (
                                            <span className="absolute -top-1.5 left-3 min-w-4.5 rounded-full bg-rose-600 px-1 text-center text-[11px] leading-4.5 font-bold text-white">
                                                <span className="sr-only">না-পড়া </span>
                                                {number(unreadNotices)}
                                            </span>
                                        )}
                                    </span>
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
        </div>
    );
}
