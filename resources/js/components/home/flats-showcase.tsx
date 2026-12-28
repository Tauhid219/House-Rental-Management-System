import FlatCard, { type FlatType } from '@/components/flat-card';
import { Link } from '@inertiajs/react';
import { ArrowRight, Home as HomeIcon } from 'lucide-react';
import { useState } from 'react';

export default function FlatsShowcase({ flats, onBookTour }: { flats: FlatType[]; onBookTour: (flat: FlatType) => void }) {
    const [activeTab, setActiveTab] = useState<number | 'all'>('all');
    const filteredFlats = activeTab === 'all' ? flats : flats.filter((f) => f.bedrooms === activeTab);

    return (
        <section className="bg-slate-950 py-20" id="flats">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
                <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div>
                        <span className="mb-3 inline-block rounded-full border border-emerald-800/60 bg-emerald-950/80 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                            Available Inventory
                        </span>
                        <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Featured Vacant Flats</h2>
                        <p className="mt-2 max-w-xl text-sm text-slate-400">
                            Handpicked units available for immediate lease. Every unit is inspected, sanitised, and ready for moving in.
                        </p>
                    </div>

                    {/* Category filter tabs */}
                    <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-1.5">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                                activeTab === 'all' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            All Vacant ({flats.length})
                        </button>
                        <button
                            onClick={() => setActiveTab(2)}
                            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                                activeTab === 2 ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            2 BHK
                        </button>
                        <button
                            onClick={() => setActiveTab(3)}
                            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                                activeTab === 3 ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            3 BHK
                        </button>
                        <button
                            onClick={() => setActiveTab(4)}
                            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                                activeTab === 4 ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            4 BHK / Penthouse
                        </button>
                    </div>
                </div>

                {/* Flats Grid */}
                {filteredFlats.length > 0 ? (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {filteredFlats.map((flat) => (
                            <FlatCard key={flat.id} flat={flat} onBookTour={onBookTour} />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/60 py-16 text-center">
                        <HomeIcon className="mx-auto mb-3 h-12 w-12 text-slate-600" />
                        <h4 className="mb-1 text-lg font-bold text-white">No Flats Matching Filter</h4>
                        <p className="mb-6 text-xs text-slate-400">We currently don't have vacant units in this specific bedroom category.</p>
                        <button
                            onClick={() => setActiveTab('all')}
                            className="rounded-xl bg-slate-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700"
                        >
                            View All Available Units
                        </button>
                    </div>
                )}

                <div className="mt-12 text-center">
                    <Link
                        href="/flats"
                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 px-6 py-3.5 text-xs font-semibold text-emerald-400 shadow-md transition-all hover:border-emerald-500/40 hover:bg-slate-800 hover:text-emerald-300"
                    >
                        <span>Explore Full Catalog With Custom Price & Floor Filters</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
