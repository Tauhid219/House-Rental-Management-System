import { building } from '@/lib/building';
import { type Invoice, invoiceAmounts } from './amounts';

/** The full-page form of the rent bill. */
export default function FormalInvoice({ invoice }: { invoice: Invoice }) {
    const {
        formattedDate,
        rentAmount,
        waterBill,
        serviceCharge,
        gasBill,
        gasType,
        electricityBill,
        electricityType,
        internetBill,
        guardBill,
        otherCharges,
        advanceAdjustment,
        discount,
        totalPayable,
    } = invoiceAmounts(invoice);

    return (
        <div className="print-area mx-auto max-w-4xl overflow-hidden rounded-md border border-slate-200 bg-white p-4 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900 print:w-full print:max-w-none print:overflow-visible print:border-none print:bg-white print:p-0 print:text-slate-900 print:shadow-none">
            {/* Header Row */}
            <div className="flex flex-col items-start justify-between border-b border-slate-200 pb-6 sm:flex-row sm:items-center dark:border-slate-800 print:flex-row print:items-center print:border-slate-300 print:pb-2.5">
                <div className="flex items-center gap-3 print:gap-2.5">
                    <div className="flex size-10 items-center justify-center rounded bg-blue-600 text-xl font-black text-white shadow-sm print:size-8 print:text-base">
                        S
                    </div>
                    <div>
                        <h2 className="text-xl font-black tracking-tight text-slate-900 uppercase dark:text-white print:text-base print:text-slate-900">
                            HOUSE RENT BILL
                        </h2>
                        <p className="text-xs text-slate-500 uppercase dark:text-slate-400 print:text-[10px] print:text-slate-600">
                            {building.address}
                        </p>
                    </div>
                </div>

                <div className="mt-3 text-left sm:mt-0 sm:text-right print:mt-0 print:text-right">
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200 print:text-xs print:text-slate-900">
                        Dated: {formattedDate}
                    </div>
                    <span
                        className={`mt-1 inline-flex items-center rounded-full px-3 py-0.5 text-xs font-bold tracking-wider uppercase print:px-2 print:py-0 print:text-[10px] ${
                            invoice.status === 'paid'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 print:border print:border-emerald-300'
                                : invoice.status === 'partially_paid'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 print:border print:border-amber-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 print:border print:border-rose-300'
                        }`}
                    >
                        {invoice.status.replace('_', ' ')}
                    </span>
                </div>
            </div>

            {/* 3-Column Info Row */}
            <div className="grid grid-cols-1 gap-6 border-b border-slate-200 py-6 text-xs sm:grid-cols-3 dark:border-slate-800 print:grid-cols-3 print:gap-4 print:border-slate-300 print:py-2.5 print:text-[10.5px]">
                <div>
                    <span className="mb-1 block font-semibold tracking-wider text-slate-400 uppercase print:font-bold print:text-slate-500">
                        Property Information:
                    </span>
                    <address className="space-y-1 text-slate-700 not-italic dark:text-slate-300 print:space-y-0.5 print:text-slate-800">
                        <strong className="block font-bold text-slate-900 dark:text-white print:text-slate-900">Skyline Heights Residency</strong>
                        <div>{building.address}</div>
                        <div>Phone: {building.phone}</div>
                    </address>
                </div>

                <div>
                    <span className="mb-1 block font-semibold tracking-wider text-slate-400 uppercase print:font-bold print:text-slate-500">
                        Resident Information:
                    </span>
                    <address className="space-y-1 text-slate-700 not-italic dark:text-slate-300 print:space-y-0.5 print:text-slate-800">
                        <strong className="block font-bold text-slate-900 dark:text-white print:text-slate-900">
                            {invoice.tenant?.name || 'Resident'}
                        </strong>
                        <div>
                            Flat {invoice.lease?.flat?.flat_number} ({invoice.lease?.flat?.floor})
                        </div>
                        <div>Phone: {invoice.tenant?.phone}</div>
                        <div>Date of Occupation: {invoice.lease?.start_date || 'N/A'}</div>
                    </address>
                </div>

                <div className="space-y-1 text-slate-700 dark:text-slate-300 print:space-y-0.5 print:text-slate-800">
                    <span className="mb-1 block font-semibold tracking-wider text-slate-400 uppercase print:font-bold print:text-slate-500">
                        Invoice Details:
                    </span>
                    <div>
                        <b>Invoice #:</b>{' '}
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400 print:text-slate-900">{invoice.invoice_no}</span>
                    </div>
                    <div>
                        <b>Billing Month:</b> {invoice.billing_month}
                    </div>
                    <div>
                        <b>Payment Due Date:</b>{' '}
                        <span className="font-semibold text-rose-600 dark:text-rose-400 print:text-rose-700">
                            {invoice.due_date || 'Within 7th of Month'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Line Items Table */}
            <div className="border-b border-slate-200 py-6 dark:border-slate-800 print:border-slate-300 print:py-2">
                <table className="w-full text-left text-xs print:text-[11px]">
                    <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 print:bg-slate-100 print:text-[10px] print:text-slate-700">
                        <tr>
                            <th className="px-4 py-2.5 print:px-2.5 print:py-1">Item #</th>
                            <th className="px-4 py-2.5 print:px-2.5 print:py-1">Description</th>
                            <th className="px-4 py-2.5 text-center print:px-2.5 print:py-1">Status / Type</th>
                            <th className="px-4 py-2.5 text-right print:px-2.5 print:py-1">Subtotal (BDT)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300 print:divide-slate-200 print:text-slate-800">
                        <tr>
                            <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">1</td>
                            <td className="px-4 py-3 print:px-2.5 print:py-1.5">
                                <span className="block font-bold text-slate-900 dark:text-white print:text-slate-900">Monthly Apartment Rent</span>
                                <span className="text-[11px] text-slate-500 print:text-[9.5px]">Flat {invoice.lease?.flat?.flat_number}</span>
                            </td>
                            <td className="px-4 py-3 text-center text-slate-400">—</td>
                            <td className="px-4 py-3 text-right font-semibold print:px-2.5 print:py-1.5">৳{rentAmount.toLocaleString()}</td>
                        </tr>
                        <tr>
                            <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">2</td>
                            <td className="px-4 py-3 print:px-2.5 print:py-1.5">
                                <span className="block font-bold text-slate-900 dark:text-white print:text-slate-900">GAS Bill</span>
                            </td>
                            <td className="px-4 py-3 text-center font-semibold text-slate-600 dark:text-slate-300">
                                {gasType === 'prepaid' ? 'Prepaid' : 'Billed'}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold print:px-2.5 print:py-1.5">
                                {gasBill > 0 ? `৳${gasBill.toLocaleString()}` : ' - '}
                            </td>
                        </tr>
                        <tr>
                            <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">3</td>
                            <td className="px-4 py-3 print:px-2.5 print:py-1.5">
                                <span className="block font-bold text-slate-900 dark:text-white print:text-slate-900">Electric Bill</span>
                            </td>
                            <td className="px-4 py-3 text-center font-semibold text-slate-600 dark:text-slate-300">
                                {electricityType === 'prepaid' ? 'Prepaid' : 'Billed'}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold print:px-2.5 print:py-1.5">
                                {electricityBill > 0 ? `৳${electricityBill.toLocaleString()}` : ' - '}
                            </td>
                        </tr>
                        <tr>
                            <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">4</td>
                            <td className="px-4 py-3 print:px-2.5 print:py-1.5">
                                <span className="block font-bold text-slate-900 dark:text-white print:text-slate-900">Water Bill</span>
                            </td>
                            <td className="px-4 py-3 text-center text-slate-400">—</td>
                            <td className="px-4 py-3 text-right font-semibold print:px-2.5 print:py-1.5">৳{waterBill.toLocaleString()}</td>
                        </tr>
                        <tr>
                            <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">5</td>
                            <td className="px-4 py-3 print:px-2.5 print:py-1.5">
                                <span className="block font-bold text-slate-900 dark:text-white print:text-slate-900">Service Charge</span>
                            </td>
                            <td className="px-4 py-3 text-center text-slate-400">—</td>
                            <td className="px-4 py-3 text-right font-semibold print:px-2.5 print:py-1.5">৳{serviceCharge.toLocaleString()}</td>
                        </tr>
                        {internetBill > 0 && (
                            <tr>
                                <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">6</td>
                                <td className="px-4 py-3 print:px-2.5 print:py-1.5">
                                    <span className="block font-bold text-slate-900 dark:text-white print:text-slate-900">Internet Bill</span>
                                </td>
                                <td className="px-4 py-3 text-center text-slate-400">—</td>
                                <td className="px-4 py-3 text-right font-semibold print:px-2.5 print:py-1.5">৳{internetBill.toLocaleString()}</td>
                            </tr>
                        )}
                        {guardBill > 0 && (
                            <tr>
                                <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">7</td>
                                <td className="px-4 py-3 print:px-2.5 print:py-1.5">
                                    <span className="block font-bold text-slate-900 dark:text-white print:text-slate-900">Guard Bill</span>
                                </td>
                                <td className="px-4 py-3 text-center text-slate-400">—</td>
                                <td className="px-4 py-3 text-right font-semibold print:px-2.5 print:py-1.5">৳{guardBill.toLocaleString()}</td>
                            </tr>
                        )}
                        {otherCharges > 0 && (
                            <tr>
                                <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">6</td>
                                <td className="px-4 py-3 print:px-2.5 print:py-1.5">
                                    <span className="block font-bold text-slate-900 dark:text-white print:text-slate-900">
                                        {invoice.other_charges_description || 'Other Charges / Shop Rent'}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-center text-slate-400">—</td>
                                <td className="px-4 py-3 text-right font-semibold print:px-2.5 print:py-1.5">৳{otherCharges.toLocaleString()}</td>
                            </tr>
                        )}
                        {advanceAdjustment > 0 && (
                            <tr className="text-rose-600 dark:text-rose-400">
                                <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">7</td>
                                <td className="px-4 py-3 font-semibold print:px-2.5 print:py-1.5">Advance Adjustment</td>
                                <td className="px-4 py-3 text-center text-xs">Deduction</td>
                                <td className="px-4 py-3 text-right font-bold print:px-2.5 print:py-1.5">- ৳{advanceAdjustment.toLocaleString()}</td>
                            </tr>
                        )}
                        {discount > 0 && (
                            <tr className="text-emerald-600 dark:text-emerald-400">
                                <td className="px-4 py-3 font-mono print:px-2.5 print:py-1.5">8</td>
                                <td className="px-4 py-3 font-semibold print:px-2.5 print:py-1.5">Approved Waiver / Discount</td>
                                <td className="px-4 py-3 text-center text-xs">Waiver</td>
                                <td className="px-4 py-3 text-right font-bold print:px-2.5 print:py-1.5">- ৳{discount.toLocaleString()}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Bottom Calculation & In Words */}
            <div className="grid grid-cols-1 gap-6 pt-6 text-xs sm:grid-cols-2 print:grid-cols-2 print:gap-4 print:pt-2 print:text-[10.5px]">
                <div className="space-y-2 text-slate-600 dark:text-slate-400 print:space-y-1 print:text-slate-700">
                    <p className="font-bold tracking-wide text-slate-800 uppercase dark:text-slate-200 print:text-[10px] print:text-slate-900">
                        Payment Policy:
                    </p>
                    <p className="font-semibold text-rose-600 dark:text-rose-400">Requested to pay bill by 7th of each month.</p>
                    <div className="rounded bg-slate-50 p-3 text-[11px] dark:bg-slate-800/40 print:rounded print:border print:border-slate-200 print:p-2">
                        <div>
                            <strong>Total In Words:</strong> <em>{invoice.total_in_words || 'N/A'}</em>
                        </div>
                    </div>
                </div>

                <div className="space-y-2 print:space-y-0.5">
                    <div className="flex justify-between border-b border-slate-100 py-1 dark:border-slate-800 print:border-slate-200 print:py-0.5">
                        <span className="text-slate-500">Total Bill Amount:</span>
                        <span className="font-bold text-slate-900 dark:text-white">৳{totalPayable.toLocaleString()} BDT</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 py-1 text-emerald-600 dark:border-slate-800 dark:text-emerald-400 print:border-slate-200 print:py-0.5">
                        <span>Paid Amount:</span>
                        <span className="font-bold">৳{Number(invoice.paid_amount).toLocaleString()} BDT</span>
                    </div>
                    <div className="flex justify-between border-t-2 border-slate-200 pt-2 text-sm font-black text-rose-600 dark:border-slate-700 dark:text-rose-400 print:border-slate-300 print:pt-1">
                        <span>Net Outstanding Due:</span>
                        <span>৳{Number(invoice.due_amount).toLocaleString()} BDT</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
