import { type InputHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    id: string;
    label: string;
    error?: string;
}

export default function TextField({ id, label, error, ...input }: TextFieldProps) {
    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
                {label}
            </label>
            <input
                id={id}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 focus:outline-none aria-invalid:border-rose-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                {...input}
            />
            {error && (
                <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-rose-700 dark:text-rose-400">
                    {error}
                </p>
            )}
        </div>
    );
}
