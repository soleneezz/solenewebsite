const $ = (s) => document.querySelector(s);
window.claude ||= { use: async () => ({ save: async ({ filename, data }) => {
  const url = URL.createObjectURL(data), a = document.createElement("a");
  a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
} }) };
function h(tag, props, ...kids) {
  const n = Object.assign(document.createElement(tag), props || {});
  n.append(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false));
  return n;
}
const btn = (text, onclick, cls = "ghost") => h("button", { type: "button", className: cls, textContent: text, onclick });
const baht = (n) => "฿" + Number(n || 0).toLocaleString("th-TH");
const uid = () => Math.random().toString(36).slice(2, 9);
let toastTimer;
function toast(t) { $("#toast").textContent = t; $("#toast").hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => ($("#toast").hidden = true), 2600); }

let mascotTimer, mascotIdx = 0, sayTimer;
function updateMascot() {
  const old = document.getElementById("mascot");
  const s = db.set, lines = (s.mascotText || "").split("\n").map((x) => x.trim()).filter(Boolean);
  if (!s.mascotOn || !lines.length || (isOwner && page.name === "owner")) { old?.remove(); clearInterval(mascotTimer); return; }
  const fig = old?.querySelector(".fig") ? old : null;
  if (fig) { fig.querySelector(".fig").innerHTML = mascotArt(); return; }
  const say = h("div", { className: "say" }), face = h("div", { className: "fig", role: "button", ariaLabel: "ตัวการ์ตูนของร้าน", innerHTML: mascotArt() });
  const speak = () => {
    const now = (db.set.mascotText || "").split("\n").map((x) => x.trim()).filter(Boolean); if (!now.length) return;
    say.textContent = now[mascotIdx++ % now.length]; say.classList.add("on"); clearTimeout(sayTimer); sayTimer = setTimeout(() => say.classList.remove("on"), 4200);
  };
  face.onclick = () => { face.classList.remove("hop"); void face.offsetWidth; face.classList.add("hop"); speak(); };
  document.body.append(h("div", { id: "mascot" }, say, face));
  clearInterval(mascotTimer); mascotTimer = setInterval(() => { if (!document.hidden) speak(); }, 11000); setTimeout(speak, 1800);
}
const mascotArt = () => `<svg viewBox="0 0 64 64" aria-hidden="true">${CHARS[Number(db.set.mascotKind) || 0](db.set.color)}</svg>`;
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("input, textarea, select")) return;
  const at = (cls, text) => { const n = h("span", { className: cls, textContent: text || "" }); n.style.left = e.clientX + "px"; n.style.top = e.clientY + "px"; document.body.append(n); setTimeout(() => n.remove(), 900); return n; };
  at("ripple");
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.random(), d = 26 + Math.random() * 22, n = at("spark", ["✦", "♡", "✧", "·"][i % 4]); n.style.setProperty("--dx", Math.cos(a) * d + "px"); n.style.setProperty("--dy", Math.sin(a) * d + "px"); }
});
const cropCss = (s) => `object-fit:cover;object-position:${s.logoX ?? 50}% ${s.logoY ?? 50}%;transform:scale(${s.logoZ ?? 1});transform-origin:${s.logoX ?? 50}% ${s.logoY ?? 50}%`;
function avatarCrop(s) {
  if (!s.logo) return null;
  s.logoX ??= 50; s.logoY ??= 50; s.logoZ ??= 1;
  const img = h("img", { src: s.logo, alt: "", draggable: false }), box = h("div", { className: "avatar crop" }, img);
  const paint = () => (img.style.cssText = cropCss(s)); paint();
  const clamp = (v) => Math.max(0, Math.min(100, v));
  let drag = null;
  box.onpointerdown = (e) => { drag = { x: e.clientX, y: e.clientY, ox: s.logoX, oy: s.logoY }; box.setPointerCapture(e.pointerId); };
  box.onpointermove = (e) => { if (!drag) return; const k = 130 / box.clientWidth / s.logoZ; s.logoX = clamp(drag.ox - (e.clientX - drag.x) * k); s.logoY = clamp(drag.oy - (e.clientY - drag.y) * k); paint(); };
  box.onpointerup = box.onpointercancel = () => (drag = null);
  const zoom = h("input", { type: "range", min: 1, max: 3, step: 0.05, value: s.logoZ, oninput: () => { s.logoZ = Number(zoom.value); paint(); } });
  return h("div", { className: "box center" }, h("div", { className: "mute", textContent: "ลากรูปในวงกลมเพื่อเลือกส่วนที่จะโชว์ และเลื่อนแถบเพื่อซูม (เหมือนรูปโปรไฟล์เฟซบุ๊ก)" }), box, h("label", {}, "ซูม", zoom),
    btn("รีเซ็ตตำแหน่ง", () => { s.logoX = 50; s.logoY = 50; s.logoZ = 1; zoom.value = 1; paint(); }));
}
function bankEmoji(name) {
  const n = String(name).toLowerCase();
  return /กสิกร|kbank|k plus/.test(n) ? "💚" : /true|ทรู/.test(n) ? "🧡" : /ไทยพาณิชย์|scb/.test(n) ? "💜" : /กรุงเทพ|bbl/.test(n) ? "💙" : /กรุงไทย|krungthai|ktb/.test(n) ? "🩵" : /กรุงศรี/.test(n) ? "💛" : /พร้อมเพย์|promptpay/.test(n) ? "🩷" : "";
}
function laceRing() {
  let petals = "";
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; petals += `<circle cx="${66 + 55 * Math.cos(a)}" cy="${66 + 55 * Math.sin(a)}" r="9.500"/>`; }
  let dots = "";
  for (let i = 0; i < 20; i++) { const a = ((i + .5) / 20) * Math.PI * 2; dots += `<circle cx="${66 + 55 * Math.cos(a)}" cy="${66 + 55 * Math.sin(a)}" r="2" style="fill:var(--main)"/>`; }
  return `<svg class="lacering" viewBox="0 0 132 132" aria-hidden="true"><g fill="#fff" stroke="var(--soft)" stroke-width="1.500">${petals}</g><circle cx="66" cy="66" r="47" fill="#fff"/>${dots}
  <g transform="translate(66 8)"><path d="M0 0C-8-9-18-5-14 3-10 9-2 5 0 0zM0 0C8-9 18-5 14 3 10 9 2 5 0 0z" style="fill:var(--main)" stroke="#fff" stroke-width="1.500"/><circle r="3.500" fill="#fff" stroke="var(--main)" stroke-width="1.500"/></g></svg>`;
}
const S = (d) => `<svg viewBox="0 0 64 64" aria-hidden="true" style="color:var(--main)" fill="#fff" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const ART = {
  heart: S('<path style="fill:var(--soft)" d="M32 54C-6 32 14 2 32 20 50 2 70 32 32 54z"/><path d="M20 22q-6 3-4 10"/>'),
  pen: S('<path d="M14 50l4-14 26-26 10 10-26 26z"/><path style="fill:var(--soft)" d="M38 16l10 10M14 50l4-14 10 10z"/>'),
  bow: S('<path style="fill:var(--soft)" d="M30 30C8 10 4 22 8 36s14 6 22-2zM34 30c22-20 26-8 22 6s-14 6-22-2z"/><path d="M28 35l-8 20 9-4M36 35l8 20-9-4"/><circle cx="32" cy="31" r="6"/>'),
  book: S('<rect x="14" y="8" width="38" height="48" rx="7"/><path d="M37 38c-14-8-7-19 0-12 7-7 14 4 0 12zM8 20h10M8 32h10M8 44h10"/>'),
  cloud: S('<path d="M18 48c-16 0-12-22 3-18 0-20 29-20 29 0 14-2 14 18 0 18z"/><path d="M26 37v2M40 37v2M31 41q2 3 5 0"/>'),
};

const opt = (name, detail, price) => ({ id: uid(), name, detail, price, out: false, mode: "manual", content: "", unique: false, ship: false, qty: "", days: 0 });
const prod = (cat, name, art, desc, options) => ({ id: uid(), cat, name, art, desc, options, groups: [], addons: [], images: [], cover: 0, show: true });
function defaultGuides() {
  const st = (emoji, title, text) => ({ id: uid(), emoji, title, text });
  return [{ id: "g1", emoji: "🛍️", title: "วิธีสั่งซื้อ", intro: "ทำตามนี้ทีละขั้นได้เลยน้า", images: [], steps: [
    st("🛍️", "เลือกสินค้าที่ถูกใจ", "กดเลือกหมวดหมู่ แล้วเลือกเรทราคาที่ต้องการ"), st("🛒", "ใส่ตะกร้า แล้วกดสั่งซื้อ", "เช็กรายการอีกรอบก่อนไปหน้าชำระเงิน"),
    st("💸", "โอนเงินตามยอด", "สแกน QR หรือคัดลอกเลขบัญชี อย่าลืมโน้ตชื่อในสลิปนะ"), st("📸", "แนบสลิปแล้วกดยืนยัน", "ได้เลขคำสั่งซื้อแล้ว ส่งให้ร้านทาง LINE ได้เลย")] }];
}
function seed() {
  const c = [["c1", "แอปพรีเมียม", "cloud"], ["c2", "ฟอนต์", "pen"], ["c3", "ของตกแต่ง", "bow"], ["c4", "แพลนเนอร์", "book"]];
  return {
    set: { name: "solene", tagline: "ร้านเล็ก ๆ น่ารัก ๆ ♡", notice: "ยินดีต้อนรับน้า เลือกหมวดหมู่ได้เลย", color: "#ec6fa6", logo: "", banner: "", line: "https://page.line.me/292ybaeo", open: true, footer: "", banks: [], qr: "", promptpay: "" },
    cats: c.map(([id, name, art], i) => ({ id, name, art, order: i + 1, image: "", show: true })),
    products: [], highlights: [{ id: "h1", title: "วิธีสั่ง", text: "เลือกสินค้า → ใส่ตะกร้า → โอน → แนบสลิป ♡", images: [] }],
    orders: [], reviews: [], expenses: [], cart: [], mine: [], guides: defaultGuides(),
  };
}
const DEFAULTS = {
  showBanner: true, showSearch: true, showNotice: true, columns: "2", font: "IBM Plex Sans Thai", round: 22, bg: "#fff8fc", bannerTitle: "", deco: "‧₊˚ ☁︎ ⋅ ♡ ⋅ ☁︎ ˚₊‧",
  closedText: "ตอนนี้ร้านปิดรับออเดอร์ชั่วคราวน้า", logoX: 50, logoY: 50, logoZ: 1, showSlides: true, catLayout: "grid", mascotOn: true, mascotKind: "0", mascotText: "พร้อมส่งน้า ♡\nสนใจอะไรทักมาได้เลย\nวันนี้ก็มีของน่ารัก ๆ รอนะ",
  slipNote: "ตอนโอนอย่าลืมใส่โน้ตในสลิปด้วยน้า จะได้ตรวจยอดเจอไวขึ้น", slipCopy: "solene", payExtras: [],
  slides: [{ id: "s1", image: "", title: "ยินดีต้อนรับสู่ร้านเรา", sub: "ของน่ารัก ๆ รอคุณอยู่ ♡" }, { id: "s2", image: "", title: "พร้อมส่งทุกวัน", sub: "สั่งแล้วได้ของไวทันใจ" }, { id: "s3", image: "", title: "ลูกค้ารีวิวเพียบ", sub: "กดดูรีวิวได้ที่ปุ่มด้านบนเลยน้า" }], catTitle: "หมวดหมู่", searchText: "ค้นหาสินค้า...", cartTitle: "ตะกร้า ♡", orderButton: "สั่งซื้อ",
  payNote: "", confirmButton: "ยืนยันคำสั่งซื้อ", doneTitle: "รับคำสั่งซื้อแล้ว ♡", doneNote: "รอร้านตรวจสลิปน้า", sendButton: "ส่งคำสั่งซื้อให้แม่ค้า",
  infoLabel: "ข้อมูลให้ทางร้าน", infoHint: "**กรอกหรือไม่กรอกก็ได้", infoPlaceholder: "เช่น ชื่อ ไลน์ อีเมล หรือรายละเอียดเพิ่มเติม", infoRequired: false, slipRequired: true,
  ig: "", x: "", facebook: "", tiktok: "", prefix: "SL", policy: "",
  shipFee: 40, reviewApprove: false, tagline: "ร้านเล็ก ๆ น่ารัก ๆ ♡",
  howto: "1. เลือกหมวดหมู่และสินค้า\n2. เลือกเรทราคา แล้วใส่ตะกร้า\n3. สั่งซื้อ โอนเงิน และแนบสลิป\n4. ส่งคำสั่งซื้อให้ร้านทาง LINE",
  faq: "",
  terms: "",
  renewText: "สินค้า {สินค้า} จากออเดอร์ {เลข} หมดอายุ {วันที่} สนใจต่ออายุทักได้เลยน้า ♡",
  lowStock: 3, replyText: "ร้านได้รับออเดอร์ {เลข} ยอด {ยอด} แล้วน้า\nสถานะ: {สถานะ}\nขอบคุณที่อุดหนุนค่ะ ♡",
  statuses: ["รอตรวจสลิป", "รับเงินแล้ว", "กำลังเตรียมของ", "ส่งของแล้ว", "ยกเลิก"],
};
const SUPABASE_URL = "https://qeqmbfltmesarujgdnhh.supabase.co";
const SUPABASE_KEY = "sb_publishable_0Xiylx2hwfzh0vRfAOwo5A_CIa4bWr9";
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const KEY = "solene-v1";
let local = {};
try { local = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
let db = seed();
db.cart = local.cart || []; db.mine = [];
let lastOrder = local.last || null, payDraft = local.draft || {};
const upgrade = () => { db.set = { ...structuredClone(DEFAULTS), ...db.set }; db.guides ||= defaultGuides(); };
upgrade();
let ready = false, loadError = "", published = false, stockBase = {}, privateBase = "", shopBase = "";

function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify({ cart: db.cart, last: lastOrder, draft: payDraft })); } catch {} }
const savePage = () => { try { localStorage.setItem(KEY + "-page", JSON.stringify(page)); } catch {} };
const slipGet = () => { try { return localStorage.getItem(KEY + "-slip") || ""; } catch { return ""; } };
const slipSet = (v) => { try { v ? localStorage.setItem(KEY + "-slip", v) : localStorage.removeItem(KEY + "-slip"); } catch {} };
const niceError = (e) => (/failed to fetch|network|load failed/i.test(e.message) ? "เน็ตสะดุดนิดนึง ลองกดอีกครั้งน้า" : e.message);
function check_(res) { if (res.error) throw new Error(res.error.message); return res.data; }
const shopData = () => ({ set: db.set, cats: db.cats, highlights: db.highlights, guides: db.guides,
  products: db.products.map((p) => ({ ...p, options: p.options.map(({ qty, content, avail, cost, ...o }) => o), groups: (p.groups || []).map((g) => ({ ...g, choices: g.choices.map(({ cost, ...x }) => x) })), addons: (p.addons || []).map(({ cost, ...x }) => x) })) });
const extras = (p) => [...(p.groups || []).flatMap((g) => g.choices), ...(p.addons || [])];
const costRow = (x) => ({ option_id: x.id, qty: null, content: "", uniq: false, cost: Number(x.cost) || 0 });
const stockRow = (o) => ({ option_id: o.id, qty: o.qty === undefined || o.qty === "" ? null : Number(o.qty), content: o.content || "", uniq: o.mode !== "manual" && !!o.unique, cost: Number(o.cost) || 0 });
const toOrder = (r) => ({ ...r.data, no: r.no, code: r.code, at: Date.parse(r.at), status: r.status, total: Number(r.total) });

async function loadShop() {
  const row = check_(await sb.from("shop").select("data").eq("id", 1).maybeSingle());
  published = !!row;
  if (row) Object.assign(db, structuredClone(row.data));
  upgrade();
  shopBase = JSON.stringify(shopData());
}
async function loadStock() {
  if (isOwner) {
    const rows = check_(await sb.from("stock").select("*"));
    stockBase = {};
    const map = new Map(rows.map((r) => [r.option_id, r]));
    db.products.forEach((p) => p.options.forEach((o) => {
      const r = map.get(o.id);
      o.qty = r && r.qty !== null ? String(r.qty) : ""; o.content = r?.content || ""; o.cost = r && Number(r.cost) ? String(r.cost) : ""; delete o.avail;
      if (r) stockBase[o.id] = JSON.stringify(stockRow(o));
    }));
    db.products.forEach((p) => extras(p).forEach((x) => { const r = map.get(x.id); x.cost = r && Number(r.cost) ? String(r.cost) : ""; if (r) stockBase[x.id] = JSON.stringify(costRow(x)); }));
  } else {
    const map = new Map((check_(await sb.rpc("get_stock")) || []).map((r) => [r.option_id, r.available]));
    db.products.forEach((p) => p.options.forEach((o) => (o.avail = map.get(o.id) ?? null)));
  }
}
async function loadReviews() {
  const reviews = check_(await sb.from("reviews").select("*").order("at", { ascending: false }).limit(200));
  const comments = reviews.length ? check_(await sb.from("comments").select("*").in("review_id", reviews.map((r) => r.id)).order("at")) : [];
  db.reviews = reviews.map((r) => ({ ...r, comments: comments.filter((c) => c.review_id === r.id) }));
}
async function loadOrders() {
  if (isOwner) {
    const all = [];
    for (let from = 0; ; from += 1000) {
      const rows = check_(await sb.from("orders").select("*").order("at", { ascending: false }).range(from, from + 999));
      all.push(...rows.map(toOrder));
      if (rows.length < 1000) break;
    }
    db.orders = all;
  }
}
async function loadOwner() {
  const row = check_(await sb.from("private_data").select("data").eq("id", 1).maybeSingle());
  db.expenses = row?.data.expenses || [];
  privateBase = JSON.stringify(db.expenses);
  await loadStock(); await loadOrders(); await loadReviews();
}

// รูปที่เพิ่งเลือก (data:) อัปโหลดขึ้นที่เก็บไฟล์ แล้วแทนด้วยลิงก์
async function upload(bucket, dataUrl) {
  const [head, b64] = dataUrl.split(","), bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const blob = new Blob([bytes], { type: head.slice(5, head.indexOf(";")) || "image/jpeg" });
  const path = `${crypto.randomUUID()}.jpg`;
  check_(await sb.storage.from(bucket).upload(path, blob, { contentType: blob.type }));
  return path;
}
async function uploadImages(node) {
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (typeof v === "string" && v.startsWith("data:image/")) node[k] = sb.storage.from("media").getPublicUrl(await upload("media", v)).data.publicUrl;
    else if (v && typeof v === "object") await uploadImages(v);
  }
}
async function pushAll() {
  await uploadImages(db.set); await uploadImages(db.cats); await uploadImages(db.products); await uploadImages(db.highlights);
  const data = shopData(), text = JSON.stringify(data);
  const changed = db.products.flatMap((p) => [...p.options.map(stockRow), ...extras(p).map(costRow)])
    .filter((r) => JSON.stringify(r) !== (stockBase[r.option_id] ?? JSON.stringify({ option_id: r.option_id, qty: null, content: "", uniq: false, cost: 0 })));
  if (changed.length) {
    check_(await sb.from("stock").upsert(changed));
    changed.forEach((r) => (stockBase[r.option_id] = JSON.stringify(r)));
  }
  if (text !== shopBase || !published) {
    check_(await sb.from("shop").upsert({ id: 1, data, updated_at: new Date().toISOString() }));
    shopBase = text; published = true;
  }
  const spent = JSON.stringify(db.expenses);
  if (spent !== privateBase) { check_(await sb.from("private_data").upsert({ id: 1, data: { expenses: db.expenses } })); privateBase = spent; }
}
let queue = Promise.resolve(true);
function save() {
  saveLocal();
  if (!isOwner) return Promise.resolve(true);
  queue = queue.then(pushAll).then(() => true, (e) => { toast("บันทึกไม่สำเร็จ: " + e.message); return false; });
  return queue;
}
async function run(work, ok) {
  try { await work(); if (ok) toast(ok); }
  catch (e) { toast("ไม่สำเร็จ: " + niceError(e)); }
  render();
}

let page = { name: "home" }, isOwner = false, tab = "orders", draft = null;
let lastList = null;
function go(name, extra = {}) {
  if (["all", "results", "category"].includes(page.name)) lastList = page;
  page = { name, ...extra };
  try { history.pushState(page, ""); } catch {}
  savePage();
  render(); window.scrollTo(0, 0);
}
function valid(p) {
  if (p.name === "product") return visible().some((x) => x.id === p.id);
  if (p.name === "category") return db.cats.some((x) => x.id === p.id);
  if (p.name === "guide") return db.guides.some((x) => x.id === p.id);
  if (p.name === "done") return db.orders.some((x) => x.no === p.no);
  if (!PAGES[p.name] || p.name === "mine") return false;
  return true;
}
window.addEventListener("popstate", (e) => { if ($(".lb")) { $(".lb").remove(); return; } closeStory(); page = e.state && valid(e.state) ? e.state : { name: "home" }; savePage(); render(); });
const cats = () => [...db.cats].sort((a, b) => a.order - b.order);
const visible = () => db.products.filter((p) => p.show && db.cats.find((c) => c.id === p.cat)?.show).sort((a, b) => (a.order || 999) - (b.order || 999));
const minPrice = (p) => Math.min(...p.options.map((o) => o.price));
function pic(src, art, cls = "") {
  return src ? h("img", { src, alt: "", className: "pic " + cls }) : h("div", { className: "pic " + cls, innerHTML: ART[art] || ART.cloud });
}
const cover = (p, cls) => pic(p.images[p.cover] || p.images[0], p.art, cls);
const productTile = (p) => h("button", { className: "tile glass", onclick: () => go("product", { id: p.id }) },
  cover(p), h("b", { textContent: p.name }), h("span", { className: "price", textContent: "เริ่ม " + baht(minPrice(p)) }), p.options.every(soldOut) ? h("div", {}, h("span", { className: "badge", textContent: "สินค้าหมด" })) : p.badge ? h("div", {}, h("span", { className: "badge", textContent: p.badge })) : null);
function lightbox(srcs, i = 0) {
  $(".lb")?.remove();
  const img = h("img", { alt: "", draggable: false }), box = h("div", { className: "lb" });
  const show = (k) => { i = (k + srcs.length) % srcs.length; img.src = srcs[i]; img.classList.remove("zoom"); box.scrollTo(0, 0); count.textContent = srcs.length > 1 ? `${i + 1} / ${srcs.length}` : ""; };
  const count = h("span", { className: "lbcount" });
  const close = () => { try { history.back(); } catch { box.remove(); } setTimeout(() => $(".lb")?.remove(), 80); };
  img.ondblclick = () => img.classList.toggle("zoom");
  box.append(img, h("button", { className: "lbx", ariaLabel: "ปิด", textContent: "✕", onclick: close }), count,
    srcs.length > 1 ? [h("button", { className: "lbn l", ariaLabel: "รูปก่อนหน้า", textContent: "‹", onclick: () => show(i - 1) }), h("button", { className: "lbn r", ariaLabel: "รูปถัดไป", textContent: "›", onclick: () => show(i + 1) })] : null);
  box.onclick = (e) => { if (e.target === box) close(); };
  let sx = 0; box.ontouchstart = (e) => (sx = e.touches[0].clientX);
  box.ontouchend = (e) => { const d = e.changedTouches[0].clientX - sx; if (srcs.length > 1 && Math.abs(d) > 60 && !img.classList.contains("zoom")) show(i + (d < 0 ? 1 : -1)); };
  document.body.append(box); show(i);
  try { history.pushState(page, ""); } catch {}
}
const back = (to, extra) => btn("‹ กลับ", () => go(to, extra));
const header = () => h("div", { className: "top glass" },
  db.set.logo ? h("img", { src: db.set.logo, alt: "" }) : null, h("b", { textContent: db.set.name }));

function searchBox() {
  const input = h("input", { type: "search", placeholder: db.set.searchText, autocomplete: "off" });
  const list = h("div", { className: "sug glass", hidden: true });
  const find = () => { const q = input.value.trim().toLowerCase(); return q ? visible().filter((p) => p.name.toLowerCase().includes(q)) : []; };
  input.oninput = () => {
    const found = find();
    list.hidden = !input.value.trim();
    list.replaceChildren(...(found.length ? found.slice(0, 8).map((p) =>
      h("button", { onclick: () => go("product", { id: p.id }) }, cover(p, "thumb"), h("span", { textContent: p.name }))) :
      [h("p", { className: "mute center", textContent: "ไม่พบสินค้าน้า" })]));
  };
  input.onkeydown = (e) => {
    if (e.key !== "Enter" || e.isComposing || !input.value.trim()) return;
    const found = find();
    found.length === 1 ? go("product", { id: found[0].id }) : go("results", { q: input.value.trim() });
  };
  return h("div", { className: "searchbox" }, input, list);
}

let slideTimer;
function slider(slides) {
  const box = h("div", { className: "slides" }), dots = h("div", { className: "dots" });
  slides.forEach((x) => {
    box.append(h("div", { className: "slide" }, x.image ? h("img", { src: x.image, alt: x.title }) : [h("span", { className: "sp", style: "left:8%;top:14%", textContent: "✦" }), h("span", { className: "sp", style: "right:10%;bottom:16%", textContent: "✧" })],
      x.title || x.sub ? h("div", { className: "tx" + (x.image ? " chip" : "") }, x.title ? h("h3", { textContent: x.title }) : null, x.sub ? h("p", { textContent: x.sub }) : null) : null));
    dots.append(h("i"));
  });
  const mark = () => { const i = Math.round(box.scrollLeft / box.clientWidth) || 0; [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i)); };
  box.addEventListener("scroll", mark, { passive: true }); mark();
  let touched = 0; box.addEventListener("pointerdown", () => (touched = Date.now()));
  clearInterval(slideTimer);
  slideTimer = setInterval(() => {
    if (!box.isConnected) return clearInterval(slideTimer);
    if (document.hidden || Date.now() - touched < 8000 || slides.length < 2) return;
    box.scrollTo({ left: ((Math.round(box.scrollLeft / box.clientWidth) + 1) % slides.length) * box.clientWidth, behavior: "smooth" });
  }, 4500);
  setTimeout(mark, 50);
  return h("div", { className: "slider" }, box, dots);
}
const PAGES = {
  guide() {
    const g = db.guides.find((x) => x.id === page.id);
    if (!g) return [back("home")];
    return [back("home"), h("div", { className: "card glass center" }, h("h2", { textContent: `${g.emoji || ""} ${g.title}` }), g.intro ? h("p", { className: "pre mute", textContent: g.intro }) : null),
      g.images.map((src, k) => h("img", { className: "gimg", src, alt: g.title, style: "cursor:zoom-in", onclick: () => lightbox(g.images, k) })),
      g.steps.map((st, i) => h("div", { className: "card glass step" }, h("div", { className: "num", textContent: String(i + 1) }),
        h("div", { className: "grow" }, h("div", {}, h("span", { className: "em", textContent: st.emoji ? st.emoji + " " : "" }), h("span", { className: "hl", textContent: st.title })), st.text ? h("div", { className: "tiny pre", textContent: st.text }) : null)))];
  },
  home() {
    const s = db.set;
    const coverBox = h("div", { className: "cover" });
    if (s.banner) coverBox.append(h("img", { src: s.banner, alt: "รูปปกร้าน" })); else coverBox.append($("#bannerArt").content.cloneNode(true));
    const avatar = h("div", { className: "avatar" });
    if (s.logo) avatar.append(h("img", { src: s.logo, alt: "รูปโปรไฟล์ร้าน", style: cropCss(s) })); else avatar.innerHTML = ART.cloud;
    const avawrap = h("div", { className: "avawrap" }, h("div", { innerHTML: laceRing() }), avatar);
    avawrap.firstChild.style.display = "contents";
    const icon = (d) => h("i", { innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>` });
    const search = searchBox(); search.hidden = true;
    const act = (label, d, onclick) => h("button", { type: "button", className: "act", ariaLabel: label, onclick }, icon(d), label);
    const links = [["LINE", s.line], ["Instagram", s.ig], ["X", s.x], ["Facebook", s.facebook], ["TikTok", s.tiktok]].filter(([, u]) => u.startsWith("https://"));
    return [s.showBanner ? [coverBox, h("div", { className: "lace" })] : null,
      h("div", { className: "profile", style: s.showBanner ? "margin-top:-76px" : "margin-top:0" }, avawrap, h("h1", { textContent: s.name }), h("p", { className: "pre mute", textContent: s.tagline }),
        h("div", { className: "tabs", style: "justify-content:center" }, links.map(([t, u]) => h("a", { className: "ghost", href: u, target: "_blank", rel: "noopener", textContent: t })))),
      h("div", { className: "actions" },
        s.showSearch ? act("ค้นหา", '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>', () => { search.hidden = !search.hidden; if (!search.hidden) search.querySelector("input").focus(); }) : null,
        act("รีวิวร้าน", '<path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.500l6.3-.7z"/>', () => go("reviews")),
        act("ข้อมูลร้าน", '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.500 2.300c-.700.400-1 .900-1 1.700M12 17v.100"/>', () => go("info")),
        act("บัญชีร้าน", '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.500h2"/>', () => go("accounts")),
        act("เช็กออเดอร์", '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="m9 13 2 2 4-4M9 4h6"/>', () => go("check")),
        act("เจ้าของร้าน", '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', () => go("owner")),
        null),
      search,
      h("div", { className: "highs" }, db.highlights.map((x) => h("button", { type: "button", className: "high", onclick: () => story(x) },
        h("div", { className: "ring" }, x.images[0] ? h("img", { src: x.images[0], alt: "" }) : h("div", { className: "pic", innerHTML: ART.heart })), h("span", { textContent: x.title })))),
      s.showSlides && s.slides.length ? slider(s.slides) : null,
      !s.open ? h("p", { className: "card glass center pre", textContent: s.closedText }) : s.showNotice && s.notice ? h("p", { className: "card glass center pre", textContent: s.notice }) : null,
      db.guides.map((g) => h("button", { type: "button", className: "longbtn", onclick: () => go("guide", { id: g.id }) }, h("span", { className: "em", textContent: g.emoji || "✨" }), g.title, h("span", { className: "go", textContent: "›" }))),
      h("div", { className: "deco", textContent: s.deco }),
      h("h2", { textContent: s.catTitle }),
      h("div", { className: s.catLayout === "scroll" ? "catrow" : "grid" + (s.columns === "3" ? " three" : "") }, h("button", { className: "tile glass", onclick: () => go("all") }, pic("", "heart"), h("b", { textContent: "สินค้าทั้งหมด" })), cats().filter((c) => c.show).map((c) =>
        h("button", { className: "tile glass", onclick: () => go("category", { id: c.id }) }, pic(c.image, c.art), h("b", { textContent: c.name })))),
      s.policy ? h("div", { className: "card glass pre", textContent: s.policy }) : null];
  },
  all() {
    let cat = page.cat || "all", q = page.s || "";
    const list = h("div", {}), chips = h("div", { className: "chips" });
    const paint = () => {
      chips.replaceChildren(...[["all", "ทั้งหมด"], ...cats().filter((c) => c.show).map((c) => [c.id, c.name])].map(([id, name]) => {
        const b = h("button", { type: "button", className: "chip", textContent: name, onclick: () => { cat = id; page.cat = id; try { history.replaceState(page, ""); } catch {} savePage(); paint(); } });
        b.setAttribute("aria-pressed", cat === id); return b; }));
      const items = visible().filter((p) => (cat === "all" || p.cat === cat) && (!q || (p.name + " " + (p.desc || "")).toLowerCase().includes(q.toLowerCase())));
      list.replaceChildren(items.length ? h("div", { className: "grid" }, items.map(productTile)) : h("p", { className: "center mute", textContent: "ไม่พบสินค้าน้า" }));
    };
    const input = h("input", { type: "search", placeholder: "ค้นหาในสินค้าทั้งหมด", value: q, oninput: () => { q = input.value.trim(); page.s = q; try { history.replaceState(page, ""); } catch {} paint(); } });
    paint();
    return [h("h2", { textContent: "สินค้าทั้งหมด" }), h("div", { className: "card glass" }, input), chips, list];
  },
  accounts() {
    return [back("home"), h("h2", { textContent: "บัญชีร้าน" }), payInfo(), qrCard(0)];
  },
  category() {
    const c = db.cats.find((x) => x.id === page.id);
    const items = visible().filter((p) => p.cat === page.id);
    return [back("home"), h("h2", { textContent: c.name }),
      items.length ? h("div", { className: "grid" }, items.map(productTile)) : h("p", { className: "center mute", textContent: "ยังไม่มีสินค้าในหมวดนี้" })];
  },
  results() {
    const items = visible().filter((p) => p.name.toLowerCase().includes(page.q.toLowerCase()));
    return [back("home"), h("h2", { textContent: `ผลค้นหา “${page.q}”` }),
      items.length ? h("div", { className: "grid" }, items.map(productTile)) : h("p", { className: "center mute", textContent: "ไม่พบสินค้าน้า" })];
  },
  product() {
    const p = db.products.find((x) => x.id === page.id);
    const imgs = p.images.length ? [p.images[p.cover], ...p.images.filter((_, i) => i !== p.cover)] : [""];
    const slides = imgs.map((src) => pic(src, p.art));
    const real = imgs.filter(Boolean);
    slides.forEach((el, i) => { if (imgs[i]) { el.style.cursor = "zoom-in"; el.onclick = () => lightbox(real, real.indexOf(imgs[i])); } });
    const gallery = h("div", { className: "gallery" }, slides);
    const live = p.options.filter((o) => !soldOut(o));
    let chosen = live.length === 1 ? live[0] : null, qty = 1;
    const sel = {}, adds = new Set();
    const prices = p.options.map((o) => Number(o.price) || 0), lo = Math.min(...prices), hi = Math.max(...prices);
    const range = lo === hi ? baht(lo) : baht(lo) + " – " + baht(hi);
    const count = h("b", { textContent: "1" });
    const answer = h("textarea", { rows: 2, maxLength: 200, placeholder: p.ask || "" });
    const priceBox = h("b", { className: "price big" }), note = h("div", { className: "mute pre" });
    const close = () => { sheet.hidden = true; };
    const add = btn("ใส่ตะกร้า", () => {
      const reply = p.ask ? answer.value.trim() : "";
      if (p.ask && p.askRequired && !reply) { answer.focus(); return toast("กรอก " + p.ask + " ก่อนน้า"); }
      const line = { pid: p.id, opt: chosen.id, qty, answer: reply, sel: { ...sel }, add: [...adds].sort() };
      const key = (l) => JSON.stringify([l.opt, l.answer || "", l.sel || {}, l.add || []]);
      const same = db.cart.find((l) => key(l) === key(line));
      if (same) same.qty = Math.min(99, same.qty + qty); else db.cart.push(line);
      saveLocal(); badge(); close(); toast("ใส่ตะกร้าแล้ว ♡");
    }, "pill wide");
    const refresh = () => {
      let unit = chosen ? Number(chosen.price) || 0 : 0;
      if (chosen) {
        for (const g of p.groups || []) unit += Number(g.choices.find((x) => x.id === sel[g.id])?.price) || 0;
        for (const a of p.addons || []) if (adds.has(a.id)) unit += Number(a.price) || 0;
      }
      priceBox.textContent = chosen ? baht(unit) : range;
      note.textContent = chosen ? [chosen.name, chosen.detail].filter(Boolean).join(" · ") : "เลือกเรทราคาก่อนน้า";
      const miss = (p.groups || []).find((g) => g.required !== false && !sel[g.id]);
      add.disabled = !db.set.open || !chosen || !!miss;
      add.textContent = !db.set.open ? "ร้านปิดรับออเดอร์" : !chosen ? "เลือกเรทราคาก่อนน้า" : miss ? "เลือก " + miss.title + " ก่อนน้า" : "ใส่ตะกร้า " + baht(unit * qty);
    };
    const chip = (text, sub, on, onclick, off) => { const b = h("button", { type: "button", className: "chip", disabled: !!off, onclick: () => onclick(b) }, text, sub ? h("small", { textContent: " " + sub }) : null); b.setAttribute("aria-pressed", !!on); return b; };
    const rate = h("div", { className: "chips" });
    p.options.forEach((o) => rate.append(chip(o.name + (soldOut(o) ? " (หมด)" : ""), "", chosen === o, (b) => { chosen = o; [...rate.children].forEach((x) => x.setAttribute("aria-pressed", x === b)); refresh(); }, soldOut(o))));
    const groups = (p.groups || []).map((g) => { const row = h("div", { className: "chips" });
      g.choices.forEach((ch) => row.append(chip(ch.name + (ch.out ? " (หมด)" : ""), Number(ch.price) ? (ch.price > 0 ? "+" : "") + baht(ch.price) : "", false, (b) => { sel[g.id] = ch.id; [...row.children].forEach((x) => x.setAttribute("aria-pressed", x === b)); refresh(); }, ch.out)));
      return h("div", { className: "sec" }, h("b", { textContent: g.title }), h("span", { className: "mute", textContent: g.required === false ? " (ไม่บังคับ)" : "" }), row); });
    const extra = (p.addons || []).length ? h("div", { className: "sec" }, h("b", { textContent: "เพิ่มเติม" }), h("div", { className: "chips" }, p.addons.map((a) =>
      chip((a.out ? "(หมด) " : "") + a.name, Number(a.price) ? "+" + baht(a.price) : "", false, (b) => { adds.has(a.id) ? adds.delete(a.id) : adds.add(a.id); b.setAttribute("aria-pressed", adds.has(a.id)); refresh(); }, a.out))),
      p.addons.filter((a) => a.detail).map((a) => h("div", { className: "mute", textContent: `${a.name}: ${a.detail}` }))) : null;
    const step = (d) => { qty = Math.min(99, Math.max(1, qty + d)); count.textContent = qty; refresh(); };
    const sheet = h("div", { className: "sheet", hidden: true }, h("div", { className: "sheetbg", onclick: close }),
      h("div", { className: "sheetbox" },
        h("div", { className: "row" }, cover(p, "thumb"), h("div", { className: "grow" }, priceBox, note), btn("✕", close, "ghost")),
        h("div", { className: "sec" }, h("b", { textContent: "เลือกเรท" }), rate), groups, extra,
        h("div", { className: "row" }, h("span", { className: "grow", textContent: "จำนวน" }), btn("−", () => step(-1)), count, btn("+", () => step(1))),
        p.ask ? h("div", { className: "sec" }, h("label", {}, p.ask + (p.askRequired ? " (จำเป็น)" : " (ไม่บังคับ)"), answer)) : null,
        add));
    const open = () => { sheet.hidden = false; refresh(); };
    refresh();
    const allOut = p.options.every(soldOut);
    return [btn("‹ กลับ", () => (lastList && ["all", "results", "category"].includes(lastList.name) ? go(lastList.name, lastList) : go("category", { id: p.cat }))),
      h("div", { className: "card glass" }, gallery,
        imgs.length > 1 ? h("div", { className: "thumbs" }, imgs.map((src, i) =>
          h("button", { ariaLabel: "รูปที่ " + (i + 1), onclick: () => slides[i].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" }) }, pic(src, p.art, "thumb")))) : null,
        imgs[0] ? h("p", { className: "mute", textContent: "กดที่รูปเพื่อดูภาพเต็ม" }) : null,
        h("h2", { textContent: p.name }), h("div", { className: "price big", textContent: range })),
      h("div", { className: "card glass" }, h("h3", { textContent: "รายละเอียดสินค้า" }), h("div", { className: "pre", textContent: p.desc })),
      h("div", { className: "buybar" }, h("button", { type: "button", className: "pill wide", disabled: allOut || !db.set.open, textContent: allOut ? "สินค้าหมด" : db.set.open ? "เลือกตัวเลือก / ใส่ตะกร้า" : "ร้านปิดรับออเดอร์", onclick: open })),
      sheet];
  },
  cart() {
    const lines = cartLines();
    if (!lines.length) return [h("h2", { textContent: "ตะกร้า" }), h("p", { className: "card glass center", textContent: "ยังไม่มีของในตะกร้าน้า" })];
    return [h("h2", { textContent: db.set.cartTitle }),
      lines.map((l) => h("div", { className: "card glass row" }, cover(l.p, "thumb"),
        h("div", { className: "grow" }, h("b", { textContent: l.p.name }), h("div", { className: "mute", textContent: l.label }), l.answer ? h("div", { className: "mute pre", textContent: `${l.p.ask}: ${l.answer}` }) : null, h("div", { className: "price", textContent: `${baht(l.unit)} × ${l.qty}` })),
        btn("−", () => qtyChange(l, -1)), btn("+", () => qtyChange(l, 1)), btn("ลบ", () => qtyChange(l, -99)))),
      h("div", { className: "card glass" }, h("div", { className: "row" }, h("span", { className: "grow", textContent: `รวม ${pieces(lines)} ชิ้น` }), h("b", { className: "price", textContent: baht(sum(lines)) })),
        h("button", { className: "pill wide", textContent: db.set.open ? db.set.orderButton : "ร้านปิดรับออเดอร์", disabled: !db.set.open, onclick: () => go("summary") }))];
  },
  summary() {
    const lines = cartLines();
    if (!lines.length) return PAGES.cart();
    return [back("cart"), h("h2", { textContent: "สรุปคำสั่งซื้อ" }), summaryList(snapshot(lines), shipping(snapshot(lines))),
      btn(db.set.orderButton, () => go("pay"), "pill wide")];
  },
  pay() {
    const lines = cartLines();
    if (!lines.length) return PAGES.cart();
    let slip = slipGet();
    const keep = () => { payDraft = { info: info.value, address: address.value, agree: agree.checked }; saveLocal(); };
    const preview = h("img", { className: "full", alt: "สลิปที่แนบ", hidden: !slip, src: slip || undefined });
    const needShip = lines.some((l) => l.o.ship);
    const address = h("textarea", { rows: 3, maxLength: 400, value: payDraft.address || "", oninput: () => keep() });
    const agree = h("input", { type: "checkbox", checked: !!payDraft.agree, onchange: () => keep() });
    const info = h("textarea", { rows: 4, placeholder: db.set.infoPlaceholder, maxLength: 600, value: payDraft.info || "", oninput: () => keep() });
    const file = h("input", { type: "file", accept: "image/*", onchange: async () => { if (!file.files[0]) return; try { slip = await shrink(file.files[0], 1400); preview.src = slip; preview.hidden = false; slipSet(slip); } catch { toast("เปิดรูปนี้ไม่ได้"); } } });
    return [back("summary"), h("h2", { textContent: "ชำระเงิน " + baht(grand(snapshot(lines))) }),
      payInfo(),
      qrCard(grand(snapshot(lines))),
      needShip ? h("div", { className: "card glass" }, h("label", { textContent: "ที่อยู่จัดส่ง" }), address, h("p", { className: "mute", textContent: "รวมค่าส่ง " + baht(shipping(snapshot(lines))) + " แล้ว" })) : null,
      db.set.terms ? h("div", { className: "card glass" }, h("details", {}, h("summary", { textContent: "เงื่อนไขร้านและการใช้ข้อมูล" }), h("div", { className: "pre", textContent: db.set.terms })), h("label", { className: "check" }, agree, "ยอมรับเงื่อนไข")) : null,
      db.set.payNote ? h("div", { className: "card glass pre", textContent: db.set.payNote }) : null,
      h("div", { className: "card glass" }, h("label", { textContent: db.set.infoLabel }), h("div", { className: "mute pre", textContent: db.set.infoHint }), info,
                h("label", { textContent: "แนบสลิป" + (db.set.slipRequired ? "" : " (ไม่บังคับ)") }), file, preview,
        btn(db.set.confirmButton, async (event) => {
          const button = event.currentTarget;
          if (db.set.infoRequired && !info.value.trim()) return toast("กรอก" + db.set.infoLabel + "ก่อนน้า");
          if (db.set.slipRequired && !slip) return toast("แนบสลิปก่อนน้า");
          if (needShip && !address.value.trim()) return toast("ใส่ที่อยู่จัดส่งก่อนน้า");
          if (db.set.terms && !agree.checked) return toast("กดยอมรับเงื่อนไขก่อนน้า");
          const lines = cartLines();
          const stale = lines.find((l) => l.p.ask && l.p.askRequired && !l.answer);
          if (stale) return toast(`${stale.p.name}: ลบออกจากตะกร้าแล้วใส่ใหม่พร้อมกรอก ${stale.p.ask}`);
          const short = lines.find((l) => available(l.o) < lines.filter((x) => x.opt === l.opt).reduce((a, x) => a + x.qty, 0));
          if (short) return toast(`${short.p.name} เหลือ ${available(short.o)} ชิ้น ลดจำนวนก่อนน้า`);
          button.disabled = true;
          try {
            let path = "", slipHash = "";
            if (slip) {
              path = await upload("slips", slip);
              const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(slip));
              slipHash = [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, "0")).join("");
            }
            const order = check_(await sb.rpc("place_order", { p: {
              lines: lines.map((l) => ({ pid: l.pid, opt: l.opt, qty: l.qty, answer: l.answer || "", sel: Object.entries(l.sel || {}).map(([g, c]) => ({ g, c })), add: l.add || [] })),
              info: info.value, address: address.value, slip: path, slipHash, agree: agree.checked } }));
            db.orders.unshift(order); db.cart = []; lastOrder = order; payDraft = {}; slipSet("");
            saveLocal(); badge(); go("done", { no: order.no });
            loadStock().catch(() => {});
          } catch (e) { button.disabled = false; toast("สั่งซื้อไม่สำเร็จ: " + niceError(e)); }
        }, "pill wide"))];
  },
  done() {
    const o = db.orders.find((x) => x.no === page.no);
    const text = orderText(o);
    const img = h("img", { className: "full", alt: "ใบสั่งซื้อ" });
    document.fonts.ready.then(() => (img.src = receipt(o)));
    const manual = h("textarea", { rows: 10, readOnly: true, value: text, hidden: true });
    return [deliveryCard(o),
      h("div", { className: "card glass center" }, h("h2", { textContent: db.set.doneTitle }), h("p", { textContent: "เลขคำสั่งซื้อ " + o.no }), o.code ? h("p", { className: "warn", textContent: `รหัสเช็กออเดอร์ ${o.code} (จดไว้ ใช้คู่กับเลขคำสั่งซื้อ)` }) : null, h("p", { className: "pre mute", textContent: db.set.doneNote }), img,
        h("p", {}, btn("คัดลอกคำสั่งซื้อ", () => copy(text, manual), "ghost wide")), manual,
        h("p", {}, btn("ดาวน์โหลดรูปคำสั่งซื้อ", () => saveImage(img.src, "solene-" + o.no + ".png"), "ghost wide"))),
      db.set.line.startsWith("https://") ? h("a", { className: "pill wide", href: db.set.line, target: "_blank", rel: "noopener", textContent: db.set.sendButton, onclick: () => copy(text, manual) }) : null,
      h("p", { className: "mute center", textContent: "กดแล้วระบบคัดลอกคำสั่งซื้อให้ แล้วเปิด LINE ร้าน ให้วางในแชทและส่งรูปได้เลย" }),
      h("p", { className: "mute center", textContent: "ถ้าลืมคัดลอกหรือบันทึกคำสั่งซื้อ ทักร้านทาง LINE ได้เลย ร้านจะตรวจให้จากหลังร้านน้า" })];
  },
  check() {
    const no = h("input", { placeholder: "เลขคำสั่งซื้อ เช่น " + db.set.prefix + "0001" }), code = h("input", { placeholder: "รหัสเช็กออเดอร์ 8 ตัว", maxLength: 8 });
    const out = h("div", {});
    return [back("home"), h("div", { className: "card glass" }, h("h2", { textContent: "เช็กออเดอร์" }), no, code,
      btn("ค้นหา", async () => {
        try {
          const o = check_(await sb.rpc("get_order", { p_no: no.value, p_code: code.value }));
          if (o && !db.orders.some((m) => m.no === o.no)) db.orders.unshift(o);
          out.replaceChildren(o ? customerCard(o) : h("p", { className: "card glass center", textContent: "ไม่พบ ตรวจเลขและรหัสอีกครั้งน้า" }));
        } catch (e) { toast("ค้นหาไม่สำเร็จ: " + e.message); }
      }, "pill wide")), out];
  },
  info() {
    const part = (t, text) => (text ? h("div", { className: "card glass" }, h("h3", { textContent: t }), h("div", { className: "pre", textContent: text })) : null);
    return [back("home"), part("วิธีสั่งซื้อ", db.set.howto), part("คำถามที่พบบ่อย", db.set.faq), part("เงื่อนไขร้าน", db.set.terms)];
  },
  reviews() {
    const list = db.reviews.filter((r) => r.show);
    const avg = list.length ? list.reduce((a, r) => a + r.stars, 0) / list.length : 0;
    return [back("home"),
      h("div", { className: "card glass center" }, h("h2", { textContent: "รีวิวจากลูกค้า" }),
        h("div", { style: "display:flex;justify-content:center" }, heartsShow(Math.round(avg))),
        h("p", { className: "mute", textContent: list.length ? `คะแนนเฉลี่ย ${avg.toFixed(1)} จาก 5 · ${list.length} รีวิว` : "ยังไม่มีรีวิว เป็นคนแรกเลยน้า" }),
        btn("✎ เขียนรีวิว", () => go("writeReview"), "pill wide")),
      list.map((r) => reviewCard(r, false))];
  },
  writeReview() {
    let images = [], stars = 5;
    const name = h("input", { placeholder: "ชื่อเล่น (ไม่ใส่ก็ได้)", maxLength: 30 });
    const text = h("textarea", { rows: 4, maxLength: 500, placeholder: "เล่าให้ฟังหน่อยน้า" });
    const preview = h("div", { className: "shots" });
    const files = h("input", { type: "file", accept: "image/*", multiple: true, onchange: async () => {
      images = [];
      for (const f of [...files.files].slice(0, 3)) { try { images.push(await shrink(f, 500)); } catch { toast("บางรูปเปิดไม่ได้"); } }
      preview.replaceChildren(...images.map((src) => h("img", { src, alt: "" })));
    } });
    return [back("reviews"), h("div", { className: "card glass" }, h("h2", { textContent: "เขียนรีวิวให้ร้าน ♡" }),
      h("div", { className: "mute", textContent: "ให้หัวใจกี่ดวงดีน้า" }), heartsPick(stars, (v) => (stars = v)), name, text, h("label", {}, "ใส่รูป (สูงสุด 3)", files), preview,
      btn("โพสต์รีวิว", () => {
        if (!text.value.trim() && !images.length) return toast("เขียนข้อความหรือใส่รูปก่อนน้า");
        run(async () => {
          const urls = [];
          for (const src of images) urls.push(sb.storage.from("reviews").getPublicUrl(await upload("reviews", src)).data.publicUrl);
          const shown = check_(await sb.rpc("add_review", { p_name: name.value, p_stars: stars, p_text: text.value, p_images: urls }));
          await loadReviews();
          toast(shown ? "โพสต์แล้ว ขอบคุณน้า ♡" : "ส่งแล้ว รอร้านอนุมัติก่อนแสดง ♡");
          page = { name: "reviews" }; try { history.replaceState(page, ""); } catch {}
        });
      }, "pill wide"))];
  },
  install() {
    return [back("home"), h("div", { className: "card glass" }, h("h2", { textContent: "ติดตั้งเป็นแอป" }),
      h("div", { className: "center" }, h("div", { className: "pic thumb", style: "margin:auto", innerHTML: ART.cloud }), h("div", { textContent: db.set.name })),
      h("div", { className: "pre", textContent: "iPhone / iPad: เปิดใน Safari > แชร์ > เพิ่มไปยังหน้าจอโฮม\nAndroid: Chrome > เมนู > ติดตั้งแอป\nคอม: กดไอคอนติดตั้งในช่องที่อยู่เว็บ" }))];
  },
  owner() {
    if (!isOwner) {
      const email = h("input", { type: "email", placeholder: "อีเมลเจ้าของร้าน", autocomplete: "username" });
      const pass = h("input", { type: "password", placeholder: "รหัสผ่าน", autocomplete: "current-password" });
      const login = async () => {
        try {
          check_(await sb.auth.signInWithPassword({ email: email.value.trim(), password: pass.value }));
          if (!(await enterOwner())) { await sb.auth.signOut(); toast("บัญชีนี้ยังไม่ได้ตั้งเป็นเจ้าของร้าน"); }
        } catch (e) { toast("เข้าไม่ได้: " + e.message); }
        render();
      };
      pass.onkeydown = (e) => { if (e.key === "Enter") login(); };
      return [back("home"), h("div", { className: "card glass" }, h("h2", { textContent: "หลังร้าน" }), email, pass, btn("เข้าสู่ระบบ", login, "pill wide"))];
    }
    const waiting = db.orders.filter((o) => o.status === 0).length;
    const tabs = [["orders", "ออเดอร์" + (waiting ? ` (${waiting})` : "")], ["products", "สินค้า"], ["cats", "หมวดหมู่"], ["sales", "ยอดขาย"], ["costs", "รายจ่าย"], ["reviews", "รีวิว" + (db.reviews.some((r) => !r.show) ? ` (${db.reviews.filter((r) => !r.show).length})` : "")], ["settings", "ตั้งค่า"]];
    return [h("div", { className: "row" }, h("h2", { className: "grow", textContent: "หลังร้าน" }), btn("ออกจากระบบ", () => leaveOwner())),
      h("div", { className: "tabs" }, tabs.map(([id, text]) => { const b = btn(text, () => { tab = id; draft = null; render(); }); b.setAttribute("aria-pressed", tab === id); return b; })),
      OWNER[tab]()];
  },
};

function customerCard(o) {
  return h("div", { className: "card glass" }, h("div", { className: "row" }, h("b", { className: "grow", textContent: o.no }), h("span", { className: "ghost", textContent: db.set.statuses[o.status] })),
    o.code ? h("div", { className: "mute", textContent: "รหัสเช็กออเดอร์ " + o.code }) : null,
    h("div", { className: "pre mute", textContent: o.items.map((i) => `${i.name} (${i.option}) × ${i.qty}` + (i.answer ? `\n   ${i.ask}: ${i.answer}` : "")).join("\n") }),
    h("div", { className: "price", textContent: baht(o.total) }),
    o.tracking ? h("div", { className: "box" }, h("div", { textContent: "เลขพัสดุ " + o.tracking }), btn("คัดลอกเลขพัสดุ", () => copy(o.tracking))) : null,
    expiryList([o]).map((e) => h("div", { className: "mute", textContent: `${e.item.name} ใช้ได้ถึง ${thaiDay(e.date)}` })),
    o.note ? h("div", { className: "box pre", textContent: "จากร้าน: " + o.note }) : null,
    deliveryCard(o),
    o.status === 3 ? btn("เขียนรีวิว", () => go("reviews")) : null,
    btn("ใบสั่งซื้อ / ส่งให้แม่ค้า", () => go("done", { no: o.no })));
}
const CHARS = [
  (m) => `<rect width="64" height="64" fill="#ffe9f2"/><ellipse cx="24" cy="16" rx="6" ry="15" fill="#fff"/><ellipse cx="40" cy="16" rx="6" ry="15" fill="#fff"/><ellipse cx="24" cy="17" rx="3" ry="10" fill="${m}" opacity=".5"/><ellipse cx="40" cy="17" rx="3" ry="10" fill="${m}" opacity=".5"/><circle cx="32" cy="40" r="19" fill="#fff"/><circle cx="25" cy="38" r="2.500" fill="#3a3550"/><circle cx="39" cy="38" r="2.500" fill="#3a3550"/><circle cx="20" cy="44" r="3.500" fill="${m}" opacity=".45"/><circle cx="44" cy="44" r="3.500" fill="${m}" opacity=".45"/><path d="M29 44q3 3 6 0" stroke="#3a3550" stroke-width="1.800" fill="none" stroke-linecap="round"/>`,
  (m) => `<rect width="64" height="64" fill="#fff0e4"/><circle cx="16" cy="18" r="8" fill="#e9b98a"/><circle cx="48" cy="18" r="8" fill="#e9b98a"/><circle cx="16" cy="18" r="4" fill="#f7d6b8"/><circle cx="48" cy="18" r="4" fill="#f7d6b8"/><circle cx="32" cy="38" r="21" fill="#f2c9a0"/><ellipse cx="32" cy="46" rx="9" ry="7" fill="#fff0e0"/><circle cx="24" cy="35" r="2.500" fill="#3a3550"/><circle cx="40" cy="35" r="2.500" fill="#3a3550"/><ellipse cx="32" cy="42" rx="3" ry="2" fill="#6b4a3a"/><circle cx="19" cy="42" r="3.500" fill="${m}" opacity=".4"/><circle cx="45" cy="42" r="3.500" fill="${m}" opacity=".4"/>`,
  (m) => `<rect width="64" height="64" fill="#efe8ff"/><path d="M14 30L16 8 29 20zM50 30L48 8 35 20z" fill="#cfc4ee"/><path d="M17 24l1-10 7 6zM47 24l-1-10-7 6z" fill="${m}" opacity=".5"/><ellipse cx="32" cy="38" rx="21" ry="19" fill="#e6dcfb"/><circle cx="24" cy="36" r="2.500" fill="#3a3550"/><circle cx="40" cy="36" r="2.500" fill="#3a3550"/><path d="M29 42q3 3 3 0 0 3 3 0" stroke="#3a3550" stroke-width="1.600" fill="none" stroke-linecap="round"/><path d="M8 40h9M9 45l8-2M56 40h-9M55 45l-8-2" stroke="#3a3550" stroke-width="1" opacity=".5"/><circle cx="19" cy="43" r="3.500" fill="${m}" opacity=".45"/><circle cx="45" cy="43" r="3.500" fill="${m}" opacity=".45"/>`,
  (m) => `<rect width="64" height="64" fill="#fff7cf"/><circle cx="32" cy="36" r="22" fill="#ffe36b"/><path d="M32 10q-4 6 0 9 4-3 0-9z" fill="#ffd23c"/><path d="M28 40l4 4 4-4-4-3z" fill="#ff9d5c"/><circle cx="24" cy="32" r="2.500" fill="#3a3550"/><circle cx="40" cy="32" r="2.500" fill="#3a3550"/><circle cx="18" cy="39" r="3.500" fill="${m}" opacity=".5"/><circle cx="46" cy="39" r="3.500" fill="${m}" opacity=".5"/>`,
  (m) => `<rect width="64" height="64" fill="#e4f3ff"/><g fill="#fff"><circle cx="20" cy="40" r="13"/><circle cx="34" cy="30" r="16"/><circle cx="46" cy="42" r="12"/><rect x="12" y="40" width="42" height="14" rx="6"/></g><circle cx="26" cy="40" r="2.500" fill="#3a3550"/><circle cx="40" cy="40" r="2.500" fill="#3a3550"/><circle cx="21" cy="46" r="3.500" fill="${m}" opacity=".45"/><circle cx="45" cy="46" r="3.500" fill="${m}" opacity=".45"/><path d="M30 46q3 3 6 0" stroke="#3a3550" stroke-width="1.800" fill="none" stroke-linecap="round"/>`,
];
function charAvatar(key) {
  let n = 0; for (const c of String(key)) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${CHARS[n % CHARS.length](db.set.color)}</svg>`;
}
const HEART = '<path d="M12 21C-1 12.500 3 3.500 8.500 3.500c2 0 3 1 3.500 2 .5-1 1.500-2 3.500-2C21 3.500 25 12.500 12 21z" transform="translate(0 .5)"/>';
const heartSvg = (on) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${on ? "var(--main)" : "#fff"}" stroke="var(--main)" stroke-width="1.600" stroke-linejoin="round">${HEART}</svg>`;
const HEART_WORDS = ["", "ยังไม่ประทับใจ", "พอใช้", "ดี", "ดีมาก", "ประทับใจสุด ๆ"];
function heartsShow(n) { return h("div", { className: "hearts small", ariaLabel: n + " จาก 5", innerHTML: [1, 2, 3, 4, 5].map((i) => heartSvg(i <= n)).join("") }); }
function heartsPick(initial, onchange) {
  let v = initial;
  const wrap = h("div", {}), row = h("div", { className: "hearts" }), word = h("div", { className: "mute", textContent: HEART_WORDS[v] });
  const paint = () => { [...row.children].forEach((b, i) => { b.innerHTML = heartSvg(i < v); b.setAttribute("aria-pressed", i + 1 === v); }); word.textContent = HEART_WORDS[v]; };
  for (let i = 1; i <= 5; i++) row.append(h("button", { type: "button", ariaLabel: i + " หัวใจ", onclick: () => { v = i; onchange(v); paint(); } }));
  paint(); wrap.append(row, word); return wrap;
}
const thaiDate = (iso) => iso ? new Date(iso).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" }) : "";
function reviewCard(r, manage) {
  r.images ||= []; r.comments ||= [];
  const input = h("input", { placeholder: isOwner ? "ตอบในนามร้าน" : "แสดงความคิดเห็น", maxLength: 200 });
  const send = () => {
    if (!input.value.trim()) return;
    run(async () => { check_(await sb.rpc("add_comment", { p_review: r.id, p_text: input.value })); await loadReviews(); });
  };
  input.onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) send(); };
  return h("div", { className: "card glass rv" }, h("div", { className: "who", innerHTML: charAvatar(r.id || r.name) }),
    h("div", { className: "body" },
    h("div", { className: "top" }, h("b", { textContent: r.name || "ลูกค้า" }), h("span", { className: "when", textContent: thaiDate(r.at) })),
    heartsShow(r.stars), r.text ? h("div", { className: "bubble pre", textContent: r.text }) : null,
    h("div", { className: "shots" }, r.images.map((src, k) => h("img", { src, alt: "รูปรีวิว", style: "cursor:zoom-in", onclick: () => lightbox(r.images, k) }))),
    r.comments.map((c) => h("div", { className: "comment" }, h("b", { textContent: c.shop ? db.set.name + " (ร้าน): " : "ความเห็น: " }), c.text,
      manage ? btn("ลบ", () => run(async () => { check_(await sb.from("comments").delete().eq("id", c.id)); await loadReviews(); }, "ลบแล้ว")) : null)),
    h("div", { className: "row" }, h("div", { className: "grow" }, input), btn("ส่ง", send)),
    manage ? h("div", { className: "row" }, h("span", { className: "grow mute", textContent: r.show ? "แสดงอยู่" : "⏳ รออนุมัติ" }),
      r.show ? btn("ซ่อน", () => reviewShow(r, false)) : btn("✓ อนุมัติ", () => reviewShow(r, true), "pill"),
      danger("ลบรีวิว", () => run(async () => { check_(await sb.from("reviews").delete().eq("id", r.id)); await loadReviews(); }, "ลบแล้ว"))) : null));
}
function reviewShow(r, on) {
  run(async () => { check_(await sb.from("reviews").update({ show: on }).eq("id", r.id)); await loadReviews(); }, on ? "อนุมัติแล้ว ♡" : "ซ่อนแล้ว");
}
let reviewFilter = "wait";
let storyTimer;
function closeStory() { clearTimeout(storyTimer); $(".story")?.remove(); }
function story(item) {
  const slides = item.images.length ? item.images : [""];
  let i = 0;
  const bars = h("div", { className: "bars" }, slides.map(() => h("i")));
  const stage = h("div", { className: "stage" });
  const show = (n) => {
    clearTimeout(storyTimer);
    if (n >= slides.length) return closeStory();
    i = Math.max(0, n);
    [...bars.children].forEach((b, k) => b.classList.toggle("on", k <= i));
    stage.replaceChildren(h("div", {}, slides[i] ? h("img", { src: slides[i], alt: item.title }) : h("div", { style: "width:160px;margin:auto", innerHTML: ART.heart }), item.text ? h("p", { className: "pre", textContent: item.text }) : null));
    storyTimer = setTimeout(() => show(i + 1), 5000);
  };
  closeStory();
  document.body.append(h("div", { className: "story", role: "dialog", ariaLabel: item.title }, bars,
    h("div", { className: "row" }, h("b", { className: "grow", textContent: item.title }), btn("ปิด ✕", closeStory, "")), stage,
    h("div", { className: "row" }, h("div", { className: "grow" }, btn("‹ ก่อนหน้า", () => show(i - 1), "")), btn("ถัดไป ›", () => show(i + 1), ""))));
  show(0);
}
function expiryList(orders) {
  return orders.filter((o) => o.paidAt && o.status >= 1 && o.status <= 3).flatMap((o) => o.items.filter((i) => i.days).map((item) => {
    const end = new Date(o.paidAt); end.setDate(end.getDate() + item.days);
    const date = dayKey(end);
    return { order: o, item, date, left: Math.round((new Date(date + "T00:00") - new Date(dayKey(Date.now()) + "T00:00")) / 864e5) };
  }));
}
const stockLines = (o) => (o.content || "").split("\n").filter((x) => x.trim());
const counted = (o) => o.qty !== undefined && o.qty !== "";
const available = (o) => {
  if (!isOwner) return o.avail ?? Infinity;
  return Math.min(counted(o) ? Number(o.qty) : Infinity, o.mode !== "manual" && o.unique ? stockLines(o).length : Infinity);
};
const soldOut = (o) => o.out || available(o) <= 0;
const findOption = (i) => db.products.find((p) => p.id === i.pid)?.options.find((x) => x.id === i.opt);
const shipping = (items) => (items.some((i) => i.ship) ? Number(db.set.shipFee) || 0 : 0);
const grand = (items) => total(items) + shipping(items);
function deliveryCard(order) {
  if (order.status === 4) return null;
  const auto = order.items.filter((i) => i.mode && i.mode !== "manual");
  if (!auto.length) return null;
  return h("div", { className: "card glass" }, h("h3", { textContent: "สินค้าของคุณ" }),
    auto.map((i) => h("div", { className: "box" }, h("b", { textContent: `${i.name} · ${i.option}` }),
      i.sent ? [h("div", { className: "pre", textContent: i.sent }), btn("คัดลอก", () => copy(i.sent))]
        : h("div", { className: "mute", textContent: i.mode === "paid" ? "จะแสดงเมื่อร้านยืนยันรับเงินแล้ว" : "รอร้านส่งให้น้า" }))));
}
function priceLine(p, o, l) {
  let unit = Number(o.price) || 0; const parts = [o.name, o.detail].filter(Boolean);
  for (const g of p.groups || []) {
    const ch = g.choices.find((x) => x.id === l.sel?.[g.id] && !x.out);
    if (!ch) { if (g.required !== false) return null; continue; }
    unit += Number(ch.price) || 0; parts.push(`${g.title}: ${ch.name}`);
  }
  for (const id of l.add || []) {
    const a = (p.addons || []).find((x) => x.id === id && !x.out);
    if (!a) return null; unit += Number(a.price) || 0; parts.push("+ " + a.name);
  }
  return { unit, label: parts.join(" · ") };
}
function cartLines() {
  const lines = db.cart.map((l) => { const p = visible().find((x) => x.id === l.pid); const o = p?.options.find((x) => x.id === l.opt && !soldOut(x)); const r = o && priceLine(p, o, l); return r ? { ...l, p, o, line: l, unit: r.unit, label: r.label } : null; }).filter(Boolean);
  if (lines.length !== db.cart.length) { db.cart = lines.map((l) => l.line); saveLocal(); }
  return lines;
}
const sum = (lines) => lines.reduce((s, l) => s + l.unit * l.qty, 0);
const pieces = (items) => items.reduce((s, l) => s + l.qty, 0);
const total = (items) => items.reduce((s, i) => s + i.price * i.qty, 0);
const snapshot = (lines) => lines.map((l) => ({ ask: l.p.ask || "", answer: l.answer || "", ship: !!l.o.ship, days: Number(l.o.days) || 0, pid: l.p.id, opt: l.o.id, mode: l.o.mode || "manual", name: l.p.name, option: l.label, price: l.unit, qty: l.qty }));
function qtyChange(l, d) { l.line.qty = Math.min(99, l.line.qty + d); if (l.line.qty < 1) db.cart = db.cart.filter((x) => x !== l.line); saveLocal(); badge(); render(); }
function badge() { const n = pieces(db.cart); $("#cartTab").textContent = n ? `ตะกร้า (${n})` : "ตะกร้า"; }
function orderText(o) {
  const { items } = o, ship = o.shipping || 0;
  return [`ใบสั่งซื้อสินค้า ร้าน ${db.set.name}`,
    `เลขคำสั่งซื้อ: ${o.no}`,
    `วันที่สั่งซื้อ: ${new Date(o.at).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" })} น.`,
    "",
    "รายการสินค้า",
    ...items.flatMap((i, n) => [`${n + 1}. ${i.name}`, `   ตัวเลือก: ${i.option}`, ...(i.answer ? [`   ${i.ask}: ${i.answer}`] : []), `   ราคา: ${baht(i.price)} × ${i.qty} = ${baht(i.price * i.qty)}`]),
    "",
    ...(ship ? [`ค่าจัดส่ง: ${baht(ship)}`] : []),
    `จำนวนรวม: ${pieces(items)} ชิ้น`,
    `ยอดรวมทั้งสิ้น: ${baht(total(items) + ship)}`,
    ...(o.address || o.info ? [""] : []),
    ...(o.address ? [`ที่อยู่จัดส่ง: ${o.address}`] : []),
    ...(o.info ? [`${db.set.infoLabel}: ${o.info}`] : []),
    "",
    ...(o.terms ? ["การยอมรับเงื่อนไข: ยอมรับแล้ว"] : []),
    o.slip ? "การชำระเงิน: แจ้งโอนและแนบสลิปแล้ว (รอร้านตรวจสอบ)" : "การชำระเงิน: ยังไม่ได้แนบสลิป",
    ...(db.set.footer ? ["", db.set.footer] : [])].join("\n");
}
async function copy(text, manual) {
  try { await navigator.clipboard.writeText(text); toast("คัดลอกแล้ว ♡"); }
  catch { if (manual) { manual.hidden = false; manual.select(); } toast(manual ? "กดคัดลอกจากกล่องข้อความได้เลย" : "คัดลอกอัตโนมัติไม่ได้ กดค้างที่ข้อความแทนน้า"); }
}
function summaryList(items, ship = 0) {
  return h("div", { className: "card glass" },
    items.map((i) => h("div", { className: "sline" },
      h("div", { className: "grow" }, h("b", { textContent: i.name }), h("div", { className: "mute", textContent: i.option }), i.answer ? h("div", { className: "mute pre", textContent: `${i.ask}: ${i.answer}` }) : null),
      h("div", { className: "amt" }, h("small", { textContent: `${baht(i.price)} × ${i.qty} =` }), baht(i.price * i.qty)))),
    ship ? h("div", { className: "sline" }, h("span", { className: "grow", textContent: "ค่าส่ง" }), h("div", { className: "amt", textContent: baht(ship) })) : null,
    h("div", { className: "sline" }, h("b", { className: "grow", textContent: `รวม ${pieces(items)} ชิ้น` }), h("div", { className: "amt", textContent: baht(total(items) + ship) })));
}
async function saveImage(url, filename) {
  try {
    const downloads = await window.claude?.use("downloads");
    if (!downloads) return toast("กดค้างที่รูปเพื่อบันทึกได้น้า");
    await downloads.save({ filename, data: await (await fetch(url)).blob() });
  } catch { toast("ยังไม่ได้บันทึก ลองกดค้างที่รูปแทนน้า"); }
}
function receipt(order) {
  const W = 900, L = 60, R = W - 60, items = order.items;
  const font = (w, s) => `${w} ${s}px 'IBM Plex Sans Thai', sans-serif`;
  const c = document.createElement("canvas"), g = c.getContext("2d");
  const wrap = (text, f, max) => {
    g.font = f;
    const out = [""];
    for (const { segment } of new Intl.Segmenter("th").segment(text)) {
      if (out.at(-1) && g.measureText(out.at(-1) + segment).width > max) out.push("");
      out[out.length - 1] += segment;
    }
    return out;
  };
  const rows = items.map((i, n) => {
    const name = wrap(`${n + 1}. ${i.name}`, font(700, 28), 450), option = [i.option, ...(i.answer ? `${i.ask}: ${i.answer}`.split("\n") : [])].flatMap((t) => wrap(t, font(400, 22), 450));
    return { i, name, option, height: name.length * 40 + option.length * 32 + 28 };
  });
  c.width = W; const ship = order.shipping || 0;
  c.height = rows.reduce((s, r) => s + r.height, ship ? 390 : 340);
  g.fillStyle = db.set.color; g.fillRect(0, 0, W, c.height);
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(24, 24, W - 48, c.height - 48, 36); g.fill();
  const write = (text, x, y, f, color, align = "left") => { g.font = f; g.fillStyle = color; g.textAlign = align; g.textBaseline = "middle"; g.fillText(text, x, y); };
  const line = (y) => { g.strokeStyle = "#d5daf0"; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke(); };
  write(`ใบสั่งซื้อสินค้า ร้าน ${db.set.name}`, L, 84, font(700, 36), db.set.color);
  write(`${order.no} · ${new Date(order.at).toLocaleString("th-TH")}`, L, 132, font(400, 22), "#7b85a8");
  line(164);
  let y = 180;
  for (const r of rows) {
    let t = y + 20;
    for (const text of r.name) { write(text, L, t, font(700, 28), "#2b3150"); t += 40; }
    for (const text of r.option) { write(text, L, t, font(400, 22), "#7b85a8"); t += 32; }
    const mid = y + (r.height - 28) / 2, amount = baht(r.i.price * r.i.qty);
    write(amount, R, mid, font(700, 40), db.set.color, "right");
    const width = g.measureText(amount).width;
    write(`${baht(r.i.price)} × ${r.i.qty} =`, R - width - 14, mid, font(400, 22), "#7b85a8", "right");
    y += r.height; line(y - 12);
  }
  if (ship) { write("ค่าส่ง", L, y + 20, font(400, 26), "#2b3150"); write(baht(ship), R, y + 20, font(700, 32), db.set.color, "right"); y += 50; }
  write(`รวม ${pieces(items)} ชิ้น`, L, y + 30, font(700, 30), "#2b3150");
  write(baht(total(items) + ship), R, y + 30, font(700, 52), db.set.color, "right");
  write("ใบสรุปรายการ ยังไม่ใช่หลักฐานการชำระเงิน", W / 2, y + 100, font(400, 20), "#7b85a8", "center");
  return c.toDataURL("image/png");
}
// ข้อความ QR พร้อมเพย์ตามมาตรฐาน EMV (เบอร์มือถือ 10 หลัก หรือเลข 13 หลัก)
function promptpayPayload(id, amount = 0) {
  const d = id.replace(/[\s-]/g, "");
  const phone = /^0\d{9}$/.test(d);
  if (!phone && !/^\d{13}$/.test(d)) return null;
  const f = (tag, v) => tag + String(v.length).padStart(2, "0") + v;
  const account = f("00", "A000000677010111") + (phone ? f("01", "0066" + d.slice(1)) : f("02", d));
  const data = f("00", "01") + f("01", amount > 0 ? "12" : "11") + f("29", account) + f("58", "TH") + f("53", "764") + (amount > 0 ? f("54", amount.toFixed(2)) : "") + "6304";
  let crc = 0xffff;
  for (const ch of data) {
    crc ^= ch.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return data + crc.toString(16).toUpperCase().padStart(4, "0");
}
function payInfo() {
  return [
      db.set.banks.map((b) => h("div", { className: "card glass bank" }, bankEmoji(b.bank) ? h("span", { className: "bem", textContent: bankEmoji(b.bank) }) : null,
        h("div", { className: "grow" }, h("div", { className: "mute", textContent: b.bank }), h("b", { className: "acct", textContent: b.account }), h("div", { className: "mute", textContent: b.owner ? "ชื่อบัญชี " + b.owner : "" })),
        b.account.replace(/\D/g, "").length >= 6 ? btn("คัดลอก", () => copy(b.account.replace(/\D/g, "")), "ghost small") : b.account.trim() ? btn("คัดลอก", () => copy(b.account.trim()), "ghost small") : null)),
      db.set.payExtras.map((x) => h("div", { className: "card glass bank" }, h("div", { className: "grow" }, x.title ? h("div", { className: "mute", textContent: x.title }) : null, h("b", { className: "bigtext pre", textContent: x.text })), btn("คัดลอก", () => copy(x.text), "ghost small"))),
      db.set.slipCopy ? h("div", { className: "card glass bank" }, h("div", { className: "grow" }, h("div", { className: "mute pre", textContent: db.set.slipNote || "ข้อความสำหรับใส่ในโน้ตสลิป" }), h("b", { className: "bigtext pre", textContent: db.set.slipCopy })), btn("คัดลอก", () => copy(db.set.slipCopy), "ghost small")) : db.set.slipNote ? h("p", { className: "mute pre center", textContent: db.set.slipNote }) : null];
}
function qrCard(amount) {
  const payload = db.set.promptpay ? promptpayPayload(db.set.promptpay, amount) : null;
  let src = db.set.qr;
  if (payload && window.qrcode) {
    const q = window.qrcode(0, "M"); q.addData(payload); q.make();
    src = q.createDataURL(8, 32);
  }
  return h("div", { className: "card glass center" }, h("h3", { textContent: amount > 0 ? "สแกนจ่าย " + baht(amount) : "QR รับเงินของร้าน" }),
    src ? [h("img", { src, className: "qr", alt: "QR รับเงิน" }), h("p", {}, btn("บันทึก QR", () => saveImage(src, "solene-qr.png"))),
      h("p", { className: "mute", textContent: payload && window.qrcode ? "QR พร้อมเพย์ใส่ยอดให้แล้ว ตรวจชื่อผู้รับในแอปธนาคารก่อนโอน" : "ตรวจชื่อผู้รับและยอดเงินก่อนโอน" })]
      : h("p", { className: "box mute", textContent: "ยังไม่ได้ตั้งค่า QR: ใส่เบอร์พร้อมเพย์ หรืออัปโหลดรูป QR ที่ หลังร้าน > ตั้งค่า" }));
}
async function shrink(file, max) {
  const bmp = await createImageBitmap(file), k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = h("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}
function field(label, obj, key, props = {}) {
  const input = h(props.rows ? "textarea" : "input", { ...props });
  input.value = obj[key];
  input.oninput = () => (obj[key] = props.type === "number" ? Math.max(0, Number(input.value) || 0) : input.value);
  return h("label", {}, label, input);
}
function check(label, obj, key) {
  return h("label", { className: "check" }, h("input", { type: "checkbox", checked: obj[key], onchange: (e) => (obj[key] = e.target.checked) }), label);
}
function imageField(label, obj, key, max) {
  return h("div", { className: "box" }, h("label", {}, label, h("input", { type: "file", accept: "image/*", onchange: async (e) => { if (!e.target.files[0]) return; try { obj[key] = await shrink(e.target.files[0], max); render(); } catch { toast("เปิดรูปนี้ไม่ได้"); } } })),
    obj[key] ? h("div", { className: "row" }, h("img", { src: obj[key], className: "pic thumb", alt: "" }), btn("เอารูปออก", () => { obj[key] = ""; render(); })) : null);
}
function danger(text, action) {
  let armed = false;
  const b = btn(text, () => { if (armed) return action(); armed = true; b.textContent = "กดอีกครั้งเพื่อยืนยัน"; });
  return b;
}
const done = async (msg = "บันทึกแล้ว ♡") => { render(); if (await save()) toast(msg); };

let orderFind = { q: "", status: "" };
let productFind = "";
let draftOrig = null;
function dayKey(t) { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
const thaiDay = (k) => new Date(k + "T00:00").toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
const sumOrders = (list) => list.reduce((s, o) => s + o.total, 0);
function tally(list) {
  const paid = list.filter((o) => o.status >= 1 && o.status <= 3);
  return { all: list.length, paid, income: sumOrders(paid), wait: list.filter((o) => o.status === 0), cancel: list.filter((o) => o.status === 4) };
}
let money = { month: dayKey(Date.now()).slice(0, 7), from: dayKey(Date.now()), to: dayKey(Date.now()), status: "" };
async function backup() {
  try {
    const downloads = await window.claude?.use("downloads");
    if (!downloads) return toast("หน้านี้ดาวน์โหลดไฟล์ไม่ได้");
    await downloads.save({ filename: `solene-backup-${dayKey(Date.now())}.json`, data: new Blob([JSON.stringify(db)], { type: "application/json" }) });
  } catch { toast("ยังไม่ได้บันทึกไฟล์"); }
}
async function restore(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const ok = data?.set && Array.isArray(data.set.banks) && Array.isArray(data.cats) && Array.isArray(data.products) && data.products.every((p) => Array.isArray(p.options) && Array.isArray(p.images));
    if (!ok) return toast("ไฟล์นี้ไม่ใช่ไฟล์สำรองของร้าน");
    delete data.set.pin;
    db.set = data.set; db.cats = data.cats; db.products = data.products; db.highlights = data.highlights || [];
    upgrade(); theme(); done("นำเข้าแล้ว ♡");
  } catch { toast("เปิดไฟล์ไม่ได้"); }
}
function passwordForm() {
  const a = h("input", { type: "password", placeholder: "รหัสใหม่ (อย่างน้อย 8 ตัว)", autocomplete: "new-password" });
  const b = h("input", { type: "password", placeholder: "พิมพ์รหัสใหม่อีกครั้ง", autocomplete: "new-password" });
  return [a, b, btn("เปลี่ยนรหัสผ่าน", async () => {
    if (a.value.length < 8 || a.value !== b.value) return toast("รหัสสั้นไปหรือพิมพ์ไม่ตรงกัน");
    const { error } = await sb.auth.updateUser({ password: a.value });
    if (error) return toast("เปลี่ยนไม่ได้: " + error.message);
    a.value = b.value = ""; toast("เปลี่ยนรหัสแล้ว ♡");
  })];
}
async function exportCsv(list) {
  const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
  const rows = [["เลขคำสั่งซื้อ", "วันที่", "สถานะ", "รายการ", "ยอด (บาท)"], ...list.map((o) => [o.no, dayKey(o.at), db.set.statuses[o.status], o.items.map((i) => `${i.name} (${i.option}) x${i.qty}`).join(" / "), o.total])];
  try {
    const downloads = await window.claude?.use("downloads");
    if (!downloads) return toast("หน้านี้ดาวน์โหลดไฟล์ไม่ได้");
    await downloads.save({ filename: "solene-sales.csv", data: new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }) });
  } catch { toast("ยังไม่ได้บันทึกไฟล์"); }
}
function orderCard(o) {
  const slip = o.slip ? h("img", { className: "full", alt: "สลิป", hidden: true }) : null;
  const status = h("select", { onchange: (e) => setStatus(o, Number(e.target.value)) }, db.set.statuses.map((t, i) => h("option", { value: i, textContent: t })));
  status.value = o.status;
  const info = o.info ?? [o.name, o.contact].filter(Boolean).join(" ");
  const twin = o.slipHash ? db.orders.find((x) => x !== o && x.slipHash === o.slipHash) : null;
  const paid = o.status >= 1 && o.status <= 3;
  const missing = o.items.some((i) => !i.sent && (i.mode === "instant" || (i.mode === "paid" && paid)));
  const quick = [o.status === 0 ? btn("✓ " + db.set.statuses[1], () => setStatus(o, 1), "pill") : null,
    o.status === 1 || o.status === 2 ? btn("✓ " + db.set.statuses[3], () => setStatus(o, 3), "pill") : null,
    o.status !== 4 ? danger(db.set.statuses[4], () => setStatus(o, 4)) : null,
    o.status !== 4 ? danger("ยกเลิกและลบทิ้ง", () => removeOrders([o], true)) : danger("ลบออเดอร์นี้ทิ้ง", () => removeOrders([o]))];
  const reply = () => db.set.replyText.replaceAll("{เลข}", o.no).replaceAll("{ยอด}", baht(o.total)).replaceAll("{สถานะ}", db.set.statuses[o.status]);
  return h("div", { className: "card glass" }, h("b", { textContent: o.no }),
    twin ? h("div", { className: "warn", textContent: `⚠ สลิปรูปเดียวกับออเดอร์ ${twin.no} ตรวจยอดเงินเข้าให้ดี` }) : null,
    o.status !== 4 && missing && o.status !== 3 ? h("div", { className: "warn" }, "ยังมีสินค้าอัตโนมัติที่ไม่ได้ส่ง (สต็อกไม่พอหรือไม่มีข้อความ) ", paid ? btn("ส่งอีกครั้ง", () => setStatus(o, o.status)) : null) : null,
    h("div", { className: "mute", textContent: new Date(o.at).toLocaleString("th-TH") }),
    h("div", { className: "box pre", textContent: `${db.set.infoLabel}: ${info || "-"}` }),
    h("div", { className: "pre", textContent: o.items.map((i) => `${i.name} (${i.option}) × ${i.qty}` + (i.answer ? `\n   ${i.ask}: ${i.answer}` : "")).join("\n") }),
    h("div", { className: "price", textContent: baht(o.total) }),
    slip ? [btn("ดู / ซ่อนสลิป", async () => {
      try {
        if (!slip.src) slip.src = check_(await sb.storage.from("slips").createSignedUrl(o.slip, 300)).signedUrl;
        slip.hidden = !slip.hidden;
      } catch (e) { toast("เปิดสลิปไม่ได้: " + e.message); }
    }), slip] : h("div", { className: "mute", textContent: "ไม่ได้แนบสลิป" }),
    h("div", { className: "row" }, quick), status,
    o.address ? [h("div", { className: "box pre", textContent: "ที่อยู่จัดส่ง:\n" + o.address }), btn("คัดลอกที่อยู่", () => copy(o.address)), field("เลขพัสดุ", o, "tracking", { maxLength: 40 }), btn("บันทึกเลขพัสดุ", () => saveOrder(o))] : null,
    btn("คัดลอกข้อความตอบลูกค้า", () => copy(reply())), o.items.filter((i) => i.sent).map((i) => h("div", { className: "box pre mute", textContent: `ส่งแล้ว (${i.name}):\n${i.sent}` })),
    field("ข้อความถึงลูกค้า (เช่น เลขพัสดุ ลิงก์ไฟล์)", o, "note", { rows: 2 }), btn("บันทึกข้อความ", () => saveOrder(o)));
}
function removeOrders(list, cancel) {
  run(async () => {
    for (const o of list) {
      if (cancel) check_(await sb.rpc("set_status", { p_no: o.no, p_status: 4 }));
      if (o.slip) { try { await sb.storage.from("slips").remove([o.slip]); } catch {} }
      check_(await sb.from("orders").delete().eq("no", o.no));
    }
    await loadOrders(); await loadStock();
  }, "ลบออเดอร์แล้ว");
}
function setStatus(o, status) {
  run(async () => { check_(await sb.rpc("set_status", { p_no: o.no, p_status: status })); await loadOrders(); await loadStock(); }, "เปลี่ยนสถานะแล้ว");
}
function saveOrder(o) {
  const { no } = o;
  run(async () => {
    const row = check_(await sb.from("orders").select("data").eq("no", no).single());
    check_(await sb.from("orders").update({ data: { ...row.data, tracking: o.tracking || "", note: o.note || "" } }).eq("no", no));
  }, "บันทึกแล้ว ♡");
}
function lowStock() {
  return db.products.filter((p) => p.show).flatMap((p) => p.options.filter((o) => available(o) <= db.set.lowStock)
    .map((o) => `สต็อกใกล้หมด: ${p.name} (${o.name}) เหลือ ${available(o)}`));
}
function expiryCard() {
  const list = expiryList(db.orders).filter((e) => e.left <= 3 && e.left >= -7).sort((a, b) => a.left - b.left);
  return section("expiry", `ใกล้หมดอายุ (${list.length})`, list.length ? list.map((e) => h("div", { className: "box" },
    h("b", { textContent: `${e.order.no} · ${e.item.name}` }),
    h("div", { className: "mute", textContent: `${e.left < 0 ? "หมดแล้ว" : e.left === 0 ? "หมดวันนี้" : `เหลือ ${e.left} วัน`} (${thaiDay(e.date)}) · ${e.order.info || "ไม่ได้ให้ข้อมูลติดต่อ"}` }),
    btn("คัดลอกข้อความชวนต่ออายุ", () => copy(db.set.renewText.replaceAll("{สินค้า}", e.item.name).replaceAll("{เลข}", e.order.no).replaceAll("{วันที่}", thaiDay(e.date))))))
    : h("p", { className: "mute", textContent: "ยังไม่มี (นับจากวันที่กดรับเงิน สำหรับเรทที่ใส่จำนวนวัน)" }));
}
const openSections = new Set(["shop"]);
function section(id, title, ...kids) {
  const d = h("details", { className: "card glass", open: openSections.has(id) }, h("summary", { textContent: title }), kids);
  d.ontoggle = () => (d.open ? openSections.add(id) : openSections.delete(id));
  return d;
}
function select(label, obj, key, choices) {
  const el = h("select", { onchange: () => { obj[key] = el.value; theme(); } }, choices.map(([value, textContent]) => h("option", { value, textContent })));
  el.value = obj[key];
  return h("label", {}, label, el);
}
const PALETTES = [["ชมพูนางฟ้า", "#ec6fa6", "#fff8fc"], ["ชมพูพีช", "#f58f8f", "#fff7f3"], ["ม่วงลาเวนเดอร์", "#a58be0", "#fbf8ff"], ["ฟ้าก้อนเมฆ", "#5b8fe0", "#f7fbff"], ["มิ้นต์", "#4fb69a", "#f5fffb"], ["เหลืองเนย", "#e5b33f", "#fffdf2"]];
const move = (arr, i, d) => { const [x] = arr.splice(i, 1); arr.splice(i + d, 0, x); };
function guideEditor() {
  return [db.guides.map((g, gi) => h("div", { className: "box" },
    field("อิโมจิหน้าปุ่ม", g, "emoji", { maxLength: 4 }), field("ชื่อปุ่ม", g, "title", { maxLength: 30 }), field("ข้อความนำด้านบน (ไม่ใส่ก็ได้)", g, "intro", { rows: 2 }),
    h("label", {}, "รูปประกอบ (หลายรูปได้ สูงสุด 6)", h("input", { type: "file", accept: "image/*", multiple: true, onchange: async (e) => { for (const f of [...e.target.files].slice(0, 6 - g.images.length)) { try { g.images.push(await shrink(f, 900)); } catch { toast("บางรูปเปิดไม่ได้"); } } render(); } })),
    h("div", { className: "shots" }, g.images.map((src, i) => h("div", { className: "center" }, h("img", { src, alt: "" }), h("br"), btn("ลบ", () => { g.images.splice(i, 1); render(); })))),
    g.steps.map((st, i) => h("div", { className: "box" }, h("b", { textContent: "ข้อ " + (i + 1) }), field("อิโมจิ", st, "emoji", { maxLength: 4 }), field("คำเน้น (หัวข้อใหญ่)", st, "title", { maxLength: 60 }), field("รายละเอียดตัวเล็ก ๆ", st, "text", { rows: 2, maxLength: 200 }),
      h("div", { className: "row" }, i ? btn("↑", () => { move(g.steps, i, -1); render(); }) : null, i < g.steps.length - 1 ? btn("↓", () => { move(g.steps, i, 1); render(); }) : null, btn("ลบข้อนี้", () => { g.steps.splice(i, 1); render(); })))),
    btn("+ เพิ่มข้อ", () => { g.steps.push({ id: uid(), emoji: "✨", title: "", text: "" }); render(); }),
    h("div", { className: "row" }, gi ? btn("ย้ายปุ่มขึ้น", () => { move(db.guides, gi, -1); done(); }) : null, gi < db.guides.length - 1 ? btn("ย้ายปุ่มลง", () => { move(db.guides, gi, 1); done(); }) : null, danger("ลบปุ่มนี้", () => { db.guides = db.guides.filter((y) => y !== g); done("ลบแล้ว"); })))),
    btn("+ เพิ่มปุ่มหน้าแรก", () => { db.guides.push({ id: uid(), emoji: "✨", title: "ปุ่มใหม่", intro: "", images: [], steps: [{ id: uid(), emoji: "✨", title: "", text: "" }] }); done("เพิ่มแล้ว"); })];
}
function colorField(label, key) {
  return h("label", {}, label, h("input", { type: "color", value: db.set[key], oninput: (e) => { db.set[key] = e.target.value; theme(); } }));
}
const OWNER = {
  reviews() {
    const wait = db.reviews.filter((r) => !r.show), on = db.reviews.filter((r) => r.show);
    const shownList = reviewFilter === "wait" ? wait : reviewFilter === "on" ? on : [...wait, ...on];
    const chip = (id, text) => { const b = btn(text, () => { reviewFilter = id; render(); }); b.setAttribute("aria-pressed", reviewFilter === id); return b; };
    return [h("div", { className: "card glass" }, h("h3", { textContent: "จัดการรีวิวลูกค้า" }),
        h("p", { className: "mute", textContent: db.set.reviewApprove ? "รีวิวใหม่จะรอให้กดอนุมัติก่อนขึ้นหน้าร้าน" : "ตอนนี้รีวิวใหม่ขึ้นหน้าร้านทันที (เปลี่ยนได้ที่ ตั้งค่า > รีวิว)" }),
        h("div", { className: "tabs" }, chip("wait", `รออนุมัติ ${wait.length}`), chip("on", `แสดงอยู่ ${on.length}`), chip("all", "ทั้งหมด"))),
      shownList.length ? shownList.map((r) => reviewCard(r, true)) : h("p", { className: "card glass center", textContent: reviewFilter === "wait" ? "ไม่มีรีวิวที่รออนุมัติ ♡" : "ยังไม่มีรีวิว" })];
  },
  orders() {
    if (!db.orders.length) return h("p", { className: "card glass center", textContent: "ยังไม่มีออเดอร์ ลองสั่งจากหน้าร้านดูน้า" });
    const search = h("input", { type: "search", placeholder: "ค้นหา: เลขออเดอร์ ชื่อ อีเมล สินค้า รายละเอียด...", value: orderFind.q });
    const filter = h("select", {}, h("option", { value: "", textContent: "ทุกสถานะ" }), db.set.statuses.map((t, i) => h("option", { value: String(i), textContent: t })));
    filter.value = orderFind.status;
    const list = h("div", {});
    const show = () => {
      orderFind = { q: search.value, status: filter.value };
      const q = search.value.trim().toLowerCase();
      const hay = (o) => [o.no, o.info, o.address, o.tracking, o.note, o.code, ...o.items.flatMap((i) => [i.name, i.option, i.answer])].join(" ").toLowerCase();
      const found = db.orders.filter((o) => (!q || q.split(/\s+/).every((w) => hay(o).includes(w))) && (filter.value === "" || o.status === Number(filter.value)));
      list.replaceChildren(...(found.length ? found.map(orderCard) : [h("p", { className: "card glass center", textContent: "ไม่พบออเดอร์" })]));
    };
    search.oninput = filter.onchange = show;
    show();
    const count = (i) => db.orders.filter((o) => o.status === i).length;
    const low = lowStock();
    return [h("div", { className: "card glass" }, h("h3", { textContent: "สิ่งที่ต้องทำ" }),
        h("div", { className: "tabs" }, [0, 1, 2].map((i) => btn(`${db.set.statuses[i]} ${count(i)}`, () => { filter.value = String(i); search.value = ""; show(); }))),
        count(4) ? danger(`ลบออเดอร์ที่ยกเลิกทั้งหมด (${count(4)})`, () => removeOrders(db.orders.filter((o) => o.status === 4))) : null,
        low.map((t) => h("div", { className: "warn", textContent: t }))),
      expiryCard(),
      search, filter, list];
  },
  products() {
    if (draft) return productForm();
    const search = h("input", { type: "search", placeholder: "ค้นหาสินค้าในร้าน", value: productFind });
    const list = h("div", {});
    const row = (p) => {
      const stock = p.options.filter((o) => o.mode !== "manual" && o.unique).map((o) => `${o.name} เหลือ ${stockLines(o).length}`).join(", ");
      return h("div", { className: "card glass" }, h("div", { className: "row" }, cover(p, "thumb"),
          h("div", { className: "grow" }, h("b", { textContent: p.name }), h("div", { className: "mute", textContent: [db.cats.find((c) => c.id === p.cat)?.name || "ไม่มีหมวด", p.show ? "" : "ซ่อนอยู่", stock].filter(Boolean).join(" · ") }))),
        h("div", { className: "row" }, btn("แก้ไข", () => { draft = structuredClone(p); draftOrig = structuredClone(p); render(); window.scrollTo(0, 0); }),
          btn(p.show ? "ซ่อน" : "แสดง", () => { p.show = !p.show; done(); }),
          btn("ทำสำเนา", () => {
            const copyOf = structuredClone(p);
            Object.assign(copyOf, { id: uid(), name: p.name + " (สำเนา)", show: false });
            copyOf.options.forEach((o) => { o.id = uid(); delete o.avail; if (o.unique) o.content = ""; });
            db.products.push(copyOf); done("ทำสำเนาแล้ว (ซ่อนอยู่)");
          })));
    };
    const show = () => { productFind = search.value; list.replaceChildren(...db.products.filter((p) => p.name.toLowerCase().includes(productFind.trim().toLowerCase())).map(row)); };
    search.oninput = show; show();
    return [btn("+ เพิ่มสินค้า", () => { draft = prod(cats()[0]?.id, "", "cloud", "", [opt("", "", 0)]); render(); }, "pill wide"), search, list];
  },
  cats() {
    const list = cats();
    const renumber = () => list.forEach((c, i) => (c.order = i + 1));
    const move = (i, to) => { to = Math.max(0, Math.min(list.length - 1, to)); const [c] = list.splice(i, 1); list.splice(to, 0, c); renumber(); done("เรียงลำดับแล้ว"); };
    return [list.map((c, i) => h("div", { className: "card glass" },
      h("div", { className: "row" }, h("label", { className: "grow" }, "ลำดับที่", h("input", { type: "number", min: 1, value: i + 1, onchange: (e) => move(i, (Number(e.target.value) || 1) - 1) })), btn("▲ ขึ้น", () => move(i, i - 1)), btn("▼ ลง", () => move(i, i + 1))),
      field("ชื่อหมวดหมู่", c, "name", { maxLength: 40 }), imageField("รูปปกหมวดหมู่", c, "image", 500), check("แสดงในหน้าร้าน", c, "show"),
      h("div", { className: "row" }, btn("บันทึก", () => done(), "pill"), danger("ลบหมวด", () => {
        if (db.products.some((p) => p.cat === c.id)) return toast("ย้ายหรือลบสินค้าในหมวดนี้ก่อนน้า");
        db.cats = db.cats.filter((x) => x !== c); done("ลบแล้ว");
      })))),
      btn("+ เพิ่มหมวดหมู่", () => { db.cats.push({ id: uid(), name: "หมวดใหม่", art: "cloud", order: db.cats.length + 1, image: "", show: true }); done("เพิ่มแล้ว"); }, "pill wide")];
  },
  sales() {
    const { month, from, to } = money;
    const days = {};
    db.orders.forEach((o) => (days[dayKey(o.at)] ||= []).push(o));
    const pick = (a, b) => { money.from = a; money.to = b; if (b) money.month = b.slice(0, 7); render(); };
    const today = new Date(), ago = (n) => dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - n));
    const [y, m] = month.split("-").map(Number);
    const shift = (d) => { money.month = dayKey(new Date(y, m - 1 + d, 1)).slice(0, 7); render(); };
    const cells = Array.from({ length: new Date(y, m - 1, 1).getDay() }, () => h("div"));
    for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
      const key = `${month}-${String(d).padStart(2, "0")}`, t = tally(days[key] || []);
      cells.push(h("button", { type: "button", className: "day" + (key >= from && key <= to ? " sel" : ""), ariaLabel: `วันที่ ${d}: ${t.all} ออเดอร์ รอตรวจ ${t.wait.length} รับเงิน ${baht(t.income)}`, onclick: () => pick(key, key) },
        String(d), t.income ? h("b", { textContent: baht(t.income) }) : null, t.all ? h("span", { textContent: t.all + " บิล" }) : null, t.wait.length ? h("em", { textContent: "รอ " + t.wait.length }) : null));
    }
    const inRange = db.orders.filter((o) => { const k = dayKey(o.at); return (!from || k >= from) && (!to || k <= to); });
    const t = tally(inRange);
    const cogs = t.paid.reduce((a, o) => a + o.items.reduce((b, i) => b + (Number(i.cost) || 0) * i.qty, 0), 0);
    const spent = db.expenses.filter((e) => (!from || e.date >= from) && (!to || e.date <= to)).reduce((s, e) => s + e.amount, 0);
    const monthly = tally(db.orders.filter((o) => dayKey(o.at).startsWith(month)));
    const stat = (label, value, sub) => h("div", {}, h("span", { className: "mute", textContent: label }), h("b", { textContent: value }), sub ? h("span", { className: "mute", textContent: sub }) : null);
    const best = {};
    t.paid.forEach((o) => o.items.forEach((i) => { const k = `${i.name} (${i.option})`; best[k] ||= { qty: 0, money: 0, profit: 0 }; best[k].qty += i.qty; best[k].money += i.price * i.qty; best[k].profit += (i.price - (Number(i.cost) || 0)) * i.qty; }));
    const shown = inRange.filter((o) => money.status === "" || o.status === Number(money.status));
    const filter = h("select", { onchange: () => { money.status = filter.value; render(); } }, h("option", { value: "", textContent: "ทุกสถานะ" }), db.set.statuses.map((x, i) => h("option", { value: String(i), textContent: x })));
    filter.value = money.status;
    const dateInput = (label, key) => h("label", { className: "grow" }, label, h("input", { type: "date", value: money[key], onchange: (e) => { money[key] = e.target.value; if (money.from && money.to && money.from > money.to) money[key === "from" ? "to" : "from"] = e.target.value; render(); } }));
    const label = !from && !to ? "ทั้งหมด" : from === to ? thaiDay(from) : `${from ? thaiDay(from) : "เริ่มต้น"} ถึง ${to ? thaiDay(to) : "ล่าสุด"}`;
    return [
      h("div", { className: "card glass" },
        h("div", { className: "row" }, btn("‹", () => shift(-1)), h("b", { className: "grow center", textContent: new Date(y, m - 1, 1).toLocaleDateString("th-TH", { month: "long", year: "numeric" }) }), btn("›", () => shift(1))),
        h("p", { className: "center mute", textContent: `เดือนนี้รับเงิน ${baht(monthly.income)} · ${monthly.all} ออเดอร์ · รอตรวจ ${monthly.wait.length}` }),
        h("div", { className: "cal" }, ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map((d) => h("small", { textContent: d })), cells),
        h("p", { className: "mute center", textContent: "กดที่วันเพื่อดูรายละเอียด" })),
      h("div", { className: "card glass" }, h("h3", { textContent: "เลือกช่วงเวลา" }),
        h("div", { className: "tabs" }, btn("วันนี้", () => pick(ago(0), ago(0))), btn("เมื่อวาน", () => pick(ago(1), ago(1))), btn("7 วัน", () => pick(ago(6), ago(0))), btn("30 วัน", () => pick(ago(29), ago(0))), btn("เดือนที่เปิดอยู่", () => pick(month + "-01", dayKey(new Date(y, m, 0)))), btn("ทั้งหมด", () => pick("", ""))),
        h("div", { className: "row" }, dateInput("ตั้งแต่", "from"), dateInput("ถึง", "to"))),
      h("div", { className: "card glass" }, h("h3", { textContent: "สรุปการเงิน · " + label }),
        h("div", { className: "stats" },
          stat("รับเงินแล้ว", baht(t.income), t.paid.length + " ออเดอร์"), stat("รอตรวจสลิป", baht(sumOrders(t.wait)), t.wait.length + " ออเดอร์"),
          stat("ออเดอร์ทั้งหมด", String(t.all), "รวมที่ยกเลิก"), stat("ยกเลิก", baht(sumOrders(t.cancel)), t.cancel.length + " ออเดอร์"),
          stat("เฉลี่ยต่อออเดอร์", baht(t.paid.length ? Math.round(t.income / t.paid.length) : 0), "ที่รับเงินแล้ว"), stat("ขายได้", pieces(t.paid.flatMap((o) => o.items)) + " ชิ้น"),
          stat("ต้นทุนสินค้า", baht(cogs), "จากต้นทุนที่ตั้งไว้ที่สินค้า"), stat("รายจ่ายอื่น ๆ", baht(spent), "จากแท็บรายจ่าย"), stat("กำไรสุทธิ", baht(t.income - cogs - spent), "รับเงิน − ต้นทุน − รายจ่ายอื่น")),
        cogs || t.paid.length === 0 ? null : h("p", { className: "mute", textContent: "ยังไม่ได้ใส่ต้นทุนสินค้า กำไรจึงยังไม่ตรง ใส่ได้ที่หน้าแก้ไขสินค้า (ออเดอร์เก่าก่อนใส่ต้นทุนจะนับต้นทุนเป็น 0)" }),
        h("p", { className: "mute", textContent: db.set.statuses.map((x, i) => `${x} ${inRange.filter((o) => o.status === i).length}`).join(" · ") })),
      h("div", { className: "card glass" }, h("h3", { textContent: "สินค้าขายดีในช่วงนี้" }),
        Object.keys(best).length ? Object.entries(best).sort((a, b) => b[1].qty - a[1].qty).slice(0, 10).map(([n, v]) => h("div", { className: "sline" }, h("span", { className: "grow", textContent: n }), h("span", { textContent: `${v.qty} ชิ้น · ${baht(v.money)} · กำไร ${baht(v.profit)}` }))) : h("p", { className: "mute", textContent: "ยังไม่มียอดที่รับเงินแล้ว" })),
      h("div", { className: "card glass" }, h("h3", { textContent: "รายการออเดอร์" }), filter,
        shown.length ? shown.map((o) => h("div", { className: "sline" },
          h("div", { className: "grow" }, h("b", { textContent: o.no }), h("div", { className: "mute", textContent: `${new Date(o.at).toLocaleString("th-TH")} · ${db.set.statuses[o.status]}` })),
          h("b", { textContent: baht(o.total) }), btn("เปิด", () => { orderFind = { q: o.no, status: "" }; tab = "orders"; render(); window.scrollTo(0, 0); }))) : h("p", { className: "mute", textContent: "ไม่มีออเดอร์ในช่วงนี้" }),
        shown.length ? btn("ดาวน์โหลดตาราง (CSV)", () => exportCsv(shown), "ghost wide") : null)];
  },
  costs() {
    const entry = { date: dayKey(Date.now()), note: "", amount: 0 };
    const sorted = [...db.expenses].sort((a, b) => b.date.localeCompare(a.date));
    return [h("div", { className: "card glass" }, h("h3", { textContent: "บันทึกรายจ่ายอื่น ๆ" }), h("p", { className: "mute", textContent: "ใช้จดค่าใช้จ่ายที่ไม่ใช่ต้นทุนสินค้า เช่น ค่ากล่อง ค่าโฆษณา ค่าธรรมเนียม ค่าส่งที่ร้านออกเอง ส่วนต้นทุนสินค้าตั้งที่หน้าสินค้า ระบบเอามาหักให้ในยอดขายอัตโนมัติ" }),
        field("วันที่", entry, "date", { type: "date" }), field("รายการ", entry, "note", { maxLength: 80 }), field("จำนวนเงิน (บาท)", entry, "amount", { type: "number", min: 0 }),
        btn("เพิ่มรายจ่าย", () => {
          if (!entry.date || !entry.note.trim() || !(entry.amount > 0)) return toast("ใส่วันที่ รายการ และจำนวนเงินก่อนน้า");
          db.expenses.push({ id: uid(), ...entry }); done();
        }, "pill wide")),
      h("div", { className: "card glass" }, sorted.length ? sorted.map((e) => h("div", { className: "sline" },
        h("div", { className: "grow" }, h("b", { textContent: e.note }), h("div", { className: "mute", textContent: thaiDay(e.date) })),
        h("b", { textContent: baht(e.amount) }), danger("ลบ", () => { db.expenses = db.expenses.filter((x) => x !== e); done("ลบแล้ว"); }))) : h("p", { className: "mute center", textContent: "ยังไม่มีรายจ่าย" }))];
  },
  settings() {
    const s = db.set;
    const texts = (list) => list.map(([label, key, rows]) => field(label, s, key, rows ? { rows } : {}));
    return [
      section("shop", "ข้อมูลร้านและหน้าแรก", field("ชื่อร้าน", s, "name", { maxLength: 40 }), check("เปิดรับออเดอร์", s, "open"),
        texts([["ข้อความตอนปิดร้าน", "closedText", 2], ["ข้อความต้อนรับ / ประกาศ", "notice", 3]]), check("แสดงประกาศ", s, "showNotice"), check("แสดงช่องค้นหา", s, "showSearch"), check("แสดงรูปปก", s, "showBanner"),
        imageField("รูปโปรไฟล์ร้าน", s, "logo", 600), avatarCrop(s), imageField("รูปปกร้าน (แนะนำ 16:9)", s, "banner", 1000), field("ไบโอร้าน", s, "tagline", { rows: 3 }), texts([["กฎร้าน / ข้อตกลง", "policy", 4]])),
      section("highs", "สตอรี่ไฮไลท์", db.highlights.map((x) => h("div", { className: "box" }, field("ชื่อไฮไลท์", x, "title", { maxLength: 20 }), field("ข้อความในสตอรี่", x, "text", { rows: 2 }),
          h("label", {}, "รูปในสตอรี่ (หลายรูปได้ สูงสุด 6 · รูปแรกเป็นปก)", h("input", { type: "file", accept: "image/*", multiple: true, onchange: async (e) => { for (const f of [...e.target.files].slice(0, 6 - x.images.length)) { try { x.images.push(await shrink(f, 800)); } catch { toast("บางรูปเปิดไม่ได้"); } } done(); } })),
          h("div", { className: "shots" }, x.images.map((src, i) => h("div", { className: "center" }, h("img", { src, alt: "" }), h("br"), i ? btn("ปก", () => { x.images.unshift(...x.images.splice(i, 1)); done(); }) : null, btn("ลบ", () => { x.images.splice(i, 1); done(); })))),
          danger("ลบไฮไลท์", () => { db.highlights = db.highlights.filter((y) => y !== x); done("ลบแล้ว"); }))),
        btn("+ เพิ่มไฮไลท์", () => { db.highlights.push({ id: uid(), title: "ใหม่", text: "", images: [] }); done("เพิ่มแล้ว"); })),
      section("slides", "ภาพเลื่อนหน้าแรก (แบนเนอร์)", check("แสดงภาพเลื่อน", s, "showSlides"),
        s.slides.map((x, i) => h("div", { className: "box" }, field("หัวข้อบนภาพ", x, "title", { maxLength: 40 }), field("ข้อความเล็ก", x, "sub", { maxLength: 80 }), imageField("รูปพื้นหลัง (แนะนำ 16:8 · ไม่ใส่ = ใช้ลายน่ารักของร้าน)", x, "image", 1000),
          h("div", { className: "row" }, i ? btn("↑", () => { move(s.slides, i, -1); done(); }) : null, i < s.slides.length - 1 ? btn("↓", () => { move(s.slides, i, 1); done(); }) : null, danger("ลบภาพนี้", () => { s.slides = s.slides.filter((y) => y !== x); done("ลบแล้ว"); })))),
        btn("+ เพิ่มภาพเลื่อน", () => { s.slides.push({ id: uid(), image: "", title: "", sub: "" }); render(); })),
      section("guides", "ปุ่มยาวหน้าแรก / หน้าขั้นตอน", h("p", { className: "mute", textContent: "แต่ละปุ่มจะเปิดหน้าใหม่ มีรูปและขั้นตอนข้อ 1 2 3... เช่น วิธีสั่งซื้อ วิธีรับของ" }), guideEditor()),
      section("mascot", "ตัวการ์ตูนมุมจอ", check("แสดงตัวการ์ตูน", s, "mascotOn"), select("ตัวการ์ตูน", s, "mascotKind", [["0", "กระต่าย"], ["1", "หมี"], ["2", "แมว"], ["3", "ลูกเจี๊ยบ"], ["4", "ก้อนเมฆ"]]),
        field("ข้อความที่ตัวการ์ตูนพูด (1 บรรทัด = 1 ข้อความ)", s, "mascotText", { rows: 5 })),
      section("rev", "รีวิว", check("รีวิวใหม่ต้องรอร้านอนุมัติก่อนแสดง", s, "reviewApprove")),
      section("theme", "ตกแต่งร้าน", colorField("สีหลัก (หรือเลือกชุดสีด้านล่าง)", "color"),
        h("div", { className: "swatches" }, PALETTES.map(([name, c, bg]) => { const b = btn("", () => { s.color = c; s.bg = bg; theme(); render(); }, "ghost"); b.append(h("i", { style: `background:${c}` }), name); return b; })),
        colorField("สีพื้นหลัง", "bg"), select("ฟอนต์ (เลือกแล้วหน้าเว็บเปลี่ยนทันที)", s, "font", FONTS.map(([f]) => [f, f])),
        h("label", {}, "ความมนของการ์ด", h("input", { type: "range", min: 4, max: 36, value: s.round, oninput: (e) => { s.round = Number(e.target.value); theme(); } })),
        select("การแสดงหมวดหมู่หน้าแรก", s, "catLayout", [["grid", "เว้นลงมา (กริด)"], ["scroll", "เลื่อนแนวนอน"]]), select("หมวดหมู่ต่อแถว (แบบกริด)", s, "columns", [["2", "2 ช่อง"], ["3", "3 ช่อง"]]), field("ลายคั่นหน้าแรก", s, "deco")),
      section("texts", "ข้อความและชื่อปุ่ม", texts([["หัวข้อหมวดหมู่", "catTitle"], ["ข้อความในช่องค้นหา", "searchText"], ["หัวข้อตะกร้า", "cartTitle"], ["ปุ่มสั่งซื้อ", "orderButton"], ["ปุ่มยืนยัน", "confirmButton"], ["หัวข้อหลังสั่งสำเร็จ", "doneTitle"], ["ข้อความหลังสั่งสำเร็จ", "doneNote", 3], ["ปุ่มส่งให้แม่ค้า", "sendButton"], ["ข้อความท้ายคำสั่งซื้อที่คัดลอก", "footer", 3]])),
      section("info", "ข้อมูลที่ขอจากลูกค้า", texts([["ชื่อช่อง", "infoLabel"], ["คำอธิบายด้านบนช่อง", "infoHint", 3], ["ตัวอย่างจาง ๆ ในช่อง", "infoPlaceholder", 2]]), check("บังคับกรอกข้อมูล", s, "infoRequired"), check("บังคับแนบสลิป", s, "slipRequired")),
      section("pay", "การรับเงิน",         s.banks.map((b) => h("div", { className: "box" }, field("ธนาคาร", b, "bank"), field("เลขบัญชี", b, "account"), field("ชื่อบัญชี", b, "owner"), danger("ลบบัญชี", () => { s.banks = s.banks.filter((x) => x !== b); done("ลบแล้ว"); }))),
        btn("+ เพิ่มบัญชี", () => { s.banks.push({ id: uid(), bank: "", account: "", owner: "" }); render(); }),
        field("เบอร์พร้อมเพย์ (สร้าง QR พร้อมยอดให้อัตโนมัติ)", s, "promptpay", { inputMode: "numeric" }), imageField("หรืออัปโหลดรูป QR ของร้าน (ใช้เมื่อไม่ได้ใส่เบอร์)", s, "qr", 800), texts([["หมายเหตุหน้าชำระเงิน", "payNote", 3], ["ข้อความเตือนให้โน้ตในสลิป", "slipNote", 3], ["ข้อความที่ให้ลูกค้ากดคัดลอกไปใส่ในโน้ตสลิป (เว้นว่าง = ไม่แสดงปุ่ม)", "slipCopy"]]),
        h("h3", { textContent: "ข้อความเด่น ๆ ในหน้าชำระเงิน (ไม่ต้องเป็นตัวเลขก็ได้)" }),
        s.payExtras.map((x) => h("div", { className: "box" }, field("หัวข้อเล็ก (ไม่ใส่ก็ได้)", x, "title", { maxLength: 40 }), field("ข้อความเด่น เช่น ชื่อ-ทรูมันนี่วอลเล็ต หรือเบอร์", x, "text", { rows: 2, maxLength: 200 }), danger("ลบ", () => { s.payExtras = s.payExtras.filter((y) => y !== x); done("ลบแล้ว"); }))),
        btn("+ เพิ่มข้อความเด่น", () => { s.payExtras.push({ id: uid(), title: "", text: "" }); render(); })),
      section("contact", "ช่องทางติดต่อ (ขึ้นต้น https://)", texts([["LINE ร้าน", "line"], ["Instagram", "ig"], ["X", "x"], ["Facebook", "facebook"], ["TikTok", "tiktok"]])),
      section("order", "ออเดอร์", field("ตัวอักษรนำหน้าเลขคำสั่งซื้อ", s, "prefix", { maxLength: 6 }), s.statuses.map((_, i) => field(`ชื่อสถานะที่ ${i + 1}`, s.statuses, i))),
      section("ship", "จัดส่ง", field("ค่าส่งต่อออเดอร์ (บาท)", s, "shipFee", { type: "number", min: 0 })),
      section("pages", "หน้าข้อมูลร้านและเมนูลัด", texts([["วิธีสั่งซื้อ", "howto", 6], ["คำถามที่พบบ่อย", "faq", 6], ["เงื่อนไขร้าน (เว้นว่าง = ไม่ต้องกดยอมรับ)", "terms", 6], ["ข้อความชวนต่ออายุ ({สินค้า} {เลข} {วันที่})", "renewText", 4]])),
      section("reply", "ตอบลูกค้าและสต็อก", field("ข้อความตอบลูกค้า (ใช้ {เลข} {ยอด} {สถานะ} ได้)", s, "replyText", { rows: 5 }), field("เตือนเมื่อสต็อกเหลือไม่เกิน", s, "lowStock", { type: "number", min: 0 })),
      section("backup", "สำรองและกู้คืนข้อมูล", h("p", { className: "mute", textContent: "ไฟล์สำรองมีข้อมูลลูกค้าและข้อความสินค้า เก็บไว้ให้ดี การกู้คืนจะนำกลับเฉพาะการตั้งค่า หมวดหมู่ สินค้า และไฮไลท์ ไม่แตะออเดอร์" }),
        btn("ดาวน์โหลดไฟล์สำรอง", backup, "ghost wide"), h("label", {}, "นำเข้าจากไฟล์สำรอง (ใช้ไฟล์จากเวอร์ชันทดลองได้)", h("input", { type: "file", accept: ".json,application/json", onchange: (e) => restore(e.target.files[0]) }))),
      section("safe", "เปลี่ยนรหัสผ่านร้าน", passwordForm()),
      btn("บันทึกการตั้งค่า", () => { s.name = s.name.trim() || "solene"; theme(); done(); }, "pill wide")];
  },
};

