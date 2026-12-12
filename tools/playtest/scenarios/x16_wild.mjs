// Expansion 16.4b: wilder ground. In a streamed land the relief grows with `wild(x, z)` (0 where the rider arrives, 1 in
// the far country): the proving ground's two octaves widen and a ridge octave comes in, by position alone, so a chunk
// reads the same from any window and on a second boot, and the far line (RG.beyond) is the same rule. The landing,
// its bench and the shore it was sited on are main's ground to the bit; the Nordkinn's wild is 0 and its ground too.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_wild.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0, 1 and the boots always run).
//   X16_WRITE=<file> on a `git archive` of main from before this slice (TL_SRC) writes the landing's numbers (WANT).
//  0 at home: the fingerprint, wild 0 everywhere
//  1 the proving ground boots; wild is 0 at the landing's seed, 1 from 6 km, and does not hang on RG.landing
//  2 the landing and its bench: the place, the height and every ground node within 340 m of the seed are main's
//  3 the bands: mean slope over the whole land by wild 0-0.3, 0.3-0.7, 0.7-1 rises band by band (logged), and with
//    the rule switched off it does not (it is wild's doing); the loaded ground agrees with the rule out there
//  4 200 fixed points: the same after a window move and back, far out after two moves away and back, on a second boot
//  5 a puppet east from the landing to wild 1: no hole, no wall, no step under it; then ridden under its own power
//    out there: never off the ground for more than 3 frames
//  6 stills from the saddle at wild 0.2, 0.5 and 0.9; the README says so
import fs from "node:fs";
import { boot, reload, ev, raw, sleep, shot, done, errors, down, up } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, sec = n => !ONLY || ONLY.test(String(n));
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4079 };
// the landing on main at 76822e9 (v348), before this slice: X16_WRITE on its `git archive`
const WANT = { x: -2870, z: -8, y: 2.299999952316284, lx: -2870, lz: -2, disc: { n: 22701, h: "68047d8a" } };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // every ground node within r of (cx, cz), in grid order: how many, their hash, the lowest and highest
  window.__disc = (cx, cz, r) => { const o = []; for (let j = 0; j < GN; j++) { const z = gZ(j); if (Math.abs(z - cz) > r) continue; for (let i = 0; i < GN; i++) { const x = gX(i); if (Math.hypot(x - cx, z - cz) <= r) o.push(ground[j * GN + i]); } }
    const a = new Float32Array(o); let lo = 1e9, hi = -1e9; for (const v of a) { if (v < lo) lo = v; if (v > hi) hi = v; } return { n: a.length, h: __h32(a), lo, hi }; };
  window.__land = () => ({ x: depot.x, z: depot.z, y: depot.y, lx: RG.landing.x, lz: RG.landing.z, sx: SPAWN.x, sz: SPAWN.z, disc: __disc(-2700, 0, 340), wo: [WO.x, WO.z] });
  // mean slope of the land's own rule (RG.beyond: no grid, the whole land) by wild band, n seeded tries
  window.__bands = n => { const r = __rnd(1604), E = RG.extent, B = [[0, 0.3], [0.3, 0.7], [0.7, 1.0001]], S = B.map(() => []);
    for (let t = 0; t < n; t++) { const x = (r() * 2 - 1) * E, z = (r() * 2 - 1) * E; if (RG.land(x, z) < 0.03) continue;
      const w = RG.wild(x, z), s = Math.hypot(RG.beyond(x + 4, z) - RG.beyond(x - 4, z), RG.beyond(x, z + 4) - RG.beyond(x, z - 4)) / 8, b = B.findIndex(q => w >= q[0] && w < q[1]); S[b].push(s); }
    return S.map(a => { a.sort((p, q) => p - q); return { n: a.length, mean: a.reduce((p, q) => p + q, 0) / a.length, p50: a[a.length >> 1], p95: a[Math.floor(a.length * 0.95)], max: a[a.length - 1], steep: a.filter(v => v > 0.45).length / a.length }; }); };
  // 200 seeded points in a rectangle: the ground there
  window.__pts = (x0, x1, z0, z1) => { const r = __rnd(77), o = []; for (let i = 0; i < 200; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); o.push(groundAt(x, z)); } return o; };
  window.__diff = (a, b) => { let w = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (!(d <= w)) w = d; } return w; };
  // the loaded ground against the rule at 200 seeded points on land in the rectangle: the worst and the mean gap
  window.__rule = (x0, x1, z0, z1) => { const r = __rnd(78); let w = 0, s = 0, n = 0, wl = 0; for (let i = 0; i < 200; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (RG.land(x, z) < 0.05) continue; const d = Math.abs(groundAt(x, z) - RG.beyond(x, z)); if (d > w) w = d; s += d; n++; wl += RG.wild(x, z); } return { worst: w, mean: s / n, n, wild: wl / n }; };
  window.__put = (x, z, yaw) => { crashCancel(); if (TLXV.state().cur != null) TLXV.swapTo(null); FOOT.on = false; P.x = x; P.z = z; if (yaw !== undefined) P.yaw = yaw; P.vx = P.vz = P.vy = 0; P.yr = 0; P.pitch = P.roll = 0; P.y = surf(P.x, P.z) + 0.2; CRASH.cool = 1; return true; };
  // the puppet: v m/s east along z, set on the snow each frame after the game's own; one row a frame
  window.__rec = { on: false, fr: [], last: performance.now(), px: null, pz: 0, pg: 0, step: 0, v: 0, z: 0, prof: [], grade: 0 };
  if (!window.__recLoop) { window.__recLoop = true; const loop = () => { requestAnimationFrame(loop); const R = window.__rec, now = performance.now(), dt = now - R.last; R.last = now;
    if (!R.on) { R.px = null; return; }
    const gnd = P.gnd ? 1 : 0, off = P.y - surf(P.x, P.z);                 // as the game's frame left him
    if (R.v) { CRASH.cool = 1; const d = Math.min(0.05, dt / 1000), x0 = P.x, g0 = groundAt(P.x, R.z);
      P.x += R.v * d; P.z = R.z; P.y = surf(P.x, P.z) + 0.05; P.vx = R.v; P.vz = 0; P.vy = 0; P.yaw = Math.PI / 2; P.pitch = P.roll = 0;
      if (P.x > x0) { const gr = Math.abs(groundAt(P.x, P.z) - g0) / (P.x - x0); if (gr > R.grade) R.grade = gr; R.lim = Math.max(R.lim, gr * (P.x - x0)); } }
    if (R.px !== null) { const g = groundAt(R.px, R.pz); if (!(Math.abs(g - R.pg) <= R.step)) R.step = Math.abs(g - R.pg); }
    R.px = P.x; R.pz = P.z; R.pg = groundAt(P.x, P.z);
    R.fr.push([gnd, off, Math.hypot(P.vx, P.vz)]);
    if (R.fr.length % 120 === 1) R.prof.push([Math.round(P.x), +RG.wild(P.x, P.z).toFixed(2), Math.round(R.pg)]);
  }; requestAnimationFrame(loop); }
  window.__recStart = (v, z) => { const R = window.__rec; R.fr = []; R.prof = []; R.step = 0; R.grade = 0; R.lim = 0; R.px = null; R.v = v; R.z = z; R.on = true; return true; };
  window.__recStop = () => { const R = window.__rec; R.on = false; if (R.v) P.vx = P.vz = 0; let air = 0, airMax = 0, airN = 0, lift = 0, bad = 0, vmax = 0;
    for (let i = 2; i < R.fr.length; i++) { const f = R.fr[i]; if (f[0]) air = 0; else { air++; airN++; if (air > airMax) airMax = air; } if (Math.abs(f[1]) > lift) lift = Math.abs(f[1]); if (!isFinite(f[1])) bad++; if (f[2] > vmax) vmax = f[2]; }
    return { n: R.fr.length, airMax, airN, lift, bad, vmax, step: R.step, grade: R.grade, lim: R.lim, prof: R.prof }; };
  // the place near (x, z) whose line of len m east of it is the gentlest (every 8 m of it dry and clear of rocks; the
  // score is the steepest 8 m of it, along or across): where a sled is ridden without leaving the snow
  window.__lineE = (x, z, len, clr) => { let best = null; for (let r = 0; r < 1200; r += 40) for (let a = 0; a < 6.28; a += 0.5) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!(inWorld(X - 8, Z, 500) && inWorld(X + len + 8, Z, 500)) || RG.wild(X, Z) < 0.9) continue; let g = 0;
      for (let d = -8; g < 9 && d <= len; d += 8) { if (isSea(X + d, Z) || isWater(X + d, Z) || obNear(X + d, Z, clr || 5)) g = 9; else g = Math.max(g, Math.abs(groundAt(X + d + 8, Z) - groundAt(X + d, Z)) / 8, Math.abs(groundAt(X + d, Z + 4) - groundAt(X + d, Z - 4)) / 8); }
      if (!best || g < best[2]) best = [X, Z, g]; } return best; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z] }))()`;

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h0 = await J(FP), w = await J("[RG.wild(0, 0), RG.wild(4000, 4000), RG.wild(-3000, 3900)]");
  ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
  ok(w.every(v => v === 0), `0 the Nordkinn's wild is 0 (${w})`);
}

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 54321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; WIN.auto = false; WIN.hold = true; typeof EDGE !== 'undefined' && (EDGE.off = true); true");
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream && p0.wo[0] === -2048 && p0.wo[1] === 0 && errors.length === 0, `the proving ground boots on the landing's chunk, WO (${p0.wo}), no page error` + errs());
const LD = await J("__land()");
if (process.env.X16_WRITE) {
  fs.writeFileSync(process.env.X16_WRITE, JSON.stringify(LD));
  console.log("wrote " + process.env.X16_WRITE + ": " + JSON.stringify(LD));
  await done(0);
}
const README = fs.readFileSync(new URL("../../../README.md", import.meta.url), "utf8");
const Z0 = Math.round(LD.sz + 300);

