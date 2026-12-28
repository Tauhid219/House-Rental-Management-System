export default function Gallery() {
    return (
        <section className="bg-slate-950 py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
                <div className="mx-auto mb-14 max-w-2xl text-center">
                    <span className="mb-3 inline-block rounded-full border border-emerald-800/60 bg-emerald-950/80 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                        Visual Preview
                    </span>
                    <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">A Glimpse into Quality Interiors</h2>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl">
                        <img
                            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
                            alt="Master Bedroom"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-slate-950/90 via-transparent to-transparent p-4">
                            <div>
                                <span className="block text-xs font-bold text-white">Master Suites</span>
                                <span className="text-[11px] text-slate-400">Attached Balconies & Built-in Closets</span>
                            </div>
                        </div>
                    </div>

                    <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl">
                        <img
                            src="https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80"
                            alt="Living Lounge"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-slate-950/90 via-transparent to-transparent p-4">
                            <div>
                                <span className="block text-xs font-bold text-white">Living & Dining</span>
                                <span className="text-[11px] text-slate-400">Sunlit Open Plan Concepts</span>
                            </div>
                        </div>
                    </div>

                    <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl">
                        <img
                            src="https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=800&q=80"
                            alt="Gourmet Kitchen"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-slate-950/90 via-transparent to-transparent p-4">
                            <div>
                                <span className="block text-xs font-bold text-white">Modern Kitchens</span>
                                <span className="text-[11px] text-slate-400">Granite Counters & Ventilation</span>
                            </div>
                        </div>
                    </div>

                    <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl">
                        <img
                            src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80"
                            alt="Penthouse Terrace"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-slate-950/90 via-transparent to-transparent p-4">
                            <div>
                                <span className="block text-xs font-bold text-white">Penthouse Terraces</span>
                                <span className="text-[11px] text-slate-400">Exclusive 5th Floor Overlook</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
