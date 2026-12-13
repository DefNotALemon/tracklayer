// Tracklayer — the ferry as a passenger (G4 milestone 14, loop/EXPANSION.md slice 14.5a). Option `ferrypax` (on).
//
// The coastal ferry that brings Kjøllefjord its freight also takes passengers one port up the coast: MEHAMN, on the
// Barents side, 3.4 km over the fell by sled and a different sea from the one your skiff floats on. This file reads
// the game's own timetable (api.steamer: her two calls a day at Kjøllefjord, with the weather's delays and
// cancellations already in them) and adds nothing to it:
//   NORTHBOUND  boards at the Kjøllefjord pier while she lies alongside (08:15-09:30), at Mehamn PAX.north h after she sails.
//   SOUTHBOUND  calls at Mehamn PAX.south h before she is due at Kjøllefjord, boards there for PAX.call h, and lands you
//               on the Kjøllefjord pier as she comes alongside (19:45).
// A delayed call shifts all of it; a cancelled call does not sail. The southbound out of Kjøllefjord and the
// northbound out of Mehamn leave the map: no passage.
//
// BOARDING is on foot with the use control (keyboard, pad L3, the touch button: an api.footx provider) at the
// boarding sign on the pier, or at the waiting shelter on Mehamn's landing (built here: the low shore at the foot of
// the village, with a plowed lane down to it and a pin on the Map). The first press says what it will cost and when
// you get there; a second press inside PAX.arm seconds goes aboard. Fare PAX.fare; your sled goes as deck cargo for
// PAX.sled more if it is the machine you are on and stands within PAX.sledR of the sign (anything towed behind it and
// what is strapped on come with it). Since 14.5a2c1 the truck you came in ships the same way, by its size (cargoOf). A boat stays behind. The passage is a fade: the clock runs on to her
// arrival (in steps of PAX.step h, so the roads, the mail and the weather see hours pass, not a night's sleep), you
// stand at the other port with the sled beside you, and the fare is taken on arrival. A foot passenger at Mehamn is
// never refused for want of cash (the purser takes what you have): nobody is stranded on the far coast.
//
// Saved: x.sys.ferry { n } (passages made). Off = no prompt, no shelter, no pin (the plowed lane stays).
//
// Since 14.5a2a the ship is SEEN at Mehamn: a timber pier off the landing and the steamer herself alongside it during
// her calls there (block comment "the ship at Mehamn" below). Since 14.5a2b you go aboard by her GANGWAY at both ports
// (block comment "the gangway"): walking up it to her door is going aboard, a passage ends at the top of the other
// port's, and the sign's use control only tells the times and the fare. A port with no gangway boards from the sign.
(() => {
"use strict";
if (!window.TLX || !TLX.register) return;
const PAX = { fare: 35, sled: 45, truck: 90, lorry: 160, north: 1.75, south: 2.0, call: 0.75, reach: 4.5, sledR: 40, arm: 8, step: 1, stepMs: 130, darkMs: 600 };
let api = null, T = null, Q = null, M = null, FADE = null, ARM = null, PASS = null, PINNED = false;
const S = () => TLX.state("ferry") || {};
const on = () => !!(api && Q && M && TLX.on("ferrypax"));
const ports = () => [Q, M];
const other = p => p === Q ? M : Q;
const cash = n => api.fmtCash(n);

// every sailing a passenger could take from `port` that hasn't gone yet, soonest first
function sailings(port, H) {
  const out = [];
  for (const c of api.steamer.calls(H - 4, H + 60, true)) {
    if (c.dir !== port.dir) continue;
    const s = port === Q ? { open: c.arr, dep: c.dep, arr: c.dep + PAX.north } : { open: c.arr - PAX.south - PAX.call, dep: c.arr - PAX.south, arr: c.arr };
    s.c = c; s.cancelled = c.state === "cancelled"; s.delay = c.state === "delayed" ? c.delay : 0;
    if (s.dep > H) out.push(s);
  }
  return out.sort((a, b) => a.dep - b.dep);
}
function status(port, H = api.GS.hour) {
  const all = sailings(port, H), live = all.filter(s => !s.cancelled);
  const now = live.find(s => H >= s.open && H < s.dep) || null;
  return { now, next: now || live[0] || null, cancelled: all[0] && all[0].cancelled ? all[0] : null };
}
/* What goes on deck with you (14.5a2c1): the machine in hand, parked within PAX.sledR of the sign. That is the sled
   (when no truck or boat is your machine) or the TRUCK you came in: on foot the nearest machine you own is the one in
   hand, so the truck beside the sign is it. A truck pays by its size (PAX.truck; a freight-licence chassis PAX.lorry)
   and must stand alone: a rig on its ball, the sled trailer or a semitrailer keeps it ashore (`why` says so, and the
   quote tells you); a blade bolted to it rides with it. A boat never ships. Returns null, or
   { kind: "sled" | "truck", name, fee, why ("" = she takes it), uid, def }. */
function cargoOf(port) {
  const P = api.P, near = !api.BOG.on && Math.hypot(P.x - port.x, P.z - port.z) < PAX.sledR;
  if (!api.veh.cur) return near ? { kind: "sled", name: "sled", fee: PAX.sled, why: "" } : null;
  const V = window.TLXV, s = V && V.state && V.state(), uid = s ? s.cur : null, tp = uid != null && V.pose ? V.pose(uid) : null;
  if (!tp || !tp.def) return null;                                              // a boat: she stays on her own sea
  const d = tp.def, c = { kind: "truck", name: d.kind || "truck", fee: d.lic === "freight" ? PAX.lorry : PAX.truck, why: "", uid, def: d };
  if (!near) { c.why = `bring it within ${PAX.sledR} m of the sign to ship it`; return c; }
  const h = V.haul && V.haul(), xl = V.loadOf ? V.loadOf(uid) : null;
  if (V.rigOn && V.rigOn() === uid) c.why = "unhitch what is on its ball to ship it";
  else if (h && h.on === uid) c.why = "unhitch the sled trailer to ship it";
  else if (xl && xl.kg > 0 && !xl.own) c.why = "uncouple the trailer to ship it";
  return c;
}
function fareOf(port) { const c = cargoOf(port), cargo = c && !c.why ? c : null; return { sled: !!cargo, cargo, stays: c && c.why ? c : null, fare: PAX.fare + (cargo ? cargo.fee : 0) }; }
const idle = () => { const F = api.FOOT; return !PASS && F.on && !api.MNT.on && !api.DMT.on && !(api.INT && api.INT.on) && !(api.tablet && api.tablet()) && !(api.shopOpen && api.shopOpen()) && !api.HELP.on && !api.busy() && !api.GS.dead; };
function portAt(x, z) { return ports().find(p => Math.hypot(x - p.x, z - p.z) < PAX.reach) || null; }
// why you can't go aboard just now ("" = you can)
function block(port) {
  const GS = api.GS, st = status(port);
  if (!on()) return "No passengers.";
  if (!idle()) return "Not just now.";
  if (!st.now) return timetable(port);
  const f = fareOf(port);
  if (GS.cash < f.fare && !(port === M && !f.sled)) return f.sled && GS.cash >= PAX.fare
    ? `With the ${f.cargo.name} it is ${cash(f.fare)} and you have ${cash(GS.cash)}. On foot it is ${cash(PAX.fare)}: leave the ${f.cargo.name} more than ${PAX.sledR} m from the sign and it stays here.`
    : `The fare is ${cash(f.fare)}. You have ${cash(GS.cash)}.`;
  return "";
}
function timetable(port) {
  const st = status(port), d = other(port).name, t = api.fmtTime;
  const can = st.cancelled ? ` The ${port.dir} due to sail ${t(st.cancelled.dep)} is cancelled for weather.` : "";
  if (st.now) return `The ${port.dir} ferry for ${d} is boarding: she sails ${t(st.now.dep)}, ${d} about ${t(st.now.arr)}.`;
  if (!st.next) return `No ferry for ${d} on the board.${can}`;
  return `Next ferry for ${d}: the ${port.dir} boards here from ${t(st.next.open)} and sails ${t(st.next.dep)}${st.next.delay ? " (running " + st.next.delay + " h late)" : ""}, ${d} about ${t(st.next.arr)}. ${cash(PAX.fare)} on foot, ${cash(PAX.fare + PAX.sled)} with a sled on deck, ${cash(PAX.fare + PAX.truck)} with a pickup, ${cash(PAX.fare + PAX.lorry)} with a lorry.${can}`;
}
/* The Calendar and the Weather app (14.5a2c2): the game's ferry list is Kjøllefjord's own, and through api.ferryx
   each call's row there gains when she is at Mehamn. A NORTHBOUND call is at Mehamn PAX.north h after she sails
   ("Mehamn about 11:15"); a SOUTHBOUND one boards there before she comes here ("boards at Mehamn 17:00–17:45").
   The call handed over already carries its delay (both times move with it); the caller strikes a cancelled one.
   With no call (null) it is the one sentence under the list. Option off or no second port: "" (the list as before). */
function callNote(c) {
  if (!on()) return "";
  const t = api.fmtTime, m = M.name;
  if (!c) return `She takes passengers to ${m} and back: the northbound lands you there, the southbound boards there before she comes here. ${cash(PAX.fare)} on foot; the sign on the pier has the fares.`;
  if (c.dir === Q.dir) return `${m} about ${t(c.dep + PAX.north)}`;
  if (c.dir === M.dir) return `boards at ${m} ${t(c.arr - PAX.south - PAX.call)}–${t(c.arr - PAX.south)}`;
  return "";
}
function press(port) {
  const why = block(port); if (why) { api.toast(why, status(port).now ? "warn" : "info"); ARM = null; return false; }
  const now = performance.now(), walk = gangOut(port);                          // her gangway is out: the sign quotes, your feet do the rest
  if (!walk && ARM && ARM.port === port && now < ARM.until) { ARM = null; return board(port); }
  const st = status(port), f = fareOf(port), d = other(port).name, t = api.fmtTime;
  ARM = walk ? null : { port, until: now + PAX.arm * 1000 };
  api.toast(`${port.dir[0].toUpperCase() + port.dir.slice(1)} ferry: sails ${t(st.now.dep)}, ${d} about ${t(st.now.arr)}. ${f.cargo ? `${cash(PAX.fare)} for you and ${cash(f.cargo.fee)} for the ${f.cargo.name} on deck: ${cash(f.fare)}` : `${cash(f.fare)} on foot${f.stays ? `; the ${f.stays.name} stays here (${f.stays.why}, ${cash(f.stays.fee)})` : api.veh.cur ? "; what you came in stays here" : "; your sled stays here (bring it within " + PAX.sledR + " m of the sign to ship it)"}`}, paid on arrival. ${walk ? "Walk up the gangway to go aboard." : api.btn("use") + " again to go aboard."}`, "info");
  return true;
}
function fadeEl() {
  if (!FADE) { FADE = document.createElement("div"); FADE.id = "tlxfFade"; FADE.style.cssText = "position:fixed;inset:0;z-index:5;background:#05070a;opacity:0;pointer-events:none;transition:opacity .5s linear"; document.body.appendChild(FADE); }
  return FADE;
}
function board(port) {
  const why = block(port); if (why) { api.toast(why, "warn"); return false; }
  const st = status(port), f = fareOf(port);
  PASS = { from: port, to: other(port), arr: st.now.arr, dep: st.now.dep, sled: f.sled, cargo: f.cargo, fare: f.fare, t: performance.now(), last: 0, x: api.FOOT.x, z: api.FOOT.z };   // x, z: where you went aboard (the gangway's head, or the sign)
  api.FOOT.sp = 0; if (api.TABLET.close) api.TABLET.close();
  fadeEl().style.opacity = "1";
  return true;
}
function endPass() { PASS = null; setTimeout(() => { if (FADE && !PASS) FADE.style.opacity = "0"; }, 450); }
// a clear place for the sled within a few metres of the walker
function sledSpot(p) {
  const W = api.world;
  for (const r of [3.2, 4.4, 5.6]) for (let i = 0; i < 12; i++) {
    const a = p.yaw + Math.PI / 2 + i * Math.PI / 6, x = p.x + Math.cos(a) * r, z = p.z - Math.sin(a) * r;
    if (W.obNear(x, z, 1.4) || W.isWater(x, z) || W.isSea(x, z) || W.slopeAt(x, z, 2) > 0.2) continue;
    return { x, z };
  }
  return null;
}
// where the crane sets a truck down: level ground at the sign's own height (never the shelf under the slab's edge or
// the shore bank), plowed if there is any, clear of houses, the pier's foot, your other machines and the gangway's foot
function truckSpot(p, d) {
  const W = api.world, s = window.TLXV ? TLXV.state() : null, y0 = W.groundAt(p.x, p.z), half = (d.len || 5.5) / 2, keep = [];
  if (s) { for (const r of s.owned || []) if (r && r.uid !== s.cur && Number.isFinite(r.x)) keep.push([r.x, r.z]); if (s.sled && Number.isFinite(s.sled.x)) keep.push([s.sled.x, s.sled.z]); const h = s.haul; if (h && Number.isFinite(h.x)) keep.push([h.x, h.z]); }
  const G = p.gang; if (G) keep.push([G.ox, G.oz]);
  const dry = (x, z) => !W.isSea(x, z) && !W.isWater(x, z) && Math.abs(W.groundAt(x, z) - y0) < 0.9;
  for (const plowed of [true, false]) for (let r = 7; r <= 31; r += 3) for (let i = 0; i < 16; i++) {
    const a = p.yaw + i * Math.PI / 8, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
    if (!dry(x, z) || (plowed && W.yardAt(x, z) < 0.5) || W.obNear(x, z, half + 0.6) || W.slopeAt(x, z, 4) > 0.12) continue;
    if (keep.some(k => Math.hypot(x - k[0], z - k[1]) < 7)) continue;
    if (PIER && p === M) { const q = pierLocal(x, z); if (q.w > PIER.w0 - 9 && Math.abs(q.u - SHIP.pu) < SHIP.wid / 2 + 3) continue; }   // the way onto the pier stays open
    for (const yaw of [p.yaw, p.yaw + Math.PI / 2, p.yaw + Math.PI, p.yaw - Math.PI / 2]) {
      const fx = Math.sin(yaw), fz = Math.cos(yaw); let ok = true;
      for (const o of [-half, half]) { const ex = x + fx * o, ez = z + fz * o; if (!dry(ex, ez) || W.obNear(ex, ez, 1.3)) { ok = false; break; } }
      if (ok && Math.abs(W.groundAt(x + fx * half, z + fz * half) - W.groundAt(x - fx * half, z - fz * half)) < 0.5) return { x, z, yaw };
    }
  }
  return null;
}
function arrive() {
  const p = PASS, to = p.to, GS = api.GS, F = api.FOOT, P = api.P, W = api.world, st = S();
  GS.hour = Math.max(GS.hour, p.arr);
  F.x = to.x; F.z = to.z; F.yaw = to.yaw; F.sp = 0; F.y = W.surf(F.x, F.z);
  // she is alongside with her gangway out: you stand at its head, in her door, looking down it (no gangway: at the sign)
  const G = to.gang; let walked = false;
  if (G) { gangSync(); if (G.out) { const s = G.len - 0.5; F.x = G.ox + G.dx * s; F.z = G.oz + G.dz * s; F.yaw = Math.atan2(-G.dx, -G.dz); F.y = G.y0 + G.rise * s / G.len; G.armed = false; walked = true; } }
  let shipped = false; const c = p.cargo, noun = c ? c.name : "sled";
  if (c && c.kind === "sled" && !api.veh.cur) {
    const s = sledSpot(to);
    if (s) { P.x = s.x; P.z = s.z; P.yaw = to.yaw; P.vx = P.vy = P.vz = 0; P.yr = 0; P.pitch = P.roll = 0; P.y = W.surf(s.x, s.z) + 0.3; P.safe = { x: s.x, z: s.z, yaw: P.yaw }; if (api.towSnap) api.towSnap(); shipped = true; }
  } else if (c && c.kind === "truck" && api.veh.cur && window.TLXV && TLXV.state().cur === c.uid) {   // still the machine in hand: P is the truck
    const s = truckSpot(to, c.def);
    if (s) { P.x = s.x; P.z = s.z; P.yaw = s.yaw; P.vx = P.vy = P.vz = 0; P.yr = 0; P.pitch = P.roll = 0; P.sink = 0; P.wet = false; P.stuckT = 0; P.y = W.surf(s.x, s.z); P.safe = { x: s.x, z: s.z, yaw: s.yaw }; shipped = true; }
  }
  const fare = shipped ? p.fare : PAX.fare, paid = Math.min(fare, Math.max(0, GS.cash)); GS.cash -= paid;
  st.n = (st.n | 0) + 1;
  api.recenter(F.x, F.z, true); api.camState.init = false; api.camState.yaw = F.yaw;
  const back = status(to).next, t = api.fmtTime;
  const lie = to === M && BERTH && !NOSHIP ? shipAt() : null;
  api.toast(`${to.name}, ${t(GS.hour)}. ${cash(paid)} for the passage${shipped ? walked || c.kind === "truck" ? `, the ${noun} craned off by the sign on the ${to === Q ? "quay" : "landing"}` : ", the sled craned off beside you" : c && c.kind === "truck" ? `. No room to land the ${noun} here: it stayed at ${p.from.name}, and you paid for yourself only` : ""}${paid < fare ? " (all you had on you: the purser let it go)" : ""}. ${back ? `The ${to.dir} for ${p.from.name} boards here from ${t(back.open)} and sails ${t(back.dep)}.` : ""}${lie && lie.s === "in" ? ` She lies at the pier here until ${t(lie.till)}.` : ""}`, "good");
  api.save(); if (api.TABLET.refresh) api.TABLET.refresh();
  endPass();
}
function tick(dt) {
  if (!api) return;
  if (M && M.grp) { const v = on(); if (M.grp.visible !== v) { M.grp.visible = v; if (Q.grp) Q.grp.visible = v; for (const o of M.obs) v ? api.world.addOb(o) : api.world.dropOb(o); } }
  shipTick(dt);
  gangTick();
  if (ARM && performance.now() > ARM.until) ARM = null;
  if (!PASS) return;
  const GS = api.GS, now = performance.now();
  if (GS.dead || !api.FOOT.on) { endPass(); return; }                           // something else took the player: no passage, no fare
  api.FOOT.sp = 0; api.FOOT.x = PASS.x; api.FOOT.z = PASS.z;
  if (now - PASS.t < PAX.darkMs || now - PASS.last < PAX.stepMs) return;
  PASS.last = now;
  if (GS.hour < PASS.arr - 1e-6) { GS.hour = Math.min(PASS.arr, GS.hour + PAX.step); return; }
  arrive();
}

// ---- the two ports
function signTex(a, b) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d");
  g.fillStyle = "#16324a"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#e9dcc0"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = "#f3ead6"; g.font = "bold 50px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(a, 256, 52);
  g.font = "24px Georgia, serif"; g.fillText(b, 256, 98);
  const t = new T.CanvasTexture(c); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t;
}
// a boarding sign on two posts: local +z is the side it is read from
function signPost(grp, x, z, ry, a, b) {
  const { box, std } = api.mesh, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; grp.add(g);
  const wood = std(0x2a211a, 0.95, 0), face = new T.MeshStandardMaterial({ map: signTex(a, b), roughness: 0.8 });
  box(0.09, 2.3, 0.09, wood, -0.8, 1.15, 0, 0, 0, 0, g); box(0.09, 2.3, 0.09, wood, 0.8, 1.15, 0, 0, 0, 0, g);
  box(1.9, 0.5, 0.05, wood, 0, 2.0, 0, 0, 0, 0, g);
  const m = new T.Mesh(new T.PlaneGeometry(1.8, 0.45), face); m.position.set(0, 2.0, 0.031); g.add(m);
  const m2 = new T.Mesh(new T.PlaneGeometry(1.8, 0.45), face); m2.position.set(0, 2.0, -0.031); m2.rotation.y = Math.PI; g.add(m2);
  box(1.96, 0.06, 0.16, std(0xf2f5f8, 1, 0), 0, 2.28, 0, 0, 0, 0, g);              // snow on the board
  return g;
}
// the pier at Kjøllefjord: a clear spot on the slab, toward the ship's side
function siteQuay() {
  const W = api.world, q = api.steamer.quay && api.steamer.quay(); if (!q) return null;
  const dx = Math.cos(q.qa), dz = Math.sin(q.qa);
  for (const u of [15, 13, 11, 9, 7, 5]) for (const v of [0, 5, -5, 10, -10, 15, -15]) {
    const x = q.qx + dx * u - dz * v, z = q.qz + dz * u + dx * v;
    if (W.obNear(x, z, 2.2) || W.isSea(x, z) || W.isWater(x, z)) continue;
    return { id: "quay", name: "Kjøllefjord", dir: "northbound", x, z, yaw: Math.atan2(dx, dz), sea: [dx, dz] };   // walker faces inland on arrival
  }
  return null;
}
// Mehamn's landing: the nearest sea to the village, the first level dry ground in from the water
function siteMehamn() {
  const W = api.world, m = W.SITES.find(s => s.id === "mehamn"); if (!m) return null;
  let qa = 0, qd = 1e9;
  for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2; for (let r = 20; r < 900; r += 4) if (W.isSea(m.x + Math.cos(a) * r, m.z + Math.sin(a) * r)) { if (r < qd) { qd = r; qa = a; } break; } }
  if (qd === 1e9) return null;
  const dx = Math.cos(qa), dz = Math.sin(qa);
  for (let r = qd - 8; r > 40; r -= 2) {
    const x = m.x + dx * r, z = m.z + dz * r;
    if (W.groundAt(x, z) < 0.9 || W.isWater(x, z) || W.isSea(x, z) || W.slopeAt(x, z, 4) > 0.1 || W.obNear(x, z, 7)) continue;
    const rr = r - 6;
    return { id: "mehamn", name: "Mehamn", dir: "southbound", x: m.x + dx * rr, z: m.z + dz * rr, yaw: Math.atan2(dx, dz), sea: [dx, dz], site: m, r: rr };
  }
  return null;
}
function buildMehamn(p) {
  const W = api.world, { box, cyl, std } = api.mesh, [dx, dz] = p.sea, ax = -dz, az = dx;
  // the plowed lane down from the village and a turning place at the landing
  const pts = []; for (let r = 30; r < p.r; r += 40) pts.push([p.site.x + dx * r, p.site.z + dz * r]); pts.push([p.x, p.z]);
  if (pts.length > 1) W.addLane(pts, 2.6, 0.9);
  W.addYard(p.x, p.z, 8);
  const g = new T.Group(); g.position.set(p.x, W.groundAt(p.x, p.z), p.z); g.rotation.y = Math.atan2(dx, dz); api.scene.add(g);   // local +z: toward the sea, +x: along the shore
  const red = std(0x5c1f1a, 0.95, 0), redD = std(0x4a1814, 0.95, 0), white = std(0xcfccc2, 0.9, 0), wood = std(0x3a2e24, 0.95, 0), snow = std(0xf2f5f8, 1, 0), dark = std(0x23282c, 0.8, 0.2);
  // the waiting shelter, 5.5 m along the shore from the sign: three boarded walls, open to the sea, a bench, a lamp
  const s = new T.Group(); s.position.set(5.5, 0, -1); g.add(s);
  box(3.4, 2.2, 0.1, red, 0, 1.1, -0.85, 0, 0, 0, s); box(0.1, 2.2, 1.7, red, -1.65, 1.1, 0, 0, 0, 0, s); box(0.1, 2.2, 1.7, red, 1.65, 1.1, 0, 0, 0, 0, s);
  for (let i = -5; i <= 5; i++) box(0.05, 2.2, 0.03, redD, i * 0.3, 1.1, -0.915, 0, 0, 0, s);                                   // battens over the board joints
  for (const sx of [-1.7, 1.7]) { for (let i = -2; i <= 2; i++) box(0.03, 2.2, 0.05, redD, sx + Math.sign(sx) * 0.015, 1.1, i * 0.34, 0, 0, 0, s); for (const sz of [-0.88, 0.86]) box(0.12, 2.24, 0.12, white, sx, 1.12, sz, 0, 0, 0, s); }
  box(3.5, 0.14, 0.14, white, 0, 0.07, -0.9, 0, 0, 0, s);
  box(3.8, 0.1, 2.2, dark, 0, 2.3, 0.05, 0.1, 0, 0, s); box(3.8, 0.14, 2.2, snow, 0, 2.42, 0.05, 0.1, 0, 0, s);
  box(3.0, 0.07, 0.42, wood, 0, 0.48, -0.55, 0, 0, 0, s); box(0.08, 0.48, 0.38, wood, -1.3, 0.24, -0.55, 0, 0, 0, s); box(0.08, 0.48, 0.38, wood, 1.3, 0.24, -0.55, 0, 0, 0, s);
  box(3.3, 0.06, 1.6, wood, 0, 0.03, 0, 0, 0, 0, s);
  const lampM = new T.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd58a, emissiveIntensity: 0, roughness: 0.6 });
  const lamp = box(0.22, 0.12, 0.22, lampM, 0, 2.12, 0.3, 0, 0, 0, s);
  lamp.onBeforeRender = () => { lampM.emissiveIntensity = 1.6 * (1 - api.dayFactor()); };
  signPost(g, -2.2, 0.6, 0, "MEHAMN KAI", "Hurtigruten · sørgående · Kjøllefjord");
  // two bollards and a coil toward the water, so the place reads as a landing
  for (const bx of [-4, 3]) { cyl(0.16, 0.2, 0.7, dark, bx, 0.35, 6, 0, 0, 0, g, 10); cyl(0.24, 0.24, 0.08, snow, bx, 0.74, 6, 0, 0, 0, g, 10); }
  p.grp = g;
  const sx = p.x + dz * 5.5 - dx * 1, sz = p.z - dx * 5.5 - dz * 1, ox = dz, oz = -dx;   // the group's local +x is (dz, -dx) in the world: the circles stood 11 m off, mirrored (fixed 14.5a2a)
  p.obs = [{ x: sx - ox * 0.9, z: sz - oz * 0.9, r: 1.0, top: 1e9 }, { x: sx + ox * 0.9, z: sz + oz * 0.9, r: 1.0, top: 1e9 }];
  for (const o of p.obs) W.addOb(o);
}
function buildQuay(p) {
  const W = api.world, [dx, dz] = p.sea, g = new T.Group();
  g.position.set(p.x - dz * 2.4, W.groundAt(p.x - dz * 2.4, p.z + dx * 2.4), p.z + dx * 2.4); g.rotation.y = Math.atan2(-dx, -dz); api.scene.add(g);
  signPost(g, 0, 0, 0, "MEHAMN", "Hurtigruten · nordgående · passasjerer");
  p.grp = g; p.obs = [];
}
/* ---- the ship at Mehamn (14.5a2a) ----
   Mehamn's landing gets a timber pier and the ferry herself. The pier runs straight out from the landing into the
   inlet (planks on piles, PIER; walked on through VEH.floor, chained in front of the boat jetties' own), with a
   boom at the waterline that leaves a gap for people: a sled or a truck stays ashore. The ship is the game's own
   steamer drawn a second time (a clone of api.steamer.mesh(): same geometry and materials, so she costs draw calls
   only while she is here), lying along the pier's side, bow to the open sea. Her calls here are the passenger
   timetable's: SOUTHBOUND alongside for the boarding window (17:00-17:45), NORTHBOUND alongside from the minute a
   passenger lands (11:15) for SHIP.ncall h. She comes in from the open sea bow first, swings round where the inlet
   is wide enough (B.turnD) and backs down to the pier; she leaves bow first. SHIP.sail h each way, which keeps her
   out of sight here whenever she is in sight at Kjøllefjord. Cancelled calls do not come; delays shift with the
   call. Option off: no ship, no lines; the pier stays (it is part of the place, like the plowed lane). */