// 1: wild
{
  const w = await J("({ seed: RG.wild(-2700, 0), l: RG.wild(RG.landing.x, RG.landing.z), a: RG.wild(-2700 + 1500, 0), b: RG.wild(-2700, 3000), c: RG.wild(-2700 + 6000, 0), d: RG.wild(8000, 8000), k: typeof WILDG })");
  const moved = await J("(() => { const o = [RG.landing.x, RG.landing.z], a = RG.wild(100, 200); RG.landing.x += 500; RG.landing.z -= 300; const b = RG.wild(100, 200); RG.landing.x = o[0]; RG.landing.z = o[1]; return a === b; })()");
  ok(w.k === "object" && w.seed === 0 && w.l < 0.06 && Math.abs(w.a - 0.25) < 1e-9 && Math.abs(w.b - 0.5) < 1e-9 && w.c === 1 && w.d === 1, `1 wild: 0 at the row's seed, ${f3(w.l)} at the landing, 0.25 at 1.5 km, 0.5 at 3 km, 1 from 6 km`);
  ok(moved, "1 and it is the row's constant it measures from, not RG.landing (which provingSites moves after the first ground is made)");
}

// 2: the landing is main's
{
  if (!WANT) ok(false, "2 WANT is not filled in: run with X16_WRITE on main");
  else {
    ok(LD.x === WANT.x && LD.z === WANT.z && LD.y === WANT.y && LD.lx === WANT.lx && LD.lz === WANT.lz, `2 the landing stands where it stood on main (${f2(LD.x)}, ${f2(LD.z)}), ${f2(LD.y)} m up`);
    ok(LD.disc.n === WANT.disc.n && LD.disc.h === WANT.disc.h, `2 every ground node within 340 m of the seed, the bench with them, is main's to the bit (${LD.disc.n} nodes, ${LD.disc.h}; ${f1(LD.disc.lo)} to ${f1(LD.disc.hi)} m)`);
  }
}

