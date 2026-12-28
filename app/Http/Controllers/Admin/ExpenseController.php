<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreExpenseRequest;
use App\Http\Requests\Admin\UpdateExpenseRequest;
use App\Models\Expense;
use App\Support\DateFilter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class ExpenseController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Expense::query();

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('notes', 'like', "%{$search}%");
            });
        }

        if ($request->filled('expense_type') && $request->input('expense_type') !== 'all') {
            $query->where('expense_type', $request->input('expense_type'));
        }

        if ($request->filled('category') && $request->input('category') !== 'all') {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('month')) {
            $month = $request->input('month');
            $query->where('expense_date', 'like', "{$month}%");
        }

        $expenses = $query->latest('expense_date')->latest('id')->paginate(10)->withQueryString();

        $totalExpenses = Expense::sum('amount');
        $directTotal = Expense::where('expense_type', 'direct')->sum('amount');
        $indirectTotal = Expense::where('expense_type', 'indirect')->sum('amount');
        $salaryTotal = Expense::where('category', 'salary')->sum('amount');
        $utilityTotal = Expense::where('category', 'utility')->sum('amount');
        $maintenanceTotal = Expense::where('category', 'maintenance')->sum('amount');
        $taxOtherTotal = Expense::whereIn('category', ['tax', 'others'])->sum('amount');

        $stats = [
            'total_expenses' => (float) $totalExpenses,
            'direct_total' => (float) $directTotal,
            'indirect_total' => (float) $indirectTotal,
            'salary_total' => (float) $salaryTotal,
            'utility_total' => (float) $utilityTotal,
            'maintenance_total' => (float) $maintenanceTotal,
            'tax_other_total' => (float) $taxOtherTotal,
        ];

        return Inertia::render('admin/expenses/index', [
            'expenses' => $expenses,
            'filters' => $request->only(['search', 'expense_type', 'category', 'month']),
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        $presetDirectExpenses = [
            'Kallan Samity (কল্যাণ সমিতি)',
            'Dish Bill (ডিশ বিল)',
            'Manager Salary (ম্যানেজার বেতন)',
            'Bua / Maid Salary (বুয়া বেতন)',
            'Sanitary Mistori (স্যানিটারি মিস্ত্রি)',
            'Electric Mistori (ইলেকট্রিক মিস্ত্রি)',
            'Lift Service Charges (লিফট সার্ভিস চার্জ)',
            'Generator Service Charges (জেনারেটর সার্ভিস চার্জ)',
        ];

        $presetIndirectExpenses = [
            'Bank Installment (ব্যাংক কিস্তি)',
            'Donation (দান / মসজিদ)',
            'Salary for Imam (ইমাম সাহেবের বেতন)',
            'Salary for Caretaker (কেয়ারটেকার বেতন)',
            'Water Bill (পানির বিল)',
            'Electric Main Meter (ইলেকট্রিক মেইন মিটার)',
            'Liton Flat Meter (লিটন ফ্ল্যাট মিটার)',
            "Titu's Flat Meter (টিটু ফ্ল্যাট মিটার)",
            'Internet Bill (ইন্টারনেট বিল)',
            'Education Expenses (শিক্ষা খরচ)',
            'City Corporation Tax (সিটি কর্পোরেশন ট্যাক্স)',
            'Income Tax (ইনকাম ট্যাক্স)',
            'Treatment Expenses (চিকিৎসা খরচ)',
        ];

        return Inertia::render('admin/expenses/create', [
            'today' => now()->toDateString(),
            'presetDirectExpenses' => $presetDirectExpenses,
            'presetIndirectExpenses' => $presetIndirectExpenses,
        ]);
    }

    public function directInvoice(Request $request): Response
    {
        $month = DateFilter::get($request, 'month', now()->format('Y-m'), 'Y-m');

        $expenses = Expense::where('expense_type', 'direct')
            ->where('expense_date', 'like', "{$month}%")
            ->orderBy('expense_date', 'asc')
            ->get();

        $totalAmount = $expenses->sum('amount');

        return Inertia::render('admin/expenses/direct-invoice', [
            'expenses' => $expenses,
            'month' => $month,
            'totalAmount' => (float) $totalAmount,
        ]);
    }

    public function indirectInvoice(Request $request): Response
    {
        $month = DateFilter::get($request, 'month', now()->format('Y-m'), 'Y-m');

        $expenses = Expense::where('expense_type', 'indirect')
            ->where('expense_date', 'like', "{$month}%")
            ->orderBy('expense_date', 'asc')
            ->get();

        $totalAmount = $expenses->sum('amount');

        return Inertia::render('admin/expenses/indirect-invoice', [
            'expenses' => $expenses,
            'month' => $month,
            'totalAmount' => (float) $totalAmount,
        ]);
    }

    public function store(StoreExpenseRequest $request): RedirectResponse
    {
        $expense = $this->save(new Expense, $request);

        return redirect()->route('admin.expenses.index')->with(
            'success',
            "Operational expense '{$expense->title}' logged successfully."
        );
    }

    public function voucher(Expense $expense): StreamedResponse
    {
        $disk = Storage::disk(Expense::VOUCHER_DISK);

        abort_unless($expense->voucher_path && $disk->exists($expense->voucher_path), 404);

        return $disk->response($expense->voucher_path, headers: [
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    /** The model removes a replaced voucher; a new one is removed here if saving fails. */
    private function save(Expense $expense, StoreExpenseRequest|UpdateExpenseRequest $request): Expense
    {
        $data = Arr::except($request->validated(), 'voucher_file');

        if ($request->hasFile('voucher_file')) {
            $data['voucher_path'] = $request->file('voucher_file')->store('vouchers', Expense::VOUCHER_DISK);
        }

        try {
            $expense->fill($data)->save();
        } catch (Throwable $e) {
            if (isset($data['voucher_path'])) {
                Storage::disk(Expense::VOUCHER_DISK)->delete($data['voucher_path']);
            }

            throw $e;
        }

        return $expense;
    }

    public function edit(Expense $expense): Response
    {
        $presetDirectExpenses = [
            'Kallan Samity (কল্যাণ সমিতি)',
            'Dish Bill (ডিশ বিল)',
            'Manager Salary (ম্যানেজার বেতন)',
            'Bua / Maid Salary (বুয়া বেতন)',
            'Sanitary Mistori (স্যানিটারি মিস্ত্রি)',
            'Electric Mistori (ইলেকট্রিক মিস্ত্রি)',
            'Lift Service Charges (লিফট সার্ভিস চার্জ)',
            'Generator Service Charges (জেনারেটর সার্ভিস চার্জ)',
        ];

        $presetIndirectExpenses = [
            'Bank Installment (ব্যাংক কিস্তি)',
            'Donation (দান / মসজিদ)',
            'Salary for Imam (ইমাম সাহেবের বেতন)',
            'Salary for Caretaker (কেয়ারটেকার বেতন)',
            'Water Bill (পানির বিল)',
            'Electric Main Meter (ইলেকট্রিক মেইন মিটার)',
            'Liton Flat Meter (লিটন ফ্ল্যাট মিটার)',
            "Titu's Flat Meter (টিটু ফ্ল্যাট মিটার)",
            'Internet Bill (ইন্টারনেট বিল)',
            'Education Expenses (শিক্ষা খরচ)',
            'City Corporation Tax (সিটি কর্পোরেশন ট্যাক্স)',
            'Income Tax (ইনকাম ট্যাক্স)',
            'Treatment Expenses (চিকিৎসা খরচ)',
        ];

        return Inertia::render('admin/expenses/edit', [
            'expense' => $expense,
            'presetDirectExpenses' => $presetDirectExpenses,
            'presetIndirectExpenses' => $presetIndirectExpenses,
        ]);
    }

    public function update(UpdateExpenseRequest $request, Expense $expense): RedirectResponse
    {
        $this->save($expense, $request);

        return redirect()->route('admin.expenses.index')->with(
            'success',
            "Expense '{$expense->title}' updated successfully."
        );
    }

    public function destroy(Expense $expense): RedirectResponse
    {
        $title = $expense->title;
        $expense->delete();

        return redirect()->route('admin.expenses.index')->with(
            'success',
            "Expense '{$title}' deleted successfully."
        );
    }
}
