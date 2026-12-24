// Actore Admin — Web Push service worker.
// Place this file in the frontend's public/ folder as push-sw.js.
// It only handles push notifications; it does not cache anything.

self.addEventListener('push', (event) => {
    let payload = {};
    try {
        payload = event.data ? event.data.json() : {};
    } catch (e) {
        payload = { title: 'Actore Admin', body: event.data ? event.data.text() : '' };
    }
    const title = payload.title || 'Actore Admin';
    const options = {
        body: payload.body || '',
        icon: '/admin-panel/favicon.ico',
        badge: '/admin-panel/favicon.ico',
        data: { url: payload.url || '/admin-panel/' },
    };
    event.waitUntil(Promise.all([
        self.registration.showNotification(title, options),
        // Tell open dashboard tabs to refresh the bell badge immediately.
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            windowClients.forEach((client) => client.postMessage({ type: 'push-notification' }));
        }),
    ]));
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = (event.notification.data && event.notification.data.url) || '/admin-panel/';
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            for (const client of windowClients) {
                if (client.url.includes('/admin-panel') && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) return clients.openWindow(targetUrl);
            return undefined;
        })
    );
});
