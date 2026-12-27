/* Shows notifications of the tenant portal (/my) and opens the notices. It stores no pages. */
const NOTICES = '/my/notices';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
    let message = {};
    try {
        message = event.data.json();
    } catch {
        // Shown without details: browsers end a subscription that shows nothing
    }
    const { title = 'নতুন নোটিশ', ...options } = message;
    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(
        (async () => {
            const open = (await self.clients.matchAll({ type: 'window' }))[0];
            try {
                await (await open.navigate(NOTICES)).focus();
            } catch {
                await self.clients.openWindow(NOTICES); // no portal page open
            }
        })(),
    );
});