// 3: the bands
if (sec(3)) {
  const on = await J("__bands(60000)"), off = await J("(() => { WILDG.off = true; const r = __bands(60000); WILDG.off = false; return r; })()");
  const row = a => a.map((b, i) => `${["0-0.3", "0.3-0.7", "0.7-1"][i]}: mean ${f3(b.mean)} (median ${f3(b.p50)}, 95th ${f3(b.p95)}, steepest ${f2(b.max)}, over 0.45 ${f1(b.steep * 100)}%, ${b.n} places)`).join("; ");
  console.log("     wild on:  " + row(on)); console.log("     wild off: " + row(off));
  ok(on[1].mean > on[0].mean * 1.2 && on[2].mean > on[1].mean * 1.2, `3 the mean slope rises with wild: ${f3(on[0].mean)} -> ${f3(on[1].mean)} -> ${f3(on[2].mean)}`);
  ok(off[2].mean < off[0].mean * 1.25 && off[1].mean < off[0].mean * 1.25, `3 and that is wild's doing: with the rule off the bands read ${f3(off[0].mean)}, ${f3(off[1].mean)}, ${f3(off[2].mean)}`);
  ok(Math.abs(on[0].mean - off[0].mean) < 0.012, `3 near the landing the fell is nearly the old one (${f3(off[0].mean)} -> ${f3(on[0].mean)})`);
  ok(on[2].steep < 0.1 && on[2].p50 < 0.3, `3 the far country can still be ridden: half of it under ${f2(on[2].p50)}, ${f1(on[2].steep * 100)}% steeper than 0.45`);
}

