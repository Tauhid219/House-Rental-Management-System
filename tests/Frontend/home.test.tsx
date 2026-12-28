import { type FlatType } from '@/components/flat-card';
import Home from '@/pages/frontend/home';
import { router } from '@inertiajs/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

const flat = (id: number, bedrooms: number): FlatType => ({
    id,
    flat_number: `A-${id}`,
    floor: '1st Floor',
    size_sqft: 1200,
    bedrooms,
    bathrooms: 2,
    balconies: 1,
    rent_cost: 20000,
    status: 'vacant',
});

const home = () => <Home flats={[flat(1, 2), flat(2, 3)]} stats={{ total_flats: 10, vacant_flats: 2, occupied_flats: 8, active_residents: 30 }} />;

test('the tabs show the flats with that many bedrooms', async () => {
    const user = userEvent.setup();
    render(home());
    expect(screen.getAllByAltText(/^Flat A-/)).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: '3 BHK' }));
    expect(screen.getAllByAltText(/^Flat A-/).map((image) => image.getAttribute('alt'))).toEqual(['Flat A-2']);

    await user.click(screen.getByRole('button', { name: '4 BHK / Penthouse' }));
    expect(screen.getByText('No Flats Matching Filter')).toBeTruthy();
});

test('the search turns a budget into the lowest and highest rent', async () => {
    const get = vi.spyOn(router, 'get').mockImplementation(() => undefined);
    const user = userEvent.setup();
    const { container } = render(home());
    const budget = container.querySelector('option[value="25_35"]')!.closest('select')!;

    await user.selectOptions(budget, '25_35');
    await user.click(budget.closest('form')!.querySelector<HTMLButtonElement>('button[type="submit"]')!);

    expect(get).toHaveBeenCalledWith('/flats', { min_rent: '25000', max_rent: '35000' });
});