function deliveryFields(o) {
  o.mode ||= "manual"; o.content ||= "";
  const mode = h("select", { onchange: () => { o.mode = mode.value; render(); } },
    [["manual", "ร้านส่งเอง"], ["instant", "ลูกค้าเห็นทันทีที่กดยืนยัน"], ["paid", "ลูกค้าเห็นเมื่อร้านกดรับเงินแล้ว"]].map(([value, textContent]) => h("option", { value, textContent })));
  mode.value = o.mode;
  return h("div", {}, h("label", {}, "วิธีส่งสินค้า", mode),
    o.mode === "manual" ? null : [field("ข้อความที่ส่งให้ลูกค้า", o, "content", { rows: 5 }), check("ส่งคนละบรรทัด ไม่ซ้ำกัน (1 บรรทัด = 1 ชิ้น หมดแล้วขึ้นว่าหมด)", o, "unique")],
    o.mode === "instant" ? h("p", { className: "mute", textContent: "ระวัง: แบบนี้ลูกค้าเห็นสินค้าก่อนร้านตรวจสลิป" }) : null);
}
function productForm() {
  draft.badge ||= ""; draft.order ||= 0; draft.groups ||= []; draft.addons ||= [];
  const p = draft, exists = db.products.some((x) => x.id === p.id);
  const category = h("select", { onchange: (e) => (p.cat = e.target.value) }, cats().map((c) => h("option", { value: c.id, textContent: c.name })));
  category.value = p.cat;
  const files = h("input", { type: "file", accept: "image/*", multiple: true, onchange: async () => {
    for (const f of [...files.files].slice(0, 8 - p.images.length)) { try { p.images.push(await shrink(f, 700)); } catch { toast("บางรูปเปิดไม่ได้"); } }
    render();
  } });
  return h("div", { className: "card glass" }, btn("‹ ยกเลิก", () => { draft = null; render(); }),
    field("ชื่อสินค้า", p, "name", { maxLength: 80 }), h("label", {}, "หมวดหมู่", category),
    h("div", { className: "box" }, h("label", {}, "รูปสินค้า (หลายใบได้ สูงสุด 8)", files),
      h("div", { className: "grid" }, p.images.map((src, i) => h("div", { className: "center" }, h("img", { src, className: "pic", alt: "" }),
        btn(i === p.cover ? "★ รูปปก" : "ตั้งเป็นปก", () => { p.cover = i; render(); }),
        btn("ลบ", () => { p.images.splice(i, 1); if (i < p.cover) p.cover--; else if (i === p.cover) p.cover = 0; render(); }))))),
    field("ป้ายบนสินค้า", p, "badge", { maxLength: 20 }),
    h("div", { className: "box" }, field("ข้อมูลที่ต้องขอจากลูกค้าก่อนสั่ง เช่น อีเมล, UID เกม (เว้นว่าง = ไม่ขอ)", (p.ask ??= "", p), "ask", { maxLength: 80 }), check("บังคับกรอกถึงจะใส่ตะกร้าได้", (p.askRequired ??= true, p), "askRequired")), field("ลำดับในหมวด (เลขน้อยขึ้นก่อน)", p, "order", { type: "number", min: 0 }),
    field("รายละเอียดสินค้า (ยาวได้)", p, "desc", { rows: 8 }),
    h("h3", { textContent: "เรทราคา" }),
    p.options.map((o) => h("div", { className: "box" }, field("ชื่อตัวเลือก เช่น 30 วัน", o, "name"), field("รายละเอียดตัวเลือก", o, "detail"), field("ราคา (บาท)", o, "price", { type: "number", min: 0 }), field("ต้นทุนต่อชิ้น (บาท) · ลูกค้าไม่เห็น ใช้คิดกำไรในแท็บยอดขาย", (o.cost ??= "", o), "cost", { type: "number", min: 0 }), field("สต็อกคงเหลือ (เว้นว่าง = ไม่จำกัด)", (o.qty ??= "", o.days ??= 0, o), "qty", { type: "text", inputMode: "numeric" }), field("อายุการใช้งาน กี่วัน (0 = ไม่หมดอายุ)", o, "days", { type: "number", min: 0 }), check("ต้องจัดส่ง (คิดค่าส่งและขอที่อยู่)", o, "ship"), check("หมดชั่วคราว", o, "out"), deliveryFields(o),
      p.options.length > 1 ? btn("ลบเรทนี้", () => { p.options = p.options.filter((x) => x !== o); render(); }) : null)),
    btn("+ เพิ่มเรทราคา", () => { p.options.push(opt("", "", 0)); render(); }),
    h("h3", { textContent: "กลุ่มตัวเลือกให้ลูกค้ากดเลือก (เช่น อุปกรณ์: คอม / มือถือ, สี, ระยะเวลา)" }),
    p.groups.map((g) => h("div", { className: "box" }, field("ชื่อกลุ่ม เช่น อุปกรณ์", g, "title", { maxLength: 30 }), check("ลูกค้าต้องเลือก", (g.required ??= true, g), "required"),
      g.choices.map((x) => h("div", { className: "box" }, field("ชื่อตัวเลือก เช่น คอม", x, "name", { maxLength: 40 }), field("ราคาเพิ่ม (บาท) ใส่ 0 ถ้าราคาเท่าเดิม", (x.price ??= 0, x), "price", { type: "number", min: 0 }), field("ต้นทุนเพิ่ม (บาท) · ลูกค้าไม่เห็น", (x.cost ??= "", x), "cost", { type: "number", min: 0 }), check("หมด", x, "out"),
        g.choices.length > 1 ? btn("ลบตัวเลือกนี้", () => { g.choices = g.choices.filter((y) => y !== x); render(); }) : null)),
      btn("+ เพิ่มตัวเลือกในกลุ่ม", () => { g.choices.push({ id: uid(), name: "", price: 0, out: false }); render(); }),
      btn("ลบกลุ่มนี้", () => { p.groups = p.groups.filter((y) => y !== g); render(); }))),
    btn("+ เพิ่มกลุ่มตัวเลือก", () => { p.groups.push({ id: uid(), title: "", required: true, choices: [{ id: uid(), name: "", price: 0, out: false }, { id: uid(), name: "", price: 0, out: false }] }); render(); }),
    h("h3", { textContent: "ปุ่มเสริมที่ลูกค้ากดเพิ่มได้ (เช่น รับเคลม +10 บาท ไม่กด = ไม่มี)" }),
    p.addons.map((a) => h("div", { className: "box" }, field("ชื่อปุ่ม เช่น รับเคลม", a, "name", { maxLength: 40 }), field("รายละเอียดเล็ก ๆ (เช่น เคลมได้ภายใน 7 วัน)", (a.detail ??= "", a), "detail", { maxLength: 120 }), field("ราคาเพิ่ม (บาท)", (a.price ??= 0, a), "price", { type: "number", min: 0 }), field("ต้นทุนเพิ่ม (บาท) · ลูกค้าไม่เห็น", (a.cost ??= "", a), "cost", { type: "number", min: 0 }), check("หมด / ปิดไม่ให้เลือก", a, "out"),
      btn("ลบปุ่มนี้", () => { p.addons = p.addons.filter((y) => y !== a); render(); }))),
    btn("+ เพิ่มปุ่มเสริม", () => { p.addons.push({ id: uid(), name: "", detail: "", price: 0, out: false }); render(); }),
    check("แสดงในหน้าร้าน", p, "show"),
    btn("บันทึกสินค้า", () => {
      if (p.options.some((o) => o.mode !== "manual" && !o.content.trim() && !o.unique)) return toast("ใส่ข้อความที่จะส่งให้ลูกค้าก่อนน้า");
      p.createdAt ||= exists ? 0 : Date.now();
      p.options.forEach((o) => { o.qty = /^\d+$/.test(String(o.qty).trim()) ? String(o.qty).trim() : ""; });
      if (!p.name.trim() || !p.cat || p.options.some((o) => !o.name.trim())) return toast("ใส่ชื่อสินค้า หมวดหมู่ และชื่อทุกตัวเลือกก่อนน้า");
      p.groups.forEach((g) => (g.choices = g.choices.filter((x) => x.name.trim()))); p.groups = p.groups.filter((g) => g.title.trim() && g.choices.length);
      p.addons = p.addons.filter((a) => a.name.trim());
      const i = db.products.findIndex((x) => x.id === p.id);
      if (i >= 0) p.options.forEach((o) => {
        const before = draftOrig?.options.find((x) => x.id === o.id), now = db.products[i].options.find((x) => x.id === o.id);
        if (before && now) for (const k of ["qty", "content"]) if (o[k] === before[k]) o[k] = now[k];
      });
      i < 0 ? db.products.push(p) : (db.products[i] = p);
      draft = null; done();
    }, "pill wide"),
    exists ? danger("ลบสินค้านี้", () => { db.products = db.products.filter((x) => x.id !== p.id); draft = null; done("ลบแล้ว"); }) : null);
}

