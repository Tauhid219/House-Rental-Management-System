import BottomNav from '@/components/admin/layout/bottom-nav';
import { adminMenu } from '@/components/admin/layout/menu';
import UserMenu from '@/components/admin/layout/user-menu';
import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import Can from '@/components/can';
import { useCan } from '@/hooks/use-can';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { AlertCircle, BookOpen, CheckCircle2, ChevronRight, Globe, Home as HomeIcon, Menu, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface AdminLayoutProps {
    children: React.ReactNode;
    title?: string;
    breadcrumbs?: BreadcrumbItem[];
}

export default function AdminLayout({ children, title, breadcrumbs = [] }: AdminLayoutProps) {
    const page = usePage<SharedData & { flash?: { success?: string; error?: string } }>();
    const { auth, flash } = page.props;
    const can = useCan();
    const currentUrl = page.url;

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const sidebarNavRef = useRef<HTMLDivElement>(null);
    const isRestoringRef = useRef(false);

    // Save sidebar scroll position on user scrolling
    const handleSidebarScroll = (e: React.UIEvent<HTMLDivElement>) => {
        // Prevent accidental reset during initial mount or programmatic scroll
        if (isRestoringRef.current) return;
        const top = e.currentTarget.scrollTop;
        if (top > 0) {
            sessionStorage.setItem('admin_sidebar_scroll', String(top));
        }
    };

    // Save scroll position immediately before navigation click
    const handleNavClick = () => {
        if (sidebarNavRef.current) {
            sessionStorage.setItem('admin_sidebar_scroll', String(sidebarNavRef.current.scrollTop));
        }
        if (window.innerWidth < 1024) {
            setIsMobileMenuOpen(false);
        }
    };

    // Restore sidebar scroll position and guarantee active item is centered & visible
    useEffect(() => {
        isRestoringRef.current = true;
        let attempts = 0;

        const performScrollRestore = () => {
            const navContainer = sidebarNavRef.current;
            if (!navContainer) return;

            const containerRect = navContainer.getBoundingClientRect();
            // Wait for valid layout dimensions
            if (containerRect.height === 0 && attempts < 15) {
                attempts++;
                requestAnimationFrame(performScrollRestore);
                return;
            }

            const activeLink = navContainer.querySelector<HTMLElement>('[data-nav-active="true"]');
            const savedScroll = sessionStorage.getItem('admin_sidebar_scroll');

            let isPositionRestored = false;
            if (savedScroll !== null) {
                const scrollVal = Number(savedScroll);
                if (!isNaN(scrollVal) && scrollVal > 0) {
                    navContainer.scrollTop = scrollVal;
                    isPositionRestored = true;
                }
            }

            // Verify if the active link is visible inside the container
            if (activeLink) {
                const linkRect = activeLink.getBoundingClientRect();
                const isFullyVisible = linkRect.top >= containerRect.top && linkRect.bottom <= containerRect.bottom;

                if (!isFullyVisible || !isPositionRestored) {
                    const deltaFromCenter = linkRect.top - containerRect.top - containerRect.height / 2 + linkRect.height / 2;
                    const targetScroll = Math.max(0, navContainer.scrollTop + deltaFromCenter);
                    navContainer.scrollTop = targetScroll;
                    sessionStorage.setItem('admin_sidebar_scroll', String(targetScroll));
                }
            }

            setTimeout(() => {
                isRestoringRef.current = false;
            }, 300);
        };

        // Try immediately, on next animation frame, and after 60ms & 150ms for layout stability
        performScrollRestore();
        const rafId = requestAnimationFrame(performScrollRestore);
        const t1 = setTimeout(performScrollRestore, 60);
        const t2 = setTimeout(performScrollRestore, 150);

        return () => {
            cancelAnimationFrame(rafId);
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, [currentUrl]);

    const navItems = adminMenu(currentUrl, auth?.user?.role === 'admin', can);

    return (
        <div className="flex min-h-screen flex-col bg-[#f4f6f9] font-sans text-slate-800 antialiased dark:bg-slate-950 dark:text-slate-100 print:block print:min-h-0 print:bg-white print:text-slate-900">
            {title && <Head title={title} />}

            {/* Top Navbar */}
            <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 print:hidden">
                {/* Left controls */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => {
                            if (window.innerWidth < 1024) {
                                setIsMobileMenuOpen(!isMobileMenuOpen);
                            } else {
                                setIsSidebarOpen(!isSidebarOpen);
                            }
                        }}
                        className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        title="Toggle Navigation"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="hidden items-center gap-3 text-xs font-medium text-slate-500 sm:flex dark:text-slate-400">
                        <Link href="/dashboard" className="transition-colors hover:text-blue-600">
                            Dashboard
                        </Link>
                        <span>•</span>
                        <Can permission="view flats">
                            <Link href="/admin/flats" className="transition-colors hover:text-blue-600">
                                Flats
                            </Link>
                        </Can>
                        <span>•</span>
                        <Can permission="view contacts">
                            <Link href="/admin/contacts" className="transition-colors hover:text-blue-600">
                                Inquiries
                            </Link>
                        </Can>
                    </div>
                </div>

                {/* Right controls */}
                <div className="flex items-center gap-3">
                    <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 md:inline-flex dark:bg-slate-800 dark:text-slate-300"
                    >
                        <Globe size={13} className="text-blue-600" />
                        <span>Live Website</span>
                    </a>

                    <a
                        href="/admin/manual/bn"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="User Manual (বাংলা)"
                        className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    >
                        <BookOpen size={13} className="text-blue-600" />
                        <span>Help</span>
                    </a>

                    {/* Theme Switcher (Light / Dark / System) */}
                    <AppearanceToggleDropdown />

                    <UserMenu user={auth?.user} />
                </div>
            </header>

            {/* Layout Wrapper: Sidebar + Content Wrapper */}
            <div className="relative flex flex-1 overflow-hidden print:block print:overflow-visible">
                {/* AdminLTE 3 Dark Charcoal Sidebar */}
                <aside
                    className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-[#343a40] text-[#c2c7d0] transition-all duration-300 ease-in-out lg:static lg:z-auto print:hidden ${
                        isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden lg:w-16'
                    } ${isMobileMenuOpen ? '!w-64 translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
                >
                    {/* Brand Link */}
                    <div className="flex h-14 items-center justify-between border-b border-[#4b545c] bg-[#343a40] px-4">
                        <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded bg-blue-600 font-black text-white shadow">S</div>
                            <div className={`leading-none transition-opacity duration-200 ${!isSidebarOpen && 'lg:hidden'}`}>
                                <span className="block text-sm font-bold tracking-wide text-white">SKYLINE</span>
                                <span className="block text-[10px] font-light text-slate-400">AdminLTE 3 Portal</span>
                            </div>
                        </Link>
                        <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white lg:hidden">
                            <X size={18} />
                        </button>
                    </div>

                    {/* User Panel */}
                    <div className={`flex items-center gap-3 border-b border-[#4b545c] p-4 transition-opacity ${!isSidebarOpen && 'lg:hidden'}`}>
                        <div className="relative">
                            <div className="flex size-9 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white ring-1 ring-slate-500">
                                {auth?.user?.name ? auth.user.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-[#343a40]"></span>
                        </div>
                        <div className="overflow-hidden leading-tight">
                            <span className="block truncate text-xs font-semibold text-white">{auth?.user?.name || 'Administrator'}</span>
                            <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                                <span className="size-1.5 rounded-full bg-emerald-400"></span> Online
                            </span>
                        </div>
                    </div>

                    {/* Sidebar Nav items */}
                    <div
                        ref={sidebarNavRef}
                        onScroll={handleSidebarScroll}
                        className="relative flex-1 space-y-4 overflow-y-auto px-2 py-3 text-xs font-medium"
                    >
                        {navItems.map((section, idx) => (
                            <div key={idx} className="space-y-1">
                                <div
                                    className={`px-3 py-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase ${!isSidebarOpen && 'lg:hidden'}`}
                                >
                                    {section.category}
                                </div>
                                {section.items.map((item, itemIdx) => {
                                    const Icon = item.icon;
                                    if (item.isExternal) {
                                        return (
                                            <a
                                                key={itemIdx}
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group flex items-center gap-3 rounded-md px-3 py-2 text-[#c2c7d0] transition-all hover:bg-[#4f5962] hover:text-white"
                                            >
                                                <Icon size={18} className="shrink-0" />
                                                <span className={`truncate ${!isSidebarOpen && 'lg:hidden'}`}>{item.title}</span>
                                            </a>
                                        );
                                    }
                                    return (
                                        <Link
                                            key={itemIdx}
                                            href={item.url}
                                            data-nav-active={item.isActive ? 'true' : 'false'}
                                            onClick={handleNavClick}
                                            className={`group flex items-center gap-3 rounded-md px-3 py-2 transition-all ${
                                                item.isActive
                                                    ? 'bg-[#007bff] font-semibold text-white shadow-sm'
                                                    : 'text-[#c2c7d0] hover:bg-[#4f5962] hover:text-white'
                                            }`}
                                        >
                                            <Icon size={18} className="shrink-0" />
                                            <span className={`truncate ${!isSidebarOpen && 'lg:hidden'}`}>{item.title}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        ))}
                    </div>

                    {/* Sidebar Footer */}
                    <div
                        className={`border-t border-[#4b545c] p-3 pb-16 text-center text-[10px] text-slate-400 lg:pb-3 ${!isSidebarOpen && 'lg:hidden'}`}
                    >
                        <span>Skyline Heights v3.1</span>
                    </div>
                </aside>

                {/* Mobile Backdrop */}
                {isMobileMenuOpen && (
                    <div className="fixed inset-0 z-30 bg-black/50 lg:hidden print:hidden" onClick={() => setIsMobileMenuOpen(false)} />
                )}

                {/* Content Wrapper (AdminLTE .content-wrapper) */}
                <div className="flex min-w-0 flex-1 flex-col overflow-y-auto pb-16 lg:pb-0 print:block print:w-full print:overflow-visible print:bg-white print:pb-0">
                    {/* Content Header */}
                    <div className="border-b border-slate-200/80 bg-white px-4 py-3 sm:px-6 sm:py-4 dark:border-slate-800 dark:bg-slate-900/50 print:hidden">
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100">{title || 'Dashboard'}</h1>

                            {/* Breadcrumbs */}
                            {breadcrumbs.length > 0 && (
                                <nav className="flex items-center space-x-1 text-xs text-slate-500 dark:text-slate-400">
                                    <Link href="/dashboard" className="flex items-center transition-colors hover:text-blue-600">
                                        <HomeIcon size={13} className="mr-1" />
                                        Home
                                    </Link>
                                    {breadcrumbs.map((crumb, idx) => (
                                        <React.Fragment key={idx}>
                                            <ChevronRight size={12} className="text-slate-400" />
                                            {crumb.href ? (
                                                <Link href={crumb.href} className="transition-colors hover:text-blue-600">
                                                    {crumb.title}
                                                </Link>
                                            ) : (
                                                <span className="font-semibold text-slate-700 dark:text-slate-300">{crumb.title}</span>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </nav>
                            )}
                        </div>
                    </div>

                    {/* Flash Toast Alerts */}
                    {flash?.success && (
                        <div className="mx-4 mt-3 flex items-center gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 shadow-sm sm:mx-6 sm:mt-4 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300 print:hidden">
                            <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{flash.success}</span>
                        </div>
                    )}
                    {flash?.error && (
                        <div className="mx-4 mt-3 flex items-center gap-2.5 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 shadow-sm sm:mx-6 sm:mt-4 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300 print:hidden">
                            <AlertCircle size={16} className="shrink-0 text-rose-600 dark:text-rose-400" />
                            <span>{flash.error}</span>
                        </div>
                    )}

                    {/* Main Page Body */}
                    <main className="flex-1 p-3 sm:p-6 print:m-0 print:block print:w-full print:overflow-visible print:bg-white print:p-0">
                        {children}
                    </main>

                    {/* AdminLTE Footer */}
                    <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 sm:flex-row sm:px-6 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 print:hidden">
                        <div>
                            <strong>
                                Copyright &copy; 2026{' '}
                                <Link href="/" className="text-blue-600 hover:underline">
                                    Skyline Heights Residency
                                </Link>
                                .
                            </strong>{' '}
                            All rights reserved.
                        </div>
                        <div className="text-[11px] text-slate-400">
                            <b>AdminLTE Theme</b> 3.1.0 • Laravel 12 & Inertia React
                        </div>
                    </footer>
                </div>
            </div>

            <BottomNav currentUrl={currentUrl} isMenuOpen={isMobileMenuOpen} onToggleMenu={() => setIsMobileMenuOpen((prev) => !prev)} />
        </div>
    );
}
