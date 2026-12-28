import { type User as Account } from '@/types';
import { Link, router } from '@inertiajs/react';
import { ChevronDown, LogOut, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';

/** The signed-in person's name in the top bar, with their profile and sign-out. */
export default function UserMenu({ user }: { user?: Account }) {
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 rounded-full p-1 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
                <div className="flex size-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white shadow-sm">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <span className="hidden max-w-[120px] truncate text-xs font-semibold sm:inline-block">{user?.name || 'Admin'}</span>
                <ChevronDown size={14} className="text-slate-400" />
            </button>

            {isOpen && (
                <div
                    className="absolute right-0 z-50 mt-2 w-48 rounded-md border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-800 dark:bg-slate-900"
                    onMouseLeave={() => setIsOpen(false)}
                >
                    <div className="border-b border-slate-100 px-4 py-2 dark:border-slate-800">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{user?.name}</p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{user?.email}</p>
                        <span className="mt-1 inline-block rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800 uppercase dark:bg-blue-900/50 dark:text-blue-200">
                            {String(user?.role || 'User')}
                        </span>
                    </div>
                    <div className="py-1">
                        <Link
                            href="/admin/profile"
                            onClick={() => setIsOpen(false)}
                            className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <User size={14} className="text-slate-400" />
                            <span>Profile Settings</span>
                        </Link>
                        {user?.role === 'admin' && (
                            <Link
                                href="/admin/roles"
                                onClick={() => setIsOpen(false)}
                                className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <ShieldCheck size={14} className="text-slate-400" />
                                <span>Manage RBAC</span>
                            </Link>
                        )}
                    </div>
                    <div className="border-t border-slate-100 dark:border-slate-800">
                        <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                            <LogOut size={14} />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
