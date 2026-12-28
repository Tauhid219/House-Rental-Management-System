import { building } from '@/lib/building';
import { toDateInput } from '@/lib/utils';
import { useForm } from '@inertiajs/react';
import { CheckCircle2, Clock, MapPin, Phone, Send } from 'lucide-react';
import React from 'react';

export default function ContactSection() {
    // On-page contact form
    const { data, setData, post, processing, errors, reset, wasSuccessful } = useForm({
        name: '',
        email: '',
        phone: '',
        preferred_flat_type: '2 Bedroom',
        visit_date: '',
        message: '',
    });

    const handleContactSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/contact', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <section className="border-t border-slate-800/80 bg-slate-900/60 py-20" id="contact">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                    {/* Info Column */}
                    <div className="space-y-6 lg:col-span-5">
                        <span className="inline-block rounded-full border border-emerald-800/60 bg-emerald-950/80 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                            Book an In-Person Visit
                        </span>
                        <h2 className="text-3xl leading-tight font-black tracking-tight text-white sm:text-4xl">
                            Come View Your Future Apartment Today.
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-400">
                            Our property managers are ready to welcome you, answer floor plan queries, and show you vacant flats and parking bays in
                            person.
                        </p>

                        <div className="space-y-4 pt-4 text-xs text-slate-300">
                            <div className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                                <div>
                                    <strong className="mb-0.5 block text-sm text-white">Skyline Heights Residency</strong>
                                    {building.address}
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                                <div>
                                    <strong className="mb-0.5 block text-sm text-white">Visiting Schedule</strong>
                                    Saturday – Thursday: 9:00 AM – 7:30 PM
                                    <br />
                                    Friday: 2:30 PM – 7:30 PM
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                                <div>
                                    <strong className="mb-0.5 block text-sm text-white">Direct Management Helpline</strong>
                                    {building.phone} / {building.secondPhone}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Interactive Form Column */}
                    <div className="lg:col-span-7">
                        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl sm:p-10">
                            <h3 className="mb-2 text-xl font-bold text-white">Send Visit Request or Inquiry</h3>
                            <p className="mb-6 text-xs text-slate-400">
                                Fill out the quick form below and we will get back to you with confirmed visit slots.
                            </p>

                            {wasSuccessful ? (
                                <div className="space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/60 p-6 text-center">
                                    <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                                    <h4 className="text-lg font-bold text-white">Visit Request Received!</h4>
                                    <p className="mx-auto max-w-sm text-xs text-emerald-200">
                                        Thank you! Our property manager will call you within 24 hours to confirm your scheduled visit.
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleContactSubmit} className="space-y-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-300">
                                            Your Full Name <span className="text-rose-400">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            placeholder="e.g. Asif Chowdhury"
                                            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-500 transition-all focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                        />
                                        {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-slate-300">
                                                Phone Number <span className="text-rose-400">*</span>
                                            </label>
                                            <input
                                                type="tel"
                                                required
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                placeholder="+88017XXXXXXXX"
                                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-500 transition-all focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                            />
                                            {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-slate-300">
                                                Email Address <span className="text-rose-400">*</span>
                                            </label>
                                            <input
                                                type="email"
                                                required
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                placeholder="name@example.com"
                                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-500 transition-all focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                            />
                                            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-slate-300">Interested Flat Type</label>
                                            <select
                                                value={data.preferred_flat_type}
                                                onChange={(e) => setData('preferred_flat_type', e.target.value)}
                                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                            >
                                                <option value="2 Bedroom">2 Bedroom (BHK)</option>
                                                <option value="3 Bedroom">3 Bedroom (BHK)</option>
                                                <option value="4 Bedroom">4 Bedroom Unit</option>
                                                <option value="Penthouse">Penthouse 5th Floor</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-slate-300">Preferred Visit Date</label>
                                            <input
                                                type="date"
                                                min={toDateInput()}
                                                value={data.visit_date}
                                                onChange={(e) => setData('visit_date', e.target.value)}
                                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white focus:border-emerald-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-300">Inquiry Details / Message (Optional)</label>
                                        <textarea
                                            rows={3}
                                            value={data.message}
                                            onChange={(e) => setData('message', e.target.value)}
                                            placeholder="Specify moving timeline, parking spot needs, or any specific flat requirements..."
                                            className="w-full resize-none rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/50 transition-all hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60"
                                    >
                                        <Send className="h-4 w-4" />
                                        <span>{processing ? 'Submitting Request...' : 'Schedule Viewing Appointment'}</span>
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
