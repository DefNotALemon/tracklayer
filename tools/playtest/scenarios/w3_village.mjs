// W3 (art & world lane, loop/ART.md item 3, Mehamn): a village is a place on the water with streets. Mehamn stands at the
// head of its bay; its houses stand on lots along the shore street, the quay street and the road in, each door joined
// to its street by a drive; the road from Kjøllefjord comes in by the inland street, crosses the square and ends at
// the ferry landing; the Gamvik road leaves by the shore street; boat sheds and cod racks stand at the water.
// Gamvik (VILLAGE=gamvik) lies along its shore: the road from Mehamn runs through it as the shore street (in by the west
// arm, on to the lighthouse by the shore arm) and the quay street is a street of its own off the square.
// Dyfjord (VILLAGE=dyfjord) is a hamlet at its road's end: the road comes in by the shore arm, crosses the square and runs
// on along the west arm to a turning place (vplan.mainBy); the quay street is a street of its own, as at Gamvik.
//   NOSTILLS=1 for the asserts only. Stills: w3_<view>_<day|night>.jpg.  VILLAGE=<site id> (default mehamn).
import { boot, ev, shot, sleep, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const STILLS = !process.env.NOSTILLS, ID = process.env.VILLAGE || "mehamn";

await boot();
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; camMode = 0; camState.init = false; true");
await ev(`(() => {
  WX.at = () => 0; GS.storm = 0; GS.hour = (Math.floor(GS.hour / 24) + 120) * 24 + 12; GS.warmth = 100; updSky();
  const W = window.__w3 = {}, s = W.s = SITES.find(q => q.id === "${ID}");
  /* metres to the nearest sea (16 rays, 2 m steps, out to 400 m) */
  W.sea = (x, z) => { let b = 400; for (let k = 0; k < 32; k++) { const a = k / 32 * 6.2832; for (let r = 0; r < b; r += 2) if (isSea(x + Math.cos(a) * r, z + Math.sin(a) * r)) { b = r; break; } } return b; };
  /* a walk along a line: the deepest snow standing on it and how many samples the road kit does not pave */
  W.walk = (ax, az, bx, bz) => { const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5)); let deep = 0, bare = 0;
    for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; deep = Math.max(deep, surf(x, z) - groundAt(x, z)); if (!TLXRK.onRoad(x, z, 0)) bare++; }
    return { n: n + 1, deep: +deep.toFixed(2), bare }; };
  W.doors = () => KIT.doors.filter(d => d.vst && Math.hypot(d.x - s.x, d.z - s.z) < 260);
  return true; })()`);
await sleep(1200);

const S = await J(`(() => { const s = __w3.s, V = s.vplan; return { x: V ? V.sq[0] : s.x, z: V ? V.sq[1] : s.z, sea: __w3.sea(s.x, s.z), plan: V ? { n: V.n, quayBy: V.quayBy || null, quayKit: V.quayKit || null, t: V.t, qd: V.qd, lots: V.lots, sheds: V.sheds, racks: V.racks, lamps: V.lamps,
  arms: Object.fromEntries(Object.entries(V.arms).map(([k, a]) => [k, { len: a.len, end: a.pts[a.pts.length - 1] }])) } : null, yards: YARDS.length }; })()`);
console.log("site", JSON.stringify({ x: S.x, z: S.z, sea: S.sea, yards: S.yards }));
ok(!!S.plan, `0 ${ID} is a planned village`);
if (!S.plan) { await done(1); }
const PL = S.plan;
console.log("arms", JSON.stringify(PL.arms), "lots", PL.lots.length, "sheds", PL.sheds.length, "racks", PL.racks.length, "lamps", PL.lamps.length);

// ---- 1. on the water
ok(S.sea <= 150, `1a the square is ${S.sea} m from the sea (150 at most)`);
const D = await J(`__w3.doors().map(d => ({ x: d.x, z: d.z, nx: d.nx, nz: d.nz, d: d.d, vst: d.vst, sea: __w3.sea(d.x, d.z), wet: isSea(d.x, d.z) || isWater(d.x, d.z), gy: +groundAt(d.x, d.z).toFixed(1), slope: +slopeAt(d.x, d.z, 5).toFixed(2) }))`);
const want = await J(`__w3.s.houses`);
ok(D.length === want, `1b all ${want} houses stand on lots (${D.length})`);
const far = Math.max(...D.map(d => d.sea));
ok(far <= 150, `1c every house is within 150 m of the water (the farthest ${far} m; ${D.map(d => d.sea).join(", ")})`);
ok(D.every(d => !d.wet && d.gy > 0.9 && d.slope <= 0.25), `1d every house stands on dry, level ground (lowest ${Math.min(...D.map(d => d.gy))} m, steepest ${Math.max(...D.map(d => d.slope))})`);

// ---- 2. every door on a street, by a drive
let worstBack = 0, deep = 0, bare = 0, n = 0, turned = 0;
for (const d of D) {
  const ax = d.x + d.nx * (d.d / 2), az = d.z + d.nz * (d.d / 2), back = Math.hypot(ax - d.vst[0], az - d.vst[1]);
  worstBack = Math.max(worstBack, back);
  if ((d.vst[0] - d.x) * d.nx + (d.vst[1] - d.z) * d.nz > 0.9 * Math.hypot(d.vst[0] - d.x, d.vst[1] - d.z)) turned++;
  const w = await J(`__w3.walk(${d.vst[0]}, ${d.vst[1]}, ${d.x + d.nx * (d.d / 2 + 2.5)}, ${d.z + d.nz * (d.d / 2 + 2.5)})`);
  deep = Math.max(deep, w.deep); bare += w.bare; n += w.n;
}
ok(turned === D.length, `2a every door faces its street (${turned} of ${D.length})`);
ok(worstBack >= 6 && worstBack <= 15, `2b front walls stand 6-15 m back from the street's centre line (the farthest ${worstBack.toFixed(1)} m)`);
ok(bare <= D.length, `2c a road-kit drive joins every door to its street (${bare} of ${n} samples off the kit)`);
ok(deep <= 0.2, `2d and no drive holds standing snow (deepest ${deep} m)`);
const onSt = await J(`__w3.doors().map(d => { const r = __w3.s.vplan.quayKit && TLXRK.roads.find(q => q.id === __w3.s.vplan.quayKit), nb = r && TLXRK.nearest(r, d.vst[0], d.vst[1]); return +Math.min(TLXR.near(d.vst[0], d.vst[1]).d, nb ? nb.d : 1e9).toFixed(1); })`);
ok(Math.max(...onSt) <= 1, `2e each drive leaves a street (farthest ${Math.max(...onSt)} m from a road's or the quay street's line)`);
const clash = await J(`(() => { let c = 0; for (const q of __w3.s.vplan.lots) for (const [u, v] of [[0, 0], [q.R * 0.7, 0], [-q.R * 0.7, 0], [0, q.R * 0.7], [0, -q.R * 0.7]]) if (TLXRK.roads.some(r => !(r.meta && r.meta.drive) && (() => { const nb = TLXRK.nearest(r, q.x + u, q.z + v); return nb && nb.d < 2.4; })())) c++; return c; })()`);
ok(clash === 0, `2f no house stands on a street (${clash} footprint points on asphalt)`);
const lampsOn = await J(`__w3.s.vplan.lamps.filter(l => TLXRK.onRoad(l[0], l[1], 0.3)).length`);
ok(PL.lamps.length >= 3 && lampsOn === 0, `2g ${PL.lamps.length} street lamps, none on the asphalt (${lampsOn})`);

// ---- 3. the roads: in by the inland street, across the square, down to the water; on by the shore street
const RT = await J(`(() => { const s = __w3.s, q = s.vplan.sq, out = {}; for (const r of TLXR.routes) { let b = 1e9; for (const p of r.pts) b = Math.min(b, Math.hypot(p[0] - q[0], p[1] - q[1])); if (b > 150) continue;
  const a = r.pts[0], e = r.pts[r.pts.length - 1]; out[r.id] = { sq: +b.toFixed(1), a: [a[0], a[1], __w3.sea(a[0], a[1])], e: [e[0], e[1], __w3.sea(e[0], e[1])], n: r.pts.length }; } return out; })()`);
console.log("routes", JSON.stringify(RT));
const ids = Object.keys(RT);
ok(ids.length >= 1 && ids.every(k => RT[k].sq < 2.6), `3a every road to ${ID} crosses the square (a through road rounds its bend there: 2.6 m at most; ${ids.map(k => k + " " + RT[k].sq + " m").join(", ")})`);
const quayEnd = await J(`(() => { const e = __w3.s.vplan.arms.quay.pts.slice(-1)[0]; return { sea: __w3.sea(e[0], e[1]), kit: TLXRK.onRoad(e[0], e[1], 0.3), len: __w3.s.vplan.arms.quay.len }; })()`);
ok(quayEnd.len >= 18 && quayEnd.sea <= 45 && quayEnd.kit && (PL.quayBy || PL.quayKit), `3b the quay street (${quayEnd.len} m, ${PL.quayBy ? "the last of " + PL.quayBy : "a street of its own"}) is paved to its end, ${quayEnd.sea} m from the water`);
const gates = await J(`(() => { const s = __w3.s; return s.vplan.gates.map(a => { const e = a.pts[a.pts.length - 1]; return { id: a.id, d: +TLXR.near(e[0], e[1]).d.toFixed(1), kit: TLXRK.onRoad(e[0], e[1], 0) }; }); })()`);
ok(gates.length === 2 && gates.every(g => g.d < 1 && g.kit), `3c both gates are on a road and paved (${JSON.stringify(gates)})`);
const sq = await J(`(() => { const s = __w3.s; let deep = 0, bare = 0, n = 0; const where = []; for (const a of Object.values(s.vplan.arms)) for (let u = 0; u <= a.len; u += 0.5) { if (u < 14 && s.vplan.arms.west) continue;   /* the rounded bend leaves the arms' own lines there */ const x = s.vplan.sq[0] + a.dx * u, z = s.vplan.sq[1] + a.dz * u; n++; deep = Math.max(deep, +(surf(x, z) - groundAt(x, z)).toFixed(2)); if (!TLXRK.onRoad(x, z, 0.3)) { bare++; where.push(a.id + " " + u); } } return { deep, bare, n, where: where.slice(0, 12) }; })()`);
ok(sq.bare <= 4 && sq.deep <= 0.2, `3d the streets are paved end to end (${sq.bare} of ${sq.n} samples off the kit${sq.bare ? ": " + sq.where.join(", ") : ""}; deepest snow ${sq.deep} m)`);
const stn = await J(`(() => { const t = STATIONS.find(q => q.near === "${ID}"); return t ? { d: Math.round(Math.hypot(t.x - __w3.s.x, t.z - __w3.s.z)), road: +TLXR.near(t.x, t.z).d.toFixed(1) } : null; })()`);
if (stn) ok(stn.d <= 320 && stn.road <= 22, `3e the fuel station stands on the road in, ${stn.d} m from the square (${stn.road} m off the road)`);

// ---- 4. at the water
const SH = await J(`__w3.s.vplan.sheds.map(q => ({ sea: __w3.sea(q.x, q.z), wet: isSea(q.x, q.z), gy: +groundAt(q.x, q.z).toFixed(1) }))`);
ok(SH.length >= 2 && SH.every(q => !q.wet && q.sea <= 30 && q.gy > 0.9), `4a ${SH.length} boat sheds stand at the water, dry (${SH.map(q => q.sea + " m").join(", ")})`);
ok(PL.racks.length >= 1, `4b cod racks stand by the shore (${PL.racks.length})`);
const FY = await J(`(() => { const p = window.TLXF && TLXF.ports().mehamn; if (!p || "${ID}" !== "mehamn") return null; const e = __w3.s.vplan.arms.quay.pts.slice(-1)[0];
  return { d: +Math.hypot(p.x - e[0], p.z - e[1]).toFixed(1), kit: TLXRK.onRoad(p.x + p.sea[1] * 5.5 - p.sea[0], p.z - p.sea[0] * 5.5 - p.sea[1], 0), sheds: Math.min(...__w3.s.vplan.sheds.map(q => Math.hypot(q.x - p.x, q.z - p.z))) }; })()`);
if (FY) { ok(FY.d <= 40, `4c the quay street ends at the ferry landing (${FY.d} m from the sign)`); ok(!FY.kit && FY.sheds > 12, `4d the waiting shelter is off the asphalt and clear of the sheds (nearest shed ${FY.sheds.toFixed(1)} m)`); }
const HH = await J(`window.TLXN ? TLXN.homes.filter(h => Math.hypot(h.x - __w3.s.x, h.z - __w3.s.z) < 260).length : -1`);
ok(HH === -1 || HH === want || HH === want + 1, `4e one household per house (${HH} for ${want} houses; Mehamn has one more, over the shop)`);

if (STILLS) {
  await ev(`(() => { QG.on = false; QG.apply(0); renderer.setPixelRatio(1.5); if (window.TLXPOST && TLXPOST.resize) TLXPOST.resize();
    if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; }
    __w3.cam = (x, z, h, lx, lz, lh) => { window.camOv = c => { c.position.set(x, surf(x, z) + h, z); c.lookAt(lx, surf(lx, lz) + lh, lz); }; };
    const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
    __w3.park = (x, z) => { P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); };
    true; })()`);
  const [nx, nz] = PL.n, [tx, tz] = PL.t, at = (u, v) => [S.x + tx * u + nx * v, S.z + tz * u + nz * v];
  const snap = async (name, c, h, l, lh, park) => { const p = park || l; await ev(`__w3.park(${p[0] + 3}, ${p[1] + 3}); __w3.cam(${c[0]}, ${c[1]}, ${h}, ${l[0]}, ${l[1]}, ${lh}); CRASH.cool = 1; GS.warmth = 100; true`); await sleep(1300); await shot(name); };
  for (const cond of (process.env.CONDS || "day,night").split(",")) {
    await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + ${cond === "night" ? 23 : 12}; updSky(); true`); await sleep(1500);
    await snap(`w3_air_inland_${cond}`, at(30, -150), 60, at(30, 10), 0);            // from inland, looking at the bay
    await snap(`w3_air_sea_${cond}`, at(40, PL.qd + 60), 55, at(30, 10), 0);          // from over the bay, looking inland
    await snap(`w3_air_east_${cond}`, at(190, 30), 50, at(30, 10), 0);
    await snap(`w3_air_top_${cond}`, at(30, -60), 150, at(30, 20), 0);
    if (PL.arms.west) await snap(`w3_eye_in_${cond}`, [PL.arms.west.end[0] + (PL.arms.west.end[0] - S.x) * 0.14 + 2, PL.arms.west.end[1] + (PL.arms.west.end[1] - S.z) * 0.14 + 2], 1.7, at(0, 0), 2.5, [PL.arms.west.end[0] - (PL.arms.west.end[0] - S.x) * 0.08, PL.arms.west.end[1] - (PL.arms.west.end[1] - S.z) * 0.08]);   // riding in along the shore
    else await snap(`w3_eye_in_${cond}`, at(2, -PL.arms.inland.len - 14), 1.7, at(0, 0), 2.5, at(0, -PL.arms.inland.len + 8));   // riding in
    await snap(`w3_eye_square_${cond}`, at(-4, -12), 1.7, at(40, 6), 2.5, at(6, 0));                                       // from the square down the shore street
    await snap(`w3_eye_shore_${cond}`, at(PL.arms.shore.len + 10, 2), 1.7, at(20, 0), 2.5, at(PL.arms.shore.len - 10, 0)); // coming in from Gamvik
    await snap(`w3_eye_quay_${cond}`, at(3, 14), 1.7, at(0, PL.qd), 2, at(0, 40));                                          // down the quay street to the landing
    await snap(`w3_eye_water_${cond}`, at(8, PL.qd - 46), 1.7, at(37, PL.qd - 14), 1.5, at(5, PL.qd - 42));                 // the sheds from the quay street
    if (PL.lots[0]) await snap(`w3_eye_drive_${cond}`, [PL.lots[0].st[0] + tx * 9, PL.lots[0].st[1] + tz * 9], 1.7, [PL.lots[0].x, PL.lots[0].z], 2, PL.lots[0].st);
  }
}
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