// 4: fixed points
let A0 = null;
const AR = [-4060, 2010, -4060, 4060];                                   // what the windows at WO.x -2048 and 0 both hold
if (sec(4)) {
  errors.length = 0;
  A0 = await J(`__pts(${AR})`);
  const m1 = await J(`(() => { const r = windowMove(1, 0); return { r: !!r, wo: [WO.x, WO.z], d: __diff(${JSON.stringify(A0)}, __pts(${AR})) }; })()`);
  ok(m1.r && m1.wo[0] === 0 && m1.d === 0, `4 the window one chunk east (WO ${m1.wo}): 200 fixed points read the same (${m1.d})`);
  // far out: the window at the land's east limit
  await ev("windowMove(1, 0); true"); await ev("windowMove(1, 0); true");
  const BR = [40, 8150, -4060, 4060];
  const far = await J(`(() => { window.__B0 = __pts(${BR}); return { wo: [WO.x, WO.z], rule: __rule(${BR}) }; })()`);
  ok(far.wo[0] === 4096 && far.rule.worst < 8 && far.rule.mean < 1, `4 at the east limit (WO ${far.wo}, mean wild ${f2(far.rule.wild)}): the loaded ground is the rule's (${far.rule.n} places, mean gap ${f2(far.rule.mean)} m, worst ${f2(far.rule.worst)} m: the 4 m grid against the function)`);
  await ev("windowMove(-1, 0); true"); await ev("windowMove(-1, 0); true");
  const mid = await J("[WO.x, WO.z]");
  await ev("windowMove(1, 0); true"); await ev("windowMove(1, 0); true");
  const back = await J(`({ wo: [WO.x, WO.z], d: __diff(window.__B0, __pts(${BR})) })`);
  ok(mid[0] === 0 && back.wo[0] === 4096 && back.d === 0, `4 two chunks away and back: the far country's 200 points read the same (${back.d})`);
  await ev("windowMove(-1, 0); true"); await ev("windowMove(-1, 0); true"); await ev("windowMove(-1, 0); true");
  const h = await J(`({ wo: [WO.x, WO.z], d: __diff(${JSON.stringify(A0)}, __pts(${AR})), land: __land() })`);
  ok(h.wo[0] === -2048 && h.d === 0 && h.land.disc.h === LD.disc.h, `4 home at WO ${h.wo}: the first points the same (${h.d}), the landing's ground the same`);
  ok(errors.length === 0, "4 no page error" + errs());
  // a second boot
  await ev("SLOT.lock = true; true");
  await reload(plant); await sleep(2500); await ev(KIT);
  await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; WIN.auto = false; WIN.hold = true; EDGE.off = true; true");
  const b = await J(`({ wo: [WO.x, WO.z], d: __diff(${JSON.stringify(A0)}, __pts(${AR})), land: __land() })`);
  ok(b.wo[0] === -2048 && b.d === 0 && b.land.disc.h === LD.disc.h && b.land.x === LD.x && b.land.z === LD.z, `4 a second boot: the 200 points the same (${b.d}), the landing in its place`);
}

