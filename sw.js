/* يخلي برنامج المبيعات يفتح من غير نت. ما بيخزنش أي بيانات من سوبابيس، وما بيأثرش على المتجر */
const CACHE = "ms-pos-1";
const CDN = ["cdn.jsdelivr.net", "cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com", "unpkg.com"];
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), page = await fetch("pos.html", { cache: "reload" });
  const html = await page.clone().text(); await c.put("pos.html", page);
  const libs = [...html.matchAll(/(?:src|href)="(https:[^"]+)"/g)].map(m => m[1]).filter(u => CDN.includes(new URL(u).hostname));
  await Promise.allSettled(libs.map(async u => c.put(u, await fetch(u, { mode: "no-cors" }))));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), isPos = u.origin === location.origin && u.pathname.endsWith("/pos.html");
  if (e.request.method !== "GET" || !(isPos || CDN.includes(u.hostname))) return;
  const key = isPos ? "pos.html" : e.request;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await fetch(e.request); if (r.ok || r.type === "opaque") c.put(key, r.clone()); return r; }
    catch (err) { const hit = await c.match(key); if (hit) return hit; throw err; }
  })());
});
