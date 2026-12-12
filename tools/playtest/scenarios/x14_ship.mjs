// Expansion slice 14.5a2a: the ship at Mehamn (tlx-ferry.js v2). Asserts, exit 1 on a failure.
//   a timber pier runs from Mehamn's landing out over the inlet, walked on like a jetty (the boat jetties still are),
//   with a boom at the waterline that leaves a gap for people; the ferry is the game's own steamer drawn a second
//   time (shared geometry), berthed along the pier with her whole hull over water, bow to the open sea; her calls
//   here are the passenger timetable's (southbound alongside 17:00-17:45, northbound from 11:15 for half an hour),
//   she comes in bow first, swings where the inlet is wide and backs down to the pier, leaves bow first, and never
//   touches land or the pier on the way; she is never in sight here and at Kjøllefjord at once; a cancelled call does
//   not come and a late one comes late; standing at Mehamn you are told when she is alongside and when she casts
//   off (not from Kjøllefjord); a northbound passenger steps off beside her; the option off hides her and leaves the
//   pier. NOSTILLS=1 skips the stills.
import { boot, ev, down, up, sleep, done, reload, shot, sideCam, camOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const STILLS = !process.env.NOSTILLS;
const recOn = () => ev(`(() => { window.__tsaw = []; if (!window.__trec) window.__trec = setInterval(() => { const a = (typeof TOASTQ !== "undefined" ? TOASTQ.map(t => t.msg || t[0] || String(t)) : []).concat([...document.querySelectorAll("#toasts > *")].map(e => e.textContent)); for (const m of a) if (!window.__tsaw.includes(m)) window.__tsaw.push(m); }, 80); return 1; })()`);
const clearToasts = () => ev(`(() => { if (typeof TOASTQ !== "undefined") TOASTQ.length = 0; document.getElementById("toasts").textContent = ""; window.__tsaw = []; return 1; })()`);
const toasts = () => J(`window.__tsaw || []`);
const waitToast = async (re, ms) => { for (let t = 0; t < ms; t += 250) { await sleep(250); if ((await toasts()).some(m => re.test(m))) return true; } return false; };
const near = (a, b, e) => Math.abs(a - b) <= e;
const at = async (id, sled = 10) => { await ev(`(() => { const p = TLXF.ports().${id}; crashCancel(); FOOT.on = true; FOOT.g.visible = true; FOOT.x = p.x; FOOT.z = p.z; FOOT.yaw = p.yaw; FOOT.y = surf(p.x, p.z); FOOT.sp = 0;
  if (${sled}) { const x = p.x - p.sea[0] * ${sled}, z = p.z - p.sea[1] * ${sled}; P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; P.safe = { x, z, yaw: P.yaw }; }
  recenter(p.x, p.z, true); return 1; })()`); await sleep(700); };
const hour = async h => { await ev(`(() => { GS.hour = ${h}; const r = TLX.state("roads"); if (r) r.h = GS.hour; STEAMER.memo = {}; return 1; })()`); await sleep(400); };
const ship = () => J(`(() => { const s = TLXF.ship(), b = TLXF.berth(), st = TLXF.shipAt(); return { s: st.s, vis: s.visible, d: Math.hypot(s.position.x - b.x, s.position.z - b.z), yaw: s.rotation.y, along: (s.position.x - b.x) * b.fx + (s.position.z - b.z) * b.fz, bow: (() => { s.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0, 40); s.localToWorld(v); return ((v.x - s.position.x) * b.fx + (v.z - s.position.z) * b.fz) / 40; })(), lines: TLXF.lines().visible, wake: s.userData.wake ? s.userData.wake.visible : null, base: steamer.visible, hour: GS.hour }; })()`);
const waitPass = async () => { for (let i = 0; i < 80; i++) { await sleep(250); if (!(await ev(`!!TLXF.pass()`))) return true; } return false; };

await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; TLX.monday = () => {}; true`);
await hour(41.2); await sleep(400);          // her first call builds her (after the world's meshes are baked)
await hour(38); await recOn();

// ---- A. the pier and the berth
const A = await J(`(() => { const p = TLXF.pier(), b = TLXF.berth(), m = TLXF.ports().mehamn, S = TLXF.SHIP; if (!p) return null;
  const mid = TLXF.pierAt(S.pu, (p.w0 + p.w1) / 2), end = TLXF.pierAt(S.pu, p.w1 - 1), root = TLXF.pierAt(S.pu, p.w0 + 0.5), off = TLXF.pierAt(S.pu + S.wid / 2 + 0.6, (p.w0 + p.w1) / 2), bm = TLXF.pierAt((p.boom.u0 + p.boom.u1) / 2, p.boom.w), gp = TLXF.pierAt(p.boom.gap, p.boom.w);
  let hull = 0, n = 0; if (b) for (let v = -S.aft; v <= S.fore - 3; v += 4) for (const u of [-7, 0, 7]) { const x = b.x + b.fx * v + p.ex * u, z = b.z + b.fz * v + p.ez * u; n++; if (isSea(x, z) && TLXF.pierFloor(x, z) === null) hull++; }
  const geo = new Set(); steamer.traverse(o => { if (o.geometry) geo.add(o.geometry.uuid); }); let meshes = 0, shared = 0; const sh = TLXF.ship(); if (sh) sh.traverse(o => { if (o.geometry) { meshes++; if (geo.has(o.geometry.uuid)) shared++; } });
  const sp = new THREE.Vector3(); m.grp.children[0].getWorldPosition(sp); const oc = { x: (m.obs[0].x + m.obs[1].x) / 2, z: (m.obs[0].z + m.obs[1].z) / 2 };
  const yd = window.TLXB && TLXB.yard && TLXB.yard();
  return { len: p.w1 - p.w0, w0: p.w0, ws: p.ws, deck: p.y, yG: p.yG, fMid: VEH.floor(mid[0], mid[1]), fEnd: VEH.floor(end[0], end[1]), fRoot: VEH.floor(root[0], root[1]), fOff: VEH.floor(off[0], off[1]), seaMid: isSea(mid[0], mid[1]), seaEnd: isSea(end[0], end[1]), seaOff: isSea(off[0], off[1]), rootG: groundAt(root[0], root[1]), walk: walkFloor(end[0], end[1]),
    grp: !!(p.grp && p.grp.visible), kids: p.grp ? p.grp.children.length : 0, obs: p.obs.length, boomOb: !!obNear(bm[0], bm[1], 0.2), gapOb: !!obNear(gp[0], gp[1], 0.3), gapW: p.boom.u0 - (S.pu - S.wid / 2),
    jetty: yd ? [TLXB.floorAt(yd.door.x, yd.door.z), VEH.floor(yd.door.x, yd.door.z)] : null, shelter: Math.hypot(sp.x - oc.x, sp.z - oc.z),
    b: b && { sd: b.sd, hull, n, gap: Math.abs(b.uc - S.pu) - S.wid / 2 - S.beam / 2, head: b.head, L: b.L, turnD: b.turnD, out: Math.sin(b.headA) * b.fx + Math.cos(b.headA) * b.fz, lap: p.w1 - (b.w - S.aft) },
    ship: sh && { vis: sh.visible, meshes, shared, own: sh !== steamer, nav: sh.userData.nav.length, navOwn: sh.userData.nav.every((s, i) => s.material !== steamer.userData.nav[i].material), wake: !!sh.userData.wake, baseUD: !!(steamer.userData.funnel && steamer.userData.nav) } }; })()`);
console.log("pier:", JSON.stringify(A));
ok(A && A.grp && A.len > 30 && A.kids > 30, `Mehamn has a timber pier, ${A && A.len.toFixed(0)} m long, off the landing`);
ok(A && near(A.fMid, A.deck, 0.01) && near(A.fEnd, A.deck, 0.01) && near(A.fRoot, A.deck, 0.01) && A.seaMid && A.seaEnd && near(A.walk, A.deck, 0.01) && A.deck - A.yG < 1.3 && A.deck > 1, `its deck is a level floor over the sea (${A && A.deck.toFixed(2)} m above the water, ${A && ((A.deck - A.yG) * 100).toFixed(0)} cm above the landing), out to its head`);
ok(A && A.fOff === null && A.seaOff, "beside the pier there is no floor: the water");
ok(A && A.rootG > A.deck - 0.45 && A.rootG <= A.deck && A.w0 < A.ws, `the pier's root is on the land, the planks clear of the ground (${A && ((A.deck - A.rootG) * 100).toFixed(0)} cm over it)`);
ok(A && A.obs >= 6 && A.boomOb && !A.gapOb && A.gapW > 1.4, `a boom at the waterline is solid, with a ${A && A.gapW.toFixed(2)} m gap for people`);
ok(A && (!A.jetty || (A.jetty[0] !== null && A.jetty[0] === A.jetty[1])), "the boat jetties are still floors (the boatyard's door)");
ok(A && A.shelter < 1.6, `the waiting shelter's solid circles are where the shelter stands (${A && A.shelter.toFixed(1)} m)`);
ok(A && A.b && A.b.hull === A.b.n && A.b.gap > 0.5 && A.b.gap < 1.5 && A.b.lap > 30, `the berth: her whole hull over water (${A && A.b && A.b.hull}/${A && A.b && A.b.n} points), ${A && A.b && A.b.gap.toFixed(1)} m off the pier's side, ${A && A.b && A.b.lap.toFixed(0)} m of her along it`);
ok(A && A.b && A.b.head && A.b.L > 400 && A.b.turnD > 100 && A.b.out > 0.4, `a way out to the open sea (${A && A.b && A.b.L.toFixed(0)} m) with room to swing ${A && A.b && A.b.turnD} m off the pier`);
ok(A && A.ship && A.ship.own && A.ship.meshes >= 6 && A.ship.meshes < 40 && A.ship.shared === A.ship.meshes && A.ship.nav === 5 && A.ship.navOwn && A.ship.wake && A.ship.baseUD && !A.ship.vis, `the ship is the steamer drawn again: ${A && A.ship && A.ship.meshes} meshes, all on the steamer's own geometry, her own lights; out of sight at 14:00`);

// ---- B. walking the pier: through the boom's gap, out over the water, not off the side
await at("mehamn", 12);
await ev(`(() => { const p = TLXF.pier(), [x, z] = TLXF.pierAt(p.boom.gap, p.boom.w - 2.5); FOOT.x = x; FOOT.z = z; FOOT.yaw = Math.atan2(p.dx, p.dz); FOOT.sp = 0; FOOT.y = walkFloor(x, z); return 1; })()`); await sleep(400);
await down("KeyW"); let W1 = null;
for (let i = 0; i < 100; i++) { await sleep(300); W1 = await J(`(() => { const p = TLXF.pier(), rx = FOOT.x - p.x, rz = FOOT.z - p.z; return { w: rx * p.dx + rz * p.dz, u: rx * p.ex + rz * p.ez, sea: isSea(FOOT.x, FOOT.z), fl: VEH.floor(FOOT.x, FOOT.z), y: FOOT.y, deck: p.y, ws: p.ws, on: FOOT.on }; })()`); if (W1.w > W1.ws + 7) break; }
await up("KeyW"); console.log("walked:", JSON.stringify(W1));
ok(W1.w > W1.ws + 7 && W1.sea && W1.fl !== null && near(W1.y, W1.deck, 0.12) && W1.on, `on foot through the gap and ${(W1.w - W1.ws).toFixed(1)} m out over the water, on the planks`);
await ev(`(() => { const p = TLXF.pier(); FOOT.yaw = Math.atan2(p.ex, p.ez); return 1; })()`); await down("KeyW");
const W2q = () => J(`(() => { const p = TLXF.pier(), rx = FOOT.x - p.x, rz = FOOT.z - p.z; return { u: rx * p.ex + rz * p.ez - TLXF.SHIP.pu, fl: VEH.floor(FOOT.x, FOOT.z), y: FOOT.y, deck: p.y }; })()`);
let W2 = await W2q(); for (let i = 0, still = 0; i < 40 && still < 3; i++) { await sleep(500); const q = await W2q(); still = Math.abs(q.u - W2.u) < 0.02 ? still + 1 : 0; W2 = q; }   // until the edge has stopped you
await up("KeyW");
console.log("sideways:", JSON.stringify(W2));
ok(W2.fl !== null && Math.abs(W2.u) < 3 && Math.abs(W2.u) > 2.3 && near(W2.y, W2.deck, 0.12), `walking across the deck stops at its edge (${W2.u.toFixed(2)} m from the middle of a 6 m deck), still on the planks`);

// ---- C. her calls at Mehamn are the passenger timetable's; never here and at Kjøllefjord at once
const C = await J(`(() => { const f = H => { const s = TLXF.shipAt(H); return s.s + (s.c ? ":" + s.c.dir[0] : ""); }; let both = 0; for (let H = 24; H < 120; H += 0.05) { if (TLXF.shipAt(H).s !== "away" && steamerAt(H).s !== "away") both++; }
  const s = TLXF.shipAt(41.2), n = TLXF.shipAt(59.4); return { at: [38, 40.7, 41.2, 41.9, 42.4, 58.95, 59.4, 59.9, 60.4].map(f), both, s: [s.from, s.till], n: [n.from, n.till] }; })()`);
console.log("calls:", JSON.stringify(C));
ok(C.at.join() === "away,arriving:s,in:s,leaving:s,away,arriving:n,in:n,leaving:n,away", "day 2: southbound comes in before 17:00, lies alongside, leaves after 17:45; day 3: northbound the same round 11:15");
ok(near(C.s[0], 41, 0.01) && near(C.s[1], 41.75, 0.01) && near(C.n[0], 59.25, 0.01) && near(C.n[1], 59.75, 0.01), "alongside 17:00-17:45 southbound (the boarding window) and 11:15-11:45 northbound (from the minute a passenger lands)");
ok(C.both === 0, "over four days she is never in sight at Mehamn and at Kjøllefjord at the same hour");

// ---- D. the ship herself follows
await at("mehamn", 12);
await hour(41.2); let s = await ship(); console.log("17:12:", JSON.stringify(s));
ok(s.s === "in" && s.vis && s.d < 0.5 && s.bow > 0.99 && s.lines && s.wake === false && !s.base, "17:12: she lies at the pier, bow to the sea, lines ashore, no wake; nothing at Kjøllefjord");
if (STILLS) {
  await ev(`QG.on = false; renderer.setPixelRatio(1.5); FOOT.g.visible = true; true`); await sideCam();
  const cam = (u, w, h, lu, lw, lh) => ev(`window.camOv = c => { const p = TLXF.pier(), a = TLXF.pierAt(${u}, ${w}), b = TLXF.pierAt(${lu}, ${lw}); c.position.set(a[0], Math.max(0, groundAt(a[0], a[1])) + ${h}, a[1]); c.lookAt(b[0], ${lh}, b[1]); }; true`);
  await cam(-9, -6, 3.2, 3, 60, 4); await sleep(700); await shot("s1_night_from_landing");
  await hour(59.4); await ev(`(() => { const [x, z] = TLXF.pierAt(-2.6, 3); FOOT.x = x; FOOT.z = z; FOOT.y = walkFloor(x, z); return 1; })()`); await sleep(500);
  await cam(-9, -6, 3.2, 3, 60, 4); await sleep(700); await shot("s2_day_from_landing");
  await cam(-34, 30, 9, 4, 62, 3); await sleep(600); await shot("s3_day_side");
  await cam(-1.5, 16, 3.1, 1, 70, 3.2); await sleep(600); await shot("s4_day_on_pier");
  await cam(-60, 150, 30, 6, 60, 2); await sleep(600); await shot("s5_day_from_sea");
  await cam(2.2, 8, 2.6, -1, 24, 1.4); await sleep(600); await shot("s6_boom");
  await hour(58.99); await cam(-40, 20, 34, 8, 230, 2); await sleep(600); await shot("s7_arriving");
  await camOff();
}
await hour(40.7); s = await ship(); console.log("16:42:", JSON.stringify(s));
ok(s.s === "arriving" && s.vis && s.d > 100 && s.along > 80 && !s.lines, `16:42: she is in the inlet, ${s.d.toFixed(0)} m off and coming, no lines yet`);
await hour(41.93); s = await ship(); console.log("17:56:", JSON.stringify(s));
/* bow: her heading against the pier's line. She steers for the longest run of open water once 60 m off, which from the pier at the head of the bay (Mehamn moved to its shore: ART.md item 3) is 50 degrees off the pier's line (0.64); it was within 45 (0.7) */
ok(s.s === "leaving" && s.vis && s.d > 20 && s.along > 20 && s.bow > 0.5 && !s.lines && s.wake === true, `17:56: she is ${s.d.toFixed(0)} m off the pier going out bow first, a wake behind her`);
await hour(42.4); s = await ship();
ok(s.s === "away" && !s.vis && !s.lines, "18:24: gone");

// ---- E. her whole way in and out is over water and clear of the pier
const E = await J(`(() => { const b = TLXF.berth(), p = TLXF.pier(), S = TLXF.SHIP; let bad = 0, n = 0, astern = 0, far = null, turned = 0; const worst = [];
  for (const k of ["arriving", "leaving"]) for (let q = 0; q <= 1.0001; q += 0.01) { const o = TLXF.shipPose({ s: k, p: Math.min(1, q) }), fx = Math.sin(o.yaw), fz = Math.cos(o.yaw);
    if (k === "arriving") { if (q === 0) far = { yaw: Math.cos(o.yaw - b.headA - Math.PI), d: o.d }; if (o.astern) astern++; if (Math.cos(o.yaw - b.headA) < -0.2) turned++; }
    for (const [u, v] of [[0, S.fore - 1], [0, -S.aft], [7, -S.aft], [-7, -S.aft], [7, 40], [-7, 40], [7, 0], [-7, 0], [7, 20], [-7, 20], [7, -22], [-7, -22]]) { const x = o.x + fx * v + fz * u, z = o.z + fz * v - fx * u; n++; if (!isSea(x, z) || TLXF.pierFloor(x, z) !== null) { bad++; if (worst.length < 4) worst.push([k, +q.toFixed(2), u, v, Math.round(o.d)]); } } }
  const e0 = TLXF.shipPose({ s: "arriving", p: 1 }), l0 = TLXF.shipPose({ s: "leaving", p: 0 });
  return { bad, n, astern, far, turned, worst, e0: Math.hypot(e0.x - b.x, e0.z - b.z) + Math.abs(e0.yaw - b.yaw), l0: Math.hypot(l0.x - b.x, l0.z - b.z) + Math.abs(l0.yaw - b.yaw) }; })()`);
console.log("path:", JSON.stringify(E));
ok(E.bad === 0, `coming in and going out, ${E.n} hull points over 202 poses: all over water, none on the pier`);
ok(E.far && E.far.yaw > 0.95 && E.far.d > 400 && E.turned > 5 && E.astern > 5 && E.e0 < 0.01 && E.l0 < 0.01, `she comes in bow first from ${E.far && E.far.d.toFixed(0)} m, swings, backs the last stretch and ends on the berth; she leaves from it`);

// ---- F. a cancelled call does not come; a late one comes late
await hour(36);
const F = await J(`(() => { const c = steamerCalls(39, 44, true).find(c => c.dir === "southbound"); c.state = "cancelled"; const a = TLXF.shipAt(41.2).s; c.state = "delayed"; c.delay = 2; c.arr += 2; c.dep += 2; const b = [TLXF.shipAt(41.2).s, TLXF.shipAt(43.2).s, TLXF.shipAt(42.7).s]; STEAMER.memo = {}; return { a, b }; })()`);
ok(F.a === "away" && F.b.join() === "away,in,arriving", "the southbound cancelled for weather: no ship at 17:12; two hours late: she is alongside at 19:12 instead");

// ---- G. told at Mehamn when she is alongside and when she casts off; not told at Kjøllefjord
await at("mehamn", 12); await hour(40.985); await clearToasts();
ok(await waitToast(/southbound ferry is alongside at Mehamn until 17:45.*boards for Kjøllefjord/, 9000), "standing at Mehamn as she comes alongside: a line says so, till when, and where she boards");
await hour(41.74); await clearToasts();
ok(await waitToast(/cast off from Mehamn/, 9000), "and a line when she casts off");
await at("quay", 0); await hour(40.985); await clearToasts(); await sleep(4000);
const tq = await toasts(); ok((await ev(`TLXF.shipAt().s`)) === "in" && !tq.some(m => /Mehamn/.test(m)), "at Kjøllefjord, 3.4 km off, nothing is said about Mehamn");

// ---- H. a northbound passenger steps off beside her
await ev(`GS.cash = 500; true`); await hour(56.5); await at("quay", 0); await clearToasts();
await ev(`TLXF.board("quay")`); await sleep(200);   // by her gangway since 14.5a2b (x14_gangway.mjs walks it)
ok(await ev(`!!TLXF.pass()`) && await waitPass(), "aboard the northbound at the Kjøllefjord pier; the passage ends");
await sleep(900); s = await ship();
const H = await J(`(() => { const m = TLXF.ports().mehamn, sh = TLXF.ship(); const G = TLXF.gang("mehamn"); return { d: Math.hypot(FOOT.x - (G.ox + G.dx * (G.len - 0.5)), FOOT.z - (G.oz + G.dz * (G.len - 0.5))), ship: Math.hypot(FOOT.x - sh.position.x, FOOT.z - sh.position.z), cash: GS.cash }; })()`);
console.log("landed:", JSON.stringify(s), JSON.stringify(H));
ok(H.d < 1.5 && s.s === "in" && s.vis && s.d < 0.5 && H.ship < 110 && near(s.hour, 59.25, 0.05) && H.cash === 465, `at Mehamn 11:15 at the head of her gangway with the ship at the pier, ${H.ship.toFixed(0)} m from her middle`);
ok((await toasts()).some(m => /^Mehamn, 11:15/.test(m) && /She lies at the pier here until 11:45/.test(m)), "and the arrival line says she lies at the pier until 11:45");

// ---- I. the option off hides her; the pier stays
await ev(`TLX.setOn("ferrypax", false); true`); await sleep(500);
const I = await J(`(() => { const p = TLXF.pier(), e = TLXF.pierAt(TLXF.SHIP.pu, p.w1 - 2); return { vis: TLXF.ship().visible, lines: TLXF.lines().visible, pier: p.grp.visible, fl: VEH.floor(e[0], e[1]) !== null }; })()`);
ok(!I.vis && !I.lines && I.pier && I.fl, "option off during her call: no ship, no lines; the pier stands and is still a floor");
await ev(`TLX.setOn("ferrypax", true); true`); await sleep(500);
ok((await ship()).vis, "option on again: she is back");

// ---- J. after a reload
await ev(`save(); true`); await reload(); await sleep(800);
const R = await J(`({ pier: !!TLXF.pier(), ship: !!TLXF.berth(), fl: VEH.floor === undefined ? null : typeof VEH.floor, n: TLX.state("ferry").n })`);
ok(R.pier && R.ship && R.fl === "function" && R.n === 1, "after a reload the pier, her berth and the passage counted are there");

console.log(fails ? `FAILS: ${fails}` : "all ok");
await done(fails ? 1 : 0);
