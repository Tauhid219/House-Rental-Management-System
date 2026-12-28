import TenantForm from '@/components/admin/tenant-form';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Tenants', href: '/admin/tenants' },
    { title: 'Register New Tenant', href: '/admin/tenants/create' },
];

export default function TenantCreate() {
    return (
        <AdminLayout title="Register Tenant Profile • Skyline Heights" breadcrumbs={breadcrumbs}>
            <TenantForm />
        </AdminLayout>
    );
}
