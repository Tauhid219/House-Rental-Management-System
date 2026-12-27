import { xsrfToken } from '@/lib/xsrf-token';

/** Notifications of the tenant portal on the phone or browser in use. */
export type PushState =
    | 'on'
    | 'off'
    | 'blocked' // refused in the browser; only its settings can undo that
    | 'needs-install' // iPhone and iPad allow it only from the home screen
    | 'unsupported';

const SCOPE = '/my';

const isSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const isAppleMobile = () =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches;

async function subscription(): Promise<PushSubscription | null> {
    if (!isSupported()) return null;
    try {
        return (await (await navigator.serviceWorker.getRegistration(SCOPE))?.pushManager.getSubscription()) ?? null;
    } catch {
        return null; // storage is blocked, as in some private windows
    }
}

const send = (method: 'POST' | 'DELETE', url: string, body: object) =>
    fetch(url, {
        method,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-XSRF-TOKEN': xsrfToken() },
        body: JSON.stringify(body),
    });

export const deviceEndpoint = async () => (await subscription())?.endpoint ?? null;

export async function pushState(): Promise<PushState> {
    if (!isSupported()) return isAppleMobile() && !isInstalled() ? 'needs-install' : 'unsupported';
    if (Notification.permission === 'denied') return 'blocked';

    const current = await subscription();
    if (!current) return 'off';

    try {
        const response = await send('POST', '/my/push/check', { endpoint: current.endpoint });
        if (response.ok && !(await response.json()).known) {
            // Left from before a password reset, or from another tenant on this phone
            await current.unsubscribe();
            return 'off';
        }
    } catch {
        // No connection: nothing is known to be wrong
    }
    return 'on';
}

/** Call straight from a tap, or the browser does not ask for permission. Throws when it fails. */
export async function turnPushOn(key: string): Promise<PushState> {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off';

    await navigator.serviceWorker.register('/portal-sw.js', { scope: SCOPE });
    const { pushManager } = await navigator.serviceWorker.ready;
    await (await pushManager.getSubscription())?.unsubscribe(); // it may belong to an older key

    const created = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const { keys } = created.toJSON();
    try {
        const response = await send('POST', '/my/push', { endpoint: created.endpoint, p256dh: keys?.p256dh, auth: keys?.auth });
        if (!response.ok) throw new Error(`The server answered ${response.status}`);
    } catch (error) {
        await created.unsubscribe();
        throw error;
    }
    return 'on';
}

export async function turnPushOff(): Promise<PushState> {
    const current = await subscription();
    if (current) {
        // The browser first: that alone stops the notifications, even without a connection
        await current.unsubscribe();
        await send('DELETE', '/my/push', { endpoint: current.endpoint }).catch(() => undefined);
    }
    return 'off';
}

/** For logging out: ends push in the browser and returns the address for the server to forget. */
export async function forgetDevice(): Promise<string | null> {
    const current = await subscription();
    await current?.unsubscribe().catch(() => false);
    return current?.endpoint ?? null;
}
