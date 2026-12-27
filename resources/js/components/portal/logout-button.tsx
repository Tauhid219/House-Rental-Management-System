import { forgetDevice } from '@/lib/push';
import { router } from '@inertiajs/react';
import { useState } from 'react';

/** Logging out also ends notifications on this device. */
export default function LogoutButton({ className }: { className: string }) {
    const [busy, setBusy] = useState(false);

    const logout = async () => {
        setBusy(true);
        router.post('/my/logout', { endpoint: await forgetDevice() }, { onFinish: () => setBusy(false) });
    };

    return (
        <button type="button" onClick={logout} disabled={busy} className={className}>
            বের হোন
        </button>
    );
}
