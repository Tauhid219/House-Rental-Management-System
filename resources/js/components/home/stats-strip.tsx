import { type HomeStats } from './stats';

export default function StatsStrip({ stats }: { stats: HomeStats }) {
    return (
        <section className="border-y border-slate-800/80 bg-slate-900 py-8">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
                <div className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                        <div className="mb-1 text-3xl font-black text-white sm:text-4xl">{stats.total_flats}</div>
                        <div className="text-xs font-medium tracking-wider text-slate-400 uppercase">Total Built Units</div>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                        <div className="mb-1 text-3xl font-black text-emerald-400 sm:text-4xl">{stats.vacant_flats}</div>
                        <div className="text-xs font-medium tracking-wider text-slate-400 uppercase">Ready to Move Vacant Flats</div>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                        <div className="mb-1 text-3xl font-black text-white sm:text-4xl">100%</div>
                        <div className="text-xs font-medium tracking-wider text-slate-400 uppercase">Generator Power Backup</div>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                        <div className="mb-1 text-3xl font-black text-white sm:text-4xl">24/7</div>
                        <div className="text-xs font-medium tracking-wider text-slate-400 uppercase">On-Site Caretaker & CCTV</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
