import { router } from '@inertiajs/react';
import { CheckCircle2, Search, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { type HomeStats } from './stats';

export default function Hero({ stats }: { stats: HomeStats }) {
    // Hero instant search state
    const [filterBedrooms, setFilterBedrooms] = useState('');
    const [filterFloor, setFilterFloor] = useState('');
    const [filterBudget, setFilterBudget] = useState('');

    const handleHeroSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params: Record<string, string> = {};
        if (filterBedrooms) params.bedrooms = filterBedrooms;
        if (filterFloor) params.floor = filterFloor;
        if (filterBudget) {
            if (filterBudget === 'under_25') {
                params.max_rent = '25000';
            } else if (filterBudget === '25_35') {
                params.min_rent = '25000';
                params.max_rent = '35000';
            } else if (filterBudget === 'above_35') {
                params.min_rent = '35000';
            }
        }
        router.get('/flats', params);
    };

    return (
        <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden bg-slate-950 pt-8 pb-16">
            {/* Background image with high quality lighting and dark gradient overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2000&q=80"
                    alt="Luxury High-Rise Residence"
                    className="animate-pulse-slow h-full w-full scale-105 object-cover object-center opacity-25"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/40" />
                <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />
            </div>

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 text-center sm:px-8">
                {/* Badge */}
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-slate-900/90 px-4 py-1.5 text-xs font-semibold text-emerald-400 shadow-xl backdrop-blur-md">
                    <Sparkles className="animate-spin-slow h-3.5 w-3.5 text-emerald-400" />
                    <span>Now Leasing · {stats.vacant_flats} Premium Units Available Immediately</span>
                </div>

                {/* Headline */}
                <h1 className="mx-auto mb-6 max-w-4xl text-4xl leading-[1.15] font-black tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-7xl">
                    Experience{' '}
                    <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">Refined Living</span>{' '}
                    in the Heart of Uttara.
                </h1>

                <p className="mx-auto mb-10 max-w-2xl text-sm leading-relaxed font-normal text-slate-300 sm:text-lg">
                    Elegantly planned 2, 3 & 4-bedroom flats built with expansive balconies, modern kitchens, 24/7 backup power, dedicated parking,
                    and full-service resident management.
                </p>

                {/* INSTANT SEARCH / FILTER BAR */}
                <div className="mx-auto max-w-4xl rounded-3xl border border-slate-800 bg-slate-900/95 p-4 text-left shadow-2xl backdrop-blur-2xl sm:p-5">
                    <form onSubmit={handleHeroSearch} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-400">Bedrooms Layout</label>
                            <select
                                value={filterBedrooms}
                                onChange={(e) => setFilterBedrooms(e.target.value)}
                                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-3 text-xs font-medium text-white focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="">Any Bedrooms</option>
                                <option value="2">2 Bedrooms (BHK)</option>
                                <option value="3">3 Bedrooms (BHK)</option>
                                <option value="4">4 Bedrooms / Penthouse</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-400">Floor Elevation</label>
                            <select
                                value={filterFloor}
                                onChange={(e) => setFilterFloor(e.target.value)}
                                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-3 text-xs font-medium text-white focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="">Any Floor</option>
                                <option value="1st">1st Floor</option>
                                <option value="2nd">2nd Floor</option>
                                <option value="3rd">3rd Floor</option>
                                <option value="4th">4th Floor</option>
                                <option value="5th">5th Floor (Penthouse)</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-400">Monthly Budget</label>
                            <select
                                value={filterBudget}
                                onChange={(e) => setFilterBudget(e.target.value)}
                                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-3 text-xs font-medium text-white focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="">Any Budget</option>
                                <option value="under_25">Under ৳ 25,000</option>
                                <option value="25_35">৳ 25,000 – ৳ 35,000</option>
                                <option value="above_35">Above ৳ 35,000</option>
                            </select>
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-950/60 transition-all hover:from-emerald-500 hover:to-teal-500"
                            >
                                <Search className="h-4 w-4" />
                                <span>Find Vacant Flats</span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* Quick highlights under search */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 sm:gap-10">
                    <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        No Hidden Broker Fees
                    </span>
                    <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Same-Day Tour Booking
                    </span>
                    <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Transparent Digital Lease
                    </span>
                </div>
            </div>
        </section>
    );
}
