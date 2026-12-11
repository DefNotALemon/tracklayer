// Expansion slice 14.5a2b: the gangway (tlx-ferry.js v3). Asserts, exit 1 on a failure.
//   while the ferry lies alongside, a gangway runs from the quay to a door in her side at both ports (Kjøllefjord:
//   from the slab's edge over the gap to her deckhouse; Mehamn: from the pier's planks to a door in her hull); it is
//   a floor over the water with rails you cannot walk off; the slab's edge, shut to walkers everywhere else, is open
//   only where the gangway is and only while it is out; walking up it to her door IS going aboard (keyboard and a
//   pad: no button), the passage ends at the head of the other port's gangway facing down it, and walking down it is
//   landing; the boat that takes nobody from here, and an empty pocket, turn you back at the door with one line; the
//   sign's use control reads FARE and only quotes; she sails with you on it: you are waved back to its foot and the
//   edge is shut again; the option off takes it all away. NOSTILLS=1 skips the stills.
import { boot, ev, down, up, tap, sleep, done, reload, shot, sideCam, camOff, padSet } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const STILLS = !process.env.NOSTILLS;
const recOn = () => ev(`(() => { window.__tsaw = []; if (!window.__trec) window.__trec = setInterval(() => { const a = (typeof TOASTQ !== "undefined" ? TOASTQ.map(t => t.msg || t[0] || String(t)) : []).concat([...document.querySelectorAll("#toasts > *")].map(e => e.textContent)); for (const m of a) if (!window.__tsaw.includes(m)) window.__tsaw.push(m); }, 80); return 1; })()`);
const clearToasts = () => ev(`(() => { if (typeof TOASTQ !== "undefined") TOASTQ.length = 0; document.getElementById("toasts").textContent = ""; window.__tsaw = []; return 1; })()`);
const toasts = async () => { await sleep(300); return J(`window.__tsaw || []`); };
const near = (a, b, e) => Math.abs(a - b) <= e;
const hour = async h => { await ev(`(() => { GS.hour = ${h}; const r = TLX.state("roads"); if (r) r.h = GS.hour; STEAMER.memo = {}; return 1; })()`); await sleep(450); };
// the sled `sled` m inland of a port's sign (0 = leave it)
const sledAt = (id, sled) => ev(`(() => { const p = TLXF.ports().${id}; const x = p.x - p.sea[0] * ${sled}, z = p.z - p.sea[1] * ${sled}; P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; P.safe = { x, z, yaw: P.yaw }; return 1; })()`);
// stand on a gangway's line, s m from its foot (negative = before it), c m to the side, facing up it (or down)
const stand = async (id, s, c = 0, dn = false) => { await ev(`(() => { const G = TLXF.gang("${id}"); crashCancel(); FOOT.on = true; FOOT.g.visible = true; FOOT.x = G.ox + G.dx * ${s} + G.dz * ${c}; FOOT.z = G.oz + G.dz * ${s} - G.dx * ${c}; FOOT.yaw = Math.atan2(${dn ? "-" : ""}G.dx, ${dn ? "-" : ""}G.dz); FOOT.sp = 0; FOOT.y = walkFloor(FOOT.x, FOOT.z); recenter(FOOT.x, FOOT.z, true); return 1; })()`); await sleep(600); };
const me = id => J(`(() => { const G = TLXF.gang("${id}"), rx = FOOT.x - G.ox, rz = FOOT.z - G.oz, s = rx * G.dx + rz * G.dz, c = rx * G.dz - rz * G.dx; return { s, c, y: FOOT.y, fl: TLXF.gangFloor(FOOT.x, FOOT.z), vf: VEH.floor(FOOT.x, FOOT.z), on: FOOT.on, pass: !!TLXF.pass(), armed: G.armed, out: G.out, cash: GS.cash, hour: GS.hour, len: G.len, y0: G.y0, rise: G.rise, yaw: FOOT.yaw, n: TLX.state("ferry").n, use: footUse(), hint: $("wnHint").textContent }; })()`);
// hold a control until `until(m)` or the walker has stood still for a while; returns the last reading
const walk = async (id, until, press = () => down("KeyW"), release = () => up("KeyW"), max = 60) => { await press(); let m = await me(id), still = 0, trace = [m]; for (let i = 0; i < max && still < 4; i++) { await sleep(350); const q = await me(id); still = Math.hypot(q.s - m.s, q.c - m.c) < 0.015 ? still + 1 : 0; m = q; trace.push(q); if (until(q)) break; } await release(); m.trace = trace; return m; };
const waitPass = async () => { for (let i = 0; i < 80; i++) { await sleep(250); if (!(await ev(`!!TLXF.pass()`))) return true; } return false; };
const quayUV = `(() => { const q = QUAY, c = Math.cos(q.qa), s = Math.sin(q.qa); window.__uv = (x, z) => { const dx = x - q.qx, dz = z - q.qz; return [dx * c + dz * s, -dx * s + dz * c]; }; window.__xz = (u, v) => [q.qx + c * u - s * v, q.qz + s * u + c * v]; return 1; })()`;

