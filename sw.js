/* Service worker minimal : requis pour que le site soit installable.
   Stratégie : on essaie toujours le réseau d'abord (le site reste à jour),
   et on utilise le cache seulement si on est hors connexion. */
const CACHE = "images-pdf-v1";
const FICHIERS = ["/", "/index.html", "/manifest.json", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  // On ne touche qu'aux pages et fichiers du site (GET, même domaine) ; l'envoi vers n8n n'est pas concerné
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((rep) => {
        const copie = rep.clone();
        caches.open(CACHE).then((c) => c.put(req, copie));
        return rep;
      })
      .catch(() => caches.match(req))
  );
});