// 5: the ride out
if (sec(5)) {
  errors.length = 0;
  await ev(`WIN.auto = true; WIN.hold = false; EDGE.off = true; __put(${LD.sx} + 60, ${Z0}, Math.PI / 2); recenter(P.x, P.z, true); true`);
  await sleep(900);
  await ev(`__recStart(55.6, ${Z0})`);
  let q = null;
  for (let t = 0; t < 1400; t++) { await sleep(200); q = await J("({ x: P.x, w: RG.wild(P.x, P.z), crash: CRASH.on, wo: WO.x })"); await ev("GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 20); true"); if (q.w >= 1 || q.crash) break; }
  const s = await J("__recStop()");
  console.log("     the line east (x, wild, ground m): " + s.prof.map(p => p.join("/")).join("  "));
  ok(q.w >= 1 && !q.crash, `5 a puppet at 200 km/h from the landing to wild 1 (x ${Math.round(q.x)}, ${f1((q.x - LD.sx) / 1000)} km, WO.x ${q.wo}): not thrown`);
  // The puppet is carried level at 2.8 m a frame, so the game reads it off the ground on every falling slope (airN
  // frames): that is the puppet's doing, not the ground's. What the ground owes it: no hole and no wall, i.e.
  // the snow's top is never further from it than the line's own fall over a frame or two.
  ok(s.bad === 0 && s.lift <= 2 * s.lim + 0.3, `5 no hole and no wall on the line: the snow's top is never more than ${f2(s.lift)} m from the puppet (the steepest grade ${f2(s.grade)}, ${f2(s.lim)} m of fall in one of its frames; it is carried level, so the game reads it off the ground in ${s.airN} of ${s.n} frames)`);
  ok(s.step < 1e-6, `5 the ground under the sled never steps as the window moves (${s.step.toExponential(1)} m)`);
  // and under its own power out there: a sled ridden east from a standstill at wild 0.9+ stays on the snow.
  // Nobody steers it, and across a side slope it wanders (9 m in 80 m measured): the line must be clear of rocks
  // 18 m either side, not 5 (beta 0625 #4: since 16.4c1 thickened the far country's rocks it rode into one 9 m
  // off the line and was thrown, as a rider would be). Searched from a fixed place, not from where the puppet
  // happened to stop, so every run rides the same line; and 75 m of it, not 110 (at 113 m it stood 18.9 m off).
  await sleep(600);
  const L = await J(`__lineE(3000, ${Z0}, 140, 18)`);
  ok(L && L[2] < 0.2, `5 a 140 m line clear of rocks and graded under 0.2 is to be found in the far country` + (L ? ` (at ${Math.round(L[0])}, ${Math.round(L[1])}; its steepest 8 m ${f2(L[2])})` : ""));
  if (L && L[2] < 0.2) {
    await ev(`__put(${L[0]}, ${L[1]}, Math.PI / 2); GS.fuel = Math.max(GS.fuel, 20); GS.warmth = 100; true`); await sleep(1500);
    const a = await J("({ x: P.x, w: RG.wild(P.x, P.z), gnd: P.gnd })");
    await ev(`__recStart(0, ${L[1]})`);
    await down("KeyW");
    let r = null;
    for (let t = 0; t < 200; t++) { await sleep(150); r = await J("({ x: P.x, z: P.z, crash: CRASH.on, foot: FOOT.on, n: __rec.fr.length, why: CRASH.on ? CRASH.why : '', v: Math.hypot(P.vx, P.vz), wg: WILD.groups.map(g => g.kind + ' ' + Math.round(Math.hypot(g.x - P.x, g.z - P.z))).join(', ') })"); if (r.x - a.x > 75 || r.crash || r.foot || r.n > 2400) break; }
    await up("KeyW");
    const m = await J("__recStop()");
    ok(a.w >= 0.9 && r.x - a.x > 60 && !r.crash && !r.foot && m.airMax <= 3 && m.lift < 0.9, `5 ridden under its own power at wild ${f2(a.w)}: ${Math.round(r.x - a.x)} m east from a standstill, up to ${Math.round(m.vmax * 3.6)} km/h, never off the ground for more than 3 frames (${m.airMax} at most, ${m.airN} of ${m.n}; never over ${f2(m.lift)} m from the snow's top; ${f1(Math.abs(r.z - L[1]))} m off its line at the end), not thrown` + (r.crash || r.foot ? ` [${r.crash ? "thrown: " + r.why : "on foot"} at (${Math.round(r.x)}, ${Math.round(r.z)}), ${f1(r.v)} m/s; animals: ${r.wg}]` : ""));
  }
  ok(errors.length === 0, "5 no page error" + errs());
}

