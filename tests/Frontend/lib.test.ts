import { fullDate, money, monthName, number, paymentMethod } from '@/lib/bangla';
import { toDateInput } from '@/lib/utils';
import { describe, expect, test } from 'vitest';

describe('Bangla numbers and dates', () => {
    test('money uses Bangla digits and lakh grouping', () => {
        expect(money(1234567.5)).toBe('৳ ১২,৩৪,৫৬৭.৫');
        expect(money(-500)).toBe('- ৳ ৫০০');
        expect(number(0)).toBe('০');
    });

    test('months and dates are written out', () => {
        expect(monthName('2027-01')).toBe('জানুয়ারি ২০২৭');
        expect(fullDate('2026-12-05')).toBe('৫ ডিসেম্বর ২০২৬');
    });

    test('an unknown payment method still has a name', () => {
        expect(paymentMethod('bkash')).toBe('বিকাশ');
        expect(paymentMethod('barter')).toBe('অন্যান্য');
    });
});

test('a date input holds the local day, also before 6 am in Bangladesh', () => {
    // 1 January, 2 am in Dhaka, is still 31 December in UTC
    expect(toDateInput(new Date('2026-12-31T20:00:00Z'))).toBe('2027-01-01');
});
