import TenantForm, { type TenantData } from '@/components/admin/tenant-form';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';

export default function TenantEdit({ tenant }: { tenant: TenantData }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Tenants', href: '/admin/tenants' },
        { title: `Edit ${tenant.name}`, href: `/admin/tenants/${tenant.id}/edit` },
    ];

    return (
        <AdminLayout title={`Edit Tenant ${tenant.name} • Skyline Heights`} breadcrumbs={breadcrumbs}>
            <TenantForm tenant={tenant} />
        </AdminLayout>
    );
}