// 6: stills and the README
{
  const tv = README.split("\n").find(l => l.startsWith("- **Travel**")) || "";
  ok(/wilder/.test(tv) && /hills/.test(tv), "6 the README's Travel bullet says the land grows wilder further out");
}
if (STILLS && sec(6)) {
  errors.length = 0;
  await ev("WIN.auto = true; WIN.hold = false; EDGE.off = true; GS.hour = Math.floor(GS.hour / 24) * 24 + 24 * 95 + 12; QG.on = false; renderer.setPixelRatio(1); true");
  for (const w of [0.2, 0.5, 0.9]) {
    const x = -2700 + w * 6000;
    await ev(`__put(${x}, ${Z0}, Math.PI / 2); recenter(P.x, P.z, true); true`);
    for (let t = 0; t < 300; t++) { await sleep(200); await ev("GS.warmth = 100; true"); if (await J("!WIN.job && inWorld(P.x, P.z, 300) && !windowWant(P.x, P.z)")) break; }
    await ev(`(() => { let b = [${x}, ${Z0}], bs = 9; for (let r = 0; r < 500; r += 25) for (let a = 0; a < 6.28; a += 0.7) { const X = ${x} + Math.cos(a) * r, Z = ${Z0} + Math.sin(a) * r, s = slopeAt(X, Z, 8); if (s < bs && !obNear(X, Z, 20) && !isSea(X, Z)) { bs = s; b = [X, Z]; } if (bs < 0.08) break; } return __put(b[0], b[1], Math.PI / 2); })()`);
    await sleep(1800);
    const at = await J("({ x: P.x, z: P.z, w: RG.wild(P.x, P.z), g: groundAt(P.x, P.z) })");
    console.log(`     still at wild ${f2(at.w)}: (${Math.round(at.x)}, ${Math.round(at.z)}), ${Math.round(at.g)} m up`);
    await ev("[...document.querySelectorAll('#toasts > *')].forEach(e => e.remove()); true");
    await shot(`s6_wild_${String(w).replace(".", "")}_from_the_saddle`);
  }
  ok(errors.length === 0, "6 no page error" + errs());
}

console.log(fails ? `FAILED ${fails}` : "ALL OK");
await done(fails ? 1 : 0);