await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; TLX.monday = () => {}; true`);
await ev(quayUV);
await hour(41.2); await sleep(400);          // her first call at Mehamn builds her
await hour(38); await recOn();

// ---- A. with no ship in: no gangway, and the slab's edge is shut
const A = await J(`(() => { const q = TLXF.gang("quay"), m = TLXF.gang("mehamn"); if (!q || !m) return { q: !!q, m: !!m };
  const v0 = __uv(q.ox, q.oz)[1], e = __xz(20, v0), mid = [q.ox + q.dx * 1.5, q.oz + q.dz * 1.5], mm = [m.ox + m.dx * 2.2, m.oz + m.dz * 2.2];
  return { q: true, m: true, v0, qLen: q.len, mLen: m.len, qOut: q.out, mOut: m.out, qVis: q.grp.visible || q.door.visible, mVis: m.grp.visible || m.door.visible, edge: obNear(e[0], e[1], 0.36), qFl: VEH.floor(mid[0], mid[1]), mFl: TLXF.gangFloor(mm[0], mm[1]), drop: q.drop.length, obs: q.obs.length, edgeN: QUAY.edge.length, kids: [q.grp.children.length, q.door.children.length] }; })()`);
console.log("no ship:", JSON.stringify(A));
ok(A.q && A.m, "both ports have a gangway built");
ok(A.q && !A.qOut && !A.mOut && !A.qVis && !A.mVis && A.qFl === null && A.mFl === null, "14:00, no ship at either port: no gangway to be seen and no floor where it would lie");
ok(A.q && A.edge && A.drop === 3 && A.obs === 10 && A.edgeN > 20, "the slab's seaward edge is shut where the gangway will lie (the base game's own circles)");

// ---- B. Kjøllefjord, the northbound alongside: the gangway is out
await ev(`GS.cash = 500; true`); await hour(56.5); await sledAt("quay", 10); await stand("quay", -2.5);
const B = await J(`(() => { const G = TLXF.gang("quay"), at = s => [G.ox + G.dx * s, G.oz + G.dz * s], v0 = __uv(G.ox, G.oz)[1]; let clear = true, sea = 0, fl = 0, n = 0;
  for (let s = -4; s < G.len - 0.05; s += 0.25) { const p = at(s); if (obNear(p[0], p[1], 0.36)) clear = false; if (s >= 0) { n++; if (TLXF.gangFloor(p[0], p[1]) !== null && VEH.floor(p[0], p[1]) !== null) fl++; if (isSea(p[0], p[1])) sea++; } }
  const top = at(G.len - 0.02), side = [G.ox + G.dx * 3.4 + G.dz * 0.9, G.oz + G.dz * 3.4 - G.dx * 0.9], beside = __xz(20, v0 + 6), dl = steamer.worldToLocal(new THREE.Vector3(top[0], G.y0, top[1]));
  const boats = [-20, -12, 4, 12].map(v => Math.abs(dl.z - v) - 2.6 - 0.75);
  return { out: G.out, vis: G.grp.visible && G.door.visible, len: G.len, rise: G.rise, y0: G.y0, quay: quayTop(G.ox - G.dx * 0.5, G.oz - G.dz * 0.5), clear, sea, fl, n, yTop: TLXF.gangFloor(top[0], top[1]), sideFl: VEH.floor(side[0], side[1]), sideSea: isSea(side[0], side[1]), beside: obNear(beside[0], beside[1], 0.36), wall: dl.x, alongShip: dl.z, boat: Math.min(...boats), st: steamerAt(GS.hour).s, doorY: G.door.position.y }; })()`);
console.log("quay gangway:", JSON.stringify(B));
ok(B.out && B.vis && B.st === "in", "08:30 with the northbound alongside: the gangway is out, her door open");
ok(B.fl === B.n && B.sea > 4 && B.clear && near(B.y0, B.quay, 0.01), `it is a floor from the slab to her door (${B.len.toFixed(1)} m, ${B.sea} of ${B.n} points over the water), level with the slab at its foot, nothing in the way from 4 m back`);
ok(near(B.wall, -5.4, 0.15) && B.boat > 0.3 && near(B.yTop, B.y0 + B.rise, 0.02) && B.yTop > 8.1 && B.yTop + 1.95 < 11.15, `its head is at her deckhouse wall (${B.wall.toFixed(2)} m off her centre line), ${B.boat.toFixed(1)} m clear of the nearest lifeboat, the door inside the deck's height`);
ok(B.sideFl === null && B.sideSea && B.beside, "beside it there is no floor, only the water; 6 m along, the slab's edge is still shut");
let m = await me("quay");
console.log("at the foot:", JSON.stringify({ use: m.use, hint: m.hint }));
ok(m.use === "FARE" && /northbound ferry for Mehamn, sails 09:30/.test(m.hint) && m.hint.includes("$80") && /with the sled/.test(m.hint) && /gangway/.test(m.hint), "2.5 m from its foot the use control reads FARE: the sailing, $80 with the sled, and to go aboard by the gangway");
await clearToasts(); await tap("KeyE"); let ts = await toasts(); m = await me("quay");
ok(ts.some(t => /sails 09:30/.test(t) && t.includes("$80") && /Walk up the gangway to go aboard/.test(t)) && !(await ev(`TLXF.armed()`)) && !m.pass && m.cash === 500, "the use key quotes and says to walk up the gangway: nothing armed, nothing taken");
await tap("KeyE"); await sleep(300); ok(!(await me("quay")).pass, "a second press does not go aboard: the button never boards while the gangway is out");
if (STILLS) {
  await ev(`QG.on = false; renderer.setPixelRatio(1.5); FOOT.g.visible = true; true`); await sideCam();
  const cam = (s, c, h, ls, lc, lh) => ev(`window.camOv = cm => { const G = TLXF.gang("quay"); cm.position.set(G.ox + G.dx * ${s} + G.dz * ${c}, G.y0 + ${h}, G.oz + G.dz * ${s} - G.dx * ${c}); cm.lookAt(G.ox + G.dx * ${ls} + G.dz * ${lc}, G.y0 + ${lh}, G.oz + G.dz * ${ls} - G.dx * ${lc}); }; true`);
  await hour(57.4); await stand("quay", -1.0);
  await cam(-5.5, 3.2, 2.4, 3, 0, 1.0); await sleep(700); await shot("g1_quay_approach");
  await cam(-2.2, -2.4, 1.9, 3, 0, 0.9); await sleep(600); await shot("g2_quay_close");
  await stand("quay", 2.6); await cam(0.6, 3.6, 1.7, 2.8, 0, 0.9); await sleep(600); await shot("g3_quay_on_it");
  await cam(-2.6, 0, 1.75, 5, 0, 1.2); await sleep(600); await shot("g4_quay_door");
  await camOff(); await hour(56.5);
}

