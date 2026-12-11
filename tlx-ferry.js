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
// boarding sign on the pier, or at the waiting shelter on Mehamn's landing (built here: the low shore 430 m north of
// the village, with a plowed lane down to it and a pin on the Map). The first press says what it will cost and when
// you get there; a second press inside PAX.arm seconds goes aboard. Fare PAX.fare; your sled goes as deck cargo for
// PAX.sled more if it is the machine you are on and stands within PAX.sledR of the sign (anything towed behind it and
// what is strapped on come with it). A truck or a boat stays behind. The passage is a fade: the clock runs on to her
// arrival (in steps of PAX.step h, so the roads, the mail and the weather see hours pass, not a night's sleep), you
// stand at the other port with the sled beside you, and the fare is taken on arrival. A foot passenger at Mehamn is
// never refused for want of cash (the purser takes what you have): nobody is stranded on the far coast.
//
// Saved: x.sys.ferry { n } (passages made). Off = no prompt, no shelter, no pin (the plowed lane stays).
//
// Since 14.5a2a the ship is SEEN at Mehamn: a timber pier off the landing and the steamer herself alongside it during
// her calls there (block comment "the ship at Mehamn" below). Boarding is still from the sign (the gangway is 14.5a2b).
(() => {
"use strict";
if (!window.TLX || !TLX.register) return;
const PAX = { fare: 35, sled: 45, north: 1.75, south: 2.0, call: 0.75, reach: 4.5, sledR: 40, arm: 8, step: 1, stepMs: 130, darkMs: 600 };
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
// does the sled come too? Only the sled itself (the machine you're on when no truck or boat is), parked by the sign
function sledAt(port) { const P = api.P; return !api.veh.cur && !api.BOG.on && Math.hypot(P.x - port.x, P.z - port.z) < PAX.sledR; }
function fareOf(port) { const sled = sledAt(port); return { sled, fare: PAX.fare + (sled ? PAX.sled : 0) }; }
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
    ? `With the sled it is ${cash(f.fare)} and you have ${cash(GS.cash)}. On foot it is ${cash(PAX.fare)}: leave the sled more than ${PAX.sledR} m from the sign and it stays here.`
    : `The fare is ${cash(f.fare)}. You have ${cash(GS.cash)}.`;
  return "";
}
function timetable(port) {
  const st = status(port), d = other(port).name, t = api.fmtTime;
  const can = st.cancelled ? ` The ${port.dir} due to sail ${t(st.cancelled.dep)} is cancelled for weather.` : "";
  if (st.now) return `The ${port.dir} ferry for ${d} is boarding: she sails ${t(st.now.dep)}, ${d} about ${t(st.now.arr)}.`;
  if (!st.next) return `No ferry for ${d} on the board.${can}`;
  return `Next ferry for ${d}: the ${port.dir} boards here from ${t(st.next.open)} and sails ${t(st.next.dep)}${st.next.delay ? " (running " + st.next.delay + " h late)" : ""}, ${d} about ${t(st.next.arr)}. ${cash(PAX.fare)} on foot, ${cash(PAX.fare + PAX.sled)} with a sled on deck.${can}`;
}
function press(port) {
  const why = block(port); if (why) { api.toast(why, status(port).now ? "warn" : "info"); ARM = null; return false; }
  const now = performance.now();
  if (ARM && ARM.port === port && now < ARM.until) { ARM = null; return board(port); }
  const st = status(port), f = fareOf(port), d = other(port).name, t = api.fmtTime;
  ARM = { port, until: now + PAX.arm * 1000 };
  api.toast(`${port.dir[0].toUpperCase() + port.dir.slice(1)} ferry: sails ${t(st.now.dep)}, ${d} about ${t(st.now.arr)}. ${f.sled ? `${cash(PAX.fare)} for you and ${cash(PAX.sled)} for the sled on deck: ${cash(f.fare)}` : `${cash(f.fare)} on foot${api.veh.cur ? "; what you drove here stays here" : "; your sled stays here (bring it within " + PAX.sledR + " m of the sign to ship it)"}`}, paid on arrival. ${api.btn("use")} again to go aboard.`, "info");
  return true;
}
function fadeEl() {
  if (!FADE) { FADE = document.createElement("div"); FADE.id = "tlxfFade"; FADE.style.cssText = "position:fixed;inset:0;z-index:5;background:#05070a;opacity:0;pointer-events:none;transition:opacity .5s linear"; document.body.appendChild(FADE); }
  return FADE;
}
function board(port) {
  const why = block(port); if (why) { api.toast(why, "warn"); return false; }
  const st = status(port), f = fareOf(port);
  PASS = { from: port, to: other(port), arr: st.now.arr, dep: st.now.dep, sled: f.sled, fare: f.fare, t: performance.now(), last: 0 };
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
function arrive() {
  const p = PASS, to = p.to, GS = api.GS, F = api.FOOT, P = api.P, W = api.world, st = S();
  GS.hour = Math.max(GS.hour, p.arr);
  F.x = to.x; F.z = to.z; F.yaw = to.yaw; F.sp = 0; F.y = W.surf(F.x, F.z);
  let shipped = false;
  if (p.sled && !api.veh.cur) {
    const s = sledSpot(to);
    if (s) { P.x = s.x; P.z = s.z; P.yaw = to.yaw; P.vx = P.vy = P.vz = 0; P.yr = 0; P.pitch = P.roll = 0; P.y = W.surf(s.x, s.z) + 0.3; P.safe = { x: s.x, z: s.z, yaw: P.yaw }; if (api.towSnap) api.towSnap(); shipped = true; }
  }
  const fare = shipped ? p.fare : PAX.fare, paid = Math.min(fare, Math.max(0, GS.cash)); GS.cash -= paid;
  st.n = (st.n | 0) + 1;
  api.recenter(F.x, F.z, true); api.camState.init = false; api.camState.yaw = F.yaw;
  const back = status(to).next, t = api.fmtTime;
  const lie = to === M && BERTH && !NOSHIP ? shipAt() : null;
  api.toast(`${to.name}, ${t(GS.hour)}. ${cash(paid)} for the passage${shipped ? ", the sled craned off beside you" : ""}${paid < fare ? " (all you had on you: the purser let it go)" : ""}. ${back ? `The ${to.dir} for ${p.from.name} boards here from ${t(back.open)} and sails ${t(back.dep)}.` : ""}${lie && lie.s === "in" ? ` She lies at the pier here until ${t(lie.till)}.` : ""}`, "good");
  api.save(); if (api.TABLET.refresh) api.TABLET.refresh();
  endPass();
}
function tick(dt) {
  if (!api) return;
  if (M && M.grp) { const v = on(); if (M.grp.visible !== v) { M.grp.visible = v; if (Q.grp) Q.grp.visible = v; for (const o of M.obs) v ? api.world.addOb(o) : api.world.dropOb(o); } }
  shipTick(dt);
  if (ARM && performance.now() > ARM.until) ARM = null;
  if (!PASS) return;
  const GS = api.GS, now = performance.now();
  if (GS.dead || !api.FOOT.on) { endPass(); return; }                           // something else took the player: no passage, no fare
  api.FOOT.sp = 0; api.FOOT.x = PASS.from.x; api.FOOT.z = PASS.from.z;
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
function floorAt(x, z) { const y = pierFloor(x, z); return y !== null ? y : PREVFLOOR ? PREVFLOOR(x, z) : null; }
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
  if (prev === null || prev === st.s || (api.started && !api.started())) return;
  const me = api.FOOT.on ? api.FOOT : api.P, near = Math.hypot(me.x - M.x, me.z - M.z) < SHIP.hear;
  if (st.s === "in") { horn(BERTH.x, BERTH.z); if (near) api.toast(`The ${st.c.dir} ferry is alongside at Mehamn until ${api.fmtTime(st.till)}.${st.c.dir === "southbound" ? " She boards for Kjøllefjord at the sign on the landing." : ""}`); }
  else if (prev === "in") { horn(BERTH.x, BERTH.z); if (near) api.toast("The ferry's cast off from Mehamn."); }
}
const PROV = {
  use() {
    if (!on() || !idle()) return null;
    const F = api.FOOT, port = portAt(F.x, F.z); if (!port) return null;
    const st = status(port), d = other(port).name;
    if (st.now) { const f = fareOf(port); return { label: "BOARD", hint: () => api.keyHint("use", `board the ${port.dir} ferry for ${d} · sails ${api.fmtTime(st.now.dep)} · ${cash(f.fare)}${f.sled ? " with the sled" : ""}`), act: () => press(port) }; }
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
  if (!a.footx.includes(PROV)) a.footx.push(PROV);
  if (a.TABLET.addLayer && !PINNED) { PINNED = true; a.TABLET.addLayer("marks", () => on() ? [{ x: M.x, z: M.z, name: "MEHAMN KAI · FERRY", glyph: "F", col: "#9fc4e8" }] : []); }
}
TLX.register({ id: "ferry", v: 1, state0: () => ({ n: 0 }), migrate: st => st, init, tick });
if (TLX.option) TLX.option({ id: "ferrypax", name: "Ferry as a passenger", hint: "The coastal ferry takes you (and your sled, as deck cargo) between Kjøllefjord and Mehamn for a fare: northbound from the pier in the morning, southbound from Mehamn's landing in the evening. Off = she carries freight and mail only." });
window.TLXF = { PAX, ports: () => ({ quay: Q, mehamn: M }), sailings: (id, H) => sailings(id === "mehamn" ? M : Q, H === undefined ? api.GS.hour : H).map(s => ({ open: s.open, dep: s.dep, arr: s.arr, cancelled: s.cancelled, delay: s.delay })), status: id => status(id === "mehamn" ? M : Q), timetable: id => timetable(id === "mehamn" ? M : Q), fareOf: id => fareOf(id === "mehamn" ? M : Q), block: id => block(id === "mehamn" ? M : Q), press: id => press(id === "mehamn" ? M : Q), board: id => board(id === "mehamn" ? M : Q), pass: () => PASS, armed: () => !!ARM, on,
  SHIP, pier: () => PIER, berth: () => BERTH, ship: () => SHP, lines: () => LINES, shipAt, shipPose: st => shipPose(st || shipAt()), pierFloor, pierAt };
})();
