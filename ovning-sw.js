/* Offline-stöd för ovning.html. Hämtar alltid senaste versionen när nätet svarar,
   annars den sparade. Registreras med scope ovning.html och rör aldrig elevspelet. */
const LAGER = 'ovning-app', SIDA = 'ovning.html';
const FILER = [SIDA, 'ovning.webmanifest', 'ovning-180.png', 'ovning-192.png', 'ovning-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(LAGER).then(c => c.addAll(FILER.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), namn = u.pathname.split('/').pop();
  if (e.request.method !== 'GET' || u.origin !== location.origin || !FILER.includes(namn)) return;
  const sparad = () => caches.open(LAGER).then(c => c.match(namn));
  const nat = fetch(namn, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(LAGER)).put(namn, r.clone());
    return r.ok ? r : (await sparad()) || r;
  });
  e.waitUntil(nat.catch(() => {}));
  // segt nät: visa den sparade versionen efter tre sekunder
  const vanta = new Promise(k => setTimeout(k, 3000)).then(sparad).then(r => r || nat);
  e.respondWith(Promise.race([nat, vanta]).catch(async () => (await sparad()) || Response.error()));
});