// ---- C. walking up it is going aboard (keyboard); the passage ends at the head of Mehamn's
await stand("quay", -2.5); await clearToasts();
let w = await walk("quay", q => q.pass);
console.log("walked up:", JSON.stringify({ s: w.s, c: w.c, y: w.y, pass: w.pass, cmax: Math.max(...w.trace.map(q => Math.abs(q.c))), ys: w.trace.filter(q => q.s > 0.3).map(q => +(q.y - q.y0).toFixed(2)) }));
ok(w.pass && w.s > w.len - 0.85 && w.s < w.len && Math.abs(w.c) < 0.3, `holding forward from 2.5 m before its foot: aboard at her door (${(w.len - w.s).toFixed(2)} m from the wall), no button pressed`);
ok(w.trace.filter(q => q.s > 0.3 && !q.pass).every(q => q.fl !== null && q.y > q.y0 - 0.05 && q.y < q.y0 + q.rise + 0.08), "all the way up the boots are on the gangway, at the slab's height: never down the drop");
ok((await ev(`(document.getElementById("tlxfFade") || { style: {} }).style.opacity`)) === "1" && (await me("quay")).cash === 500, "the screen goes dark; the fare is not taken yet");
ok(await waitPass(), "the passage ends");
await sleep(500); ts = await toasts(); m = await me("mehamn");
const C = await J(`(() => { const p = TLXF.ports().mehamn, G = TLXF.gang("mehamn"), sh = TLXF.ship(); return { sled: Math.hypot(P.x - p.x, P.z - p.z), sledOb: !!obNear(P.x, P.z, 1.2), ship: TLXF.shipAt().s, vis: G.grp.visible && G.door.visible && sh.visible, face: Math.cos(FOOT.yaw - Math.atan2(-G.dx, -G.dz)), pierY: TLXF.pier().y, sea: isSea(FOOT.x, FOOT.z), hull: (() => { sh.updateMatrixWorld(true); const v = sh.worldToLocal(new THREE.Vector3(G.ox + G.dx * (G.len - 0.2), 0, G.oz + G.dz * (G.len - 0.2))); return [v.x, v.z]; })(), doorTop: G.y0 + G.rise + TLXF.GANG.doorH }; })()`);
console.log("landed:", JSON.stringify(m.s), JSON.stringify(C), ts.join(" | ").slice(0, 260));
ok(near(m.s, m.len - 0.5, 0.15) && Math.abs(m.c) < 0.1 && m.fl !== null && near(m.y, m.fl, 0.06) && C.face > 0.99 && near(m.hour, 59.25, 0.03) && C.ship === "in" && C.vis, "Mehamn 11:15: you stand at the head of her gangway, in her door, facing down it, the ship alongside");
ok(Math.abs(Math.abs(C.hull[0]) - 7) < 0.1 && Math.abs(C.hull[1]) < 40 && C.doorTop < 4.3 && C.sea, `that gangway ends on her hull's side (${Math.abs(C.hull[0]).toFixed(2)} m off her centre line), the door under her white strake`);
ok(m.cash === 420 && m.n === 1 && C.sled < 7 && !C.sledOb && ts.some(t => /^Mehamn, 11:15/.test(t) && t.includes("$80") && /sled craned off by the sign on the landing/.test(t)), "$80 taken on arrival, the sled craned off by the sign on the landing");
await sleep(1500); m = await me("mehamn"); ok(!m.pass && !m.armed, "standing there you are not taken aboard again");
if (STILLS) {
  await ev(`QG.on = false; renderer.setPixelRatio(1.5); FOOT.g.visible = true; true`); await sideCam();
  const cam = (s, c, h, ls, lc, lh) => ev(`window.camOv = cm => { const G = TLXF.gang("mehamn"); cm.position.set(G.ox + G.dx * ${s} + G.dz * ${c}, G.y0 + ${h}, G.oz + G.dz * ${s} - G.dx * ${c}); cm.lookAt(G.ox + G.dx * ${ls} + G.dz * ${lc}, G.y0 + ${lh}, G.oz + G.dz * ${ls} - G.dx * ${lc}); }; true`);
  await cam(-1.6, 4.6, 2.0, 1.6, 0, 0.9); await sleep(700); await shot("g5_mehamn_landed");
  await cam(-1.2, -5.5, 2.6, 2.0, 0, 0.8); await sleep(600); await shot("g6_mehamn_other_side");
  await cam(-4.2, 0.4, 1.8, 3, 0, 1.1); await sleep(600); await shot("g7_mehamn_door");
  await camOff();
}

