import AdminCard from '@/components/admin/admin-card';
import Can from '@/components/can';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, router } from '@inertiajs/react';
import {
    Baby,
    Briefcase,
    Edit3,
    Eye,
    FileText,
    Heart,
    Home as HomeIcon,
    KeyRound,
    Mail,
    Phone,
    PlusCircle,
    Trash2,
    UserCheck,
    Users,
    X,
} from 'lucide-react';
import React, { useState } from 'react';

interface ChildItem {
    name: string;
    brc: string;
}

interface AdultMemberItem {
    name: string;
    relation: string;
    nid: string;
    phone?: string;
}

interface TenantItem {
    id: number;
    name: string;
    spouse_name?: string;
    spouse_nid?: string;
    spouse_phone?: string;
    children?: ChildItem[];
    adult_members?: AdultMemberItem[];
    nid_passport: string;
    phone: string;
    email?: string;
    emergency_contact?: string;
    occupation?: string;
    job_office_name?: string;
    job_office_address?: string;
    family_members: number;
    present_address?: string;
    permanent_address?: string;
    status: 'active' | 'past';
    active_lease?: {
        flat?: {
            id: number;
            flat_number: string;
            floor: string;
        };
    };
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface TenantsIndexProps {
    tenants: {
        data: TenantItem[];
        links: PaginationLink[];
        total: number;
        current_page: number;
        last_page: number;
    };
    filters: {
        search?: string;
        status?: string;
    };
    stats: {
        total: number;
        active: number;
        past: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Tenants Management', href: '/admin/tenants' },
];

export default function TenantsIndex({ tenants, filters, stats }: TenantsIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [selectedTenant, setSelectedTenant] = useState<TenantItem | null>(null);

    const handleFilterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/tenants',
            {
                search,
                status,
            },
            { preserveState: true },
        );
    };

    const handleDelete = (tenant: TenantItem) => {
        if (confirm(`Are you sure you want to remove tenant profile for ${tenant.name}?`)) {
            router.delete(`/admin/tenants/${tenant.id}`);
        }
    };

