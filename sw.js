// Rupture Depths on the web: the service worker (owner: Astra). tools/build/build-web.py fills in the build id.
//
// One cache a build ('rd-<build>'). Everything of the game that is asked for is kept there, so what has been played
// once plays again with no network; the page can also fetch the whole list ahead of time (web/shim.js, "play offline").
//   * the page itself (index.html) comes from the network when there is one, so a new build is noticed; a page of ANOTHER build is passed on (it brings
//     its own worker) but never kept here, so with no network this worker always answers with the page of its own build;
//   * every other file comes from this build's cache, and from the network (never the browser's own HTTP cache, which
//     may hold an older build's copy) only the first time;
//   * GET <scope>__build answers with this worker's build id: the page starts the game only under a worker of its own build;
//   * a new worker never takes a running game away from an older one by itself: it installs and WAITS. The page of its own build asks it to take over
//     (message 'rd-activate', web/shim.js) while no game has started; otherwise it takes over when the old game is closed. One session, one build.
const BUILD = '1.6.2-9de873437a', CACHE = 'rd-' + BUILD, SCOPE = new URL('./', self.location.href).href;

self.addEventListener('install', (e) => {      // (with no older worker in charge the browser activates this one at once; that is the first visit)
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    const key = SCOPE + 'index.html', r = await fetch(new Request(key, { cache: 'no-cache' }));
    if (!r.ok || !(await r.clone().text()).includes(BUILD)) throw new Error('the page on the host is not build ' + BUILD + ' (yet): try again at the next launch');
    await c.put(key, r);
  }));
});
self.addEventListener('message', (e) => { if (e.data === 'rd-activate') e.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('rd-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const keyOf = (url) => { const u = new URL(url); u.search = ''; u.hash = ''; if (u.href === SCOPE) u.pathname += 'index.html'; return u.href; };

async function page(req) {
  const c = await caches.open(CACHE), key = SCOPE + 'index.html';
  try {
    const r = await fetch(new Request(key, { cache: 'no-cache' }));
    if (r.ok) { if ((await r.clone().text()).includes(BUILD)) c.put(key, r.clone()).catch(() => {}); return r; }
  } catch (e) { /* no network: the copy we have */ }
  return (await c.match(key)) || new Response('Rupture Depths is not saved on this device yet. Open it once with a connection.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
async function file(req) {
  const c = await caches.open(CACHE), key = keyOf(req.url), hit = await c.match(key);
  if (hit) return hit;
  const r = await fetch(new Request(key, { cache: 'no-cache' }));
  if (r.ok && r.status === 200) c.put(key, r.clone()).catch(() => {});      // (a full device: the game still plays, from the network)
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  const rest = keyOf(req.url).slice(SCOPE.length);
  if (rest === '__build') { e.respondWith(new Response(BUILD, { headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } })); return; }
  if (rest === 'sw.js') return;
  e.respondWith(req.mode === 'navigate' || rest === 'index.html' ? page(req) : file(req));
});