// ---- D. walking down it is landing; the northbound takes nobody from Mehamn
w = await walk("mehamn", q => q.s < -0.8);
const pierY = C.pierY;
ok(w.s < -0.5 && w.fl === null && near(w.y, pierY, 0.05) && w.on && !w.pass, `walking down it: off its foot onto the pier's planks (${w.y.toFixed(2)} m)`);
await stand("mehamn", -0.9); await clearToasts();
w = await walk("mehamn", q => q.s > q.len - 0.5);
ts = await toasts();
console.log("northbound at Mehamn:", JSON.stringify({ s: w.s, pass: w.pass }), ts.join(" | ").slice(0, 200));
ok(!w.pass && w.s > w.len - 0.85 && ts.filter(t => /Next ferry for Kjøllefjord/.test(t) && /17:00/.test(t)).length === 1 && w.cash === 420, "up it again: she is the northbound and takes nobody from here: one line with the next southbound, nothing taken");
await clearToasts(); await down("KeyW"); await sleep(1600); await up("KeyW"); ts = await toasts();
ok(!ts.some(t => /Next ferry/.test(t)) && !(await me("mehamn")).pass, "pushing on at her door says nothing more");

// ---- E. you cannot walk off its side over the gap
await stand("mehamn", 2.2); await ev(`(() => { const G = TLXF.gang("mehamn"); FOOT.yaw = Math.atan2(G.dz, -G.dx); return 1; })()`);
w = await walk("mehamn", () => false, undefined, undefined, 14);
console.log("sideways (Mehamn):", JSON.stringify({ s: w.s, c: w.c, y: w.y, fl: w.fl }));
ok(Math.abs(w.c) < 0.63 && w.fl !== null && w.y > pierY - 0.02, `walking across it over the gap stops at its rail (${Math.abs(w.c).toFixed(2)} m from its middle), still on it`);

