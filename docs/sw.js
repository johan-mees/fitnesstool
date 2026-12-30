// VERSIE en BESTANDEN worden ingevuld door: node tools/versie.cjs
const VERSIE = '419690bd';
const BESTANDEN = ["./","app.css","fonts/instrument-sans.woff2","fonts/sofia-sans-condensed-800.woff2","icons/icoon-192.png","icons/icoon-512.png","icons/icoon-apple-180.png","icons/icoon-maskable-512.png","js/app.js","js/backup.js","js/grafiek.js","js/model.js","js/offline.js","js/omgeving.js","js/omzetten.js","js/opslag.js","js/oud-schema.js","js/regels.js","js/schermen/detail.js","js/schermen/einde.js","js/schermen/geschiedenis.js","js/schermen/installeren.js","js/schermen/instellingen.js","js/schermen/klaar.js","js/schermen/lijst.js","js/schermen/los.js","js/schermen/oefening.js","js/schermen/oefeningform.js","js/schermen/ongedaan.js","js/schermen/programma.js","js/schermen/schema.js","js/schermen/sessie.js","js/schermen/sessies.js","js/schermen/start.js","js/schermen/uitleg.js","js/schermen/vandaag.js","js/schermen/voortgang.js","js/schermen/wissel.js","js/timer.js","js/toestel.js","js/ui.js","manifest.webmanifest"];
const PREFIX = 'fitnesstool-app-';
const CACHE = PREFIX + VERSIE;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BESTANDEN.map((b) => new Request(b, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  // Alleen eigen oude kopieën wissen: andere sites op dit adres delen dezelfde opslag.
  e.waitUntil((async () => {
    for (const n of await caches.keys()) if (n.startsWith(PREFIX) && n !== CACHE) await caches.delete(n);
    await self.clients.claim();
  })());
});
self.addEventListener('message', (e) => { if (e.data === 'activeer') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const uitKopie = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return uitKopie || fetch(e.request);
  })());
});
