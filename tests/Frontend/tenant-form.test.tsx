import TenantCreate from '@/pages/admin/tenants/create';
import TenantEdit from '@/pages/admin/tenants/edit';
import { router } from '@inertiajs/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

const tenant = () => ({
    id: 7,
    name: 'Karim',
    nid_passport: '123',
    phone: '01711',
    family_members: 3,
    children: [{ name: 'Arafat', brc: '55' }],
    status: 'past' as const,
});

test('a new tenant is sent with the children that were added', async () => {
    const post = vi.spyOn(router, 'post').mockImplementation(() => undefined);
    const user = userEvent.setup();
    render(<TenantCreate />);

    await user.type(screen.getByPlaceholderText('e.g. Mahmudul Hasan'), 'Rahim');
    await user.type(screen.getByPlaceholderText('e.g. 1989521748291'), '1989');
    await user.type(screen.getByPlaceholderText('+880 1711...'), '01811');
    await user.click(screen.getByRole('button', { name: /Add Child/ }));
    await user.type(screen.getByPlaceholderText('e.g. Arafat Hasan'), 'Mitu');
    await user.click(screen.getByRole('button', { name: 'Register Complete Profile' }));

    expect(post).toHaveBeenCalledOnce();
    expect(post.mock.calls[0][0]).toBe('/admin/tenants');
    expect(post.mock.calls[0][1]).toMatchObject({
        name: 'Rahim',
        nid_passport: '1989',
        phone: '01811',
        children: [{ name: 'Mitu', brc: '' }],
        adult_members: [],
        family_members: 1,
        status: 'active',
    });
});

test('editing keeps what was saved and sends the change to that tenant', async () => {
    const put = vi.spyOn(router, 'put').mockImplementation(() => undefined);
    const user = userEvent.setup();
    const saved = tenant();
    render(<TenantEdit tenant={saved} />);

    await user.type(screen.getByDisplayValue('Arafat'), ' Hasan');
    await user.click(screen.getByRole('button', { name: 'Save Updated Profile' }));

    expect(put.mock.calls[0][0]).toBe('/admin/tenants/7');
    expect(put.mock.calls[0][1]).toMatchObject({ name: 'Karim', children: [{ name: 'Arafat Hasan', brc: '55' }], family_members: 3, status: 'past' });
    expect(saved.children[0].name).toBe('Arafat'); // the page's own data stays as the server sent it
});

test('a child can be removed', async () => {
    const put = vi.spyOn(router, 'put').mockImplementation(() => undefined);
    const user = userEvent.setup();
    render(<TenantEdit tenant={tenant()} />);

    await user.click(screen.getByTitle('Remove child'));
    await user.click(screen.getByRole('button', { name: 'Save Updated Profile' }));

    expect(put.mock.calls[0][1]).toMatchObject({ children: [] });
});
