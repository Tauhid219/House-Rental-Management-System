import AdminCard from '@/components/admin/admin-card';
import Can from '@/components/can';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, router, useForm } from '@inertiajs/react';
import { Send, Trash2 } from 'lucide-react';
import { type FormEvent } from 'react';

interface NoticeItem {
    id: number;
    title: string;
    body: string;
    created_at: string;
    reads_count: number;
    still_shown: boolean; // reminders only
    tenant: { name: string } | null;
    created_by: { name: string } | null;
}

interface NoticesProps {
    tab: 'written' | 'reminders';
    notices: {
        data: NoticeItem[];
        links: { url: string | null; label: string; active: boolean }[];
        last_page: number;
    };
    tenants: { id: number; name: string; phone: string }[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Tenant Notices', href: '/admin/notices' },
];

const TABS = [
    { key: 'written', label: 'Written notices', href: '/admin/notices' },
    { key: 'reminders', label: 'Automatic reminders', href: '/admin/notices?tab=reminders' },
];

const inputClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300';
const errorClass = 'mt-1 text-xs text-rose-600 dark:text-rose-400';

export default function NoticeIndex({ tab, notices, tenants }: NoticesProps) {
    const { data, setData, post, processing, errors, reset } = useForm({ tenant_id: '', title: '', body: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/notices', { preserveScroll: true, onSuccess: () => reset() });
    };

    const remove = (notice: NoticeItem) => {
        if (confirm(`Delete "${notice.title}"? Tenants no longer see it.`)) {
            router.delete(`/admin/notices/${notice.id}`, { preserveScroll: true });
        }
    };

    return (
        <AdminLayout title="Tenant Notices" breadcrumbs={breadcrumbs}>
            <div className="max-w-4xl space-y-6">
                <Can permission="create notices">
                    <AdminCard title="Write a notice">
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="tenant_id" className={labelClass}>
                                        To
                                    </label>
                                    <select
                                        id="tenant_id"
                                        value={data.tenant_id}
                                        onChange={(e) => setData('tenant_id', e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="">All current tenants</option>
                                        {tenants.map((tenant) => (
                                            <option key={tenant.id} value={tenant.id}>
                                                {tenant.name} ({tenant.phone})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.tenant_id && <p className={errorClass}>{errors.tenant_id}</p>}
                                </div>
                                <div>
                                    <label htmlFor="title" className={labelClass}>
                                        Title
                                    </label>
                                    <input
                                        id="title"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        maxLength={150}
                                        required
                                        aria-describedby="title-note"
                                        className={inputClass}
                                    />
                                    <p id="title-note" className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        May show on the tenant's lock screen, so leave out private details.
                                    </p>
                                    {errors.title && <p className={errorClass}>{errors.title}</p>}
                                </div>
                            </div>
                            <div>
                                <label htmlFor="body" className={labelClass}>
                                    Text
                                </label>
                                <textarea
                                    id="body"
                                    rows={5}
                                    value={data.body}
                                    onChange={(e) => setData('body', e.target.value)}
                                    maxLength={5000}
                                    required
                                    className={inputClass}
                                />
                                {errors.body && <p className={errorClass}>{errors.body}</p>}
                            </div>
                            <div className="flex flex-wrap items-center gap-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    <Send size={14} />
                                    <span>Send notice</span>
                                </button>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Shown in the tenant portal. It cannot be edited after sending.
                                </p>
                            </div>
                        </form>
                    </AdminCard>
                </Can>

                <nav aria-label="Kinds of notices" className="flex gap-1 border-b border-slate-200 dark:border-slate-800">
                    {TABS.map(({ key, label, href }) => (
                        <Link
                            key={key}
                            href={href}
                            preserveScroll
                            preserveState
                            aria-current={tab === key ? 'page' : undefined}
                            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${
                                tab === key
                                    ? 'border-blue-600 text-blue-700 dark:text-blue-400'
                                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                            }`}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>

                <AdminCard title={tab === 'reminders' ? 'Automatic reminders' : 'Sent notices'}>
                    {tab === 'reminders' && (
                        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                            Sent daily at 10:00 to tenants with portal access: unpaid bills 2 days before and 3 and 10 days after the due date, and
                            leases 60 and 30 days before they end.
                        </p>
                    )}
                    {notices.data.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {tab === 'reminders' ? 'No reminders sent yet.' : 'No notices yet.'}
                        </p>
                    ) : (
                        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                            {notices.data.map((notice) => (
                                <li key={notice.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                                    <div className="min-w-0 flex-1 text-sm text-slate-700 dark:text-slate-300">
                                        <h3 className="font-bold break-words text-slate-900 dark:text-white">{notice.title}</h3>
                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            To {notice.tenant?.name ?? 'all current tenants'},{' '}
                                            {new Date(notice.created_at).toLocaleDateString('en-GB')}
                                            {notice.created_by && `, by ${notice.created_by.name}`}.{' '}
                                            {notice.tenant ? (notice.reads_count > 0 ? 'Read.' : 'Not read yet.') : `Read by ${notice.reads_count}.`}
                                            {tab === 'reminders' && !notice.still_shown && ' No longer shown to the tenant.'}
                                        </p>
                                        <p className="mt-2 break-words whitespace-pre-line">{notice.body}</p>
                                    </div>
                                    <Can permission="delete notices">
                                        <button
                                            type="button"
                                            onClick={() => remove(notice)}
                                            aria-label={`Delete ${notice.title}`}
                                            title="Delete"
                                            className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </Can>
                                </li>
                            ))}
                        </ul>
                    )}
                    {notices.last_page > 1 && (
                        <div className="mt-4 flex flex-wrap gap-1 border-t border-slate-100 pt-4 dark:border-slate-800">
                            {notices.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`rounded px-2.5 py-1 text-xs font-medium ${
                                        link.active
                                            ? 'bg-blue-600 text-white'
                                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </AdminCard>
            </div>
        </AdminLayout>
    );
}
