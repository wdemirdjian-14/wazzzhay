// ============================================================================
// sw.js — service worker : l'app fonctionne hors ligne et se met à jour seule.
// Stratégie : réseau d'abord pour les pages (on voit tout de suite la nouvelle
// version), cache servi immédiatement puis rafraîchi pour les fichiers.
// ============================================================================
const CACHE = "wazzzhay-v1";
const SHELL = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/app.css",
  "./js/app.js", "./js/store.js", "./js/engine.js", "./js/audio.js", "./js/notify.js",
  "./js/db.js", "./js/studio.js", "./js/nuage.js",
  "./data/content.js", "./data/audio.json",
  "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k !== CACHE && k !== "wazzzhay-state") await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Le collecteur de sons n'est jamais mis en cache : ses réponses dépendent de
  // la clé envoyée et doivent être fraîches.
  if (url.pathname.startsWith("/api/")) return;

  // L'inventaire des sons publiés : réseau d'abord, pour qu'un son déposé il y
  // a dix secondes s'entende tout de suite. Le cache ne sert qu'hors ligne.
  if (url.pathname === "/sons/index.json") {
    e.respondWith((async () => {
      try {
        const net = await fetch(req);
        if (net && net.ok) { const c = await caches.open(CACHE); c.put(req, net.clone()); }
        return net;
      } catch {
        return (await caches.match(req)) || new Response('{"sons":{}}', { headers: { "Content-Type": "application/json" } });
      }
    })());
    return;
  }

  // Les sons publiés portent « ?v=<date> » : un réenregistrement change
  // l'adresse, donc ici on compare l'URL entière (pas de « ignoreSearch »,
  // qui servirait l'ancienne prise de vue du même mot).
  if (url.pathname.startsWith("/sons/")) {
    e.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const net = await fetch(req);
        if (net && net.ok) { const c = await caches.open(CACHE); c.put(req, net.clone()); }
        return net;
      } catch { return Response.error(); }
    })());
    return;
  }

  // Pages : réseau d'abord, cache en secours (mode avion).
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    e.respondWith((async () => {
      try {
        const net = await fetch(req);
        const c = await caches.open(CACHE);
        c.put("./index.html", net.clone());
        return net;
      } catch {
        return (await caches.match("./index.html")) || (await caches.match("./")) || Response.error();
      }
    })());
    return;
  }

  // Fichiers : on sert le cache tout de suite et on le rafraîchit derrière.
  e.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    const net = fetch(req).then(async r => {
      if (r && r.ok) { const c = await caches.open(CACHE); c.put(req, r.clone()); }
      return r;
    }).catch(() => null);
    return cached || (await net) || Response.error();
  })());
});

// --- rappel quotidien (Android / Chrome, app installée) ---------------------
async function etat() {
  try {
    const c = await caches.open("wazzzhay-state");
    const r = await c.match("/__etat");
    return r ? await r.json() : null;
  } catch { return null; }
}

async function rappel() {
  const s = await etat();
  if (!s || !s.reminderOn || s.doneToday) return;
  const h = new Date().getHours();
  if (h < (s.reminderHour ?? 19)) return;
  await self.registration.showNotification(`Բարեւ${s.name ? " " + s.name : ""} 👋`, {
    body: s.due ? `${s.due} expression(s) à réviser — 3 minutes suffisent.`
                : "Ta leçon d'arménien du jour t'attend — 3 minutes suffisent.",
    tag: "wazzzhay-rappel", renotify: true, lang: "fr",
    icon: "./icons/icon-192.png", badge: "./icons/icon-192.png",
    data: { url: "./#/play/daily" }
  });
}

self.addEventListener("periodicsync", e => { if (e.tag === "wazzzhay-rappel") e.waitUntil(rappel()); });
self.addEventListener("sync", e => { if (e.tag === "wazzzhay-rappel") e.waitUntil(rappel()); });

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if (c.url.includes(location.origin)) { await c.focus(); c.navigate?.(target); return; } }
    await self.clients.openWindow(target);
  })());
});
