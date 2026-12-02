// Service worker della lavagna.
// 1. L’app si apre subito e si installa come un’app: i file dell’app vengono chiesti
//    sempre prima a GitHub (così gli aggiornamenti arrivano), la copia salvata serve solo offline.
// 2. Riceve quello che si condivide verso "Lavagna" dal menu Condividi di Android
//    (foto, documenti, link, testo), lo mette da parte e apre l’app per pubblicarlo.
// Testi, link, foto e documenti pubblicati arrivano sempre da Firebase, non da qui.

const CACHE = 'lavagna-v2';
const SHARE_CACHE = 'share-inbox-lavagna';
const APP_FILES = ['./', './index.html', './manifest.json', '../config.js',
                   './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(APP_FILES.map(f => c.add(f).catch(() => {}))))   // un file mancante non blocca
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('lavagna-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Qualcosa condiviso verso Lavagna: salva file e testo, poi apre l’app con ?shared=1.
async function receiveShare(request){
  const scope = self.registration.scope;
  try {
    const form = await request.formData();
    const cache = await caches.open(SHARE_CACHE);
    for (const k of await cache.keys()) await cache.delete(k);
    const files = form.getAll('files').filter(f => f && typeof f !== 'string' && f.size > 0);
    const meta = {
      title: String(form.get('title') || ''),
      text:  String(form.get('text')  || ''),
      url:   String(form.get('url')   || ''),
      files: [],
    };
    files.forEach((f, i) => meta.files.push({ key: new URL('./__shared/' + i, scope).href, name: f.name || ('file-' + (i + 1)), type: f.type || '' }));
    await Promise.all(files.map((f, i) =>
      cache.put(meta.files[i].key, new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream' } }))));
    await cache.put(new URL('./__shared/meta', scope).href,
      new Response(JSON.stringify(meta), { headers: { 'Content-Type': 'application/json' } }));
  } catch(e){ /* se qualcosa va storto l’app si apre comunque */ }
  return Response.redirect(new URL('./?shared=1', scope).href, 303);
}

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.method === 'POST' && url.origin === self.location.origin && url.pathname.endsWith('/share-target')){
    event.respondWith(receiveShare(req));
    return;
  }
  if (req.method !== 'GET') return;

  if (url.origin === self.location.origin){
    event.respondWith(
      fetch(req, {cache: 'no-cache'}).then(res => {
        if (res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')){
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }))
    );
  }
});
