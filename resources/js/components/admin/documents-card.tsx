import AdminCard from '@/components/admin/admin-card';
import Can from '@/components/can';
import { shrinkImage } from '@/lib/shrink-image';
import { router, useForm } from '@inertiajs/react';
import { FileText, Trash2, Upload } from 'lucide-react';
import React, { useRef, useState } from 'react';

export interface DocumentItem {
    id: number;
    category: string;
    original_name: string;
    size: number;
    created_at: string;
    uploaded_by: { name: string } | null;
}

export interface DocumentOptions {
    categories: Record<string, string>;
    max_mb: number;
}

interface DocumentsCardProps {
    documents: DocumentItem[];
    options: DocumentOptions;
    /** e.g. /admin/tenants/5/documents */
    baseUrl: string;
    defaultCategory: string;
    editPermission: string;
    deletePermission: string;
}

const inputClass =
    'w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white';

const fileSize = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export default function DocumentsCard({ documents, options, baseUrl, defaultCategory, editPermission, deletePermission }: DocumentsCardProps) {
    const fileInput = useRef<HTMLInputElement>(null);
    const selection = useRef(0);
    const [preparing, setPreparing] = useState(false);
    const { data, setData, post, processing, errors, reset, setError, clearErrors } = useForm<{ category: string; file: File | null }>({
        category: defaultCategory,
        file: null,
    });

    const handleFileChange = async (chosen: File | null) => {
        const current = ++selection.current;
        clearErrors('file');
        setData('file', null);
        setPreparing(chosen !== null);
        if (!chosen) {
            return;
        }

        const file = await shrinkImage(chosen);
        if (current !== selection.current) {
            return; // another file was chosen meanwhile
        }

        setPreparing(false);
        if (file.size > options.max_mb * 1048576) {
            setError('file', `This file is ${fileSize(file.size)}. The limit is ${options.max_mb} MB.`);
            return;
        }
        setData('file', file);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(baseUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                if (fileInput.current) {
                    fileInput.current.value = '';
                }
            },
        });
    };

    const handleDelete = (document: DocumentItem) => {
        if (confirm(`Delete "${document.original_name}"? The file cannot be recovered.`)) {
            router.delete(`${baseUrl}/${document.id}`, { preserveScroll: true });
        }
    };

    return (
        <AdminCard title="Documents">
            {documents.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">No documents uploaded yet.</p>
            ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {documents.map((document) => (
                        <li key={document.id} className="flex items-center gap-3 py-2.5 text-xs">
                            <FileText size={18} className="shrink-0 text-slate-400" />
                            <div className="min-w-0 flex-1">
                                <a
                                    href={`${baseUrl}/${document.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block truncate font-semibold text-blue-600 hover:underline dark:text-blue-400"
                                >
                                    {document.original_name}
                                </a>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {options.categories[document.category] ?? document.category}, {fileSize(document.size)}, added{' '}
                                    {new Date(document.created_at).toLocaleDateString()}
                                    {document.uploaded_by && ` by ${document.uploaded_by.name}`}
                                </span>
                            </div>
                            <Can permission={deletePermission}>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(document)}
                                    aria-label={`Delete ${document.original_name}`}
                                    title="Delete"
                                    className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </Can>
                        </li>
                    ))}
                </ul>
            )}

            <Can permission={editPermission}>
                <form
                    onSubmit={handleSubmit}
                    className="mt-4 grid grid-cols-1 items-start gap-4 border-t border-slate-100 pt-4 sm:grid-cols-[12rem_1fr_auto] dark:border-slate-800"
                >
                    <div>
                        <label htmlFor="document_category" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Type
                        </label>
                        <select
                            id="document_category"
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                            className={inputClass}
                        >
                            {Object.entries(options.categories).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        {errors.category && <p className="mt-1 text-[11px] text-rose-600">{errors.category}</p>}
                    </div>
                    <div>
                        <label htmlFor="document_file" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            File
                        </label>
                        <input
                            id="document_file"
                            ref={fileInput}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                            className={inputClass}
                            required
                        />
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            PDF, JPG, PNG or WebP, up to {options.max_mb} MB. Large photos are made smaller automatically.
                        </p>
                        {(preparing || data.file) && (
                            <p role="status" className="mt-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                {preparing ? 'Preparing the file...' : data.file && `Ready to upload: ${fileSize(data.file.size)}`}
                            </p>
                        )}
                        {errors.file && <p className="mt-1 text-[11px] text-rose-600">{errors.file}</p>}
                    </div>
                    <button
                        type="submit"
                        disabled={processing || !data.file}
                        className="inline-flex items-center justify-center gap-1.5 rounded bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 sm:mt-5"
                    >
                        <Upload size={14} />
                        <span>{processing ? 'Uploading...' : 'Upload'}</span>
                    </button>
                </form>
            </Can>
        </AdminCard>
    );
}