    return (
        <AdminLayout title="Tenants & Residents Directory • Skyline Heights" breadcrumbs={breadcrumbs}>
            {/* Quick Stat Pill Widgets */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-semibold text-slate-400 uppercase">Total Registered Tenants</div>
                    <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</div>
                </div>
                <div className="rounded-md border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm dark:border-emerald-950 dark:bg-emerald-950/20">
                    <div className="text-xs font-semibold text-emerald-600 uppercase dark:text-emerald-400">Active Residents</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">{stats.active}</div>
                </div>
                <div className="rounded-md border border-slate-200 bg-slate-50/50 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Past Residents</div>
                    <div className="mt-1 text-2xl font-bold text-slate-700 dark:text-slate-300">{stats.past}</div>
                </div>
            </div>

            {/* Filter Card */}
            <AdminCard variant="default" className="mb-6">
                <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Search Tenants (Name, Phone, NID, Office)
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Hasan, 01711..., 1989..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">Residency Status</label>
                        <div className="flex gap-2">
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                            >
                                <option value="all">All Statuses</option>
                                <option value="active">Active Residents</option>
                                <option value="past">Past Residents</option>
                            </select>
                            <button
                                type="submit"
                                className="rounded bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                            >
                                Filter
                            </button>
                        </div>
                    </div>
                </form>
            </AdminCard>

            {/* Tenants Table Card */}
            <AdminCard
                title={
                    <div className="flex items-center gap-2">
                        <Users size={18} className="text-blue-600" />
                        <span>Tenants Directory ({tenants.total})</span>
                    </div>
                }
                tools={
                    <Can permission="create tenants">
                        <Link
                            href="/admin/tenants/create"
                            className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                        >
                            <PlusCircle size={14} />
                            <span>Register New Tenant</span>
                        </Link>
                    </Can>
                }
                variant="primary"
                noPadding
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                        <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-5 py-3.5">Tenant Name & Family</th>
                                <th className="px-5 py-3.5">Contact Info</th>
                                <th className="px-5 py-3.5">NID / Passport</th>
                                <th className="px-5 py-3.5">Job / Office</th>
                                <th className="px-5 py-3.5">Assigned Flat</th>
                                <th className="px-5 py-3.5 text-center">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {tenants.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-slate-400">
                                        No tenants registered matching your search.
                                    </td>
                                </tr>
                            ) : (
                                tenants.data.map((tenant) => (
                                    <tr key={tenant.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                        <td className="px-5 py-3.5">
                                            <div className="font-bold text-slate-900 dark:text-white">{tenant.name}</div>
                                            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                                {tenant.spouse_name && (
                                                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                                                        <Heart size={11} /> {tenant.spouse_name}
                                                    </span>
                                                )}
                                                {tenant.children && tenant.children.length > 0 && (
                                                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                                                        <Baby size={11} /> {tenant.children.length} Child(ren)
                                                    </span>
                                                )}
                                                <span>• {tenant.family_members} Members</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                                                <Phone size={12} className="text-slate-400" />
                                                <span>{tenant.phone}</span>
                                            </div>
                                            {tenant.email && (
                                                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                                                    <Mail size={12} />
                                                    <span>{tenant.email}</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            {tenant.nid_passport}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {tenant.job_office_name ? (
                                                <div>
                                                    <div className="font-medium text-slate-800 dark:text-slate-200">{tenant.job_office_name}</div>
                                                    <div className="text-[10px] text-slate-400">{tenant.occupation || 'Employee'}</div>
                                                </div>
                                            ) : (
                                                <span className="text-[11px] text-slate-400">{tenant.occupation || '—'}</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {tenant.active_lease?.flat ? (
                                                <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                                    <HomeIcon size={12} />
                                                    Flat {tenant.active_lease.flat.flat_number} ({tenant.active_lease.flat.floor})
                                                </span>
                                            ) : (
                                                <span className="text-[11px] text-slate-400 italic">No active lease</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                                                    tenant.status === 'active'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                }`}
                                            >
                                                {tenant.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() => setSelectedTenant(tenant)}
                                                    className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800"
                                                    title="View Full Details (বিস্তারিত দেখুন)"
                                                >
                                                    <Eye size={15} />
                                                </button>
                                                <Link
                                                    href={`/admin/tenants/${tenant.id}/documents`}
                                                    className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                    title="Documents"
                                                    aria-label={`Documents of ${tenant.name}`}
                                                >
                                                    <FileText size={15} />
                                                </Link>
                                                <Can permission="manage tenant logins">
                                                    <Link
                                                        href={`/admin/tenants/${tenant.id}/portal-access`}
                                                        className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                        title="Portal access"
                                                        aria-label={`Portal access of ${tenant.name}`}
                                                    >
                                                        <KeyRound size={15} />
                                                    </Link>
                                                </Can>
                                                <Can permission="edit tenants">
                                                    <Link
                                                        href={`/admin/tenants/${tenant.id}/edit`}
                                                        className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                        title="Edit profile"
                                                    >
                                                        <Edit3 size={15} />
                                                    </Link>
                                                </Can>
                                                <Can permission="delete tenants">
                                                    <button
                                                        onClick={() => handleDelete(tenant)}
                                                        className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                                                        title="Remove tenant"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </Can>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {tenants.links.length > 3 && (
                    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 dark:border-slate-800">
                        <span className="text-xs text-slate-500">
                            Showing page {tenants.current_page} of {tenants.last_page} ({tenants.total} records)
                        </span>
                        <div className="flex gap-1">
                            {tenants.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                                        link.active
                                            ? 'bg-blue-600 text-white'
                                            : !link.url
                                              ? 'cursor-not-allowed text-slate-300 dark:text-slate-600'
                                              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </AdminCard>

            {/* Comprehensive Tenant Details Modal */}
            {selectedTenant && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                            <div className="flex items-center gap-2">
                                <Users size={20} className="text-blue-600" />
                                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                    {selectedTenant.name} — Full Details (ভাড়াটিয়ার বিস্তারিত তথ্য)
                                </h3>
                            </div>
                            <button
                                onClick={() => setSelectedTenant(null)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-4 space-y-5 text-xs text-slate-700 dark:text-slate-300">
                            {/* Primary Details Grid */}
                            <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-3.5 sm:grid-cols-3 dark:bg-slate-800/50">
                                <div>
                                    <span className="text-[11px] text-slate-400">Mobile Phone:</span>
                                    <p className="font-semibold text-slate-900 dark:text-white">{selectedTenant.phone}</p>
                                </div>
                                <div>
                                    <span className="text-[11px] text-slate-400">NID / Passport:</span>
                                    <p className="font-mono font-semibold text-slate-900 dark:text-white">{selectedTenant.nid_passport}</p>
                                </div>
                                <div>
                                    <span className="text-[11px] text-slate-400">Email:</span>
                                    <p className="font-medium text-slate-900 dark:text-white">{selectedTenant.email || '—'}</p>
                                </div>
                                <div>
                                    <span className="text-[11px] text-slate-400">Emergency Contact:</span>
                                    <p className="font-medium text-slate-900 dark:text-white">{selectedTenant.emergency_contact || '—'}</p>
                                </div>
                                <div>
                                    <span className="text-[11px] text-slate-400">Occupation:</span>
                                    <p className="font-medium text-slate-900 dark:text-white">{selectedTenant.occupation || '—'}</p>
                                </div>
                                <div>
                                    <span className="text-[11px] text-slate-400">Family Members:</span>
                                    <p className="font-medium text-slate-900 dark:text-white">{selectedTenant.family_members} persons</p>
                                </div>
                            </div>

                            {/* Spouse Info */}
                            {selectedTenant.spouse_name && (
                                <div className="rounded-lg border border-rose-100 bg-rose-50/40 p-3.5 dark:border-rose-950/50 dark:bg-rose-950/20">
                                    <div className="mb-2 flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-300">
                                        <Heart size={14} />
                                        <span>Spouse Information (স্ত্রী / স্বামীর তথ্য)</span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <div>
                                            <span className="text-[11px] text-slate-500">Name:</span>
                                            <p className="font-semibold">{selectedTenant.spouse_name}</p>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-slate-500">NID No:</span>
                                            <p className="font-mono font-semibold">{selectedTenant.spouse_nid || '—'}</p>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-slate-500">Mobile Phone:</span>
                                            <p className="font-semibold">{selectedTenant.spouse_phone || '—'}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Children Info */}
                            {selectedTenant.children && selectedTenant.children.length > 0 && (
                                <div className="rounded-lg border border-amber-100 bg-amber-50/40 p-3.5 dark:border-amber-950/50 dark:bg-amber-950/20">
                                    <div className="mb-2 flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
                                        <Baby size={14} />
                                        <span>Children Information (সন্তান / অপ্রাপ্তবয়স্কদের বার্থ সার্টিফিকেট BRC নং)</span>
                                    </div>
                                    <div className="space-y-1.5">
                                        {selectedTenant.children.map((c, i) => (
                                            <div key={i} className="flex justify-between border-b border-amber-100/60 pb-1 text-xs">
                                                <span className="font-medium">
                                                    #{i + 1}. {c.name || 'Unnamed Child'}
                                                </span>
                                                <span className="font-mono text-slate-600 dark:text-slate-300">BRC: {c.brc || 'Not specified'}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Other Adult Members */}
                            {selectedTenant.adult_members && selectedTenant.adult_members.length > 0 && (
                                <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-3.5 dark:border-indigo-950/50 dark:bg-indigo-950/20">
                                    <div className="mb-2 flex items-center gap-1.5 font-bold text-indigo-700 dark:text-indigo-300">
                                        <UserCheck size={14} />
                                        <span>Other Adult Members (অন্যান্য প্রাপ্তবয়স্ক সদস্যদের NID)</span>
                                    </div>
                                    <div className="space-y-1.5">
                                        {selectedTenant.adult_members.map((m, i) => (
                                            <div key={i} className="flex flex-wrap justify-between border-b border-indigo-100/60 pb-1 text-xs">
                                                <span className="font-medium">
                                                    #{i + 1}. {m.name} ({m.relation})
                                                </span>
                                                <span className="font-mono text-slate-600 dark:text-slate-300">
                                                    NID: {m.nid} {m.phone ? `• Phone: ${m.phone}` : ''}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Job Information */}
                            {selectedTenant.job_office_name && (
                                <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-3.5 dark:border-emerald-950/50 dark:bg-emerald-950/20">
                                    <div className="mb-2 flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                                        <Briefcase size={14} />
                                        <span>Employment & Workplace (কর্মস্থল ও অফিসের ঠিকানা)</span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <div>
                                            <span className="text-[11px] text-slate-500">Name of Office:</span>
                                            <p className="font-semibold">{selectedTenant.job_office_name}</p>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-slate-500">Office Present Address:</span>
                                            <p>{selectedTenant.job_office_address || '—'}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Addresses */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/40">
                                    <span className="text-[11px] font-semibold text-slate-500">Present Address (বর্তমান ঠিকানা):</span>
                                    <p className="mt-1">{selectedTenant.present_address || '—'}</p>
                                </div>
                                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/40">
                                    <span className="text-[11px] font-semibold text-slate-500">Permanent Address (স্থায়ী ঠিকানা):</span>
                                    <p className="mt-1">{selectedTenant.permanent_address || '—'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                            <Can permission="edit tenants">
                                <Link
                                    href={`/admin/tenants/${selectedTenant.id}/edit`}
                                    className="rounded bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                >
                                    Edit Profile
                                </Link>
                            </Can>
                            <button
                                onClick={() => setSelectedTenant(null)}
                                className="rounded border border-slate-300 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
