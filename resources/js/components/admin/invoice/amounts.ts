interface PaymentRecord {
    id: number;
    payment_no: string;
    amount_paid: number | string;
    payment_method: string;
    transaction_id?: string;
    payment_date: string;
    notes?: string;
    received_by?: {
        name: string;
    };
}

export interface Invoice {
    id: number;
    invoice_no: string;
    billing_month: string;
    rent_amount: number | string;
    water_bill?: number | string;
    service_charge?: number | string;
    gas_bill?: number | string;
    gas_type?: string;
    electricity_bill?: number | string;
    electricity_type?: string;
    internet_bill?: number | string;
    guard_bill?: number | string;
    utility_charges: number | string;
    other_charges: number | string;
    other_charges_description?: string | null;
    advance_adjustment?: number | string;
    discount: number | string;
    total_payable: number | string;
    paid_amount: number | string;
    due_amount: number;
    due_date?: string;
    status: 'unpaid' | 'partially_paid' | 'paid';
    total_in_words?: string;
    created_at: string;
    tenant?: {
        id: number;
        name: string;
        phone: string;
    };
    lease?: {
        start_date?: string;
        flat?: {
            id: number;
            flat_number: string;
            floor: string;
            size_sqft: number;
            bedrooms: number;
            electricity_meter_no?: string;
            electricity_card_no?: string;
            water_meter_no?: string;
            gas_meter_no?: string;
            gas_card_no?: string;
        };
    };
    payments?: PaymentRecord[];
}

/** What both printed forms of a bill show. Bills from before separate charges existed have only utility_charges. */
export function invoiceAmounts(invoice: Invoice) {
    const formattedDate = new Date(invoice.created_at).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: '2-digit',
    });

    const rentAmount = Number(invoice.rent_amount || 0);
    const waterBill = Number(invoice.water_bill ?? (Number(invoice.utility_charges) > 3500 ? Number(invoice.utility_charges) - 3500 : 0));
    const serviceCharge = Number(invoice.service_charge ?? (Number(invoice.utility_charges) >= 3500 ? 3500 : 0));
    const gasBill = Number(invoice.gas_bill || 0);
    const gasType = invoice.gas_type || 'prepaid';
    const electricityBill = Number(invoice.electricity_bill || 0);
    const electricityType = invoice.electricity_type || 'prepaid';
    const internetBill = Number(invoice.internet_bill || 0);
    const guardBill = Number(invoice.guard_bill || 0);
    const otherCharges = Number(invoice.other_charges || 0);
    const advanceAdjustment = Number(invoice.advance_adjustment || 0);
    const discount = Number(invoice.discount || 0);
    const totalPayable = Number(invoice.total_payable);

    return {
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
    };
}
