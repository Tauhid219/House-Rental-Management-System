import DocumentsCard, { type DocumentItem, type DocumentOptions } from '@/components/admin/documents-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

interface TenantDocumentsProps {
    tenant: { id: number; name: string; phone: string };
    documents: DocumentItem[];
    documentOptions: DocumentOptions;
}

export default function TenantDocuments({ tenant, documents, documentOptions }: TenantDocumentsProps) {
    const baseUrl = `/admin/tenants/${tenant.id}/documents`;
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Tenants', href: '/admin/tenants' },
        { title: `${tenant.name}: documents`, href: baseUrl },
    ];

    return (
        <AdminLayout title={`${tenant.name}: documents`} breadcrumbs={breadcrumbs}>
            <div className="max-w-4xl space-y-4">
                <Link
                    href="/admin/tenants"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                    <ArrowLeft size={14} />
                    <span>All tenants</span>
                </Link>
                <DocumentsCard
                    documents={documents}
                    options={documentOptions}
                    baseUrl={baseUrl}
                    defaultCategory="nid"
                    editPermission="edit tenants"
                    deletePermission="delete tenants"
                />
            </div>
        </AdminLayout>
    );
}
