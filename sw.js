'use strict';

const CACHE = 'arga-shell-v24';
const REMINDER_CACHE = 'arga-reminders';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './favicon.png',
  './apple-touch-icon.png',
  './icons/icon.svg',
  './icons/icon-maskable.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE && key !== REMINDER_CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

/* Pengingat latar belakang */

function snapshotKey() {
  return new URL('./__arga_reminder__', self.registration.scope).href;
}

async function readSnapshot() {
  try {
    const cache = await caches.open(REMINDER_CACHE);
    const response = await cache.match(snapshotKey());
    if (!response) return null;
    return await response.json();
  } catch (error) {
    return null;
  }
}

async function writeSnapshot(snapshot) {
  try {
    const cache = await caches.open(REMINDER_CACHE);
    await cache.put(
      snapshotKey(),
      new Response(JSON.stringify(snapshot), { headers: { 'Content-Type': 'application/json' } })
    );
  } catch (error) {
    // Cache tidak tersedia: pengingat latar belakang dilewati.
  }
}

async function checkReminders() {
  const snapshot = await readSnapshot();
  if (!snapshot || !Array.isArray(snapshot.items) || !snapshot.items.length) return;

  const notified = snapshot.notified && typeof snapshot.notified === 'object' ? { ...snapshot.notified } : {};
  let dirty = false;

  for (const item of snapshot.items) {
    if (!item || !item.id || !item.stage) continue;
    if (notified[item.id] === item.stage) continue;
    try {
      await self.registration.showNotification(item.title || 'ArGa - Pengingat Dokumen', {
        body: item.body || '',
        tag: `arga-${item.id}-${item.stage}`,
        icon: './icons/icon.svg',
        badge: './icons/icon.svg',
        data: { url: item.url || './' },
      });
    } catch (error) {
      continue;
    }
    notified[item.id] = item.stage;
    dirty = true;
  }

  if (dirty) {
    snapshot.notified = notified;
    await writeSnapshot(snapshot);
  }
}

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'arga-reminders') event.waitUntil(checkReminders());
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'arga-reminders') event.waitUntil(checkReminders());
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (data && data.type === 'arga-check-reminders') {
    const task = checkReminders();
    if (event.waitUntil) event.waitUntil(task);
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil((async () => {
    const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windowClients) {
      if ('focus' in client) {
        await client.focus();
        if ('navigate' in client) {
          try {
            await client.navigate(target);
          } catch (error) {
            // Navigasi gagal: biarkan tab apa adanya.
          }
        }
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const fallback = await caches.match('./index.html');
          if (fallback) return fallback;
        }
        return Response.error();
      })
  );
});
