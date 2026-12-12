/* Meridian Quest service worker — cache-first, offline-capable.
   Rules (2026-09-05, set when a second world first shared this origin): this worker serves the
   game's own shell and nothing else — never a cross-origin request (an API answer must not
   be frozen in a cache), never a non-ok response (a 403 must not become the permanent
   answer), and it deletes only caches it owns (another pack on this origin keeps its own). */
const CACHE = "mq-v357";   /* 2026-12-12: a flat roof may carry a heavy ledge in place of its low wall, sticking out beyond every side, its top at the roof's own, no world lays one, no world changed; mq-v356 before it, 2026-12-11: structures drawn in the 3D camera, one mesh each from the parts the walking rule read, lamps lit at night, glass as one when in the way; no world declares any, no world changed; mq-v355 before it, 2026-12-11: the motorbike (SHAPES.motorbike) about 1.2 times bigger, by the owner's choice, with two small round mirrors on stalks over its grips, a round headlight in a thin silver ring and a fourth colourway (black and silver) whose metal carries a painted shine, still bound to no letter, no world changed; mq-v354 before it, 2026-12-11: structures stood in a world (STRUCTURES): a post or pier shuts its tile, the rest walked as floor and drawn as floor, nothing of one drawn yet, no world declares any, no world changed; mq-v353 is another change's; mq-v352 before it, 2026-12-10: the arcade's depth is a setting, half a tile and the same parts when nothing says it, no world changed; it was mq-v346 when it was built; mq-v350 and mq-v351 are other changes'; mq-v351 before it, 2026-12-10: the corner porch may be told a doorway or a window in its walled side and which corners carry finials, told nothing new as before, no world changed; mq-v353 before it, 2026-12-10: a planter bed may be planted with a plant the library already grows, chosen by name, a tree turned down, no world changed; mq-v350 before it, 2026-12-10: the shape of a small electric motorbike (SHAPES.motorbike), bound to no letter, no world changed; it was mq-v344 when its pull request opened; mq-v349 before it, 2026-12-10: a pergola and a scalloped planter bed, structures bigger than a tile that no letter binds, no world changed; it was mq-v343 when its pull request opened; mq-v343 to mq-v347 are other changes'; mq-v348 before it, 2026-12-10: a tall open timber canopy, a structure bigger than a tile that no letter binds, no world changed; mq-v340, the number it first had, is not used; mq-v343 to mq-v347 are other changes'; mq-v342 before it, 2026-12-10: an arcade of three round arches, a structure bigger than a tile that no letter binds, no world changed; mq-v341 before it, 2026-12-10: a corner porch of arches, a structure bigger than a tile that no letter binds, no world changed; mq-v340 is another change's; mq-v339 before it, 2026-12-10: the directory look of the map (PLANDIRECTORY), no world switches it on; mq-v338 before it, 2026-12-10: one more leaf shape for the plant builder, a pleated fan, no world changed; mq-v335 and mq-v336 are the niche pieces and the map seam; mq-v334 before it, 2026-12-09: a one-storey arched shop bay and a tile band at the eave a front may say, no world changed; mq-v333 before it, 2026-12-09: five street pieces (a lamp post, a bowl planter, an urn, a bench, a short post), no world changed; mq-v332 before it, 2026-12-08: the plant builder learns three settings of the second plant set, a cone's layers and fourteen leaf shapes, no world changed; mq-v331 before it: window displays on shop bays, a bay with none as before; mq-v330 before it: fronts for buildings from outlines (a kit of pieces along a side), a building with no fronts as before; mq-v329 before it, roofs; moved with GAMEV */
const PFX = "mq-"; /* the cache names this worker owns */
const ASSETS = ["./", "./index.html", "./shell.css", "./frame-guard.js", "./sw-register.js", "./qr.js",
  "./vendor/fonts/fonts.css", "./vendor/fonts/unbounded-latin-500-normal.woff2", "./vendor/fonts/unbounded-latin-700-normal.woff2", "./vendor/fonts/ibm-plex-sans-latin-400-normal.woff2", "./vendor/fonts/ibm-plex-sans-latin-500-normal.woff2", "./vendor/fonts/ibm-plex-sans-latin-600-normal.woff2", "./vendor/fonts/ibm-plex-sans-latin-400-italic.woff2", "./vendor/fonts/ibm-plex-mono-latin-400-normal.woff2", "./vendor/fonts/ibm-plex-mono-latin-500-normal.woff2", "./engine/boot.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./engine/dice.js", "./engine/engine.js", "./engine/kitchen-room.js", "./engine/shapes.js", "./engine/engine3d.js", "./vendor/three.min.js",
  "./content/meridian/strings.js", "./content/meridian/quests.en.js", "./content/meridian/quests.es.js",
  "./content/meridian/npcs.js", "./content/meridian/maps.js", "./content/meridian/config.js",
  "./content/meridian/art.js", "./content/meridian/room.js", "./content/meridian/docs.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PFX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  let url; try { url = new URL(e.request.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; /* the shell only — never an API, never a CDN */
  /* and only its own game: another world on this site (content/horno/) is fetched fresh, never kept in
     Meridian's cache, where it would go stale until Meridian's own version changed (#254, 2026-09-27) */
  if (/\/content\//.test(url.pathname) && !/\/content\/meridian\//.test(url.pathname)) return;
  if (url.pathname.endsWith("/status.json")) { /* the city record (#14): network first, the cached copy only when offline — or a clerk is stale forever */
    e.respondWith(fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { cacheName: CACHE }).then(hit => hit || Response.error())));
    return;
  }
  e.respondWith(
    caches.match(e.request, { cacheName: CACHE }).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => e.request.mode === "navigate" ? caches.match("./index.html", { cacheName: CACHE }) : Response.error()))
  );
});
