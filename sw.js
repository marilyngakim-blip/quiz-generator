// App "Jom Kuiz!": rangkaian dahulu supaya kuiz baharu terus kelihatan; salinan tersimpan hanya
// digunakan apabila tiada internet. Kuiz dan nota disimpan selepas dibuka sekali.
// Penghantaran jawapan ke Google Sheet tidak disentuh oleh fail ini.
const C = 'jom-kuiz-v1';
const ASAS = ['index.html', 'quiz.html', 'nota.html', 'misi.html', 'manifest.webmanifest', 'quizzes/index.json',
  'assets/icons/icon-192.png'];

const isHalaman = u => /(\/|\.html)$/.test(u.pathname);
// Halaman: abaikan ?id=… (fail yang sama). Fail lain: kekalkan ?v=… supaya versi tidak bercampur.
function kunci(url) {
  const u = new URL(url);
  u.hash = '';
  if (isHalaman(u)) { u.search = ''; if (u.pathname.endsWith('/')) u.pathname += 'index.html'; }
  return u.href;
}
async function simpan(c, k, res) {
  await c.put(k, res);
  if (!k.includes('?')) return;
  for (const r of await c.keys(k, { ignoreSearch: true })) if (r.url !== k) await c.delete(r); // buang versi lama
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(C);
    await c.addAll(ASAS.map(x => new Request(x, { cache: 'no-cache' })));
    // CSS dan JS yang digunakan oleh halaman asas
    const fail = new Set();
    for (const h of ASAS.filter(x => x.endsWith('.html'))) {
      const t = await (await c.match(h)).text();
      for (const m of t.matchAll(/(?:src|href)="((?!https?:|data:)[^"]+\.(?:js|css)[^"]*)"/g)) fail.add(m[1]);
    }
    await c.addAll([...fail]);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith('jom-kuiz-') && x !== C).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const fon = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!fon && !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), k = kunci(r.url), ada = await c.match(k);
    if (fon && ada) return ada;
    const net = fetch(r).then(n => {
      if (n.ok && !n.redirected) e.waitUntil(simpan(c, k, n.clone()).catch(() => {}));
      return n;
    });
    try {
      if (!ada) return await net;
      net.catch(() => {});
      // Talian sangat perlahan: guna salinan selepas 5 saat.
      return await Promise.race([net, new Promise(s => setTimeout(() => s(ada), 5000))]);
    } catch (err) {
      const lama = ada || await c.match(k, { ignoreSearch: true });
      if (lama) return lama;
      throw err;
    }
  })());
});
