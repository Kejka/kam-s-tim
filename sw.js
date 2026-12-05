// Offline cache – aplikace i rozpoznávání fungují bez internetu.
const CACHE = "kam-s-tim-v3";
const FILES = ["./", "index.html", "app.js", "data.js", "rozpoznani.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png",
  "vendor/tesseract.min.js", "vendor/worker.min.js", "vendor/tesseract-core-relaxedsimd-lstm.wasm.js", "vendor/tesseract-core-simd-lstm.wasm.js", "vendor/tesseract-core-lstm.wasm.js", "vendor/eng.traineddata.gz.b64.txt"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const vendor = new URL(e.request.url).pathname.includes("/vendor/");
  if (vendor) { // velké a neměnné soubory OCR: nejdřív cache
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
    return;
  }
  // ostatní: síť první (ať se projeví změny pravidel), při výpadku cache
  e.respondWith(fetch(e.request).then((r) => {
    const kopie = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, kopie)); return r;
  }).catch(() => caches.match(e.request)));
});
