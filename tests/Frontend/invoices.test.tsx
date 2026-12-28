import InvoiceCreate from '@/pages/admin/invoices/create';
import InvoicesIndex from '@/pages/admin/invoices/index';
import InvoiceShow from '@/pages/admin/invoices/show';
import { router } from '@inertiajs/react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { signIn } from './support';

const bill = {
    id: 9,
    invoice_no: 'BILL-202612-9',
    billing_month: '2026-12',
    rent_amount: '20000.00',
    water_bill: '1000.00',
    service_charge: '3500.00',
    utility_charges: '4500.00',
    other_charges: 0,
    advance_adjustment: '2000.00',
    discount: 0,
    total_payable: '22500.00',
    paid_amount: '500.00',
    due_amount: 22000,
    status: 'partially_paid' as const,
    created_at: '2026-12-01T06:00:00Z',
    tenant: { id: 1, name: 'Karim', phone: '01711' },
    lease: { start_date: '2026-01-01', flat: { id: 1, flat_number: 'A-1', floor: '1st Floor', size_sqft: 1200, bedrooms: 2 } },
};

const list = (invoice: object) => ({
    invoices: { data: [{ ...bill, ...invoice }], links: [], total: 1, current_page: 1, last_page: 1 },
    filters: {},
    stats: { total_invoices: 1, unpaid_count: 0, partially_paid_count: 1, paid_count: 0, total_payable: 22500, total_paid: 500, total_due: 22000 },
    billingMonths: ['2026-12'],
    currentMonth: '2026-12',
});

test('a bill prints as two copies with the same amounts', async () => {
    render(<InvoiceShow invoice={bill} />);

    expect(screen.getByText('TENANT COPY')).toBeTruthy();
    expect(screen.getByText('OFFICE COPY')).toBeTruthy();
    expect(screen.getAllByText('৳22,500 BDT')).toHaveLength(2);
    expect(screen.getAllByText('- ৳2,000')).toHaveLength(2);
    expect(screen.queryByText('Internet Bill')).toBeNull(); // charges that are zero are left out

    await userEvent.click(screen.getByRole('button', { name: 'Formal Invoice' }));

    expect(screen.queryByText('TENANT COPY')).toBeNull();
    expect(screen.getByText('৳22,000 BDT')).toBeTruthy();
});

test('collecting and deleting are offered only when allowed and possible', () => {
    signIn(['create payments', 'delete invoices']);
    const { unmount } = render(<InvoicesIndex {...list({})} />);
    expect(screen.getAllByText('Collect').length).toBeGreaterThan(0);
    expect(screen.queryByTitle('Delete Invoice')).toBeNull(); // money has been paid on it
    unmount();

    render(<InvoicesIndex {...list({ paid_amount: 0, status: 'unpaid' })} />);
    expect(screen.getAllByTitle('Delete Invoice').length).toBeGreaterThan(0);
});

test('the batch window sends the month, the due date and the extra charge', async () => {
    const post = vi.spyOn(router, 'post').mockImplementation(() => undefined);
    const user = userEvent.setup();
    signIn(['create invoices']);
    render(<InvoicesIndex {...list({})} />);

    await user.click(screen.getByRole('button', { name: 'Batch Generate Monthly Invoices' }));
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '300' } });
    await user.click(screen.getByRole('button', { name: 'Generate Invoices' }));

    expect(post.mock.calls[0][0]).toBe('/admin/invoices/batch');
    expect(post.mock.calls[0][1]).toEqual({ billing_month: '2026-12', due_date: expect.stringMatching(/^\d{4}-\d{2}-07$/), other_charges: 300 });
});

test('a renewed rent is billed only from its own month', () => {
    const lease = {
        id: 1,
        agreed_monthly_rent: 25000,
        default_water_bill: 1000,
        default_service_charge: 3000,
        advance_balance: 0,
        renewals: [{ rent_from: '2027-01', previous_rent: 20000 }],
    };
    const { unmount } = render(<InvoiceCreate activeLeases={[lease]} defaultBillingMonth="2026-12" defaultDueDate="2026-12-07" />);
    expect(screen.getByDisplayValue('20000')).toBeTruthy();
    unmount();

    render(<InvoiceCreate activeLeases={[lease]} defaultBillingMonth="2027-01" defaultDueDate="2027-01-07" />);
    expect(screen.getByDisplayValue('25000')).toBeTruthy();
});
