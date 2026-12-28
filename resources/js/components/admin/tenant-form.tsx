import AdminCard from '@/components/admin/admin-card';
import { cn } from '@/lib/utils';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Baby, Briefcase, Heart, Home, Plus, Save, Trash2, UserCheck, Users } from 'lucide-react';
import React from 'react';

type ChildItem = {
    name: string;
    brc: string;
};

type AdultMemberItem = {
    name: string;
    relation: string;
    nid: string;
    phone: string;
};

type TenantFormData = {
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
};

export interface TenantData {
    id: number;
    name: string;
    spouse_name?: string;
    spouse_nid?: string;
    spouse_phone?: string;
    children?: ChildItem[];
    adult_members?: AdultMemberItem[];
    nid_passport: string;
    phone: string;
    email?: string;
    emergency_contact?: string;
    occupation?: string;
    job_office_name?: string;
    job_office_address?: string;
    family_members: number;
    present_address?: string;
    permanent_address?: string;
    status: 'active' | 'past';
}

type TextKey = Exclude<keyof TenantFormData, 'children' | 'adult_members' | 'family_members' | 'status'>;

interface FieldProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    placeholder: string;
    type?: 'text' | 'tel' | 'email';
    multiline?: boolean;
    required?: boolean;
    /** For the rows of children and family members. */
    small?: boolean;
    className?: string;
}

function Field({ label, value, onChange, error, placeholder, type = 'text', multiline, required, small, className }: FieldProps) {
    const shared = {
        placeholder,
        value,
        required,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
        className: cn(
            'w-full rounded border border-slate-300 bg-white text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:bg-slate-800 dark:text-white',
            small ? 'px-2.5 py-1.5 dark:border-slate-600' : 'px-3 py-2 dark:border-slate-700',
        ),
    };

    return (
        <div className={className}>
            <label className={cn('mb-1 block font-semibold dark:text-slate-300', small ? 'text-[11px] text-slate-600' : 'text-xs text-slate-700')}>
                {label}
            </label>
            {multiline ? <textarea rows={2} {...shared} /> : <input type={type} {...shared} />}
            {error && <p className="mt-1 text-[11px] text-rose-600">{error}</p>}
        </div>
    );
}

