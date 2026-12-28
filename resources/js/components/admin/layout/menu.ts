import {
    BarChart3,
    BookOpen,
    Building2,
    Coins,
    CreditCard,
    FileCheck,
    FileText,
    Globe,
    History,
    LayoutGrid,
    LucideIcon,
    Mail,
    Megaphone,
    Receipt,
    ShieldCheck,
    User,
    UserCheck,
    Users,
    Wrench,
} from 'lucide-react';

export interface AdminNavItem {
    title: string;
    url: string;
    icon: LucideIcon;
    isActive: boolean;
    isExternal?: boolean;
    permission?: string;
}

export interface AdminNavSection {
    category: string;
    items: AdminNavItem[];
}

/** The sidebar of the admin panel: only the sections and pages this user may open. */
export function adminMenu(currentUrl: string, isAdmin: boolean, can: (permission: string) => boolean): AdminNavSection[] {
    const allNavItems: AdminNavSection[] = [
        {
            category: 'MAIN',
            items: [
                {
                    title: 'Dashboard',
                    url: '/dashboard',
                    icon: LayoutGrid,
                    isActive: currentUrl === '/dashboard',
                },
            ],
        },
        {
            category: 'PROPERTY MANAGEMENT',
            items: [
                {
                    title: 'Flats & Units',
                    url: '/admin/flats',
                    permission: 'view flats',
                    icon: Building2,
                    isActive: currentUrl.startsWith('/admin/flats'),
                },
                {
                    title: 'Tenants',
                    url: '/admin/tenants',
                    permission: 'view tenants',
                    icon: Users,
                    isActive: currentUrl.startsWith('/admin/tenants'),
                },
                {
                    title: 'Lease Agreements',
                    url: '/admin/leases',
                    permission: 'view leases',
                    icon: FileText,
                    isActive: currentUrl.startsWith('/admin/leases'),
                },
                {
                    title: 'Maintenance',
                    url: '/admin/maintenances',
                    permission: 'view maintenances',
                    icon: Wrench,
                    isActive: currentUrl.startsWith('/admin/maintenances'),
                },
            ],
        },
        {
            category: 'FINANCIAL BILLING',
            items: [
                {
                    title: 'Rent Invoices',
                    url: '/admin/invoices',
                    permission: 'view invoices',
                    icon: Receipt,
                    isActive: currentUrl.startsWith('/admin/invoices'),
                },
                {
                    title: 'Advance Invoices',
                    url: '/admin/advance-invoices',
                    permission: 'view invoices',
                    icon: FileCheck,
                    isActive: currentUrl.startsWith('/admin/advance-invoices'),
                },
                {
                    title: 'Payments & Receipts',
                    url: '/admin/payments',
                    permission: 'view payments',
                    icon: CreditCard,
                    isActive: currentUrl.startsWith('/admin/payments'),
                },
                {
                    title: 'Building Expenses',
                    url: '/admin/expenses',
                    permission: 'view expenses',
                    icon: Coins,
                    isActive: currentUrl.startsWith('/admin/expenses'),
                },
            ],
        },
        {
            category: 'REPORTS & ANALYTICS',
            items: [
                {
                    title: 'Financial Reports',
                    url: '/admin/reports',
                    permission: 'view reports',
                    icon: BarChart3,
                    isActive: currentUrl.startsWith('/admin/reports'),
                },
                {
                    title: 'Audit Log',
                    url: '/admin/audit-logs',
                    permission: 'view audit log',
                    icon: History,
                    isActive: currentUrl.startsWith('/admin/audit-logs'),
                },
            ],
        },
        {
            category: 'COMMUNICATION',
            items: [
                {
                    title: 'Tenant Notices',
                    url: '/admin/notices',
                    permission: 'view notices',
                    icon: Megaphone,
                    isActive: currentUrl.startsWith('/admin/notices'),
                },
                {
                    title: 'Tour Inquiries / Leads',
                    url: '/admin/contacts',
                    permission: 'view contacts',
                    icon: Mail,
                    isActive: currentUrl.startsWith('/admin/contacts'),
                },
            ],
        },
        ...(isAdmin
            ? [
                  {
                      category: 'ACCESS CONTROL (RBAC)',
                      items: [
                          {
                              title: 'Roles & Permissions',
                              url: '/admin/roles',
                              icon: ShieldCheck,
                              isActive: currentUrl.startsWith('/admin/roles'),
                          },
                          {
                              title: 'System Users',
                              url: '/admin/users',
                              icon: UserCheck,
                              isActive: currentUrl.startsWith('/admin/users'),
                          },
                      ],
                  },
              ]
            : []),
        {
            category: 'ACCOUNT & SETTINGS',
            items: [
                {
                    title: 'Profile Settings',
                    url: '/admin/profile',
                    icon: User,
                    isActive: currentUrl.startsWith('/admin/profile'),
                },
            ],
        },
        {
            category: 'HELP',
            items: [
                {
                    title: 'User Manual (বাংলা)',
                    url: '/admin/manual/bn',
                    icon: BookOpen,
                    isActive: false,
                    isExternal: true,
                },
                {
                    title: 'User Manual (English)',
                    url: '/admin/manual/en',
                    icon: BookOpen,
                    isActive: false,
                    isExternal: true,
                },
            ],
        },
        {
            category: 'SHORTCUTS',
            items: [
                {
                    title: 'Public Showcase Site',
                    url: '/',
                    icon: Globe,
                    isActive: false,
                    isExternal: true,
                },
            ],
        },
    ];

    return allNavItems
        .map((section) => ({ ...section, items: section.items.filter((item) => !item.permission || can(item.permission)) }))
        .filter((section) => section.items.length > 0);
}
