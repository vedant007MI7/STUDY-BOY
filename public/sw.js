// Minimal service worker. It does not touch any request: the browser talks to the server
// directly, so while the free server wakes you see Render's own start screen.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
