import Can from '@/components/can';
import { Link } from '@inertiajs/react';
import { Building2, LayoutGrid, Menu, Receipt, Users } from 'lucide-react';

interface BottomNavProps {
    currentUrl: string;
    isMenuOpen: boolean;
    onToggleMenu: () => void;
}

/** The bar at the bottom of the screen on phones. */
export default function BottomNav({ currentUrl, isMenuOpen, onToggleMenu }: BottomNavProps) {
    return (
        <nav className="fixed right-0 bottom-0 left-0 z-50 flex h-14 items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-1 shadow-lg backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95 print:hidden">
            <Link
                href="/dashboard"
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                    currentUrl === '/dashboard'
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
            >
                <LayoutGrid size={18} />
                <span>Dashboard</span>
            </Link>

            <Can permission="view flats">
                <Link
                    href="/admin/flats"
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                        currentUrl.startsWith('/admin/flats')
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                >
                    <Building2 size={18} />
                    <span>Flats</span>
                </Link>
            </Can>

            <Can permission="view invoices">
                <Link
                    href="/admin/invoices"
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                        currentUrl.startsWith('/admin/invoices')
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                >
                    <Receipt size={18} />
                    <span>Invoices</span>
                </Link>
            </Can>

            <Can permission="view tenants">
                <Link
                    href="/admin/tenants"
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                        currentUrl.startsWith('/admin/tenants')
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                >
                    <Users size={18} />
                    <span>Tenants</span>
                </Link>
            </Can>

            <button
                onClick={onToggleMenu}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                    isMenuOpen
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                title="Toggle Menu"
                aria-label="Toggle navigation menu"
            >
                <Menu size={18} />
                <span>Menu</span>
            </button>
        </nav>
    );
}
