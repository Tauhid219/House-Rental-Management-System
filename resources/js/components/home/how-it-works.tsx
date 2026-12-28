export default function HowItWorks() {
    return (
        <section className="border-y border-slate-800/80 bg-slate-900 py-20" id="process">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
                <div className="mx-auto mb-16 max-w-2xl text-center">
                    <span className="mb-3 inline-block rounded-full border border-emerald-800/60 bg-emerald-950/80 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                        Simple Leasing Steps
                    </span>
                    <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">How to Rent Your New Home</h2>
                </div>

                <div className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="relative rounded-2xl border border-slate-800 bg-slate-950/80 p-6">
                        <span className="absolute top-4 right-4 text-4xl font-black text-emerald-500/20">01</span>
                        <h3 className="mb-2 text-base font-bold text-white">Browse & Select</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Review our available flats catalog, check floor plans, sqft measurements, and exact rental costs.
                        </p>
                    </div>

                    <div className="relative rounded-2xl border border-slate-800 bg-slate-950/80 p-6">
                        <span className="absolute top-4 right-4 text-4xl font-black text-emerald-500/20">02</span>
                        <h3 className="mb-2 text-base font-bold text-white">Schedule Private Tour</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Book an inspection visit online. Our manager walks you through the unit and building facilities.
                        </p>
                    </div>

                    <div className="relative rounded-2xl border border-slate-800 bg-slate-950/80 p-6">
                        <span className="absolute top-4 right-4 text-4xl font-black text-emerald-500/20">03</span>
                        <h3 className="mb-2 text-base font-bold text-white">Sign Digital Lease</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Complete simple NID verification, sign clear tenancy terms, and deposit your advance securely.
                        </p>
                    </div>

                    <div className="relative rounded-2xl border border-slate-800 bg-slate-950/80 p-6">
                        <span className="absolute top-4 right-4 text-4xl font-black text-emerald-500/20">04</span>
                        <h3 className="mb-2 text-base font-bold text-white">Move In Effortlessly</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Receive your keys, access portal credentials for automated rent receipts, and start living comfortably.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