const FONTS = [["IBM Plex Sans Thai", 1], ["Mali", 1], ["Itim", 0], ["Sriracha", 0], ["Pattaya", 0], ["Charm", 1], ["Kodchasan", 1], ["Playpen Sans Thai", 1], ["Mitr", 1], ["Kanit", 1], ["Prompt", 1], ["Sarabun", 1], ["Niramit", 1], ["K2D", 1], ["Athiti", 1], ["Maitree", 1], ["Krub", 1], ["Bai Jamjuree", 1], ["Pridi", 1], ["Taviraj", 1], ["Noto Sans Thai Looped", 1]];
const fontsLoaded = new Set(["IBM Plex Sans Thai", "Mali", "Prompt", "Sarabun"]);
function loadFont(name) {
  const f = FONTS.find((x) => x[0] === name);
  if (!f || fontsLoaded.has(name)) return;
  fontsLoaded.add(name);
  document.head.append(h("link", { rel: "stylesheet", href: `https://fonts.googleapis.com/css2?family=${name.replaceAll(" ", "+")}${f[1] ? ":wght@400;700" : ""}&display=swap` }));
}
function theme() {
  loadFont(db.set.font);
  const s = db.set, set = (k, v) => document.documentElement.style.setProperty(k, v);
  set("--main", s.color); set("--bg", s.bg); set("--font", `'${s.font}'`); set("--round", s.round + "px");
}
function render() {
  const y = window.scrollY;
  if (!ready) return $("#view").replaceChildren(h("p", { className: "card glass center", textContent: loadError || "กำลังเปิดร้าน..." }));
  $("#view").replaceChildren(...[PAGES[page.name]()].flat(3).filter(Boolean));
  document.querySelectorAll("nav button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.go === page.name));
  window.scrollTo(0, y); updateMascot();
}
document.querySelectorAll("nav button").forEach((b) => (b.onclick = () => go(b.dataset.go)));
async function enterOwner() {
  if (!check_(await sb.rpc("is_admin"))) return false;
  isOwner = true;
  await loadShop(); await loadOwner();
  if (!published) await save();
  theme();
  ownerChannel ||= sb.channel("owner").on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (e) => {
    clearTimeout(ownerTimer);
    ownerTimer = setTimeout(async () => {
      if (!isOwner) return;
      try { await loadOrders(); if (!draft) await loadStock(); } catch { return; }
      if (e.eventType === "INSERT") toast("มีออเดอร์ใหม่ ♡");
      const typing = document.activeElement?.matches("input, textarea, select");
      if (page.name === "owner" && tab === "orders" && !typing) render();
    }, 400);
  }).subscribe();
  return true;
}
let ownerChannel = null, ownerTimer, shopTimer;
async function leaveOwner() {
  await queue;
  if (ownerChannel) sb.removeChannel(ownerChannel);
  ownerChannel = null;
  await sb.auth.signOut();
  location.reload();
}
async function start() {
  try {
    await loadShop();
    const { data: { session } } = await sb.auth.getSession();
    if (!(session && (await enterOwner()))) { await loadStock(); await loadReviews(); }
    ready = true;
  } catch (e) { loadError = "เปิดร้านไม่สำเร็จ ลองรีเฟรชอีกครั้ง (" + e.message + ")"; }
  if (ready && !isOwner) {
    try {
      const sp = JSON.parse(localStorage.getItem(KEY + "-page") || "null");
      if (sp && !["owner", "home"].includes(sp.name)) {
        if (sp.name === "done" && lastOrder && lastOrder.no === sp.no) db.orders.unshift(lastOrder);
        if (valid(sp)) page = sp;
      }
    } catch {}
  }
  theme(); badge(); render();
  try { history.replaceState(page, ""); } catch {}
  sb.channel("shop").on("postgres_changes", { event: "*", schema: "public", table: "shop" }, () => {
    clearTimeout(shopTimer);
    shopTimer = setTimeout(async () => {
      if (isOwner) return;
      try { await loadShop(); await loadStock(); } catch { return; }
      theme();
      if (page.name === "home") render();
    }, 400);
  }).subscribe();
}
// กลับมาที่แอปแล้วอัปเดตสถานะออเดอร์
document.addEventListener("visibilitychange", async () => {
  if (document.hidden || !ready || isOwner) return;
  try { await loadStock(); await loadReviews(); } catch { return; }
  if (page.name === "reviews") render();
});
theme(); badge(); render(); start();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
