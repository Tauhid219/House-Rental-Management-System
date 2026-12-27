import { pushState, turnPushOff, turnPushOn, type PushState } from '@/lib/push';
import { useEffect, useState } from 'react';

/** The state is null until known, and stays null when the server has no key for push. */
export function usePush(key: string | null) {
    const [state, setState] = useState<PushState | null>(null);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (key) pushState().then(setState);
    }, [key]);

    const run = async (action: () => Promise<PushState>) => {
        setBusy(true);
        setFailed(false);
        try {
            setState(await action());
        } catch {
            setFailed(true);
        } finally {
            setBusy(false);
        }
    };

    return { state, busy, failed, turnOn: () => key && run(() => turnPushOn(key)), turnOff: () => run(turnPushOff) };
}
