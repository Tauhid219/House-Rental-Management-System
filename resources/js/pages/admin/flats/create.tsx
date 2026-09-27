import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Building2, Save } from 'lucide-react';
import React from 'react';

interface CreateFlatProps {
    commonAmenities: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Flats', href: '/admin/flats' },
    { title: 'New Unit Registration', href: '/admin/flats/create' },
];

export default function FlatCreate({ commonAmenities }: CreateFlatProps) {
    const { data, setData, post, processing, errors } = useForm({
        flat_number: '',
        floor: '1st Floor',
        size_sqft: 1450,
        bedrooms: 3,
        bathrooms: 3,
        balconies: 2,
        electricity_meter_no: '',
        electricity_card_no: '',
        water_meter_no: '',
        gas_meter_no: '',
        gas_card_no: '',
        rent_cost: 35000,
        status: 'vacant',
        description: '',
        amenities: [] as string[],
    });

    const handleAmenityToggle = (amenity: string) => {
        if (data.amenities.includes(amenity)) {
            setData(
                'amenities',
                data.amenities.filter((a) => a !== amenity),
            );
        } else {
            setData('amenities', [...data.amenities, amenity]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/flats');
    };

    return (
        <AdminLayout title="Register New Flat Unit • Skyline Heights" breadcrumbs={breadcrumbs}>
            <div className="max-w-4xl">
                <form onSubmit={handleSubmit}>
                    <AdminCard
                        title={
                            <div className="flex items-center gap-2">
                                <Building2 size={18} className="text-blue-600" />
                                <span>Unit Information & Specifications</span>
                            </div>
                        }
                        tools={
                            <Link
                                href="/admin/flats"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                            >
                                <ArrowLeft size={14} />
                                <span>Back to Flats</span>
                            </Link>
                        }
                        variant="primary"
                    >
                        <div className="space-y-6">
                            {/* Row 1: Flat Number & Floor & Status */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Flat / Unit Number *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. 501-A"
                                        value={data.flat_number}
                                        onChange={(e) => setData('flat_number', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.flat_number && <p className="mt-1 text-[11px] text-rose-600">{errors.flat_number}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Floor Level *</label>
                                    <select
                                        value={data.floor}
                                        onChange={(e) => setData('floor', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    >
                                        <option value="1st Floor">1st Floor</option>
                                        <option value="2nd Floor">2nd Floor</option>
                                        <option value="3rd Floor">3rd Floor</option>
                                        <option value="4th Floor">4th Floor</option>
                                        <option value="5th Floor">5th Floor</option>
                                        <option value="6th Floor">6th Floor</option>
                                        <option value="7th Floor">7th Floor</option>
                                        <option value="8th Floor">8th Floor (Penthouse)</option>
                                    </select>
                                    {errors.floor && <p className="mt-1 text-[11px] text-rose-600">{errors.floor}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Initial Status *</label>
                                    <select
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    >
                                        <option value="vacant">Vacant (Available for Lease)</option>
                                        <option value="occupied">Occupied</option>
                                        <option value="maintenance">Under Maintenance</option>
                                    </select>
                                    {errors.status && <p className="mt-1 text-[11px] text-rose-600">{errors.status}</p>}
                                </div>
                            </div>

                            {/* Row 2: Size & Specs */}
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Size (Sq Ft) *</label>
                                    <input
                                        type="number"
                                        min="100"
                                        value={data.size_sqft}
                                        onChange={(e) => setData('size_sqft', Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.size_sqft && <p className="mt-1 text-[11px] text-rose-600">{errors.size_sqft}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Bedrooms (BHK) *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={data.bedrooms}
                                        onChange={(e) => setData('bedrooms', Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.bedrooms && <p className="mt-1 text-[11px] text-rose-600">{errors.bedrooms}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Bathrooms *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={data.bathrooms}
                                        onChange={(e) => setData('bathrooms', Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.bathrooms && <p className="mt-1 text-[11px] text-rose-600">{errors.bathrooms}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Balconies</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="10"
                                        value={data.balconies}
                                        onChange={(e) => setData('balconies', Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                    {errors.balconies && <p className="mt-1 text-[11px] text-rose-600">{errors.balconies}</p>}
                                </div>
                            </div>

                            {/* Row 3: Utility Meters (CSV Flat Information) */}
                            <div className="rounded-lg border border-blue-100 bg-blue-50/40 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
                                <h4 className="mb-3 text-xs font-bold text-blue-900 dark:text-blue-300">
                                    Utility Meter Information (ফ্ল্যাটের বিদ্যুৎ, পানি ও গ্যাস মিটার নং)
                                </h4>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Electricity Prepaid Meter No (কারেন্ট মিটার নং)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. ELEC-501A"
                                            value={data.electricity_meter_no}
                                            onChange={(e) => setData('electricity_meter_no', e.target.value)}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Electricity Card No (কারেন্ট কার্ড নং)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. CRD-998822"
                                            value={data.electricity_card_no}
                                            onChange={(e) => setData('electricity_card_no', e.target.value)}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Water Meter No (পানির মিটার নং)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. WTR-501"
                                            value={data.water_meter_no}
                                            onChange={(e) => setData('water_meter_no', e.target.value)}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Gas Prepaid Meter No (গ্যাস মিটার নং)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. GAS-7721"
                                            value={data.gas_meter_no}
                                            onChange={(e) => setData('gas_meter_no', e.target.value)}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Gas Card No (গ্যাস কার্ড নং)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. GCARD-3321"
                                            value={data.gas_card_no}
                                            onChange={(e) => setData('gas_card_no', e.target.value)}
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Row 4: Rent Cost */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Monthly Rent Cost (৳ BDT) *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="500"
                                        value={data.rent_cost}
                                        onChange={(e) => setData('rent_cost', Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.rent_cost && <p className="mt-1 text-[11px] text-rose-600">{errors.rent_cost}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Unit Description</label>
                                    <textarea
                                        rows={3}
                                        placeholder="Key features, view orientation, layout details..."
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </div>
                            </div>

                            {/* Amenities Checklist */}
                            <div>
                                <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Amenities & Building Perks Included
                                </label>
                                <div className="dark:bg-slate-850 grid grid-cols-1 gap-2 rounded border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-2 dark:border-slate-800">
                                    {commonAmenities.map((amenity, idx) => {
                                        const checked = data.amenities.includes(amenity);
                                        return (
                                            <label
                                                key={idx}
                                                className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 select-none dark:text-slate-300"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => handleAmenityToggle(amenity)}
                                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span>{amenity}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                            <Link
                                href="/admin/flats"
                                className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
                            >
                                <Save size={15} />
                                <span>{processing ? 'Saving...' : 'Register Flat'}</span>
                            </button>
                        </div>
                    </AdminCard>
                </form>
            </div>
        </AdminLayout>
    );
}