const SHIP = { beam: 14, aft: 44, fore: 51, gap: 0.9, sail: 0.45, ncall: 0.5, wid: 6, deck: 0.14, pu: -0.5, hear: 1500, straight: 60, swing: 52 };
let PIER = null, BERTH = null, SHP = null, LINES = null, SPREV = null, SMT = 0, PREVFLOOR = null, NOSHIP = false;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = x => x * x * (3 - 2 * x);
const turnTo = (a, b, k) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
// the pier's own frame: u across (local +x of the landing's group), w out toward the sea
function pierAt(u, w) { const p = PIER; return [p.x + p.ex * u + p.dx * w, p.z + p.ez * u + p.dz * w]; }
function pierLocal(x, z) { const p = PIER, rx = x - p.x, rz = z - p.z; return { u: rx * p.ex + rz * p.ez, w: rx * p.dx + rz * p.dz }; }
function pierFloor(x, z) {
  if (!PIER) return null;
  const q = pierLocal(x, z);
  return q.w > PIER.w0 && q.w < PIER.w1 - 0.1 && Math.abs(q.u - SHIP.pu) < SHIP.wid / 2 - 0.22 ? PIER.y : null;
}
function floorAt(x, z) { let y = gangFloor(x, z); if (y === null) y = pierFloor(x, z); return y !== null ? y : PREVFLOOR ? PREVFLOOR(x, z) : null; }
// where the pier goes and where she lies: the first berth along it whose whole hull (and a margin) is over the sea
function sitePier(p) {
  const W = api.world, [dx, dz] = p.sea, ex = dz, ez = -dx, yG = W.groundAt(p.x, p.z);
  PIER = { x: p.x, z: p.z, dx, dz, ex, ez, y: yG + SHIP.deck, yG };
  let ws = -1; for (let w = 2; w < 90; w += 0.5) { const [x, z] = pierAt(SHIP.pu, w); if (W.isSea(x, z)) { ws = w; break; } }
  if (ws < 0) { PIER = null; return false; }
  // the deck is level and clears the highest ground between the landing and the water (the bank the shore throws up);
  // its root sits on that bank, so the step onto the planks is a small one
  let gmax = yG, wmax = 7.2;
  for (let w = 7.2; w < ws + 1; w += 0.5) for (const u of [-SHIP.wid / 2, 0, SHIP.wid / 2]) { const [x, z] = pierAt(SHIP.pu + u, w), gy = W.groundAt(x, z); if (gy > gmax) { gmax = gy; wmax = w; } }
  PIER.y = gmax + 0.08; PIER.w0 = Math.max(7.2, wmax - 1.6); PIER.ws = ws;
  let berth = null;
  for (let w = ws + 8; w <= ws + 48 && !berth; w += 4) for (const sd of [1, -1]) {
    const uc = SHIP.pu + sd * (SHIP.wid / 2 + SHIP.gap + SHIP.beam / 2); let free = true;
    for (let v = w - 6; v <= w + SHIP.aft + SHIP.fore + 8 && free; v += 4) for (let u = -SHIP.beam / 2 - 1; u <= SHIP.beam / 2 + 7 && free; u += 3.6) { const [x, z] = pierAt(uc + sd * u, v); if (!W.isSea(x, z)) free = false; }
    if (free) { berth = { sd, uc, w: w + SHIP.aft, stern: w }; break; }
  }
  PIER.w1 = berth ? berth.stern + SHIP.aft + 4 : ws + 24;
  for (let w = ws; w < PIER.w1; w += 2) for (const u of [-SHIP.wid / 2, SHIP.wid / 2]) { const [x, z] = pierAt(SHIP.pu + u, w + 2); if (W.groundAt(x, z) > PIER.y - 0.2) { PIER.w1 = Math.max(ws + 6, w); berth = null; } }   // never through a rock
  if (!berth) return true;
  const [bx, bz] = pierAt(berth.uc, berth.w), B = BERTH = { x: bx, z: bz, yaw: Math.atan2(dx, dz), fx: dx, fz: dz, sd: berth.sd, uc: berth.uc, w: berth.w, head: false, L: 0, turnD: 0 };
  // the way out: straight off the pier for SHIP.straight m, then the heading with the longest run of open water
  const sx = bx + dx * SHIP.straight, sz = bz + dz * SHIP.straight; let best = 0, bh = 0;
  for (let k = 0; k < 72; k++) {
    const h = k / 72 * Math.PI * 2, hx = Math.sin(h), hz = Math.cos(h); if (hx * dx + hz * dz < 0.4) continue;
    let r = 40; for (; r < 2400; r += 25) { const x = sx + hx * r, z = sz + hz * r; if (!W.isSea(x, z) || !W.isSea(x + hz * 14, z - hx * 14) || !W.isSea(x - hz * 14, z + hx * 14)) break; }
    if (r > best) { best = r; bh = h; }
  }
  if (best > 300) {
    B.head = true; B.headA = bh; B.hx = Math.sin(bh); B.hz = Math.cos(bh); B.L = SHIP.straight + Math.min(best - 120, 1500);
    const clear = d => { const c = pathAt(d); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (!W.isSea(c.x + Math.cos(a) * SHIP.swing, c.z + Math.sin(a) * SHIP.swing)) return false; } return true; };
    for (let d = SHIP.straight + 80; d < B.L - 80; d += 20) if (clear(d - 55) && clear(d) && clear(d + 55)) { B.turnD = d; break; }
  }
  return true;
}
function pathAt(d) { const B = BERTH, d1 = Math.min(d, SHIP.straight), d2 = Math.max(0, d - SHIP.straight); return { x: B.x + B.fx * d1 + B.hx * d2, z: B.z + B.fz * d1 + B.hz * d2 }; }
// her call at Mehamn at game hour H: { s: "away" | "arriving" | "in" | "leaving", c, p, from, till }
function shipAt(H = api.GS.hour) {
  if (BERTH) for (const c of api.steamer.calls(H - 6, H + 6)) {
    const a = c.dir === "southbound" ? c.arr - PAX.south - PAX.call : c.dep + PAX.north, d = c.dir === "southbound" ? c.arr - PAX.south : a + SHIP.ncall;
    if (H >= a && H < d) return { s: "in", c, p: (H - a) / (d - a), from: a, till: d };
    if (H >= a - SHIP.sail && H < a) return { s: "arriving", c, p: (H - a + SHIP.sail) / SHIP.sail, from: a, till: d };
    if (H >= d && H < d + SHIP.sail) return { s: "leaving", c, p: (H - d) / SHIP.sail, from: a, till: d };
  }
  return { s: "away", c: null, p: 0 };
}
// where she is and how she heads for a call state: out bow first; in bow first, round at B.turnD, then astern to the pier
function shipPose(st) {
  const B = BERTH; if (!B.head || (st.s !== "arriving" && st.s !== "leaving")) return { x: B.x, z: B.z, yaw: B.yaw, d: 0, astern: false };
  const q = st.s === "leaving" ? st.p : 1 - st.p, d = q * q * B.L, c = pathAt(d);
  let yaw = turnTo(B.yaw, B.headA, ease(clamp((d - SHIP.straight) / 120, 0, 1))), astern = false;
  if (st.s === "arriving") { const k = B.turnD ? ease(clamp((d - B.turnD + 55) / 110, 0, 1)) : 0; yaw += Math.PI * k; astern = k < 0.5; }
  return { x: c.x, z: c.z, yaw, d, astern };
}
function plankTex() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d");
  for (let i = 0; i < 8; i++) { const v = 52 + ((i * 37) % 5) * 5; g.fillStyle = `rgb(${v + 14},${v + 4},${v - 8})`; g.fillRect(0, i * 32, 64, 32); g.fillStyle = "rgba(12,9,6,.85)"; g.fillRect(0, i * 32, 64, 2); g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(0, i * 32 + 9 + (i % 3) * 5, 64, 1); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t;
}
function buildPier() {
  const W = api.world, { box, cyl, std } = api.mesh, P0 = PIER, B = BERTH, len = P0.w1 - P0.w0, wm = (P0.w0 + P0.w1) / 2, pu = SHIP.pu, hw = SHIP.wid / 2, dk = P0.y - P0.yG;
  { const [rx, rz] = pierAt(pu, P0.w0); W.addYard(rx, rz, 4.5); }                                            // trodden and shovelled where the planks begin
  const g = new T.Group(); g.position.set(P0.x, P0.yG, P0.z); g.rotation.y = Math.atan2(P0.dx, P0.dz); api.scene.add(g);   // local +x = u, +z = w
  const tex = plankTex(); tex.repeat.set(1, len / 1.6);
  const deckM = new T.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 }), wood = std(0x33281f, 0.95, 0), dark = std(0x23282c, 0.8, 0.2), snow = std(0xf2f5f8, 1, 0), tyre = std(0x121314, 0.9, 0), red = std(0xb3261e, 0.8, 0), white = std(0xe6e4dc, 0.85, 0);
  box(SHIP.wid, 0.14, len, deckM, pu, dk - 0.07, wm, 0, 0, 0, g).receiveShadow = true;
  { const run = 2.4, [rx, rz] = pierAt(pu, P0.w0 - run), lo = W.groundAt(rx, rz) - P0.yG - 0.04, rise = dk - 0.02 - lo;   // a plank ramp from the ground up onto the deck
    if (rise > 0.06 && rise < 1.2) { const rt = plankTex(); rt.repeat.set(1, 1.6); box(SHIP.wid - 0.5, 0.09, Math.hypot(run, rise) + 0.1, new T.MeshStandardMaterial({ map: rt, roughness: 0.95, metalness: 0 }), pu, lo + rise / 2 - 0.045, P0.w0 - run / 2, -Math.atan2(rise, run), 0, 0, g).receiveShadow = true; } }
  for (const sd of [-1, 1]) {
    box(0.2, 0.2, len, wood, pu + sd * (hw - 0.1), dk + 0.1, wm, 0, 0, 0, g);                                  // the edge timber
    box(0.24, 0.06, len, snow, pu + sd * (hw - 0.1), dk + 0.23, wm, 0, 0, 0, g);
    box(0.7, 0.07, len, snow, pu + sd * (hw - 0.55), dk + 0.035, wm, 0, 0, 0, g).castShadow = false;           // what the broom left along the edges
    box(0.26, 0.34, len, wood, pu + sd * (hw - 0.5), dk - 0.31, wm, 0, 0, 0, g);                               // stringers on the pile caps
  }
  box(0.26, 0.34, len, wood, pu, dk - 0.31, wm, 0, 0, 0, g);
  const down = P0.y + 3.3;                                                                                   // the piles go well under the water
  for (let w = P0.ws - 1; w <= P0.w1 - 0.4; w += 6) {
    for (const sd of [-1, 1]) cyl(0.17, 0.2, down, wood, pu + sd * (hw - 0.25), dk - 0.14 - down / 2, w, 0, 0, 0, g, 8);
    box(SHIP.wid + 0.3, 0.26, 0.26, wood, pu, dk - 0.6, w, 0, 0, 0, g);
  }
  const ss = B ? B.sd : 1, lamps = [];                                                                       // ss: the side she lies on
  for (let w = P0.ws + 3; w <= P0.w1 - 1; w += 6) { const t = new T.Mesh(new T.TorusGeometry(0.3, 0.11, 6, 12), tyre); t.position.set(pu + ss * (hw + 0.1), dk - 0.42, w); t.rotation.y = Math.PI / 2; g.add(t); }   // tyre fenders
  P0.bol = []; for (let w = P0.ws + 5; w <= P0.w1 - 1.5; w += 12) { cyl(0.15, 0.2, 0.55, dark, pu + ss * (hw - 0.55), dk + 0.27, w, 0, 0, 0, g, 10); cyl(0.23, 0.23, 0.07, snow, pu + ss * (hw - 0.55), dk + 0.58, w, 0, 0, 0, g, 10); P0.bol.push(w); }
  const lampM = new T.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd58a, emissiveIntensity: 0, roughness: 0.6 });
  for (let w = P0.ws + 2; w <= P0.w1 - 2; w += 18) { const u = pu - ss * (hw - 0.3); box(0.1, 4.0, 0.1, dark, u, dk + 2.0, w, 0, 0, 0, g); box(0.9, 0.07, 0.07, dark, u + ss * 0.42, dk + 3.95, w, 0, 0, 0, g); lamps.push(box(0.3, 0.1, 0.2, lampM, u + ss * 0.82, dk + 3.88, w, 0, 0, 0, g)); box(0.2, 0.05, 0.2, snow, u, dk + 4.03, w, 0, 0, 0, g); }
  if (lamps[0]) lamps[0].onBeforeRender = () => { lampM.emissiveIntensity = 1.6 * (1 - api.dayFactor()); };
  { const u = pu - ss * (hw - 0.3), w = P0.w1 - 1.2; box(0.09, 1.5, 0.09, wood, u, dk + 0.75, w, 0, 0, 0, g); const r = new T.Mesh(new T.TorusGeometry(0.3, 0.07, 6, 14), red); r.position.set(u + ss * 0.09, dk + 1.15, w); r.rotation.y = Math.PI / 2; g.add(r); }   // a lifebuoy at the head
  // the boom at the waterline: red and white, a gap on one side for people. Solid, so a sled or a truck stays ashore.
  const wb = P0.ws + 0.6, u0 = pu - hw + 1.75, u1 = pu + hw - 0.15;
  for (const u of [u0, u1]) { box(0.14, 1.05, 0.14, white, u, dk + 0.52, wb, 0, 0, 0, g); box(0.18, 0.05, 0.18, snow, u, dk + 1.07, wb, 0, 0, 0, g); }
  for (let i = 0, n = 6; i < n; i++) box((u1 - u0) / n, 0.11, 0.11, i % 2 ? white : red, u0 + (i + 0.5) * (u1 - u0) / n, dk + 0.86, wb, 0, 0, 0, g);
  P0.boom = { w: wb, u0, u1, gap: (pu - hw + u0) / 2 }; P0.obs = [];
  for (let u = u0; u <= u1 + 0.01; u += (u1 - u0) / 6) { const [x, z] = pierAt(u, wb), o = { x, z, r: 0.36, top: 1e9 }; W.addOb(o); P0.obs.push(o); }
  P0.grp = g;
  if (!B) return;
  // her mooring lines, drawn while she lies alongside: stern, breast and head
  LINES = new T.Group(); LINES.visible = false; api.scene.add(LINES);
  const rope = std(0x1c1a17, 1, 0), up = new T.Vector3(0, 1, 0), us = pu + ss * (hw - 0.55), uh = B.uc - ss * SHIP.beam / 2, stern = B.w - SHIP.aft;
  const line = (wa, wbb) => { const [ax, az] = pierAt(us, wa), [cx, cz] = pierAt(uh, wbb), a = new T.Vector3(ax, P0.y + 0.5, az), b = new T.Vector3(cx, 4.2, cz), v = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, v.length(), 5), rope); m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(up, v.normalize()); m.castShadow = false; LINES.add(m); };
  const bl = P0.bol; if (bl.length) { line(bl[0], stern + 1.5); line(bl[bl.length - 1], bl[bl.length - 1] + 16); if (bl.length > 2) line(bl[bl.length >> 1], bl[bl.length >> 1] - 7); }
}
// built the first time she is due: by then the world's meshes are baked, so the copy is a handful of merged meshes
function buildShip() {
  NOSHIP = true;
  const src = api.steamer.mesh && api.steamer.mesh(); if (!src || !BERTH) return;
  const ud = src.userData; src.userData = {}; let S; try { S = src.clone(true); } finally { src.userData = ud; }   // her userData holds meshes: never through clone's JSON copy
  const nav = []; let wake = null;
  S.traverse(o => { if (o.isSprite) { o.material = o.material.clone(); nav.push(o); } else if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.transparent && o.geometry && o.geometry.type === "PlaneGeometry") { o.material = o.material.clone(); wake = o; } });
  S.visible = false; S.position.set(BERTH.x, 0, BERTH.z); S.rotation.set(0, BERTH.yaw, 0); S.userData = { nav, wake };   // set(): the copy's Euler came back from a quaternion as (-PI, y, -PI)
  api.scene.add(S); SHP = S; NOSHIP = false;
}
function horn(x, z) {
  try {
    const au = api.audio && api.audio(); if (!au || !au.AC) return;
    const me = api.FOOT.on ? api.FOOT : api.P, d = Math.hypot(me.x - x, me.z - z), v = 0.35 * clamp(1 - d / 2600, 0, 1); if (v < 0.01) return;
    const { AC, master } = au, t = AC.currentTime;
    for (const [t0, len] of [[0, 0.9], [1.3, 0.9]]) for (const [f, w] of [[98, 1], [147, 0.6], [196, 0.3]]) {
      const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(), s = t + t0;
      o.type = "sawtooth"; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = 520;
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v * w, s + 0.25); g.gain.setValueAtTime(v * w, s + len - 0.6); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
      o.connect(lp); lp.connect(g); g.connect(master); o.start(s); o.stop(s + len + 0.1);
    }
  } catch (e) { }
}
function shipTick(dt) {
  if (!BERTH || NOSHIP) return;
  const st = on() ? shipAt() : { s: "away", c: null, p: 0 }, vis = st.s !== "away";
  if (!SHP) { if (!vis || (api.started && !api.started())) { SPREV = st.s; return; } buildShip(); if (!SHP) return; }
  const u = SHP.userData;
  if (SHP.visible !== vis) SHP.visible = vis;
  if (LINES) LINES.visible = st.s === "in";
  if (vis) {
    const q = shipPose(st), night = 1 - api.dayFactor(), me = api.FOOT.on ? api.FOOT : api.P;
    SHP.position.set(q.x, 0, q.z); SHP.rotation.set(0, q.yaw, 0);
    for (const m of u.nav) m.material.opacity = clamp(0.25 + night, 0, 1);
    if (u.wake) { u.wake.visible = st.s !== "in" && !q.astern; u.wake.material.opacity = 0.5 * Math.min(1, (st.s === "leaving" ? st.p : 1 - st.p) * 3); }
    SMT += dt || 0;
    if (api.emit && SMT > (st.s === "in" ? 0.5 : 0.2) && Math.hypot(me.x - q.x, me.z - q.z) < 1600) { SMT = 0; api.emit(q.x - Math.sin(q.yaw) * 8, 19, q.z - Math.cos(q.yaw) * 8, 0, 2, 0, 0.8, 6); }
  }
  const prev = SPREV; SPREV = st.s;
  if (prev === null || prev === st.s || !on() || (api.started && !api.started())) return;   // (the option switched off mid-call is not her casting off)
  const me = api.FOOT.on ? api.FOOT : api.P, near = Math.hypot(me.x - M.x, me.z - M.z) < SHIP.hear;
  if (st.s === "in") { horn(BERTH.x, BERTH.z); if (near) api.toast(`The ${st.c.dir} ferry is alongside at Mehamn until ${api.fmtTime(st.till)}.${st.c.dir === "southbound" ? " She boards for Kjøllefjord " + (M.gang ? "by the gangway on the pier." : "at the sign on the landing.") : ""}`); }
  else if (prev === "in") { horn(BERTH.x, BERTH.z); if (near) api.toast("The ferry's cast off from Mehamn."); }
}
/* ---- the gangway (14.5a2b) ----
   While she lies alongside, a gangway runs from the quay to a door in her side, at both ports, and going aboard is
   walking up it: no button. At KJØLLEFJORD the slab stands 8.9 m over the sea, level with her upper deck, so the
   gangway is a near-level bridge from the slab (its foot 1.4 m in from the edge: the sea wall that stops a walker
   begins before the concrete ends) over the 2 m gap and her promenade to a door in the deckhouse;
   at MEHAMN it climbs a little from the pier's planks across the gap to a shell door in her hull. Each is a floor
   (gangFloor, asked before the pier's in floorAt; beside it is the sea wall) and is out only while she is "in" at
   that port and the option is on. The slab's seaward edge is closed to walkers by two rows of big circles
   (QUAY.edge) and her hull by its own: while the gangway is out the ones in its way are taken out (G.drop) and small
   ones along its rails put in (G.obs), so the only new ground is the gangway itself; when it comes in they go back.
   BOARDING (gangTick): step onto it from the foot (that arms it), walk to within GANG.top of her door, and you are
   aboard if block() has no objection; if it has (short of cash, or she is the boat that takes nobody from here) it is
   said once and you must go back down to try again. A passage ENDS at the head of the other port's gangway, facing
   down it (arrive), not armed: walking off is all there is to do. If she sails while you stand on it you are waved
   back to its foot. No ship built at Mehamn, or no QUAY.edge from the base game: that port has no gangway and its
   sign boards as in 14.5a. */
