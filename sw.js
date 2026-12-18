// ดึงของใหม่จากเน็ตก่อน ถ้าเน็ตหลุดค่อยใช้ของที่เก็บไว้
const CACHE = "solene-v7";
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
