// Expansion 16.3a2: the fine 25 cm cells keep absolute indices, their chunk table is a Map keyed by the absolute chunk
// pair, and a fine index is clamped to the window's bounds (fX0 .. fX1, fZ0 .. fZ1) instead of 0 .. FN - 1. A pure
// refactor on the Nordkinn (WO is (0, 0) for good), so the test is that pressed snow reads the same cell by cell as on
// main, that the readers cost what main's do, and that the table and the bounds are right when the origin is not zero.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_fine.mjs
//   X16_WRITE=<file> on a `git archive` of main (TL_SRC) writes main's numbers; X16_BASE=<file> compares against them.
//  1 a fresh game: the Nordkinn's fingerprint; the bounds are 0 .. 32767 on both axes; the table and activeChunks agree
//  2 a trench: at a seeded open spot far from the rider every live chunk is dropped, then a crater, a pile, two boot
//    holes, a ski groove, a pressed disc and a blade heap are stamped, a yard and a lane are plowed over live chunks and
//    the lane drifts half shut (plowRefresh): after each step the 128 x 128 cells round it (depth, snowpack) hash to
//    what main gives (WANT below, measured on main at aeca6ea; checked again against X16_BASE when given)
//  3 what the readers cost (best of 7): 2 million depthAt on live chunks (measured 19 ms against main's 25: cellChunk
//    remembers its last lookup), 200,000 surf on cells with no chunk made (121-129 ms against 130), 2 million lookups of a
//    different empty chunk each time (the worst case: 43 ms against 7);
//    against main's with X16_BASE (limits in the line), logged otherwise
//  4 the origin moved by one chunk inside one call: the live chunk is still found at its place with the same depths,
//    a cell west of the moved window reads the window's edge cell, the bounds and the clamps move
//  5 the origin at (2048, -2048): a boot hole south of the Nordkinn's square (a negative chunk row) makes a chunk that
//    is found again and is nobody else's (the old key, cz * 1024 + cx, gave it another chunk's slot); stamps outside
//    the moved window make nothing, a pile on its west edge stops at the edge; keys decode to their pair
//  6 played: the sled ridden over the trench spot, the table and activeChunks still agree; a refreeze empties both
import fs from "node:fs";
import { boot, ev, sleep, down, up, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const FPW = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -97304.756, depot: [-1300, -385], yards: 3966 };
const WANT = { x: 211, z: -2753, s0: { d: "67121b64", f: "67121b64", sum: 14935.992, live: 0 }, s1: { d: "46ed5cc5", f: "67121b64", sum: 14753.959, live: 7040 }, s2: { d: "608d0e7f", f: "67121b64", sum: 13466.564, live: 7040 },
  s3: { d: "c36cf989", f: "67121b64", sum: 12681.408, live: 7040 }, s4: { d: "caa8e554", f: "67121b64", sum: 13178.747, live: 7040 }, s5: { d: "e3a7172c", f: "67121b64", sum: 12595.128, live: 7040 }, keys: 6, yard: [1, 1, 0], mid: [0.6576, 0.9576] };   // main at aeca6ea, twice
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const isMap = chunks instanceof Map;
  window.__cdrop = c => { if (isMap) chunkDrop(c); else chunks[c.key] = undefined; const j = activeChunks.indexOf(c); if (j >= 0) activeChunks.splice(j, 1); };
  window.__cat = (ix, iz) => isMap ? cellChunk(ix, iz) : chunks[(iz >> 5) * 1024 + (ix >> 5)];
  window.__box = (ix0, iz0) => { const N = 128, d = new Float32Array(N * N), f = new Float32Array(N * N); let sum = 0, live = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = depthAt(ix0 - 64 + i, iz0 - 64 + j); d[j * N + i] = a; f[j * N + i] = freshAt(ix0 - 64 + i, iz0 - 64 + j); sum += a; if (__cat(ix0 - 64 + i, iz0 - 64 + j)) live++; }
    return { d: __h32(d), f: __h32(f), sum: +sum.toFixed(3), live }; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
  depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length }))()`;
const TRENCH = `(() => {
  const r = __rnd(163002), o = {}; let X = null, Z = 0;
  for (let t = 0; t < 6000 && X === null; t++) {
    const x = Math.round((r() * 2 - 1) * 3600), z = Math.round((r() * 2 - 1) * 3600);
    if (Math.hypot(x - P.x, z - P.z) < 600 || Math.hypot(x - FOOT.x, z - FOOT.z) < 600) continue;
    let good = !obNear(x, z, 40) && slopeAt(x, z, 8) < 0.08;
    for (let j = -2; j <= 2 && good; j++) for (let i = -2; i <= 2 && good; i++) { const a = x + i * 10, b = z + j * 10;
      if (bioAt(a, b) !== 0 || isSea(a, b) || isWater(a, b) || yardAt(a, b) !== 0 || freshCell(Math.round((a + 4096) / 0.25), Math.round((b + 4096) / 0.25)) < 0.4) good = false; }
    if (good) { X = x; Z = z; }
  }
  if (X === null) return { none: true };
  const ix0 = Math.round((X + 4096) / 0.25), iz0 = Math.round((Z + 4096) / 0.25);
  o.x = X; o.z = Z; o.ix = ix0; o.iz = iz0; o.dropped = 0;
  for (const c of activeChunks.slice()) if (Math.abs(c.cx * 32 + 16 - ix0) < 120 && Math.abs(c.cz * 32 + 16 - iz0) < 120) { __cdrop(c); o.dropped++; }
  o.s0 = __box(ix0, iz0);
  const rnd0 = Math.random; Math.random = __rnd(5);   /* pile() scatters its bumps with Math.random */
  try {
  crater(X, Z, 0.3); pile(X + 5, Z, 2, 0.2); bootHole(X - 5, Z); bootHole(X - 5.3, Z + 0.4); xcGroove(X, Z + 5, 1, 0); pressSnow(X, Z - 6, 2.5, 0.1); heapSnow(X + 8, Z + 8, 2, 1.5, 0.6);
  } finally { Math.random = rnd0; }
  o.s1 = __box(ix0, iz0);
  addYard(X - 10, Z - 10, 3);
  o.s2 = __box(ix0, iz0);
  const legs = addLane([[X + 10, Z - 12], [X + 14, Z - 4]], 1.5, 0.9);
  o.s3 = __box(ix0, iz0);
  legs[0].k = 0.2; o.keys = plowRefresh(legs);
  o.s4 = __box(ix0, iz0);
  legs[0].k = 1; o.keys2 = plowRefresh(legs);
  o.s5 = __box(ix0, iz0);
  o.yard = [+yardAt(X - 10, Z - 10).toFixed(4), +yardAt(X + 12, Z - 8).toFixed(4), yardAt(X, Z + 12)];
  o.mid = [+depthAt(ix0, iz0).toFixed(4), +freshAt(ix0, iz0).toFixed(4)];
  window.__tr = { x: X, z: Z, ix: ix0, iz: iz0 };
  return o; })()`;
const COST = `(() => {
  const T = window.__tr, r = __rnd(7), xs = new Float64Array(4096), zs = new Float64Array(4096), ci = new Int32Array(4096), cj = new Int32Array(4096);
  for (let i = 0; i < 4096; i++) { xs[i] = (r() * 2 - 1) * 4000; zs[i] = (r() * 2 - 1) * 4000; ci[i] = Math.round((xs[i] + 4096) / 0.25); cj[i] = Math.round((zs[i] + 4096) / 0.25); }
  const live = [], miss = [], s = []; let sink = 0, hit = 0;
  for (let i = 0; i < 4096; i++) if (__cat(ci[i], cj[i])) hit++;
  for (let k = 0; k < 7; k++) {
    let t = performance.now(); for (let i = 0; i < 2000000; i++) sink += depthAt(T.ix - 8 + (i & 15), T.iz - 8 + ((i >> 4) & 15)); live.push(performance.now() - t);
    t = performance.now(); for (let i = 0; i < 2000000; i++) sink += __cat(ci[i & 4095], cj[(i * 7) & 4095]) ? 1 : 0; miss.push(performance.now() - t);
    t = performance.now(); for (let i = 0; i < 200000; i++) sink += surf(xs[i & 4095], zs[i & 4095]); s.push(performance.now() - t);
  }
  live.sort((a, b) => a - b); miss.sort((a, b) => a - b); s.sort((a, b) => a - b);
  return { live: live[0], miss: miss[0], surf: s[0], med: [live[3], miss[3], s[3]], hit, sink: sink === sink }; })()`;   // the best of 7: other lanes' browsers share the machine
const same = (a, b) => a.d === b.d && a.f === b.f && a.sum === b.sum && a.live === b.live;

await boot();
await ev("tutSkip(); true");
await ev(KIT);

// 1
const a = await J(FP);
console.log("1", JSON.stringify(a));
const fpGood = a.hg === FPW.hg && a.hf === FPW.hf && a.hbio === FPW.hbio && a.sites === FPW.sites && Math.abs(a.siteSum - FPW.siteSum) < 0.0015 && a.depot[0] === FPW.depot[0] && a.depot[1] === FPW.depot[1] && a.yards === FPW.yards;
ok(fpGood, "the Nordkinn's fingerprint (ground " + a.hg + ", fresh " + a.hf + ", bio " + a.hbio + ", " + a.sites + " sites, " + a.yards + " yards)");

// 2
const tr = await J(TRENCH);
console.log("2", JSON.stringify(tr));
if (tr.none) { ok(false, "no open spot found for the trench"); await done(1); }
const STEPS = ["s0", "s1", "s2", "s3", "s4", "s5"], NAMES = ["untouched", "stamped", "a yard plowed", "a lane plowed", "the lane drifted to 0.2", "the lane plowed again"];
if (process.env.X16_WRITE) {
  const cost = await J(COST);
  fs.writeFileSync(process.env.X16_WRITE, JSON.stringify({ fp: a, tr, cost }));
  console.log("baseline written", JSON.stringify(cost));
  console.log("WANT", JSON.stringify({ x: tr.x, z: tr.z, s0: tr.s0, s1: tr.s1, s2: tr.s2, s3: tr.s3, s4: tr.s4, s5: tr.s5, keys: tr.keys, yard: tr.yard, mid: tr.mid }));
  await done(0);
}
const b0 = await J(`({ b: [fX0(), fX1(), fZ0(), fZ1()], cl: [fClX(-7), fClX(40000), fClZ(5), fClZ(32768)], inn: [fIn(0, 0), fIn(-1, 0), fIn(32767, 32767), fIn(0, 32768)], map: chunks instanceof Map, cpr: typeof CPR })`);
ok(JSON.stringify(b0.b) === "[0,32767,0,32767]" && JSON.stringify(b0.cl) === "[0,32767,5,32767]" && JSON.stringify(b0.inn) === "[true,false,true,false]" && b0.map && b0.cpr === "undefined",
  "on the Nordkinn the fine bounds are 0 .. 32767 on both axes, the table is a Map " + JSON.stringify(b0));
const INV = `(() => { let bad = 0; for (const c of activeChunks) if (chunks.get(c.key) !== c || ckey(c.cx, c.cz) !== c.key || cellChunk(c.cx * 32 + 5, c.cz * 32 + 31) !== c || chunkOf(c.cx, c.cz) !== c) bad++; return { size: chunks.size, act: activeChunks.length, bad }; })()`;
const inv0 = await J(INV);
ok(inv0.size === inv0.act && inv0.bad === 0 && inv0.act > 0, "every live chunk is in the table under its own pair and nothing else is (" + inv0.act + " alive)");
if (!WANT) ok(false, "WANT is not filled in: run with X16_WRITE on main");
else {
  ok(tr.x === WANT.x && tr.z === WANT.z, "the trench spot is the one main picks (" + tr.x + ", " + tr.z + ")");
  STEPS.forEach((k, i) => ok(same(tr[k], WANT[k]), "trench, " + NAMES[i] + ": 16,384 cells' depth and snowpack are main's to the bit (" + tr[k].d + " / " + tr[k].f + ", " + tr[k].live + " cells on live chunks, sum " + tr[k].sum + ")"));
  ok(tr.keys === WANT.keys && tr.keys > 0 && JSON.stringify(tr.yard) === JSON.stringify(WANT.yard) && JSON.stringify(tr.mid) === JSON.stringify(WANT.mid), "plowRefresh re-read " + tr.keys + " chunks; the yard, the lane and the crater's middle read as on main " + JSON.stringify(tr.yard) + " " + JSON.stringify(tr.mid));
  ok(tr.s1.sum < tr.s0.sum - 1 && tr.s2.sum < tr.s1.sum - 1 && tr.s3.sum < tr.s2.sum - 0.5 && tr.s0.live === 0 && tr.s1.live > 3000 && tr.yard[0] === 1 && tr.yard[2] === 0, "and the steps did something (the sum of depths falls with each, live cells 0 -> " + tr.s1.live + ")");
}
let base = null;
if (process.env.X16_BASE) {
  base = JSON.parse(fs.readFileSync(process.env.X16_BASE, "utf8"));
  ok(STEPS.every(k => same(tr[k], base.tr[k])) && base.tr.x === tr.x && base.tr.z === tr.z, "main's own copy, run just now, gives the same six dumps");
}

// 3
const cost = await J(COST);
console.log("3", JSON.stringify(cost), base ? "main " + JSON.stringify(base.cost) : "");
if (base) ok(cost.live <= base.cost.live * 1.10 + 2 && cost.surf <= base.cost.surf * 1.15 + 2 && cost.miss <= base.cost.miss + 50,
  "the readers cost what main's do: 2 M depthAt on live chunks " + cost.live.toFixed(1) + " ms against " + base.cost.live.toFixed(1) + " (limit +10% + 2), 200 k surf " + cost.surf.toFixed(1) + " against " + base.cost.surf.toFixed(1) + " (+15% + 2), 2 M lookups of a different empty chunk each time " + cost.miss.toFixed(1) + " against " + base.cost.miss.toFixed(1) + " (+50 ms: the worst case for a Map with a one-entry memory)");
else ok(cost.sink && cost.live < 200 && cost.miss < 300, "2 M depthAt on live chunks in " + cost.live.toFixed(1) + " ms, 2 M table misses in " + cost.miss.toFixed(1) + " ms, 200 k surf in " + cost.surf.toFixed(1) + " ms (no baseline given: X16_BASE compares against main)");

// 4 + 5
const mv = await J(`(() => {
  const T = window.__tr, r = {}, c0 = cellChunk(T.ix, T.iz), d0 = depthAt(T.ix, T.iz), izq = T.iz;
  /* the live chunk's own 1,024 cells, read through depthAt / freshAt (cells with no chunk made read the coarse arrays, which this
     call does not fill again for the moved origin, so they are left out) */
  const own = () => { const d = new Float32Array(2048); for (let k = 0; k < 1024; k++) { d[k] = depthAt(c0.cx * 32 + (k & 31), c0.cz * 32 + (k >> 5)); d[1024 + k] = freshAt(c0.cx * 32 + (k & 31), c0.cz * 32 + (k >> 5)); } return __h32(d); };
  const box0 = c0 ? own() : null;
  r.west0 = depthAt(-9, izq) === depthAt(0, izq) && depthAt(31, izq) !== undefined;
  const e31 = depthAt(31, izq), e32 = depthAt(32, izq), eFar = restCell(32768 + 31, izq);
  WO.x = 8;
  try {
    const box1 = c0 ? own() : 0;
    r.b = [fX0(), fX1(), fZ0(), fZ1()]; r.cl = [fClX(0), fClX(40000), fClZ(-3), fClZ(40000)]; r.inn = [fIn(31, 0), fIn(32, 0), fIn(32768 + 31, 0), fIn(32768 + 32, 0)];
    r.found = !!c0 && cellChunk(T.ix, T.iz) === c0 && depthAt(T.ix, T.iz) === d0 && box1 === box0 && d0 < freshAt(T.ix, T.iz);
    r.edge = [depthAt(0, izq) === e32, depthAt(31, izq) === e32, e31 !== e32, depthAt(32768 + 31, izq) === eFar, depthAt(32768 + 500, izq) === eFar];
    r.yard = yardAt(-4096, T.z) === yardAt(-4088, T.z);
  } finally { WO.x = 0; }
  WO.x = 2048; WO.z = -2048;
  try {
    r.b2 = [fX0(), fX1(), fZ0(), fZ1()];
    const n1 = activeChunks.length, x = 3000, z = -5000, jx = Math.round((x + 4096) / 0.25), jz = Math.round((z + 4096) / 0.25);
    bootHole(x, z);
    const c = chunkOf(jx >> 5, jz >> 5);
    r.neg = { made: activeChunks.length - n1, cx: c ? c.cx : null, cz: c ? c.cz : null, found: !!c && cellChunk(jx, jz) === c && c.key === ckey(c.cx, c.cz) && c.cx === jx >> 5 && c.cz === jz >> 5,
      read: !!c && depthAt(jx, jz) === c.d[(jz & 31) * 32 + (jx & 31)], finite: !!c && c.d.every(v => v === v) && c.f.every(v => v === v),
      alias: !!c && chunkOf(c.cx + 1024, c.cz - 1) === undefined && chunkOf(c.cx - 1024, c.cz + 1) === undefined, oldKeyTaken: !!c && activeChunks.slice(0, n1).some(q => q.cz * 1024 + q.cx === c.cz * 1024 + c.cx) };
    const n2 = activeChunks.length;
    bootHole(-3000, 0); crater(-3000, 3000, 0.3); pile(1000, 3000, 2, 0.2); xcGroove(7000, 0, 1, 0); pressSnow(-2500, -2500, 2, 0.1); heapSnow(0, 2100, 1, 1, 0.5);
    r.out = activeChunks.length - n2;
    pile(-2048, -1000, 1, 0.2);
    r.edgePile = { made: activeChunks.length - n2, west: chunkOf((fX0() >> 5) - 1, Math.round((-1000 + 4096) / 0.25) >> 5) === undefined, east: !!chunkOf(fX0() >> 5, Math.round((-1000 + 4096) / 0.25) >> 5) };
    for (const q of activeChunks.slice(n1)) __cdrop(q);
    r.clean = activeChunks.length === n1;
  } finally { WO.x = 0; WO.z = 0; }
  const q = __rnd(11), seen = new Map(); r.keys = 0; r.dup = 0;
  for (let i = 0; i < 40000; i++) { const cx = Math.floor((q() * 2 - 1) * 16384), cz = Math.floor((q() * 2 - 1) * 16384), k = ckey(cx, cz), p = cx + "," + cz;
    if ((k & 32767) - 16384 !== cx || (k >> 15) - 16384 !== cz || k < 0 || k > 1073741823) r.keys++;
    if (seen.has(k) && seen.get(k) !== p) r.dup++; seen.set(k, p); }
  r.back = [fX0(), fZ0(), cellChunk(T.ix, T.iz) === c0, depthAt(T.ix, T.iz) === d0];
  return r; })()`);
console.log("4", JSON.stringify(mv));
ok(mv.found, "origin moved one chunk east (8 m): the live chunk under the trench is found at its place and its 1,024 cells read the same depth and snowpack");
ok(JSON.stringify(mv.b) === "[32,32799,0,32767]" && JSON.stringify(mv.cl) === "[32,32799,0,32767]" && JSON.stringify(mv.inn) === "[false,true,true,false]", "the bounds, the clamps and the inside test move with it " + JSON.stringify(mv.b));
ok(mv.west0 && mv.edge.every(Boolean) && mv.yard, "a cell west of the moved window reads the window's edge cell (cell 32), one past its east edge the last cell (32,799); yardAt clamps the same way");
ok(JSON.stringify(mv.b2) === "[8192,40959,-8192,24575]", "origin at (2048, -2048): the bounds are 8192 .. 40959 and -8192 .. 24575");
ok(mv.neg.made === 1 && mv.neg.found && mv.neg.read && mv.neg.finite && mv.neg.cz < 0 && mv.neg.alias, "a boot hole south of the Nordkinn's square makes one chunk in a negative row (" + mv.neg.cx + ", " + mv.neg.cz + "), found again by cell and by pair, and it is no other pair's");
ok(mv.out === 0, "six stamps outside the moved window make no chunk");
ok(mv.edgePile.made >= 1 && mv.edgePile.west && mv.edgePile.east, "a pile on the window's west edge stops at the edge (a chunk inside, none outside)");
ok(mv.clean && mv.keys === 0 && mv.dup === 0, "40,000 pairs within 16,384 chunks each way: every key decodes to its pair, none shared; the test's chunks are gone");
ok(mv.back[0] === 0 && mv.back[1] === 0 && mv.back[2] && mv.back[3], "put back: (0, 0), the trench as it was");

// 6
await ev(`crashCancel(); FOOT.on = false; P.x = window.__tr.x - 20; P.z = window.__tr.z + 20; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = P.vy = 0; CRASH.cool = 1; GS.warmth = 100; true`);
await sleep(600);
const p0 = await J(`({ x: P.x, z: P.z })`);
await down("KeyW");
for (let i = 0; i < 12; i++) { await sleep(400); await ev("CRASH.cool = 1; true"); }
await up("KeyW");
const ride = await J(`(() => { const ix = Math.round((P.x + 4096) / 0.25), iz = Math.round((P.z + 4096) / 0.25), c = cellChunk(ix, iz); let packed = 0;
  for (const q of activeChunks) if (Math.hypot((q.cx + 0.5) * 8 - 4096 - P.x, (q.cz + 0.5) * 8 - 4096 - P.z) < 60) for (let k = 0; k < 1024; k++) if (q.d[k] < q.f[k] * 0.8) packed++;
  return { moved: Math.hypot(P.x - ${p0.x}, P.z - ${p0.z}), under: !!c, packed, foot: FOOT.on, crash: CRASH.on }; })()`);
const inv1 = await J(INV);
console.log("6", JSON.stringify(ride), JSON.stringify(inv1));
ok(ride.moved > 3 && ride.under && ride.packed > 50 && !ride.foot, "the sled rode " + ride.moved.toFixed(1) + " m by the trench: a chunk under it, " + ride.packed + " cells pressed near it");
ok(inv1.size === inv1.act && inv1.bad === 0 && inv1.act > 0, "after the ride the table and the live list still agree (" + inv1.act + " alive)");
const rf = await J(`(() => { meltRefreeze(); return { size: chunks.size, act: activeChunks.length }; })()`);
await sleep(1200);
const inv2 = await J(INV);
ok(rf.size === 0 && rf.act === 0 && inv2.size === inv2.act && inv2.bad === 0, "a refreeze empties the table and the list together; a second later they agree again (" + inv2.act + " alive)");

console.log(fails ? `FAILS: ${fails}` : "all asserts passed");
await done(fails ? 1 : 0);
