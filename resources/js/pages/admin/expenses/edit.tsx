import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Coins, ExternalLink, FileText, Save, Sparkles } from 'lucide-react';
import React from 'react';

interface Expense {
    id: number;
    category: 'maintenance' | 'utility' | 'salary' | 'tax' | 'others';
    expense_type: 'direct' | 'indirect';
    title: string;
    amount: string | number;
    expense_date: string;
    voucher_path: string | null;
    notes: string | null;
}

interface Props {
    expense: Expense;
    presetDirectExpenses?: string[];
    presetIndirectExpenses?: string[];
}

export default function ExpenseEdit({
    expense,
    presetDirectExpenses = [
        'Kallan Samity',
        'Dish Bill',
        'Manager Salary',
        'Bua Salary',
        'Sanitary Mistori',
        'Electric Mistori',
        'Lift Service',
        'Generator Service',
    ],
    presetIndirectExpenses = [
        'Bank Installment',
        'Donation',
        'Salary for Imam',
        'Caretaker',
        'Water Bill',
        'Electric Main Meter',
        'Liton Flat Meter',
        "Titu's Flat Meter",
        'Internet Bill',
        'Education Expenses',
        'City Corporation Tax',
        'Income Tax',
        'Treatment Expenses',
    ],
}: Props) {
    const { data, setData, processing, errors } = useForm({
        _method: 'PUT',
        category: expense.category,
        expense_type: expense.expense_type || 'direct',
        title: expense.title,
        amount: String(expense.amount),
        expense_date: expense.expense_date,
        voucher_file: null as File | null,
        notes: expense.notes || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(`/admin/expenses/${expense.id}`, data, {
            forceFormData: true,
        });
    };

    const handleSelectPreset = (title: string, type: 'direct' | 'indirect') => {
        setData((prev) => ({
            ...prev,
            title,
            expense_type: type,
            category:
                title.toLowerCase().includes('salary') || title.toLowerCase().includes('imam') || title.toLowerCase().includes('caretaker')
                    ? 'salary'
                    : title.toLowerCase().includes('bill') || title.toLowerCase().includes('meter')
                    ? 'utility'
                    : title.toLowerCase().includes('service') || title.toLowerCase().includes('mistori')
                    ? 'maintenance'
                    : title.toLowerCase().includes('tax')
                    ? 'tax'
                    : prev.category,
        }));
    };

    const breadcrumbs = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Building Expenses', href: '/admin/expenses' },
        { title: `Edit: ${expense.title}`, href: `/admin/expenses/${expense.id}/edit` },
    ];

    return (
        <AdminLayout title="Edit Operational Expense" breadcrumbs={breadcrumbs}>
            <Head title={`Edit Expense: ${expense.title} - AdminLTE Management`} />

            <div className="mx-auto max-w-3xl space-y-4">
                <div className="flex items-center justify-between">
                    <Link
                        href="/admin/expenses"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                        <ArrowLeft size={14} />
                        <span>Back to Expense Ledger</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/admin/expenses/direct-invoice"
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                            <FileText size={12} /> Direct Invoice #1
                        </Link>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <Link
                            href="/admin/expenses/indirect-invoice"
                            className="inline-flex items-center gap-1 text-xs font-medium text-purple-600 hover:underline dark:text-purple-400"
                        >
                            <FileText size={12} /> Indirect Invoice #2
                        </Link>
                    </div>
                </div>

                <AdminCard title={`Edit Expense #${expense.id} - ${expense.title}`} icon={Coins}>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Expense Type Selection (Direct vs Indirect Statement) */}
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                            <label className="mb-2 block text-xs font-bold tracking-wider text-slate-800 uppercase dark:text-slate-200">
                                Expense Classification (খরচের ধরন - ২ টি আলাদা ইনভয়েসের জন্য) <span className="text-rose-500">*</span>
                            </label>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <label
                                    onClick={() => setData('expense_type', 'direct')}
                                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                                        data.expense_type === 'direct'
                                            ? 'border-indigo-600 bg-indigo-50/80 text-indigo-900 shadow-xs dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-200'
                                            : 'border-slate-200 bg-white hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="expense_type"
                                        value="direct"
                                        checked={data.expense_type === 'direct'}
                                        onChange={() => setData('expense_type', 'direct')}
                                        className="mt-0.5 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <div>
                                        <div className="text-xs font-bold text-foreground">
                                            Direct Expense (প্রত্যক্ষ খরচ)
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                                            Statement #1: যেমন সমিতি, ডিশ বিল, ম্যানেজার/বুয়া, মিস্ত্রি, লিফট/জেনারেটর ইত্যাদি।
                                        </div>
                                    </div>
                                </label>

                                <label
                                    onClick={() => setData('expense_type', 'indirect')}
                                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                                        data.expense_type === 'indirect'
                                            ? 'border-purple-600 bg-purple-50/80 text-purple-900 shadow-xs dark:border-purple-500 dark:bg-purple-950/40 dark:text-purple-200'
                                            : 'border-slate-200 bg-white hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="expense_type"
                                        value="indirect"
                                        checked={data.expense_type === 'indirect'}
                                        onChange={() => setData('expense_type', 'indirect')}
                                        className="mt-0.5 text-purple-600 focus:ring-purple-500"
                                    />
                                    <div>
                                        <div className="text-xs font-bold text-foreground">
                                            Indirect Expense (পরোক্ষ খরচ)
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                                            Statement #2: যেমন ব্যাংক কিস্তি, ইমাম বেতন, কেয়ারটেকার, দান/সদকা, মিটার বিল, ট্যাক্স ইত্যাদি।
                                        </div>
                                    </div>
                                </label>
                            </div>
                            {errors.expense_type && <p className="mt-1 text-xs text-rose-500">{errors.expense_type}</p>}

                            {/* CSV Preset Quick Fill Chips */}
                            <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                                    <Sparkles size={12} className="text-amber-500" />
                                    <span>Quick select common items ({data.expense_type === 'direct' ? 'Direct Items' : 'Indirect Items'}):</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {(data.expense_type === 'direct' ? presetDirectExpenses : presetIndirectExpenses).map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => handleSelectPreset(item, data.expense_type)}
                                            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                                                data.title === item
                                                    ? 'border-primary bg-primary text-primary-foreground font-semibold'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900'
                                            }`}
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
                                    Expense Category <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    required
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value as 'utility' | 'salary' | 'maintenance' | 'tax' | 'others')}
                                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    <option value="utility">Utility (Electricity, Gas, Fuel)</option>
                                    <option value="salary">Salary (Security, Caretaker)</option>
                                    <option value="maintenance">Maintenance & Repairs</option>
                                    <option value="tax">Tax & Government Fees</option>
                                    <option value="others">Other Miscellaneous</option>
                                </select>
                                {errors.category && <p className="mt-1 text-xs text-rose-500">{errors.category}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
                                    Expense Date <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={data.expense_date}
                                    onChange={(e) => setData('expense_date', e.target.value)}
                                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                />
                                {errors.expense_date && <p className="mt-1 text-xs text-rose-500">{errors.expense_date}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
                                    Expense Title / Particulars <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="e.g. Kallan Samity or Caretaker Salary"
                                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                />
                                {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
                                    Amount (BDT) <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    placeholder="0.00"
                                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                />
                                {errors.amount && <p className="mt-1 text-xs text-rose-500">{errors.amount}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
                                Replace Receipt / Voucher Document (Optional)
                            </label>
                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(e) => setData('voucher_file', e.target.files ? e.target.files[0] : null)}
                                className="w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200 dark:file:bg-slate-800 dark:file:text-slate-300"
                            />
                            {expense.voucher_path && (
                                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                    <span>Current file attached:</span>
                                    <a
                                        href={`/storage/${expense.voucher_path}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-0.5 text-blue-600 hover:underline dark:text-blue-400"
                                    >
                                        <span>View Document</span>
                                        <ExternalLink size={10} />
                                    </a>
                                </p>
                            )}
                            {errors.voucher_file && <p className="mt-1 text-xs text-rose-500">{errors.voucher_file}</p>}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
                                Notes / Vendor / Payment Details
                            </label>
                            <textarea
                                rows={3}
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="e.g. Paid to caretaker via cash. Voucher signed by manager..."
                                className="w-full resize-none rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            />
                            {errors.notes && <p className="mt-1 text-xs text-rose-500">{errors.notes}</p>}
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                            <Link
                                href="/admin/expenses"
                                className="rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
                            >
                                <Save size={14} />
                                <span>{processing ? 'Saving Changes...' : 'Update Expense'}</span>
                            </button>
                        </div>
                    </form>
                </AdminCard>
            </div>
        </AdminLayout>
    );
}
