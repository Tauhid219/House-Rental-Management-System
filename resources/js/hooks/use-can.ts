import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

/** Returns a check for the signed-in user's permissions. For display only: the server enforces them. */
export function useCan() {
    const { auth } = usePage<SharedData>().props;

    return (permission: string) => auth.permissions.includes(permission);
}