// ---- F. the southbound from Mehamn: short of cash turns you back at the door; on foot with $20 you are taken
await hour(65.2); await ev(`GS.cash = 50; true`); await sledAt("mehamn", 10); await stand("mehamn", -0.9); await clearToasts();
m = await me("mehamn");
ok(m.out && m.use === "FARE" && /southbound ferry for Kjøllefjord, sails 17:45/.test(m.hint) && m.hint.includes("$80"), "17:12, the southbound alongside: at the gangway's foot the use control reads FARE, $80 with the sled");
w = await walk("mehamn", q => q.s > q.len - 0.5); ts = await toasts();
ok(!w.pass && ts.some(t => /With the sled it is \$80 and you have \$50/.test(t)) && w.cash === 50, "$50 and the sled by the sign: turned back at her door, told what a foot passenger pays");
await ev(`(() => { const p = TLXF.ports().mehamn; P.x = p.x - p.sea[0] * 70; P.z = p.z - p.sea[1] * 70; P.y = surf(P.x, P.z) + 0.3; GS.cash = 20; return 1; })()`);
await down("KeyW"); await sleep(1200); await up("KeyW"); ok(!(await me("mehamn")).pass, "staying at the door with the sled moved off: still not aboard (you must come up it again)");
await stand("mehamn", -0.9); await clearToasts();
w = await walk("mehamn", q => q.pass);
ok(w.pass && await waitPass(), "down and up again, on foot with $20: aboard, and the passage ends");
await sleep(500); ts = await toasts(); m = await me("quay");
const F = await J(`(() => { const G = TLXF.gang("quay"); return { ship: steamerAt(GS.hour).s, face: Math.cos(FOOT.yaw - Math.atan2(-G.dx, -G.dz)), vis: G.grp.visible, quayY: QUAY.qy + 0.05 }; })()`);
console.log("back:", JSON.stringify({ s: m.s, y: m.y, hour: m.hour, cash: m.cash }), JSON.stringify(F));
ok(near(m.s, m.len - 0.5, 0.15) && m.fl !== null && near(m.y, m.fl, 0.06) && m.y > F.quayY - 0.02 && F.face > 0.99 && F.ship === "in" && F.vis && near(m.hour, 67.75, 0.03) && m.cash === 0 && m.n === 2, "Kjøllefjord 19:45: at the head of the gangway from her deckhouse, facing the quay, the $20 taken");
w = await walk("quay", q => q.s < -2);
ok(w.s < -1.5 && w.on && near(w.y, F.quayY, 0.03) && w.trace.every(q => q.y > F.quayY - 0.05), `walking down it: onto the slab (${w.y.toFixed(2)} m), never below it`);
await stand("quay", -1.5); await clearToasts(); w = await walk("quay", q => q.s > q.len - 0.5); ts = await toasts();
ok(!w.pass && ts.some(t => /Next ferry for Mehamn/.test(t)), "the southbound lying at Kjøllefjord takes nobody: up her gangway you are told the next northbound");

// ---- G. the drop beside the gangway at Kjøllefjord stays shut
await stand("quay", 1.85); await ev(`(() => { const G = TLXF.gang("quay"); FOOT.yaw = Math.atan2(G.dz, -G.dx); return 1; })()`);
w = await walk("quay", () => false, undefined, undefined, 12);
console.log("sideways (quay):", JSON.stringify({ s: w.s, c: w.c, y: w.y }));
ok(Math.abs(w.c) < 0.64 && w.y > F.quayY - 0.05, `walking across it just past the slab's edge (land 6 m below): held by its rail (${Math.abs(w.c).toFixed(2)} m), not down the drop`);
await stand("quay", -1.2, 1.15);
w = await walk("quay", () => false, undefined, undefined, 12);
console.log("beside (quay):", JSON.stringify({ s: w.s, c: w.c, y: w.y }));
ok(w.y > F.quayY - 0.05 && (w.s < 1.3 || Math.abs(w.c) < 0.64), "walking at the edge beside it: stopped on the slab (or turned onto the gangway), not over the edge");

