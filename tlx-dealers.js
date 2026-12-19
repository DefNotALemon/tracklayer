// Tracklayer — sled dealerships (Lemon, 19 Dec 2026: "rebuild the garage system: new sled dealerships, every other
// snowmobile you buy comes preowned from the marketplace, the garage is only for customization and swapping between
// your sleds").
//
// Two showrooms sell NEW sleds, and only the current models (DEALERS below):
//   Nordkinn Motor   Kjøllefjord, a high-street house ~55 m from the quay: the Apex 800 and the Matriarch 850T
//   Arktis Elsled    out in a village (Mehamn if it stands, else the biggest village with doors): the Aurora E
// Every older model (Woodsman to Trekker) only comes used, from private sellers on Bytteboden (tracklayer.js MKT_*,
// which now keeps a used sled or two on the board). The garage (Nordkinn Skuter & Service) sells no sleds at all: its
// "My sleds" tab swaps between the ones you own.
//
// A showroom is a walk-in room (api.intAdd, the Sport & Vinter template in tlx-gear.js) with its sleds on plinths under
// the lights (api.sledCopy: the real models, factory fresh), a price stand beside each, and the sales counter at the back.
// At the counter or beside a sled the use control (E / pad L3 / tap SLEDS) opens the dealer's panel (api.shop with this
// dealer's store id: icefish.js's shop panel in the dealer's colours). A new sled still wants its delivery count (the
// dealer's finance checks your record). Buying one hands it over where your sled stands (api.sleds.own: full condition,
// no wear), and the one you rode goes back to the garage's list. Each dealer has a pin on the Map app.
//
// SAVED under x.sys.dealers: { seen: { motor: 1 } } (first visit's toast only); the sleds themselves live in GS.own.
// window.TLXDL: dealerOf(sledId) -> { id, name, town } | null, list(), buy(dealerId, sledId), at(), the built shops.
// Test: scenarios/x20_dealers.mjs.
(() => {
"use strict";
const DEALERS = [
  { id: "motor", name: "Nordkinn Motor", tag: "snøscooter · salg · service", sleds: ["apex", "matriarch"], where: "town", r: 55,
    sign: { bg: "#7a1414", ink: "#f6efe2", rule: "#e9c46a" }, col: 0xd8452f, jig: [70, -70],
    blurb: "The petrol showroom: rider-forward chassis and the factory turbo, under strip lights and a smell of new plastic.",
    hello: "strip lights, new plastic and the factory turbo" },
  { id: "elsled", name: "Arktis Elsled", tag: "elektriske snøscootere", sleds: ["aurora"], where: "village", pref: "mehamn",
    sign: { bg: "#123a3f", ink: "#e9fbf6", rule: "#5fe0c0" }, col: 0x3fc7a6, jig: [-70, -70],
    blurb: "Battery sleds only. A charger on the wall, a coffee machine and no smell of anything at all.",
    hello: "battery sleds only, and no smell of anything at all" }
];
const ROOM = { hx: 4.8, hz: 3.6, h: 3.0, doorX: -3.2 };
const COUNTER = { x: -2.4, z: 2.75, w: 2.2 };
// where the sleds stand in the room, by how many the dealer has (x, z, yaw: nose angled towards the door)
const SPOTS = { 1: [[1.2, 0.2, -2.55]], 2: [[-0.4, 0.3, -2.6], [2.9, 0.3, -2.6]] };
const SH = {};          // dealer id -> { D (door pick), b (beacon), town, sign }
let api = null;
const S = () => TLX.state("dealers");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const cash$ = n => api && api.fmtCash ? api.fmtCash(n) : "$" + Math.round(n);
const sledOf = id => api.sleds.SLEDS.find(s => s.id === id);
const built = () => DEALERS.filter(d => SH[d.id] && SH[d.id].b);

function dealerOf(sledId) {
  const d = DEALERS.find(q => q.sleds.includes(sledId)); if (!d) return null;
  const h = SH[d.id];
  return { id: d.id, name: d.name, town: h && h.town ? h.town : d.where === "town" ? "Kjøllefjord" : "Mehamn", built: !!(h && h.b) };
}
function list() { return DEALERS.map(d => Object.assign({ sleds: d.sleds.slice() }, dealerOf(d.sleds[0]))); }

// ---- buying ----
function whyNot(d, s) {
  const K = api.sleds;
  if (K.owns(s.id)) return "owned";
  if (K.delivered() < s.need) return "need";
  if (api.GS.cash < s.cost) return "cash";
  return "";
}
function buy(dealerId, sledId) {
  const d = DEALERS.find(q => q.id === dealerId), s = sledOf(sledId); if (!d || !s || !d.sleds.includes(sledId)) return false;
  const K = api.sleds, G = api.GS, w = whyNot(d, s);
  if (w === "owned") { api.toast(`You already own a ${s.name}. Swap to it in the garage's My sleds tab.`, "warn"); return false; }
  if (w === "need") { api.toast(`${d.name} finances the ${s.name} for proven couriers: ${s.need} deliveries. You have ${K.delivered()}.`, "warn"); return false; }
  if (w === "cash") { api.toast(`A new ${s.name} is ${cash$(s.cost)}. You have ${cash$(G.cash)}.`, "warn"); return false; }
  const old = K.cur();
  G.cash -= s.cost; K.own(s.id, { fresh: true });
  api.toast(`Signed for a new ${s.name}, ${cash$(s.cost)}. ${d.name} swaps it in where your ${old.name} stands, full tank, and runs the ${old.name} back to the garage on their trailer: it stays in your My sleds list.`, "good");
  if (api.ui && api.ui.ping) api.ui.ping("good");
  return true;
}

// ---- the panel at the counter (icefish.js's shop, this dealer's store) ----
const pct = v => Math.round(v * 100) + "%";
const tab = d => ({
  id: "dl_" + d.id, label: "New sleds", stores: [d.id],
  note: `${d.blurb} New sleds come at full condition with nothing on the clock. Every older model only comes used, from private sellers on Bytteboden (the tablet).`,
  render(cash) {
    const K = api.sleds;
    return d.sleds.map(id => {
      const s = sledOf(id); if (!s) return "";
      const w = whyNot(d, s), st = K.statsOf(s), on = w === "owned";
      const lbl = on ? "In your garage" : w === "need" ? `${s.need} deliveries first · you have ${K.delivered()}` : w === "cash" ? `${cash$(s.cost)} · not enough cash` : `Buy new · ${cash$(s.cost)}`;
      const chips = [`<span class="ifchip">${pct(st.pwr)} power</span>`, `<span class="ifchip">${s.fuel} L${s.plug ? " battery" : ""}</span>`,
        `<span class="ifchip${st.floats ? " ok" : ""}">${st.floats ? "floats in powder" : "ploughs in powder"}</span>`];
      if (on) chips.push(`<span class="ifchip ok">Owned</span>`);
      else if (w === "need") chips.push(`<span class="ifchip bad">${s.need} deliveries</span>`);
      return `<div class="ifit${on ? " on" : ""}" data-dlsled="${s.id}"><div class="ifhd"><span class="ifnm">${esc(s.name)}</span><span class="ifpr">${cash$(s.cost)}</span></div>
        <span class="ifloc">${esc(s.year)} · ${esc(s.era)}</span><p class="ifnote">${esc(s.blurb)}${s.perk ? `<br><span style="color:#9fd8a8">${esc(s.perk)}</span>` : ""}</p>
        <div class="ifchips">${chips.join("")}</div>
        <button type="button" data-dlbuy="${s.id}" ${w ? "disabled" : ""}>${lbl}</button></div>`;
    }).join("");
  },
  bind(root, rerender) { root.querySelectorAll("button[data-dlbuy]").forEach(b => b.onclick = () => { if (buy(d.id, b.dataset.dlbuy)) rerender(); }); }
});

// ---- where each showroom is ----
function pickDoor(cx, cz, maxR, targetR, avoid) {
  const W = api.world, fs = api.fishSites && api.fishSites.shop;
  let best = null, bs = 1e9;
  for (const D of W.doors || []) {
    const r = Math.hypot(D.x - cx, D.z - cz); if (r > maxR) continue;
    const dx = D.x + D.nx * D.d / 2, dz = D.z + D.nz * D.d / 2, bx = dx + D.nx * 1.25, bz = dz + D.nz * 1.25;
    if (fs && Math.hypot(bx - fs.x, bz - fs.z) < 14) continue;                    // not where Fisk & Friluft's E would win
    if (W.isSea(bx, bz) || W.isWater(bx, bz)) continue;
    if (api.INT.beacons.some(b => Math.hypot(b.x - bx, b.z - bz) < 12)) continue;  // Sport & Vinter, the gun shop, a flat...
    if (avoid.some(p => Math.hypot(p.x - bx, p.z - bz) < 18)) continue;
    const g = W.garage && W.garage(); if (g && g.x !== undefined && Math.hypot(g.x - bx, g.z - bz) < 20) continue;
    const sc = Math.abs(r - targetR);
    if (sc < bs) { bs = sc; best = { D, dx, dz, bx, bz, ry: Math.atan2(D.nx, D.nz) }; }
  }
  return best;
}
function villageFor(d) {
  const W = api.world, vs = (W.SITES || []).filter(s => s.kind === "village" && s.x !== undefined);
  const doorsNear = s => (W.doors || []).filter(D => Math.hypot(D.x - s.x, D.z - s.z) < 130).length;
  const pref = vs.find(s => s.id === d.pref && doorsNear(s) >= 2);
  if (pref) return pref;
  return vs.map(s => ({ s, n: doorsNear(s) })).filter(q => q.n >= 2).sort((a, b) => b.n - a.n).map(q => q.s)[0] || null;
}
function signTex(d) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d");
  g.fillStyle = d.sign.bg; g.fillRect(0, 0, 512, 128); g.strokeStyle = d.sign.rule; g.lineWidth = 8; g.strokeRect(10, 10, 492, 108);
  g.fillStyle = d.sign.ink; g.textAlign = "center"; g.textBaseline = "middle";
  const fit = (txt, px, y, maxW, bold) => { let f = px; do { g.font = `${bold ? "bold " : ""}${f}px Georgia, serif`; f -= 2; } while (g.measureText(txt).width > maxW && f > 10); g.fillText(txt, 256, y); };
  fit(d.name.toUpperCase(), 54, 56, 450, true); fit(d.tag, 22, 100, 440, false);
  const t = new api.THREE.CanvasTexture(c); t.encoding = api.THREE.sRGBEncoding; return t;
}
// on the wall over the door (town houses have no porch roof there), and a pylon out front by the ring either way, so a
// porch or a deep eave never hides who's inside
function buildSign(d, p) {
  const T = api.THREE, W = api.world, y = W.groundAt(p.D.x, p.D.z), mat = new T.MeshLambertMaterial({ map: signTex(d), side: T.DoubleSide });
  let wall = null;
  if (d.where === "town") { wall = new T.Mesh(new T.PlaneGeometry(1.9, 0.48), mat); wall.position.set(p.dx + p.D.nx * 0.12, y + 2.4, p.dz + p.D.nz * 0.12); wall.rotation.y = p.ry; api.scene.add(wall); }
  // the pylon: two steel posts and the board, 2.4 m to the side of the ring, turned a little toward the street
  const sx = Math.cos(p.ry), sz = -Math.sin(p.ry), side = d.where === "town" ? -1 : 1;
  const px = p.bx + sx * 2.6 * side + p.D.nx * 1.2, pz = p.bz + sz * 2.6 * side + p.D.nz * 1.2, gy = W.groundAt(px, pz);
  const g = new T.Group(); g.position.set(px, gy, pz); g.rotation.y = p.ry + side * 0.35; api.scene.add(g);
  const steel = api.mesh.std(0x4a4f57, 0.5, 0.6);
  for (const s of [-0.85, 0.85]) api.mesh.box(0.08, 3.0, 0.08, steel, s, 1.5, 0, 0, 0, 0, g);
  const bd = new T.Mesh(new T.PlaneGeometry(2.0, 0.5), mat); bd.position.set(0, 2.65, 0.05); g.add(bd);
  api.mesh.box(2.08, 0.58, 0.06, steel, 0, 2.65, 0, 0, 0, 0, g);
  if (api.world.addOb) for (const s of [-0.85, 0.85]) { const c = Math.cos(g.rotation.y), sn = Math.sin(g.rotation.y); api.world.addOb({ x: px + c * s, z: pz - sn * s, r: 0.12, top: 1e9, post: true }); }
  return { wall, pylon: g, position: (wall || bd).getWorldPosition(new T.Vector3()) };
}
// the price stand beside a sled: name, year and the price, on a little easel
function standTex(d, s) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 192; const g = c.getContext("2d");
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 256, 192); g.fillStyle = d.sign.bg; g.fillRect(0, 0, 256, 40);
  g.fillStyle = d.sign.ink; g.font = "bold 22px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(d.name.toUpperCase(), 128, 21);
  g.fillStyle = "#1b1d22"; g.font = "bold 30px Georgia, serif"; g.fillText(s.name, 128, 78);
  g.font = "20px Georgia, serif"; g.fillStyle = "#4a4d55"; g.fillText(`${s.year} · NEW`, 128, 110);
  g.font = "bold 40px Georgia, serif"; g.fillStyle = "#7a1414"; g.fillText(cash$(s.cost), 128, 156);
  const t = new api.THREE.CanvasTexture(c); t.encoding = api.THREE.sRGBEncoding; return t;
}

