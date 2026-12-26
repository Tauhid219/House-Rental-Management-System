export interface LeaseCharges {
    default_water_bill: number | string;
    default_service_charge: number | string;
    default_internet_bill: number | string;
    default_guard_bill: number | string;
    default_gas_type: string;
    default_electricity_type: string;
}

const MONTHLY_CHARGES = [
    { name: 'default_water_bill', label: 'Water bill (পানি)' },
    { name: 'default_service_charge', label: 'Service charge (সার্ভিস চার্জ)' },
    { name: 'default_internet_bill', label: 'Internet bill (ইন্টারনেট)' },
    { name: 'default_guard_bill', label: 'Guard bill (গার্ড)' },
] as const;

const METER_TYPES = [
    { name: 'default_gas_type', label: 'Gas (গ্যাস)' },
    { name: 'default_electricity_type', label: 'Electricity (বিদ্যুৎ)' },
] as const;

const inputClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white';

interface LeaseChargesFieldsProps {
    data: LeaseCharges;
    errors: Partial<Record<keyof LeaseCharges, string>>;
    onChange: (name: keyof LeaseCharges, value: string) => void;
}

/** The charges copied onto each monthly invoice of a lease. */
export default function LeaseChargesFields({ data, errors, onChange }: LeaseChargesFieldsProps) {
    return (
        <fieldset>
            <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300">Monthly charges</legend>
            <p className="mt-0.5 mb-3 text-[11px] text-slate-500 dark:text-slate-400">Added to every new monthly invoice for this lease.</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {MONTHLY_CHARGES.map(({ name, label }) => (
                    <div key={name}>
                        <label htmlFor={name} className="mb-1 block text-xs text-slate-700 dark:text-slate-300">
                            {label} ৳
                        </label>
                        <input
                            id={name}
                            type="number"
                            min="0"
                            step="0.01"
                            value={data[name]}
                            onChange={(e) => onChange(name, e.target.value)}
                            className={inputClass}
                            required
                        />
                        {errors[name] && <p className="mt-1 text-[11px] text-rose-600">{errors[name]}</p>}
                    </div>
                ))}
                {METER_TYPES.map(({ name, label }) => (
                    <div key={name}>
                        <label htmlFor={name} className="mb-1 block text-xs text-slate-700 dark:text-slate-300">
                            {label}
                        </label>
                        <select id={name} value={data[name]} onChange={(e) => onChange(name, e.target.value)} className={inputClass}>
                            <option value="prepaid">Prepaid by tenant</option>
                            <option value="billed">Billed monthly</option>
                        </select>
                        {errors[name] && <p className="mt-1 text-[11px] text-rose-600">{errors[name]}</p>}
                    </div>
                ))}
            </div>
        </fieldset>
    );
}
