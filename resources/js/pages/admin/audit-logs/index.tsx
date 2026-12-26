import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, router } from '@inertiajs/react';
import React, { useState } from 'react';

interface AuditEntry {
    id: number;
    user_name: string | null;
    action: string;
    subject_type: string;
    subject_label: string;
    changes: Record<string, { old: unknown; new: unknown }> | null;
    created_at: string;
}

interface AuditLogProps {
    logs: {
        data: AuditEntry[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
        current_page: number;
        last_page: number;
    };
    filters: Partial<Record<'search' | 'user_id' | 'type' | 'action' | 'from' | 'to', string>>;
    users: { id: number; name: string }[];
    types: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Audit Log', href: '/admin/audit-logs' },
];

const ACTIONS: Record<string, { label: string; className: string }> = {
    created: { label: 'Created', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' },
    updated: { label: 'Changed', className: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' },
    voided: { label: 'Voided', className: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
    deleted: { label: 'Deleted', className: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' },
};

const inputClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300';

/** RentInvoice becomes "Rent invoice" */
const typeName = (type: string) => type.replace(/(?!^)([A-Z])/g, (letter) => ` ${letter.toLowerCase()}`);

const fieldName = (field: string) => {
    const words = field.replace(/_id$/, '').replaceAll('_', ' ');

    return words.charAt(0).toUpperCase() + words.slice(1);
};

const display = (value: unknown) => {
    if (value === null || value === undefined || value === '') return 'empty';

    return Array.isArray(value) ? value.join(', ') || 'none' : String(value);
};

function Changes({ entry }: { entry: AuditEntry }) {
    const changes = Object.entries(entry.changes ?? {});

    if (changes.length === 0) {
        return <span className="text-slate-400">-</span>;
    }

    const list = (
        <ul className="space-y-1">
            {changes.map(([field, { old, new: next }]) => (
                <li key={field} className="break-words">
                    <span className="font-semibold">{fieldName(field)}:</span>{' '}
                    {entry.action === 'deleted' ? (
                        display(old)
                    ) : old === '[hidden]' ? (
                        'changed (value not recorded)'
                    ) : (
                        <>
                            {display(old)} <span aria-label="to">→</span> {display(next)}
                        </>
                    )}
                </li>
            ))}
        </ul>
    );

    if (changes.length <= 4) {
        return list;
    }

    return (
        <details>
            <summary className="cursor-pointer font-semibold text-blue-600 dark:text-blue-400">{changes.length} fields</summary>
            <div className="mt-1">{list}</div>
        </details>
    );
}

export default function AuditLogIndex({ logs, filters, users, types }: AuditLogProps) {
    const [form, setForm] = useState({
        search: filters.search ?? '',
        user_id: filters.user_id ?? '',
        type: filters.type ?? '',
        action: filters.action ?? '',
        from: filters.from ?? '',
        to: filters.to ?? '',
    });

    const set = (name: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm((prev) => ({ ...prev, [name]: e.target.value }));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/audit-logs', Object.fromEntries(Object.entries(form).filter(([, value]) => value !== '')), { preserveState: true });
    };

    return (
        <AdminLayout title="Audit Log" breadcrumbs={breadcrumbs}>
            <div className="space-y-6">
                <AdminCard>
                    <form onSubmit={handleSubmit} className="grid grid-cols-2 items-end gap-4 lg:grid-cols-7">
                        <div>
                            <label htmlFor="search" className={labelClass}>
                                Record
                            </label>
                            <input
                                id="search"
                                type="search"
                                value={form.search}
                                onChange={set('search')}
                                placeholder="Number or name"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label htmlFor="user_id" className={labelClass}>
                                User
                            </label>
                            <select id="user_id" value={form.user_id} onChange={set('user_id')} className={inputClass}>
                                <option value="">Everyone</option>
                                {users.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="type" className={labelClass}>
                                Type
                            </label>
                            <select id="type" value={form.type} onChange={set('type')} className={inputClass}>
                                <option value="">All types</option>
                                {types.map((type) => (
                                    <option key={type} value={type}>
                                        {typeName(type)}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="action" className={labelClass}>
                                Action
                            </label>
                            <select id="action" value={form.action} onChange={set('action')} className={inputClass}>
                                <option value="">All actions</option>
                                {Object.entries(ACTIONS).map(([value, { label }]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="from" className={labelClass}>
                                From
                            </label>
                            <input id="from" type="date" value={form.from} onChange={set('from')} className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="to" className={labelClass}>
                                To
                            </label>
                            <input id="to" type="date" value={form.to} onChange={set('to')} className={inputClass} />
                        </div>
                        <div className="col-span-2 flex gap-2 lg:col-span-1">
                            <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">
                                Filter
                            </button>
                            <a
                                href="/admin/audit-logs"
                                className="rounded border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Clear
                            </a>
                        </div>
                    </form>
                </AdminCard>

                <AdminCard title={`Changes (${logs.total})`} noPadding>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[48rem] text-left text-xs text-slate-600 dark:text-slate-300">
                            <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60">
                                <tr>
                                    <th className="px-5 py-3.5">When</th>
                                    <th className="px-5 py-3.5">Who</th>
                                    <th className="px-5 py-3.5">Action</th>
                                    <th className="px-5 py-3.5">Record</th>
                                    <th className="w-2/5 px-5 py-3.5">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {logs.data.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-8 text-center text-slate-400">
                                            No changes found.
                                        </td>
                                    </tr>
                                )}
                                {logs.data.map((entry) => (
                                    <tr key={entry.id} className="align-top">
                                        <td className="px-5 py-3.5 whitespace-nowrap">
                                            {new Date(entry.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                        </td>
                                        <td className="px-5 py-3.5">{entry.user_name ?? 'System'}</td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${ACTIONS[entry.action]?.className ?? ''}`}
                                            >
                                                {ACTIONS[entry.action]?.label ?? entry.action}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="font-semibold text-slate-900 dark:text-white">{entry.subject_label}</div>
                                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{typeName(entry.subject_type)}</div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <Changes entry={entry} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {logs.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 dark:border-slate-800">
                            <span className="text-xs text-slate-500">
                                Page {logs.current_page} of {logs.last_page}
                            </span>
                            <div className="flex flex-wrap items-center gap-1">
                                {logs.links.map((link, index) => (
                                    <Link
                                        key={index}
                                        href={link.url || '#'}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`rounded px-2.5 py-1 text-xs ${
                                            link.active
                                                ? 'bg-blue-600 font-bold text-white'
                                                : link.url
                                                  ? 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                                  : 'pointer-events-none text-slate-300 dark:text-slate-600'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </AdminCard>
            </div>
        </AdminLayout>
    );
}
