// MV16 Geography Revision: offline support.
// Bump VERSION whenever index.html, the JSON files or the figures change,
// so students' phones fetch the new copy.
const VERSION = "mv16-v29";
const CORE = [
  "./", "index.html", "georealms.html", "manifest.webmanifest", "flashcards.json", "questions.json",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png", "brand/pin.svg", "brand/wordmark.svg",
  "pages/melton-mowbray.html", "pages/brick-lane.html", "pages/rare-earth-a-level.html", "pages/rare-earth-world.html", "pages/amazonia.html", "pages/pickering-beck.html", "pages/london-mumbai.html", "pages/blue-loop-sheffield.html", "pages/sustainable-urban-development.html", "pages/minehead.html", "pages/odisha.html", "pages/hazards-map.html", "pages/shaking-ground.html", "pages/tropical-storms-3d.html", "pages/wildfires.html",
  "merch/tee-classic.jpg", "merch/tee-drift.jpg", "merch/mug-rag.jpg", "merch/mug-convection.jpg",
    "fig/c2018_5.jpg",   "fig/c2018_6.jpg",   "fig/c2019_5.jpg",   "fig/c2019_6.jpg",   "fig/c2020_5.jpg",   "fig/c2020_6.jpg",   "fig/c2021_5.jpg",   "fig/c2021_6.jpg",   "fig/c2022_5.jpg",   "fig/c2022_6.jpg",   "fig/c2023_5.jpg",   "fig/c2023_6a.jpg",   "fig/c2023_6bc.jpg",   "fig/c2024_5.jpg",   "fig/c2024_6.jpg",   "fig/c2025_5.jpg",   "fig/c2025_6.jpg",   "fig/u2018_5a.jpg",   "fig/u2018_6.jpg",   "fig/u2019_5a.jpg",   "fig/u2019_5bc.jpg",   "fig/u2019_6.jpg",   "fig/u2019_q4.jpg",   "fig/u2020_5.jpg",   "fig/u2020_6a.jpg",   "fig/u2020_6b.jpg",   "fig/u2021_6a.jpg",   "fig/u2021_6b.jpg",   "fig/u2022_5a.jpg",   "fig/u2022_5b.jpg",   "fig/u2023_5.jpg",   "fig/u2023_6.jpg",   "fig/u2024_5ab.jpg",   "fig/u2024_5c.jpg",   "fig/u2024_6.jpg",   "fig/u2025_6b.jpg",   "fig/w2018_1.jpg",   "fig/w2018_2.jpg",   "fig/w2019_1.jpg",   "fig/w2019_2.jpg",   "fig/w2020_1.jpg",   "fig/w2021_1.jpg",   "fig/w2022_1.jpg",   "fig/w2022_2.jpg",   "fig/w2023_1.jpg",   "fig/w2023_2.jpg",   "fig/w2024_1.jpg",   "fig/w2024_2.jpg",   "fig/w2025_1.jpg",   "fig/w2025_1b.jpg",   "fig/h2018_1.jpg",   "fig/h2018_2.jpg",   "fig/h2018_3.jpg",   "fig/h2019_1.jpg",   "fig/h2019_2.jpg",   "fig/h2019_3.jpg",   "fig/h2020_1.jpg",   "fig/h2020_2.jpg",   "fig/h2020_3.jpg",   "fig/h2020_4.jpg",   "fig/h2024_1.jpg",   "fig/h2024_2.jpg",   "fig/h2025_1.jpg",   "fig/h2025_2.jpg",   "fig/p2018_3.jpg",   "fig/p2018_4.jpg",   "fig/p2019_3a.jpg",   "fig/p2019_3bc.jpg",   "fig/p2020_3a.jpg",   "fig/p2020_3b.jpg",   "fig/p2020_4.jpg",   "fig/p2021_3.jpg",   "fig/p2021_4a.jpg",   "fig/p2021_4b.jpg",   "fig/p2022_3.jpg",   "fig/p2022_4.jpg",   
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "fonts").map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Google Fonts: keep a copy so the site looks right offline.
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open("fonts").then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  // Pages and data: try the network first so updates show straight away, fall back to the saved copy offline.
  const fresh = req.mode === "navigate" || url.pathname.endsWith(".json") || url.pathname.endsWith(".html");
  if (fresh) {
    e.respondWith(
      fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
    );
    return;
  }

  // Everything else (figures, icons): saved copy first.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r;
  })));
});
