import { Car, Clock, Flame, Shield, Trees, Zap } from 'lucide-react';

export default function Amenities() {
    return (
        <section className="border-t border-slate-800/80 bg-slate-900/80 py-20" id="amenities">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
                <div className="mx-auto mb-16 max-w-2xl text-center">
                    <span className="mb-3 inline-block rounded-full border border-emerald-800/60 bg-emerald-950/80 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                        Building Features
                    </span>
                    <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Designed for Uncompromised Comfort</h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                        Every aspect of Skyline Heights has been planned with architectural excellence, security, and effortless family convenience.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <div className="group rounded-2xl border border-slate-800 bg-slate-950/80 p-7 transition-all hover:border-emerald-500/50">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition-transform group-hover:scale-110">
                            <Shield className="h-6 w-6" />
                        </div>
                        <h3 className="mb-2 text-base font-bold text-white">24/7 Security & CCTV</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Complete perimeter and hallway monitoring with 32 IP cameras and trained security guards stationed round the clock.
                        </p>
                    </div>

                    <div className="group rounded-2xl border border-slate-800 bg-slate-950/80 p-7 transition-all hover:border-emerald-500/50">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition-transform group-hover:scale-110">
                            <Zap className="h-6 w-6" />
                        </div>
                        <h3 className="mb-2 text-base font-bold text-white">Heavy-Duty Standby Generator</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Seamless 5-second automatic power changeover ensuring fans, lights, and refrigerator never lose power during grid outages.
                        </p>
                    </div>

                    <div className="group rounded-2xl border border-slate-800 bg-slate-950/80 p-7 transition-all hover:border-emerald-500/50">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition-transform group-hover:scale-110">
                            <Car className="h-6 w-6" />
                        </div>
                        <h3 className="mb-2 text-base font-bold text-white">Dedicated Covered Parking</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Wide vehicular access ramps, designated marked spots for each flat, and safe visitor bays on the ground floor.
                        </p>
                    </div>

                    <div className="group rounded-2xl border border-slate-800 bg-slate-950/80 p-7 transition-all hover:border-emerald-500/50">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition-transform group-hover:scale-110">
                            <Trees className="h-6 w-6" />
                        </div>
                        <h3 className="mb-2 text-base font-bold text-white">Rooftop Sky Garden</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Lush landscaped garden with evening walking track, pergolas, and breathtaking 360-degree views of the Uttara skyline.
                        </p>
                    </div>

                    <div className="group rounded-2xl border border-slate-800 bg-slate-950/80 p-7 transition-all hover:border-emerald-500/50">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition-transform group-hover:scale-110">
                            <Flame className="h-6 w-6" />
                        </div>
                        <h3 className="mb-2 text-base font-bold text-white">Fire Safety & Hydrant System</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Integrated smoke detectors, fire hose reels on every floor landing, emergency escape stairs, and multi-stage water
                            filtration.
                        </p>
                    </div>

                    <div className="group rounded-2xl border border-slate-800 bg-slate-950/80 p-7 transition-all hover:border-emerald-500/50">
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition-transform group-hover:scale-110">
                            <Clock className="h-6 w-6" />
                        </div>
                        <h3 className="mb-2 text-base font-bold text-white">Full-Time Maintenance Staff</h3>
                        <p className="text-xs leading-relaxed text-slate-400">
                            Dedicated electrician, plumber, and caretaker available right inside the building to solve maintenance queries instantly.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
