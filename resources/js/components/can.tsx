import { useCan } from '@/hooks/use-can';
import React from 'react';

interface CanProps {
    permission: string;
    children: React.ReactNode;
}

/** Renders its children only when the signed-in user holds the permission. */
export default function Can({ permission, children }: CanProps) {
    const can = useCan();

    return can(permission) ? <>{children}</> : null;
}