const GANG = { half: 0.62, top: 0.8, arm: 0.45, near: 3.4, qv: -5, qu0: 19.6, qrise: 0.12, mrise: 0.25, mroot: 1.2, doorH: 1.95 };
const gangOut = port => !!(port && port.gang && port.gang.out);
function gangLocal(G, x, z) { const rx = x - G.ox, rz = z - G.oz; return { s: rx * G.dx + rz * G.dz, c: rx * G.dz - rz * G.dx }; }
function gangFloor(x, z) {
  for (const p of [Q, M]) { const G = p && p.gang; if (!G || !G.out) continue; const q = gangLocal(G, x, z); if (q.s >= 0 && q.s < G.len && Math.abs(q.c) < GANG.half) return G.y0 + G.rise * q.s / G.len; }
  return null;
}
// Kjøllefjord: from the slab's edge to the deckhouse wall, in line with one of her hull's circles and clear of her lifeboats
function siteGangQuay(p) {
  const q = api.steamer.quay(), sh = api.steamer.mesh && api.steamer.mesh(); if (!q || !q.edge || !sh || !sh.userData.obs) return null;
  const c = Math.cos(q.qa), s = Math.sin(q.qa), uv = (x, z) => { const dx = x - q.qx, dz = z - q.qz; return [dx * c + dz * s, -dx * s + dz * c]; }, xz = (u, v) => [q.qx + c * u - s * v, q.qz + s * u + c * v];
  const hull = sh.userData.obs.map(o => ({ o, uv: uv(o.x, o.z) })), umin = Math.min(...hull.map(h => h.uv[0]));
  const h0 = hull.filter(h => h.uv[0] < umin + 0.5).sort((a, b) => Math.abs(a.uv[1] - GANG.qv) - Math.abs(b.uv[1] - GANG.qv))[0]; if (!h0) return null;
  const v0 = h0.uv[1], u0 = GANG.qu0, u1 = umin + 0.6, [ox, oz] = xz(u0, v0);                  // u0: its foot, on the slab short of where the sea wall begins; u1: the deckhouse's wall (5.4 m off her centre line)
  const G = { port: p, ox, oz, dx: c, dz: s, len: u1 - u0, y0: q.qy + 0.05, rise: GANG.qrise, ap: 0, white: true, out: false, armed: false, drop: [], obs: [] };
  for (const e of q.edge) if (Math.abs(e.v - v0) < 3.4) G.drop.push(e.o);
  G.drop.push(h0.o);
  for (let u = u0 + 0.3; u < 22.2; u += 0.5) for (const sd of [-1, 1]) { const [x, z] = xz(u, v0 + sd * 1.28); G.obs.push({ x, z, r: 0.3, top: 1e9 }); }   // the rails, where the slab ends and the drop begins
  return G;
}
// Mehamn: from the pier's planks across the gap to her hull, midway between two bollards aft of midships
function siteGangMehamn(p) {
  const P0 = PIER, B = BERTH; if (!P0 || !B || !P0.bol || P0.bol.length < 2) return null;
  let wg = null; for (let i = 0; i + 1 < P0.bol.length; i++) { const w = (P0.bol[i] + P0.bol[i + 1]) / 2; if (w > B.w - SHIP.aft + 6 && w < P0.w1 - 4 && (wg === null || Math.abs(w - (B.w - 20)) < Math.abs(wg - (B.w - 20)))) wg = w; }
  if (wg === null) return null;
  const sd = B.sd, ua = SHIP.pu + sd * GANG.mroot, ub = B.uc - sd * (SHIP.beam / 2 - 0.2), [ox, oz] = pierAt(ua, wg);
  return { port: p, ox, oz, dx: P0.ex * sd, dz: P0.ez * sd, len: Math.abs(ub - ua), y0: P0.y, rise: GANG.mrise, ap: 0, skin: 0.2, white: false, out: false, armed: false, drop: [], obs: [] };
}
function buildGang(G) {
  const { box, cyl, std } = api.mesh, len = G.len, th = Math.atan2(G.rise, len), L = Math.hypot(len, G.rise), hw = 0.7;
  const alu = std(0x9ea4aa, 0.45, 0.6), tread = std(0x2b2e31, 0.9, 0.1), cloth = std(0x1d3350, 0.95, 0), hem = std(0xdfe3e6, 0.9, 0), rub = std(0x141516, 0.9, 0);
  const g = new T.Group(); g.position.set(G.ox, G.y0, G.oz); g.rotation.set(0, Math.atan2(G.dx, G.dz), 0); g.visible = false; api.scene.add(g);   // local +z up the gangway
  box(1.36, 0.03, G.ap + 0.5, tread, 0, 0.012, 0.1 - G.ap / 2, 0, 0, 0, g);                                    // the toe plate on the quay
  const R = new T.Group(); R.rotation.x = -th; g.add(R);
  box(1.3, 0.035, L, tread, 0, -0.005, L / 2, 0, 0, 0, R).receiveShadow = true;
  for (let z = 0.2; z < L - 0.1; z += 0.3) box(1.26, 0.018, 0.035, alu, 0, 0.02, z, 0, 0, 0, R).castShadow = false;   // cleats
  for (const sd of [-1, 1]) {
    box(0.07, 0.24, L + 0.1, alu, sd * hw, -0.06, L / 2, 0, 0, 0, R);                                           // the side beams
    const n = Math.max(2, Math.ceil((L - 0.2) / 0.95));
    for (let i = 0; i <= n; i++) cyl(0.02, 0.02, 1.08, alu, sd * hw, 0.54, 0.1 + i * (L - 0.2) / n, 0, 0, 0, R, 6).castShadow = false;
    for (const y of [1.08, 0.56]) cyl(0.024, 0.024, L, alu, sd * hw, y, L / 2, Math.PI / 2, 0, 0, R, 6).castShadow = false;   // hand rail and knee rail
    box(0.014, 0.44, L - 0.3, cloth, sd * (hw + 0.012), 0.33, L / 2, 0, 0, 0, R);                               // the canvas dodger laced to the rails
    box(0.016, 0.05, L - 0.3, hem, sd * (hw + 0.013), 0.53, L / 2, 0, 0, 0, R).castShadow = false;
    cyl(0.09, 0.09, 0.06, rub, sd * (hw + 0.08), 0.085, 0.16, 0, 0, Math.PI / 2, R, 10);                        // the wheels it rides the quay on
  }
  for (let z = 0.45; z < L; z += 0.9) box(1.4, 0.06, 0.06, alu, 0, -0.13, z, 0, 0, 0, R).castShadow = false;
  G.grp = g;
  // her door, open: a dark way in with the light of the passage behind it, the steel leaf swung back against her side
  const d = new T.Group(), yS = G.y0 + G.rise, sD = len - (G.skin || 0) - 0.06; d.position.set(G.ox + G.dx * sD, yS, G.oz + G.dz * sD);   // on her side's surface (the floor runs G.skin m into the doorway)
  d.rotation.set(0, Math.atan2(-G.dx, -G.dz), 0); d.visible = false; api.scene.add(d);   // local +z: out of her side
  const skin = std(G.white ? 0xe8e4dc : 0x1c2126, 1, 0), trim = std(0xe8e4dc, 0.6, 0), dark = std(0x0d0f11, 1, 0), rail = std(0x6b4a2e, 0.7, 0), H = GANG.doorH;   // skin: her own paint (KIT.white / KIT.hull)
  const glowM = new T.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd58a, emissiveIntensity: 0.6, roughness: 0.6 }), inM = new T.MeshStandardMaterial({ color: 0x1b1713, emissive: 0xffc98a, emissiveIntensity: 0.05, roughness: 1 });
  { const ph = H + (G.white ? 0.5 : 0.04); box(3.1, ph, 0.17, skin, 0.35, ph / 2 + 0.02, 0.0, 0, 0, 0, d).castShadow = false; }   // the plate the door is cut in (it covers the windows behind; on the hull it stops under her white strake)
  box(1.3, H, 0.02, inM, 0, H / 2, 0.09, 0, 0, 0, d).castShadow = false;                                        // the passage inside: dim by day, lit at night
  box(1.3, 0.05, 0.02, rail, 0, 0.95, 0.095, 0, 0, 0, d).castShadow = false; box(1.3, 0.12, 0.02, dark, 0, 0.06, 0.095, 0, 0, 0, d).castShadow = false;   // its hand rail and skirting
  const glow = box(0.5, 0.07, 0.02, glowM, 0, H - 0.1, 0.1, 0, 0, 0, d); glow.castShadow = false;                // the lamp over the way in
  glow.onBeforeRender = () => { const n = 1 - api.dayFactor(); glowM.emissiveIntensity = 0.6 + 1.0 * n; inM.emissiveIntensity = 0.05 + 0.32 * n; };
  for (const sx of [-0.7, 0.7]) box(0.1, H + 0.1, 0.06, trim, sx, H / 2 + 0.05, 0.11, 0, 0, 0, d).castShadow = false;
  box(1.5, 0.1, 0.06, trim, 0, H + 0.05, 0.11, 0, 0, 0, d).castShadow = false; box(1.5, 0.06, 0.3, alu, 0, -0.03, 0.2, 0, 0, 0, d);   // lintel, sill
  box(1.2, H, 0.05, trim, 1.42, H / 2, 0.13, 0, 0, 0, d); cyl(0.14, 0.14, 0.02, dark, 1.42, H * 0.72, 0.165, Math.PI / 2, 0, 0, d, 12).castShadow = false;   // the leaf, and its port
  box(0.05, 0.3, 0.04, alu, 0.9, H * 0.5, 0.17, 0, 0, 0, d).castShadow = false;
  G.door = d;
}
function gangWant(p) { if (!on() || !p.gang || p.gang.off) return false; return p === Q ? api.steamer.at(api.GS.hour).s === "in" : !!(SHP && !NOSHIP && shipAt().s === "in"); }
function gangSet(G, v) {
  if (G.out === v) return;
  const W = api.world; G.out = v; G.armed = false; G.grp.visible = v; G.door.visible = v;
  for (const o of G.drop) v ? W.dropOb(o) : W.addOb(o);
  for (const o of G.obs) v ? W.addOb(o) : W.dropOb(o);
}
function gangSync() { for (const p of [Q, M]) if (p && p.gang) gangSet(p.gang, gangWant(p)); }
function gangTick() {
  const F = api.FOOT;
  for (const p of [Q, M]) {
    const G = p && p.gang; if (!G) continue;
    const want = gangWant(p), me = F.on && !PASS ? gangLocal(G, F.x, F.z) : null, onIt = !!me && me.s > -0.3 && me.s < G.len + 0.3 && Math.abs(me.c) < GANG.half + 0.15;
    if (G.out && !want && onIt && me.s > 0.2) {                                // she is going and you are on it: back to its foot
      F.x = G.ox - G.dx * 0.7; F.z = G.oz - G.dz * 0.7; F.y = G.y0; F.sp = 0;
      if (api.started && api.started()) api.toast(`The gangway is coming in: you are waved back onto the ${p === Q ? "quay" : "pier"}.`, "warn");
    }
    gangSet(G, want);
    if (!G.out || !onIt) { G.armed = false; continue; }
    if (me.s < G.len * GANG.arm) { G.armed = true; continue; }
    if (!G.armed || me.s < G.len - GANG.top) continue;
    G.armed = false;                                                            // at her door, having walked up from the foot
    const why = block(p); if (why) api.toast(why, status(p).now ? "warn" : "info"); else board(p);
  }
}
const gangNear = (G, x, z) => { if (!G || !G.out) return false; const q = gangLocal(G, x, z); return Math.hypot(x - G.ox, z - G.oz) < GANG.near || (q.s > -0.3 && q.s < G.len && Math.abs(q.c) < GANG.half + 0.15); };
const PROV = {
  use() {
    if (!on() || !idle()) return null;
    const F = api.FOOT, port = portAt(F.x, F.z) || ports().find(p => gangNear(p.gang, F.x, F.z)) || null; if (!port) return null;
    const st = status(port), d = other(port).name;
    if (st.now && gangOut(port)) { const f = fareOf(port); return { label: "FARE", hint: () => api.keyHint("use", `fare · ${port.dir} ferry for ${d}, sails ${api.fmtTime(st.now.dep)} · ${cash(f.fare)}${f.cargo ? " with the " + f.cargo.name : ""} · board by the gangway`), act: () => press(port) }; }
    if (st.now) { const f = fareOf(port); return { label: "BOARD", hint: () => api.keyHint("use", `board the ${port.dir} ferry for ${d} · sails ${api.fmtTime(st.now.dep)} · ${cash(f.fare)}${f.cargo ? " with the " + f.cargo.name : ""}`), act: () => press(port) }; }
    return { label: "FERRY", hint: () => api.keyHint("use", `ferry to ${d}${st.next ? " · boards " + api.fmtTime(st.next.open) : ""}`), act: () => { api.toast(timetable(port), "info"); } };
  }
};
function init(a) {
  api = a; T = a.THREE;
  if (!a.steamer || !a.footx) return;
  try { Q = siteQuay(); M = Q && siteMehamn(); if (Q && M) { buildQuay(Q); buildMehamn(M); } else Q = M = null; } catch (e) { console.error("TLX ferry", e); Q = M = null; }
  if (!Q) return;
  // the pier and the ship at Mehamn (14.5a2a): a fault here leaves the landing as it was
  try { if (sitePier(M)) { buildPier(); if (a.veh && a.veh.floor !== floorAt) { PREVFLOOR = a.veh.floor || null; a.veh.floor = floorAt; } } } catch (e) { console.error("TLX ferry pier", e); if (!(PIER && PIER.grp)) PIER = null; }
  // the gangways (14.5a2b): a fault here leaves that port boarding from its sign
  for (const [p, site] of [[Q, siteGangQuay], [M, siteGangMehamn]]) { try { const G = site(p); if (G) { buildGang(G); p.gang = G; } } catch (e) { console.error("TLX ferry gangway", e); p.gang = null; } }
  if (!PREVFLOOR && a.veh && a.veh.floor !== floorAt) { PREVFLOOR = a.veh.floor || null; a.veh.floor = floorAt; }   // no pier: the gangway is still a floor
  if (!a.footx.includes(PROV)) a.footx.push(PROV);
  if (a.ferryx && !a.ferryx.includes(callNote)) a.ferryx.push(callNote);
  if (a.TABLET.addLayer && !PINNED) { PINNED = true; a.TABLET.addLayer("marks", () => on() ? [{ x: M.x, z: M.z, name: "MEHAMN KAI · FERRY", glyph: "F", col: "#9fc4e8" }] : []); }
}
TLX.register({ id: "ferry", v: 1, state0: () => ({ n: 0 }), migrate: st => st, init, tick });
if (TLX.option) TLX.option({ id: "ferrypax", name: "Ferry as a passenger", hint: "The coastal ferry takes you (and your sled or truck, as deck cargo) between Kjøllefjord and Mehamn for a fare: northbound from the pier in the morning, southbound from Mehamn's landing in the evening. Off = she carries freight and mail only." });
window.TLXF = { PAX, ports: () => ({ quay: Q, mehamn: M }), sailings: (id, H) => sailings(id === "mehamn" ? M : Q, H === undefined ? api.GS.hour : H).map(s => ({ open: s.open, dep: s.dep, arr: s.arr, cancelled: s.cancelled, delay: s.delay })), status: id => status(id === "mehamn" ? M : Q), timetable: id => timetable(id === "mehamn" ? M : Q), fareOf: id => fareOf(id === "mehamn" ? M : Q), block: id => block(id === "mehamn" ? M : Q), press: id => press(id === "mehamn" ? M : Q), board: id => board(id === "mehamn" ? M : Q), pass: () => PASS, cargoOf: id => cargoOf(id === "mehamn" ? M : Q), truckSpot: (id, d) => truckSpot(id === "mehamn" ? M : Q, d), armed: () => !!ARM, on,
  SHIP, pier: () => PIER, berth: () => BERTH, ship: () => SHP, lines: () => LINES, shipAt, shipPose: st => shipPose(st || shipAt()), pierFloor, pierAt,
  callNote,
  GANG, gang: id => (id === "mehamn" ? M : Q) ? (id === "mehamn" ? M : Q).gang || null : null, gangFloor };
})();