// ---- H. a pad walks aboard too
await hour(80.5); await ev(`GS.cash = 500; true`); await sledAt("quay", 70); await stand("quay", -2); await clearToasts();
w = await walk("quay", q => q.pass, () => padSet({ 7: 1 }), () => padSet({}));
ok(w.pass && await waitPass(), "next morning's northbound, a pad's trigger held from the quay: aboard at her door, and the passage ends");
m = await me("mehamn"); ok(m.cash === 465 && m.n === 3 && near(m.hour, 83.25, 0.03), "on foot: $35, Mehamn 11:15");

// ---- I. she sails with you on it: waved back to its foot, the edge shut again
await hour(104.5); await stand("quay", 3.0); await clearToasts();
ok((await me("quay")).fl !== null, "the next morning, standing on the Kjøllefjord gangway over the gap");
await hour(105.52); await sleep(500); ts = await toasts(); m = await me("quay");
const I = await J(`(() => { const G = TLXF.gang("quay"), v0 = __uv(G.ox, G.oz)[1], e = __xz(20, v0), h = [G.ox + G.dx * 4.4, G.oz + G.dz * 4.4]; return { out: G.out, vis: G.grp.visible || G.door.visible, edge: obNear(e[0], e[1], 0.36), hull: obNear(h[0], h[1], 0.36), quay: quayTop(FOOT.x, FOOT.z), st: steamerAt(GS.hour).s }; })()`);
console.log("sailed:", JSON.stringify({ s: m.s, y: m.y }), JSON.stringify(I));
ok(I.st === "leaving" && !I.out && !I.vis && m.s < 0 && I.quay !== null && near(m.y, I.quay, 0.03) && ts.some(t => /gangway is coming in/.test(t)), "09:31, she sails: the gangway is gone, you are back on the slab at its foot and told so");
ok(I.edge && I.hull && m.fl === null, "and the slab's edge and her hull are shut again");

// ---- J. the option off takes it away mid-call; on again brings it back
await hour(113.2); await stand("mehamn", -0.9);
ok((await me("mehamn")).out, "17:12 at Mehamn: the gangway is out");
await clearToasts(); await ev(`TLX.setOn("ferrypax", false); true`); await sleep(500);
const K = await J(`(() => { const G = TLXF.gang("mehamn"), p = [G.ox + G.dx * 2.3, G.oz + G.dz * 2.3]; return { out: G.out, vis: G.grp.visible || G.door.visible, fl: VEH.floor(p[0], p[1]), use: footUse() }; })()`);
ok(!K.out && !K.vis && K.fl === null && K.use === null, "option off: no gangway, no door, no floor over the gap, no prompt");
ok(!(await toasts()).some(t => /cast off/.test(t)), "and no line about her casting off: she has not");
await ev(`TLX.setOn("ferrypax", true); true`); await sleep(600);
ok((await me("mehamn")).out, "option on again: it is back");
if (STILLS) {
  await ev(`QG.on = false; renderer.setPixelRatio(1.5); FOOT.g.visible = true; true`); await sideCam(); await stand("mehamn", 0.9);
  await ev(`window.camOv = cm => { const G = TLXF.gang("mehamn"); cm.position.set(G.ox - G.dx * 2.2 + G.dz * 4.2, G.y0 + 2.0, G.oz - G.dz * 2.2 - G.dx * 4.2); cm.lookAt(G.ox + G.dx * 1.8, G.y0 + 1.0, G.oz + G.dz * 1.8); }; true`); await sleep(700); await shot("g8_mehamn_evening");
  await camOff();
}

// ---- K. after a reload
await ev(`save(); true`); await reload(); await sleep(800);
const R = await J(`({ q: !!TLXF.gang("quay"), m: !!TLXF.gang("mehamn"), n: TLX.state("ferry").n })`);
ok(R.q && R.m && R.n === 3, "after a reload both gangways are there and the three passages counted");

console.log(fails ? `FAILS: ${fails}` : "all ok");
await done(fails ? 1 : 0);
