import AdminCard from '@/components/admin/admin-card';
import AdminLayout from '@/layouts/admin-layout';
import { type BreadcrumbItem } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Baby, Briefcase, Heart, Home, Plus, Save, Trash2, UserCheck, Users } from 'lucide-react';
import React from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Tenants', href: '/admin/tenants' },
    { title: 'Register New Tenant', href: '/admin/tenants/create' },
];

interface ChildItem {
    name: string;
    brc: string;
}

interface AdultMemberItem {
    name: string;
    relation: string;
    nid: string;
    phone: string;
}

interface TenantFormData {
    [key: string]: any;
    name: string;
    nid_passport: string;
    phone: string;
    email: string;
    emergency_contact: string;
    occupation: string;
    job_office_name: string;
    job_office_address: string;
    spouse_name: string;
    spouse_nid: string;
    spouse_phone: string;
    children: ChildItem[];
    adult_members: AdultMemberItem[];
    family_members: number;
    present_address: string;
    permanent_address: string;
    status: 'active' | 'past';
}

export default function TenantCreate() {
    const { data, setData, post, processing, errors } = useForm<TenantFormData>({
        name: '',
        nid_passport: '',
        phone: '',
        email: '',
        emergency_contact: '',
        occupation: '',
        job_office_name: '',
        job_office_address: '',
        spouse_name: '',
        spouse_nid: '',
        spouse_phone: '',
        children: [],
        adult_members: [],
        family_members: 1,
        present_address: '',
        permanent_address: '',
        status: 'active',
    });

    const addChild = () => {
        setData('children', [...data.children, { name: '', brc: '' }]);
    };

    const removeChild = (index: number) => {
        setData(
            'children',
            data.children.filter((_, i) => i !== index),
        );
    };

    const updateChild = (index: number, field: keyof ChildItem, value: string) => {
        const updated = [...data.children];
        updated[index][field] = value;
        setData('children', updated);
    };

    const addAdultMember = () => {
        setData('adult_members', [...data.adult_members, { name: '', relation: '', nid: '', phone: '' }]);
    };

    const removeAdultMember = (index: number) => {
        setData(
            'adult_members',
            data.adult_members.filter((_, i) => i !== index),
        );
    };

    const updateAdultMember = (index: number, field: keyof AdultMemberItem, value: string) => {
        const updated = [...data.adult_members];
        updated[index][field] = value;
        setData('adult_members', updated);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/tenants');
    };

    return (
        <AdminLayout title="Register Tenant Profile • Skyline Heights" breadcrumbs={breadcrumbs}>
            <div className="max-w-4xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Section 1: Tenant Primary Details */}
                    <AdminCard
                        title={
                            <div className="flex items-center gap-2">
                                <Users size={18} className="text-blue-600" />
                                <span>Tenant Identification & Primary Details (ভাড়াটিয়ার মূল তথ্য)</span>
                            </div>
                        }
                        tools={
                            <Link
                                href="/admin/tenants"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                            >
                                <ArrowLeft size={14} />
                                <span>Back to Tenants</span>
                            </Link>
                        }
                        variant="primary"
                    >
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Tenant Full Name (ভাড়াটিয়ার নাম) *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Mahmudul Hasan"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.name && <p className="mt-1 text-[11px] text-rose-600">{errors.name}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        National ID (NID) / Passport *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. 1989521748291"
                                        value={data.nid_passport}
                                        onChange={(e) => setData('nid_passport', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.nid_passport && <p className="mt-1 text-[11px] text-rose-600">{errors.nid_passport}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Mobile No (মোবাইল নং) *
                                    </label>
                                    <input
                                        type="tel"
                                        placeholder="+880 1711..."
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        required
                                    />
                                    {errors.phone && <p className="mt-1 text-[11px] text-rose-600">{errors.phone}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                                    <input
                                        type="email"
                                        placeholder="tenant@domain.com"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                    {errors.email && <p className="mt-1 text-[11px] text-rose-600">{errors.email}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Emergency Contact (জরুরি যোগাযোগ)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Name & Contact No"
                                        value={data.emergency_contact}
                                        onChange={(e) => setData('emergency_contact', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </div>
                            </div>
                        </div>
                    </AdminCard>

                    {/* Section 2: Spouse Information */}
                    <AdminCard
                        title={
                            <div className="flex items-center gap-2">
                                <Heart size={18} className="text-rose-500" />
                                <span>Spouse Information (স্ত্রী / স্বামীর তথ্য)</span>
                            </div>
                        }
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Spouse Name (ওয়াইফের নাম)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Farhana Yasmin"
                                    value={data.spouse_name}
                                    onChange={(e) => setData('spouse_name', e.target.value)}
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                />
                                {errors.spouse_name && <p className="mt-1 text-[11px] text-rose-600">{errors.spouse_name}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Spouse NID No (ওয়াইফের NID)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 1992521748292"
                                    value={data.spouse_nid}
                                    onChange={(e) => setData('spouse_nid', e.target.value)}
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                />
                                {errors.spouse_nid && <p className="mt-1 text-[11px] text-rose-600">{errors.spouse_nid}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Spouse Mobile No (মোবাইল নং)
                                </label>
                                <input
                                    type="tel"
                                    placeholder="+880 1812..."
                                    value={data.spouse_phone}
                                    onChange={(e) => setData('spouse_phone', e.target.value)}
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                />
                            </div>
                        </div>
                    </AdminCard>

                    {/* Section 3: Children (Minors with Birth Certificate BRC) */}
                    <AdminCard
                        title={
                            <div className="flex items-center gap-2">
                                <Baby size={18} className="text-amber-500" />
                                <span>Children Information (বাচ্চাদের নাম ও বার্থ সার্টিফিকেট নং)</span>
                            </div>
                        }
                        tools={
                            <button
                                type="button"
                                onClick={addChild}
                                className="inline-flex items-center gap-1 rounded bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
                            >
                                <Plus size={13} />
                                <span>Add Child (বাচ্চা যোগ করুন)</span>
                            </button>
                        }
                    >
                        {data.children.length === 0 ? (
                            <div className="rounded border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                                No children added yet. Click &quot;Add Child&quot; to input child name &amp; Birth Registration Certificate (BRC) no.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {data.children.map((child, index) => (
                                    <div
                                        key={index}
                                        className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800/40"
                                    >
                                        <div className="flex-1">
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Child Name #{index + 1} (বাচ্চার নাম)
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Arafat Hasan"
                                                value={child.name}
                                                onChange={(e) => updateChild(index, 'name', e.target.value)}
                                                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Birth Certificate No (BRC / জন্ম নিবন্ধন নং)
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 20155217482900123"
                                                value={child.brc}
                                                onChange={(e) => updateChild(index, 'brc', e.target.value)}
                                                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                            />
                                        </div>
                                        <div className="pt-4 sm:pt-0">
                                            <button
                                                type="button"
                                                onClick={() => removeChild(index)}
                                                className="rounded p-1.5 text-rose-500 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40"
                                                title="Remove child"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </AdminCard>

                    {/* Section 4: Other Adult Family Members */}
                    <AdminCard
                        title={
                            <div className="flex items-center gap-2">
                                <UserCheck size={18} className="text-indigo-500" />
                                <span>Other Adult Family Members (অন্যান্য প্রাপ্তবয়স্ক সদস্যদের NID নং)</span>
                            </div>
                        }
                        tools={
                            <button
                                type="button"
                                onClick={addAdultMember}
                                className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300"
                            >
                                <Plus size={13} />
                                <span>Add Adult Member (সদস্য যোগ করুন)</span>
                            </button>
                        }
                    >
                        {data.adult_members.length === 0 ? (
                            <div className="rounded border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                                No other adult members listed. Click &quot;Add Adult Member&quot; to record adult family members with NID.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {data.adult_members.map((member, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3 sm:grid-cols-4 sm:items-center dark:border-slate-700 dark:bg-slate-800/40"
                                    >
                                        <div>
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Member Name
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Rafiqul Islam"
                                                value={member.name}
                                                onChange={(e) => updateAdultMember(index, 'name', e.target.value)}
                                                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Relationship (সম্পর্ক)
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Brother, Mother, Father"
                                                value={member.relation}
                                                onChange={(e) => updateAdultMember(index, 'relation', e.target.value)}
                                                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                Adult NID No (NID নং)
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 1978521748294"
                                                value={member.nid}
                                                onChange={(e) => updateAdultMember(index, 'nid', e.target.value)}
                                                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                            />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1">
                                                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                    Phone
                                                </label>
                                                <input
                                                    type="tel"
                                                    placeholder="+880..."
                                                    value={member.phone}
                                                    onChange={(e) => updateAdultMember(index, 'phone', e.target.value)}
                                                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeAdultMember(index)}
                                                className="mt-4 rounded p-1.5 text-rose-500 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </AdminCard>

                    {/* Section 5: Job & Workplace Information */}
                    <AdminCard
                        title={
                            <div className="flex items-center gap-2">
                                <Briefcase size={18} className="text-emerald-600" />
                                <span>Job Information & Workplace (কর্মস্থল ও চাকরির তথ্য)</span>
                            </div>
                        }
                    >
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Occupation / Profession (পেশা)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Senior Software Engineer / Banker"
                                        value={data.occupation}
                                        onChange={(e) => setData('occupation', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                    {errors.occupation && <p className="mt-1 text-[11px] text-rose-600">{errors.occupation}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Name of the Office (ভাড়াটিয়া কোথায় কাজ করে - অফিসের নাম)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Grameenphone Ltd. / Sonali Bank HQ"
                                        value={data.job_office_name}
                                        onChange={(e) => setData('job_office_name', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                    {errors.job_office_name && <p className="mt-1 text-[11px] text-rose-600">{errors.job_office_name}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Office Present Address (অফিসের বর্তমান ঠিকানা)
                                </label>
                                <textarea
                                    rows={2}
                                    placeholder="e.g. G-Block, Bashundhara R/A, Dhaka-1229"
                                    value={data.job_office_address}
                                    onChange={(e) => setData('job_office_address', e.target.value)}
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                />
                                {errors.job_office_address && <p className="mt-1 text-[11px] text-rose-600">{errors.job_office_address}</p>}
                            </div>
                        </div>
                    </AdminCard>

                    {/* Section 6: Address Details */}
                    <AdminCard
                        title={
                            <div className="flex items-center gap-2">
                                <Home size={18} className="text-teal-600" />
                                <span>Address Details & Status (ঠিকানা ও স্থিতি)</span>
                            </div>
                        }
                    >
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Present Address (বর্তমান ঠিকানা)
                                    </label>
                                    <textarea
                                        rows={2}
                                        placeholder="Current residence address..."
                                        value={data.present_address}
                                        onChange={(e) => setData('present_address', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Permanent Address (স্থায়ী ঠিকানা)
                                    </label>
                                    <textarea
                                        rows={2}
                                        placeholder="Permanent village / home district address..."
                                        value={data.permanent_address}
                                        onChange={(e) => setData('permanent_address', e.target.value)}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                    {errors.permanent_address && <p className="mt-1 text-[11px] text-rose-600">{errors.permanent_address}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Total Family Members
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="30"
                                        value={data.family_members}
                                        onChange={(e) => setData('family_members', Number(e.target.value))}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Tenant Status</label>
                                    <select
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value as 'active' | 'past')}
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    >
                                        <option value="active">Active (বর্তমানে বসবাসরত)</option>
                                        <option value="past">Past (সাবেক ভাড়াটিয়া)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                            <Link
                                href="/admin/tenants"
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
                                <span>{processing ? 'Saving...' : 'Register Complete Profile'}</span>
                            </button>
                        </div>
                    </AdminCard>
                </form>
            </div>
        </AdminLayout>
    );
}
