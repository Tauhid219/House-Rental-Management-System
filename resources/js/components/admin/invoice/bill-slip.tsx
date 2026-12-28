import { building } from '@/lib/building';
import { type Invoice, invoiceAmounts } from './amounts';

/** One copy of the rent bill in the client's own slip format. */
export default function BillSlip({ invoice, copyType }: { invoice: Invoice; copyType: 'TENANT COPY' | 'OFFICE COPY' }) {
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
        <div className="flex-1 border border-slate-300 bg-white p-3.5 font-sans text-[12px] leading-snug text-black select-none sm:p-5 print:border-black">
            {/* Slip Header */}
            <div className="border-b border-black pb-2 text-center">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase print:text-black">
                    <span>{copyType}</span>
                    <span className="font-mono">Bill #{invoice.invoice_no.replace('BILL-202609-', '')}</span>
                </div>
                <h3 className="mt-1 text-base font-black tracking-wide text-black uppercase">HOUSE RENT BILL</h3>
                <p className="text-[10px] leading-tight font-bold text-slate-800 uppercase print:text-black">{building.address}</p>
            </div>

            {/* Metadata Info Row */}
            <div className="space-y-1 border-b border-black py-2.5 text-[11px]">
                <div className="flex justify-between">
                    <div>
                        <span className="font-bold">Serial No: </span>
                        <span className="font-mono font-bold">{invoice.id}</span>
                    </div>
                    <div>
                        <span className="font-bold">Dated: </span>
                        <span>{formattedDate}</span>
                    </div>
                </div>

                <div className="flex justify-between">
                    <div>
                        <span className="font-bold">Flat No: </span>
                        <span className="font-mono text-[12px] font-bold">{invoice.lease?.flat?.flat_number || 'N/A'}</span>
                    </div>
                    <div className="text-right">
                        <span className="font-bold uppercase">{invoice.tenant?.name || 'RESIDENT'}</span>
                    </div>
                </div>

                <div className="flex justify-between text-[10.5px]">
                    <div>
                        <span className="font-bold">Billing Month: </span>
                        <span>{invoice.billing_month}</span>
                    </div>
                    <div>
                        <span className="font-bold">Date of Occupation: </span>
                        <span>{invoice.lease?.start_date || 'N/A'}</span>
                    </div>
                </div>

                <div className="flex flex-wrap justify-between border-t border-dotted border-slate-300 pt-1 text-[9.5px] text-slate-700 print:text-black">
                    <span>
                        <strong>⚡ Elec Meter:</strong> {invoice.lease?.flat?.electricity_meter_no || 'Prepaid'}
                    </span>
                    <span>
                        <strong>💧 Water Meter:</strong> {invoice.lease?.flat?.water_meter_no || 'Assigned'}
                    </span>
                    <span>
                        <strong>🔥 Gas Meter:</strong> {invoice.lease?.flat?.gas_meter_no || 'Prepaid'}
                    </span>
                </div>
            </div>

            {/* Financial Line Items Table */}
            <div className="py-2">
                <table className="w-full border-collapse text-left text-[11.5px]">
                    <thead>
                        <tr className="border-b border-black text-[11px] font-bold">
                            <th className="py-1">Items Description</th>
                            <th className="py-1 text-center">Status</th>
                            <th className="py-1 text-right">Total Amount (৳)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 print:divide-black">
                        <tr>
                            <td className="py-1">Apartment Rent (Fixed)</td>
                            <td className="py-1 text-center text-slate-400">—</td>
                            <td className="py-1 text-right font-mono font-bold">৳{rentAmount.toLocaleString()}</td>
                        </tr>
                        <tr>
                            <td className="py-1">GAS Bill</td>
                            <td className="py-1 text-center text-[10px] font-semibold">{gasType === 'prepaid' ? 'Prepaid' : 'Billed'}</td>
                            <td className="py-1 text-right font-mono font-bold">{gasBill > 0 ? `৳${gasBill.toLocaleString()}` : '-'}</td>
                        </tr>
                        <tr>
                            <td className="py-1">Electric Bill</td>
                            <td className="py-1 text-center text-[10px] font-semibold">{electricityType === 'prepaid' ? 'Prepaid' : 'Billed'}</td>
                            <td className="py-1 text-right font-mono font-bold">
                                {electricityBill > 0 ? `৳${electricityBill.toLocaleString()}` : '-'}
                            </td>
                        </tr>
                        <tr>
                            <td className="py-1">Water Bill</td>
                            <td className="py-1 text-center text-slate-400">—</td>
                            <td className="py-1 text-right font-mono font-bold">{waterBill > 0 ? `৳${waterBill.toLocaleString()}` : '-'}</td>
                        </tr>
                        <tr>
                            <td className="py-1">Service Charge</td>
                            <td className="py-1 text-center text-slate-400">—</td>
                            <td className="py-1 text-right font-mono font-bold">৳{serviceCharge.toLocaleString()}</td>
                        </tr>
                        {internetBill > 0 && (
                            <tr>
                                <td className="py-1">Internet Bill</td>
                                <td className="py-1 text-center text-slate-400">—</td>
                                <td className="py-1 text-right font-mono font-bold">৳{internetBill.toLocaleString()}</td>
                            </tr>
                        )}
                        {guardBill > 0 && (
                            <tr>
                                <td className="py-1">Guard Bill</td>
                                <td className="py-1 text-center text-slate-400">—</td>
                                <td className="py-1 text-right font-mono font-bold">৳{guardBill.toLocaleString()}</td>
                            </tr>
                        )}
                        {otherCharges > 0 && (
                            <tr>
                                <td className="py-1">{invoice.other_charges_description || 'Other Charges / Shop Rent'}</td>
                                <td className="py-1 text-center text-slate-400">—</td>
                                <td className="py-1 text-right font-mono font-bold">৳{otherCharges.toLocaleString()}</td>
                            </tr>
                        )}
                        {advanceAdjustment > 0 && (
                            <tr className="text-rose-600 print:text-black">
                                <td className="py-1 font-semibold">Advance Deduction</td>
                                <td className="py-1 text-center text-[10px]">Less</td>
                                <td className="py-1 text-right font-mono font-bold">- ৳{advanceAdjustment.toLocaleString()}</td>
                            </tr>
                        )}
                        {discount > 0 && (
                            <tr className="text-emerald-600 print:text-black">
                                <td className="py-1 font-semibold">Approved Waiver</td>
                                <td className="py-1 text-center text-[10px]">Waiver</td>
                                <td className="py-1 text-right font-mono font-bold">- ৳{discount.toLocaleString()}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Total Payable Box */}
            <div className="space-y-1 border-t-2 border-black py-2">
                <div className="flex justify-between text-[12px] font-black">
                    <span>Total Rent Payable:</span>
                    <span className="font-mono">৳{totalPayable.toLocaleString()} BDT</span>
                </div>
                {Number(invoice.paid_amount) > 0 && (
                    <div className="flex justify-between text-[11px] font-bold text-emerald-700 print:text-black">
                        <span>Amount Paid:</span>
                        <span className="font-mono">৳{Number(invoice.paid_amount).toLocaleString()} BDT</span>
                    </div>
                )}
                {Number(invoice.due_amount) > 0 && (
                    <div className="flex justify-between text-[11.5px] font-black text-rose-700 print:text-black">
                        <span>Net Outstanding Due:</span>
                        <span className="font-mono">৳{Number(invoice.due_amount).toLocaleString()} BDT</span>
                    </div>
                )}
                <div className="pt-1 text-[10px] text-slate-600 italic print:text-black">
                    <strong>In Words: </strong>
                    {invoice.total_in_words || 'N/A'}
                </div>
            </div>

            {/* Policy & Signature Line */}
            <div className="flex items-end justify-between border-t border-black pt-3 text-[10px]">
                <div className="max-w-[65%] space-y-0.5">
                    <p className="text-[9.5px] font-bold uppercase">Policy Note:</p>
                    <p className="leading-tight text-slate-700 print:text-black">Requested to pay bill by 7th of each month.</p>
                </div>
                <div className="text-center">
                    <div className="mb-1 w-24 border-b border-black"></div>
                    <span className="text-[9px] font-bold tracking-wider uppercase">Manager / Landlord</span>
                </div>
            </div>
        </div>
    );
}