// ---- the showroom ----
function buildRoom(d) {
  return (R, K) => {
    const IM = K.IM, box = api.mesh.box, cyl = api.mesh.cyl, std = api.mesh.std, T = api.THREE;
    R.hx = ROOM.hx; R.hz = ROOM.hz; R.h = ROOM.h;
    K.shell(R, { plaster: true, doorX: ROOM.doorX, insul: true, wins: [["z", -ROOM.hx - 0.08, 1.6, 1.6, 0.7, 2.1], ["z", ROOM.hx + 0.08, -1.2, 2.4, 0.5, 2.3]] });
    // a pale showroom floor laid over the boards, and a dark rubber mat from the door
    box(2 * ROOM.hx - 0.1, 0.02, 2 * ROOM.hz - 0.1, std(0xd9dadc, 0.5, 0), 0, 0.01, 0, 0, 0, 0, R.g);
    box(1.3, 0.025, 2.2, std(0x24272c, 1, 0), ROOM.doorX, 0.02, -ROOM.hz + 1.15, 0, 0, 0, R.g);
    K.counter(R, COUNTER.x, COUNTER.z, COUNTER.w, 0);
    cyl(0.035, 0.035, 0.08, IM.brass, COUNTER.x + 0.7, 0.99, COUNTER.z - 0.1, 0, 0, 0, R.g, 10);
    box(0.36, 0.26, 0.04, std(0x1b1d22, 0.5, 0.2), COUNTER.x - 0.4, 1.08, COUNTER.z + 0.05, -0.25, 0, 0, R.g);     // the till screen
    // a brochure rack and two chairs by the window; helmets and jackets on the back wall
    K.shelf(R, 1.4, ROOM.hz - 0.25, 2.2, 0);
    const hc = [0xd8452f, 0x1b1d22, 0xeef1f4, d.sign.rule === "#5fe0c0" ? 0x3fc7a6 : 0xe9c46a];
    for (let i = 0; i < 4; i++) { const g = new T.Mesh(new T.SphereGeometry(0.15, 14, 10), std(hc[i], 0.35, 0.1)); g.position.set(0.7 + i * 0.45, 1.98, ROOM.hz - 0.25); R.g.add(g); }
    K.chair(R, -3.9, -1.0, Math.PI / 2); K.chair(R, -3.9, -0.2, Math.PI / 2);
    K.hooks(R, 3.6, ROOM.hz - 0.08, Math.PI, 3, true);
    // the sleds, each on a low turntable plinth with its price stand
    const spots = SPOTS[Math.min(2, d.sleds.length)];
    d.sleds.slice(0, spots.length).forEach((id, i) => {
      const [x, z, ry] = spots[i], s = sledOf(id); if (!s) return;
      cyl(1.85, 1.9, 0.12, std(0x2a2d33, 0.4, 0.3), x, 0.06, z, 0, 0, 0, R.g, 40);
      cyl(1.88, 1.88, 0.02, std(0xb8bcc4, 0.25, 0.8), x, 0.125, z, 0, 0, 0, R.g, 40);
      try {
        const g = api.sledShowpiece ? api.sledShowpiece(id, 0.3) : api.sledCopy(id, s.livery || {}).g;
        g.scale.setScalar(0.9); g.position.set(x, 0.13, z); g.rotation.set(0, ry, 0); R.g.add(g);
      } catch (e) { console.error("TLX dealers: sled copy", id, e); box(1.1, 0.9, 2.8, std(0x888888, 0.6, 0), x, 0.58, z, 0, ry, 0, R.g); }
      K.col(R, x, z, 1.5, 3.3, ry, 1.4);
      // the stand: a post and an angled card
      const fx = Math.sin(ry), fz = Math.cos(ry), sx = x + fx * 1.3 + fz * 0.95, sz = z + fz * 1.3 - fx * 0.95;   // beside its nose, on the right as you face it
      K.col(R, sx, sz, 0.3, 0.3, 0, 1.2);
      box(0.05, 1.0, 0.05, IM.steel, sx, 0.5, sz, 0, 0, 0, R.g);
      const card = new T.Mesh(new T.PlaneGeometry(0.56, 0.42), new T.MeshLambertMaterial({ map: standTex(d, s) }));
      card.rotation.order = "YXZ"; card.rotation.set(-0.3, Math.PI + 0.3, 0); card.position.set(sx, 1.12, sz - 0.03); R.g.add(card);   // faces the door
      d._spots = d._spots || []; d._spots[i] = { x, z };
    });
    if (d.sleds.every(id => (sledOf(id) || {}).plug)) {              // a charging post on the right wall, its cable coiled on a hook
      box(0.36, 0.6, 0.14, std(0xe9eef0, 0.4, 0.1), ROOM.hx - 0.1, 1.3, 1.6, 0, 0, 0, R.g);
      box(0.2, 0.08, 0.02, std(0x3fc7a6, 0.3, 0, 0), ROOM.hx - 0.18, 1.48, 1.6, 0, Math.PI / 2, 0, R.g);
      const ring = new T.Mesh(new T.TorusGeometry(0.16, 0.025, 8, 24), std(0x1b1d22, 0.6, 0)); ring.position.set(ROOM.hx - 0.22, 1.0, 1.6); ring.rotation.y = Math.PI / 2; R.g.add(ring);
    }
    // bright strip lights over the floor
    K.lamp(R, -0.4, 0.3, "pendant", 2.6); K.lamp(R, 2.9, 0.3, "pendant", 2.6); K.lamp(R, COUNTER.x, COUNTER.z - 0.5, "pendant", 2.6); K.lamp(R, ROOM.doorX, -2.2, "pendant", 2.6);
  };
}
// standing at the counter, or beside a sled on display
function spotHere() {
  const I = api.INT; if (!I.on || !I.cab) return null;
  const d = DEALERS.find(q => q.id === I.cab.id); if (!d) return null;
  if (Math.abs(I.px - COUNTER.x) < COUNTER.w / 2 + 0.4 && I.pz > COUNTER.z - 1.5 && I.pz < COUNTER.z) return { d, what: "counter" };
  for (const p of d._spots || []) if (p && Math.hypot(I.px - p.x, I.pz - p.z) < 2.6) return { d, what: "sled" };
  return null;
}
function buildShop(d, avoid) {
  if (SH[d.id] && SH[d.id].b) return;
  const W = api.world; let p = null, town = "";
  if (d.where === "town") { if (!W.depot) return; p = pickDoor(W.depot.x, W.depot.z, (api.townR || 108) + 20, d.r, avoid); town = api.world.id === "nordkinn" || !api.world.id ? "Kjøllefjord" : String(W.depot.name || "town").replace(/ quay$/i, ""); }
  else { const v = villageFor(d); if (!v) return; p = pickDoor(v.x, v.z, 130, 25, avoid); town = v.name; }
  if (!p) return;
  const sign = buildSign(d, p);
  const b = api.intAdd({ id: d.id, name: d.name, x: p.bx, z: p.bz, ry: p.ry, jig: d.jig, col: d.col, door: d.name + "'s door", build: buildRoom(d),
    hint: () => { const h = spotHere(); return h ? `${api.keyHint("use", "look at the new sleds")} · walk into the doorway to go out` : `${d.name}: new sleds on the floor, the counter's at the back · walk into the doorway to go out`; },
    enter: () => {
      const s = S(); const first = s && !s.seen[d.id]; if (s) { s.seen[d.id] = 1; api.save(); }
      api.toast(first ? `${d.name}: new sleds under the lights, ${d.hello}. Walk up to one, or the counter, to see the prices.` : `${d.name}. The sleds are on the floor, the counter's at the back.`);
    } });
  SH[d.id] = { D: p, b, town, sign, x: p.bx, z: p.bz };
  avoid.push({ x: p.bx, z: p.bz });
}
const PROV = {
  use() {
    const h = spotHere(); if (!h || (api.shopOpen && api.shopOpen())) return null;
    return { label: "SLEDS", hint: () => `${api.keyHint("use", "look at the new sleds")} · walk into the doorway to go out`, act: () => api.shop(h.d.id) };
  },
  digging: () => false
};

