/** Numbers, money and dates in Bangla, for the tenant portal. Dates are plain Y-m-d, months Y-m. */
const digits = (text: string) => text.replace(/\d/g, (digit) => '০১২৩৪৫৬৭৮৯'[Number(digit)]);
const amount = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

export const number = (value: number) => digits(amount.format(value));

export const money = (value: number) => `${value < 0 ? '- ' : ''}৳ ${digits(amount.format(Math.abs(value)))}`;

export const monthName = (month: string) => `${MONTHS[Number(month.slice(5, 7)) - 1]} ${digits(month.slice(0, 4))}`;

export const fullDate = (date: string) => `${digits(String(Number(date.slice(8, 10))))} ${monthName(date)}`;

export const paymentMethod = (method: string) =>
    ({ cash: 'নগদ', bank: 'ব্যাংক', bkash: 'বিকাশ', nagad: 'নগদ (Nagad অ্যাপ)', cheque: 'চেক', mfs: 'মোবাইল ব্যাংকিং' })[method] ?? 'অন্যান্য';
