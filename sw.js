/* Service worker : rend Tremplin utilisable hors connexion après une première visite.
   Réseau d'abord (les mises à jour arrivent tout de suite), cache en secours sans connexion. */
const CACHE = "tremplin-v16";
const BASE = ["./", "index.html", "prof.html", "css/style.css", "js/moteur.js", "js/capacites.js", "js/capacites-fonctions.js", "js/capacites-stats.js", "js/capacites-nombres.js", "js/capacites-geometrie.js", "js/capacites-premiere-algebre.js", "js/capacites-premiere-analyse.js", "js/capacites-premiere-geo-proba.js", "js/capacites-premiere-tronc.js", "js/capacites-terminale-analyse.js", "js/capacites-terminale-2.js", "js/automatismes.js", "js/bilan.js", "js/saisie.js", "js/app.js", "js/presentation.js", "js/prof.js", "js/prof-plus.js", "js/qrcode.min.js",
  "vendor/mathlive/mathlive.min.js", "vendor/mathlive/mathlive-fonts.css", "vendor/mathlive/mathlive-static.css", "vendor/mathlive/fonts/KaTeX_AMS-Regular.woff2","vendor/mathlive/fonts/KaTeX_Caligraphic-Bold.woff2","vendor/mathlive/fonts/KaTeX_Caligraphic-Regular.woff2","vendor/mathlive/fonts/KaTeX_Fraktur-Bold.woff2","vendor/mathlive/fonts/KaTeX_Fraktur-Regular.woff2","vendor/mathlive/fonts/KaTeX_Main-Bold.woff2","vendor/mathlive/fonts/KaTeX_Main-BoldItalic.woff2","vendor/mathlive/fonts/KaTeX_Main-Italic.woff2","vendor/mathlive/fonts/KaTeX_Main-Regular.woff2","vendor/mathlive/fonts/KaTeX_Math-BoldItalic.woff2","vendor/mathlive/fonts/KaTeX_Math-Italic.woff2","vendor/mathlive/fonts/KaTeX_SansSerif-Bold.woff2","vendor/mathlive/fonts/KaTeX_SansSerif-Italic.woff2","vendor/mathlive/fonts/KaTeX_SansSerif-Regular.woff2","vendor/mathlive/fonts/KaTeX_Script-Regular.woff2","vendor/mathlive/fonts/KaTeX_Size1-Regular.woff2","vendor/mathlive/fonts/KaTeX_Size2-Regular.woff2","vendor/mathlive/fonts/KaTeX_Size3-Regular.woff2","vendor/mathlive/fonts/KaTeX_Size4-Regular.woff2","vendor/mathlive/fonts/KaTeX_Typewriter-Regular.woff2",
  "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png",
  "polices/bricolage-grotesque-latin-800-normal.woff2", "polices/atkinson-hyperlegible-latin-400-normal.woff2", "polices/atkinson-hyperlegible-latin-400-italic.woff2", "polices/atkinson-hyperlegible-latin-700-normal.woff2"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(u => c.add(u).catch(() => {})))).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("tremplin-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(r, copie)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || Response.error())));
});
