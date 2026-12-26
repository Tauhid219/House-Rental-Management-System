import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, router } from '@inertiajs/react';
import { ArrowLeft, Copy, KeyRound, Power } from 'lucide-react';
import { useState } from 'react';

interface PortalAccessProps {
    tenant: { id: number; name: string; phone: string };
    access: { on: boolean; waiting_for_first_login: boolean };
    portalUrl: string;
}

const xsrfToken = () => decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1] ?? '');

export default function PortalAccess({ tenant, access, portalUrl }: PortalAccessProps) {
    const url = `/admin/tenants/${tenant.id}/portal-access`;
    // Kept only here: it is gone when the page is left, and cannot be shown again
    const [password, setPassword] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Tenants', href: '/admin/tenants' },
        { title: `${tenant.name}: portal access`, href: url },
    ];

    const createPassword = async () => {
        if (access.on && !confirm(`Give ${tenant.name} a new password? The current one stops working and open sessions end.`)) {
            return;
        }

        setBusy(true);
        setError(null);
        setPassword(null);
        setCopied(false);
        try {
            const response = await fetch(url, { method: 'POST', headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrfToken() } });
            const body = await response.json();
            if (!response.ok) {
                setError(response.status === 422 ? body.message : 'This did not work. Reload the page and try again.');
                return;
            }
            setPassword(body.password);
            router.reload({ only: ['access'] });
        } catch {
            setError('The server could not be reached. Try again.');
        } finally {
            setBusy(false);
        }
    };

    const turnOff = () => {
        if (confirm(`Turn off portal access for ${tenant.name}? They are logged out and cannot log in again.`)) {
            router.delete(url, { preserveScroll: true, onSuccess: () => setPassword(null) });
        }
    };

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(`${portalUrl}\nমোবাইল নম্বর: ${tenant.phone}\nপাসওয়ার্ড: ${password}`);
            setCopied(true);
        } catch {
            setError('Copying is blocked by the browser. Select the text and copy it by hand.');
        }
    };

    return (
        <AdminLayout title={`${tenant.name}: portal access`} breadcrumbs={breadcrumbs}>
            <div className="max-w-2xl space-y-4">
                <Link
                    href="/admin/tenants"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                    <ArrowLeft size={14} />
                    <span>All tenants</span>
                </Link>

                <AdminCard title="Tenant portal">
                    <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm text-slate-700 dark:text-slate-300">
                        <dt className="text-slate-500 dark:text-slate-400">Access</dt>
                        <dd className="font-semibold">
                            {access.on ? 'On' : 'Off'}
                            {access.on && access.waiting_for_first_login && ' (temporary password not changed yet)'}
                        </dd>
                        <dt className="text-slate-500 dark:text-slate-400">Mobile number</dt>
                        <dd>{tenant.phone}</dd>
                        <dt className="text-slate-500 dark:text-slate-400">Address</dt>
                        <dd className="break-all">{portalUrl}</dd>
                    </dl>

                    {password && (
                        <div
                            role="status"
                            className="mt-5 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
                        >
                            <p>Temporary password. Give it to the tenant now, because it is not shown again. They choose their own at first login.</p>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                                <code className="text-xl font-bold tracking-widest select-all">{password}</code>
                                <button
                                    type="button"
                                    onClick={copy}
                                    className="inline-flex items-center gap-1.5 rounded border border-amber-400 px-3 py-1.5 text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/40"
                                >
                                    <Copy size={14} />
                                    <span>{copied ? 'Copied' : 'Copy with address and number'}</span>
                                </button>
                            </div>
                        </div>
                    )}
                    {error && (
                        <p role="alert" className="mt-4 text-sm font-medium text-rose-600 dark:text-rose-400">
                            {error}
                        </p>
                    )}

                    <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                        <button
                            type="button"
                            onClick={createPassword}
                            disabled={busy}
                            className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            <KeyRound size={14} />
                            <span>{access.on ? 'Reset password' : 'Turn on access'}</span>
                        </button>
                        {access.on && (
                            <button
                                type="button"
                                onClick={turnOff}
                                disabled={busy}
                                className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Power size={14} />
                                <span>Turn off access</span>
                            </button>
                        )}
                    </div>
                </AdminCard>
            </div>
        </AdminLayout>
    );
}
