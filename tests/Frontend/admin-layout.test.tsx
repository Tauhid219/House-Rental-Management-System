import AdminLayout from '@/layouts/admin-layout';
import { render, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { signIn } from './support';

const sidebar = () => within(screen.getByRole('complementary'));

test('the menu shows only what the user may open', () => {
    signIn(['view flats']);
    render(<AdminLayout>Page</AdminLayout>);

    expect(sidebar().getByText('Flats & Units')).toBeTruthy();
    expect(sidebar().queryByText('Tenants')).toBeNull();
    expect(sidebar().queryByText('FINANCIAL BILLING')).toBeNull(); // an empty section has no heading
    expect(sidebar().queryByText('System Users')).toBeNull();
});

test('only an admin sees users and roles', () => {
    signIn([], { role: 'admin' });
    render(<AdminLayout>Page</AdminLayout>);

    expect(sidebar().getByText('System Users')).toBeTruthy();
    expect(sidebar().getByText('Roles & Permissions')).toBeTruthy();
});

test('the open page is marked in the menu', () => {
    signIn(['view flats', 'view tenants'], { url: '/admin/tenants/5/edit' });
    render(<AdminLayout>Page</AdminLayout>);

    expect(sidebar().getByText('Tenants').closest('a')?.dataset.navActive).toBe('true');
    expect(sidebar().getByText('Flats & Units').closest('a')?.dataset.navActive).toBe('false');
});