TLX.register({
  id: "dealers", v: 1,
  state0: () => ({ seen: {} }),
  migrate(st) { return st; },
  init(a) {
    api = a; const s = S(); if (s && (!s.seen || typeof s.seen !== "object")) s.seen = {};
    if (!api.sleds || !api.intAdd || !api.world.doors) return;
    const avoid = [];
    for (const d of DEALERS) { try { buildShop(d, avoid); } catch (e) { console.error("TLX dealers", d.id, e); } }
    if (api.footx && !api.footx.includes(PROV)) api.footx.push(PROV);
    if (api.TABLET && api.TABLET.addLayer) api.TABLET.addLayer("marks", () => built().map(d => ({ x: SH[d.id].x, z: SH[d.id].z, name: d.name.toUpperCase() + " · NEW SLEDS", glyph: "S", col: d.sign.rule })));
  }
});
TLX.shopTabs = (TLX.shopTabs || []).concat(DEALERS.map(tab));
TLX.stores = Object.assign(TLX.stores || {}, Object.fromEntries(DEALERS.map(d => [d.id, { eyebrow: `${esc(d.name)} · new sleds`, title: d.sleds.length > 1 ? "This year's sleds" : "Battery sleds",
  foot: "A new sled is handed over where your sled stands; the one you rode goes back to the garage, and you swap between them in its My sleds tab. Used and older models: Bytteboden." }])));
window.TLXDL = { DEALERS, dealerOf, list, buy, whyNot: (dId, sId) => whyNot(DEALERS.find(q => q.id === dId), sledOf(sId)), shops: SH, spotHere, ROOM, COUNTER };
})();
