import { Star } from 'lucide-react';

export default function Testimonials() {
    return (
        <section className="bg-slate-950 py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
                <div className="mx-auto mb-16 max-w-2xl text-center">
                    <span className="mb-3 inline-block rounded-full border border-emerald-800/60 bg-emerald-950/80 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                        Resident Experience
                    </span>
                    <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Loved by Our Families</h2>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-7">
                        <div>
                            <div className="mb-4 flex items-center gap-1 text-amber-400">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                                ))}
                            </div>
                            <p className="mb-6 text-xs leading-relaxed text-slate-300 italic">
                                "Living at Skyline Heights has been wonderful. The standby generator operates reliably during summer load sheddings,
                                and the elevator never has downtime."
                            </p>
                        </div>
                        <div className="flex items-center gap-3 border-t border-slate-800 pt-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600/30 text-xs font-bold text-emerald-400">
                                TA
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white">Tanvir Ahmed</h4>
                                <span className="text-[11px] text-slate-400">Software Architect · Resident Unit 201-A</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-7">
                        <div>
                            <div className="mb-4 flex items-center gap-1 text-amber-400">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                                ))}
                            </div>
                            <p className="mb-6 text-xs leading-relaxed text-slate-300 italic">
                                "The security team is polite and alert. Having an on-site caretaker who handles plumbing and minor fixes in minutes
                                makes all the difference for busy professionals."
                            </p>
                        </div>
                        <div className="flex items-center gap-3 border-t border-slate-800 pt-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600/30 text-xs font-bold text-emerald-400">
                                NJ
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white">Dr. Nusrat Jahan</h4>
                                <span className="text-[11px] text-slate-400">Physician · Resident Unit 301-A</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-7">
                        <div>
                            <div className="mb-4 flex items-center gap-1 text-amber-400">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                                ))}
                            </div>
                            <p className="mb-6 text-xs leading-relaxed text-slate-300 italic">
                                "The digital monthly rent receipt system and transparent utility billing give absolute peace of mind. Very well
                                managed building."
                            </p>
                        </div>
                        <div className="flex items-center gap-3 border-t border-slate-800 pt-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600/30 text-xs font-bold text-emerald-400">
                                MH
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white">Mahmudul Hasan</h4>
                                <span className="text-[11px] text-slate-400">Bank Manager · Resident Unit 401-A</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