/** Registers a new tenant, or edits the one it is given. */
export default function TenantForm({ tenant }: { tenant?: TenantData }) {
    const { data, setData, post, put, processing, errors } = useForm<TenantFormData>({
        name: tenant?.name || '',
        nid_passport: tenant?.nid_passport || '',
        phone: tenant?.phone || '',
        email: tenant?.email || '',
        emergency_contact: tenant?.emergency_contact || '',
        occupation: tenant?.occupation || '',
        job_office_name: tenant?.job_office_name || '',
        job_office_address: tenant?.job_office_address || '',
        spouse_name: tenant?.spouse_name || '',
        spouse_nid: tenant?.spouse_nid || '',
        spouse_phone: tenant?.spouse_phone || '',
        children: Array.isArray(tenant?.children) ? tenant.children : [],
        adult_members: Array.isArray(tenant?.adult_members) ? tenant.adult_members : [],
        family_members: tenant?.family_members || 1,
        present_address: tenant?.present_address || '',
        permanent_address: tenant?.permanent_address || '',
        status: tenant?.status === 'past' ? 'past' : 'active',
    });

    const field = (key: TextKey) => ({ value: data[key], onChange: (value: string) => setData(key, value), error: errors[key] });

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
        setData(
            'children',
            data.children.map((child, i) => (i === index ? { ...child, [field]: value } : child)),
        );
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
        setData(
            'adult_members',
            data.adult_members.map((member, i) => (i === index ? { ...member, [field]: value } : member)),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (tenant) {
            put(`/admin/tenants/${tenant.id}`);
        } else {
            post('/admin/tenants');
        }
    };

    return (
        <div className="max-w-4xl">
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Section 1: Tenant Primary Details */}
                <AdminCard
                    title={
                        <div className="flex items-center gap-2">
                            <Users size={18} className="text-blue-600" />
                            <span>
                                {tenant ? `Edit Profile for ${tenant.name}` : 'Tenant Identification & Primary Details'} (ভাড়াটিয়ার মূল তথ্য)
                            </span>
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
                            <Field label="Tenant Full Name (ভাড়াটিয়ার নাম) *" placeholder="e.g. Mahmudul Hasan" {...field('name')} required />

                            <Field label="National ID (NID) / Passport *" placeholder="e.g. 1989521748291" {...field('nid_passport')} required />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <Field label="Mobile No (মোবাইল নং) *" type="tel" placeholder="+880 1711..." {...field('phone')} required />

                            <Field label="Email Address" type="email" placeholder="tenant@domain.com" {...field('email')} />

                            <Field label="Emergency Contact (জরুরি যোগাযোগ)" placeholder="Name & Contact No" {...field('emergency_contact')} />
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
                        <Field label="Spouse Name (ওয়াইফের নাম)" placeholder="e.g. Farhana Yasmin" {...field('spouse_name')} />

                        <Field label="Spouse NID No (ওয়াইফের NID)" placeholder="e.g. 1992521748292" {...field('spouse_nid')} />

                        <Field label="Spouse Mobile No (মোবাইল নং)" type="tel" placeholder="+880 1812..." {...field('spouse_phone')} />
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
                                    <Field
                                        small
                                        className="flex-1"
                                        label={`Child Name #${index + 1} (বাচ্চার নাম)`}
                                        placeholder="e.g. Arafat Hasan"
                                        value={child.name}
                                        onChange={(value) => updateChild(index, 'name', value)}
                                    />
                                    <Field
                                        small
                                        className="flex-1"
                                        label="Birth Certificate No (BRC / জন্ম নিবন্ধন নং)"
                                        placeholder="e.g. 20155217482900123"
                                        value={child.brc}
                                        onChange={(value) => updateChild(index, 'brc', value)}
                                    />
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
                                    <Field
                                        small
                                        label="Member Name"
                                        placeholder="e.g. Rafiqul Islam"
                                        value={member.name}
                                        onChange={(value) => updateAdultMember(index, 'name', value)}
                                    />
                                    <Field
                                        small
                                        label="Relationship (সম্পর্ক)"
                                        placeholder="e.g. Brother, Mother, Father"
                                        value={member.relation}
                                        onChange={(value) => updateAdultMember(index, 'relation', value)}
                                    />
                                    <Field
                                        small
                                        label="Adult NID No (NID নং)"
                                        placeholder="e.g. 1978521748294"
                                        value={member.nid}
                                        onChange={(value) => updateAdultMember(index, 'nid', value)}
                                    />
                                    <div className="flex items-center gap-2">
                                        <Field
                                            small
                                            className="flex-1"
                                            label="Phone"
                                            type="tel"
                                            placeholder="+880..."
                                            value={member.phone}
                                            onChange={(value) => updateAdultMember(index, 'phone', value)}
                                        />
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
                            <Field
                                label="Occupation / Profession (পেশা)"
                                placeholder="e.g. Senior Software Engineer / Banker"
                                {...field('occupation')}
                            />

                            <Field
                                label="Name of the Office (ভাড়াটিয়া কোথায় কাজ করে - অফিসের নাম)"
                                placeholder="e.g. Grameenphone Ltd. / Sonali Bank HQ"
                                {...field('job_office_name')}
                            />
                        </div>

                        <Field
                            label="Office Present Address (অফিসের বর্তমান ঠিকানা)"
                            multiline
                            placeholder="e.g. G-Block, Bashundhara R/A, Dhaka-1229"
                            {...field('job_office_address')}
                        />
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
                            <Field
                                label="Present Address (বর্তমান ঠিকানা)"
                                multiline
                                placeholder="Current residence address..."
                                {...field('present_address')}
                            />

                            <Field
                                label="Permanent Address (স্থায়ী ঠিকানা)"
                                multiline
                                placeholder="Permanent village / home district address..."
                                {...field('permanent_address')}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Total Family Members</label>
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
                            <span>{processing ? 'Saving...' : tenant ? 'Save Updated Profile' : 'Register Complete Profile'}</span>
                        </button>
                    </div>
                </AdminCard>
            </form>
        </div>
    );
}
