import React, { useEffect } from 'react';
import Axios from './apis/AxiosInstance';

// Browser push notifications via the standard Web Push protocol
// (VAPID) — replaces the old Firebase Cloud Messaging setup. No
// Firebase project, no hardcoded keys: the VAPID public key comes
// from the backend, and the subscription is stored server-side via
// the existing register-token endpoint.
//
// Requires public/push-sw.js (service worker) in the project and,
// on Vercel, a rewrite so /admin-panel/push-sw.js serves that file
// instead of index.html (see instructions that came with this file).

const urlBase64ToUint8Array = (base64String) => {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
};

const PushNotification = () => {
    useEffect(() => {
        let cancelled = false;

        const setupPush = async () => {
            if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
                return; // Browser does not support Web Push; in-app notifications still work.
            }
            try {
                const permission = Notification.permission === 'default'
                    ? await Notification.requestPermission()
                    : Notification.permission;
                if (permission !== 'granted' || cancelled) return;

                const registration = await navigator.serviceWorker.register(
                    `${process.env.PUBLIC_URL || ''}/push-sw.js`,
                    { scope: `${process.env.PUBLIC_URL || ''}/` }
                );
                await navigator.serviceWorker.ready;

                let subscription = await registration.pushManager.getSubscription();
                if (!subscription) {
                    const response = await Axios.get('/api/notification-center/vapid-public-key');
                    const publicKey = response.data?.data?.publicKey;
                    if (!publicKey || cancelled) return;
                    subscription = await registration.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey: urlBase64ToUint8Array(publicKey),
                    });
                }
                if (cancelled) return;
                await Axios.post('/api/notification-center/register-token', {
                    subscription: subscription.toJSON(),
                });
            } catch (error) {
                // Push is best-effort: never break the dashboard over it.
                console.warn('Push notifications setup skipped:', error);
            }
        };

        setupPush();
        return () => { cancelled = true; };
    }, []);

    return <div></div>;
};

export default PushNotification;
