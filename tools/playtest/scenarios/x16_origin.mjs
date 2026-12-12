// Expansion 16.3a1: the coarse grid and the square's edges learn an origin, WO. A pure refactor on the Nordkinn (its
// origin is (0, 0) for good), so the test is that nothing moved, to the bit, and that the origin is really honoured
// when it is not zero (which no land does until 16.3b).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_origin.mjs
//  1 a fresh game: the Nordkinn's fingerprint; WO is (0, 0), api.world.origin() says so
//  2 groundAt, bioAt, landAt, wlvAt, farMeshY, yardAt, depthAt, freshAt and surf at 20,000 seeded points over the whole
//    square hash to what main gave before the origin existed (WANT below: measured on main at 5146c08 with
//    X16_WRITE=<file>, four times, the same each time). Points within 150 m of the rider are left out, and the live
//    snow chunks are set aside for the read (a different set every run).
//  3 the helpers: the edge tests at the edge and with a margin, strict as the hand-written ones were; with the origin
//    moved (inside one call, put back) the same place gives the same index and the edge moves with it
//  4 the edge still holds a walker and the sled 24 m inside the square
//  5 what the hot readers cost (2 million groundAt, 200,000 surf, median of 5) against main's when X16_BASE=<file> is
//    given (within 15%); logged otherwise
//  6 LAST (it rewrites the ground): the world generated with the origin at (2048, -2048) is the same land: 6,000
//    points in the overlap read the same ground (to 1e-6 m), biome, coast and water level as with the origin at
//    (0, 0), nodes that only the moved square holds are the land's own height function, the far mesh's height follows,
//    a point outside the moved square is out and one inside is in; back at (0, 0) every array is what it was (the
//    lakes' own two arrays included: genWorld clears them now).
import fs from "node:fs";
import { boot, ev, sleep, down, up, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const FPW = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -97304.756, depot: [-1300, -385], yards: 3966 };
const WANT = { ground: "4751fe71", bio: "a3621ac5", land: "ca3a329d", wlv: "b69e2c5", far: "9e746430", yard: "27cd30af", depth: "674f162f", fresh: "b8dd5c15", surf: "ede28de3", n: 20000 };   // main at 5146c08
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
  depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length }))()`;
const POINTS = `(() => {
  const N = 20000, r = __rnd(163001), px = FOOT.on ? FOOT.x : P.x, pz = FOOT.on ? FOOT.z : P.z;
  const F = () => new Float64Array(N), o = { ground: F(), bio: F(), land: F(), wlv: F(), far: F(), yard: F(), depth: F(), fresh: F(), surf: F() };
  let n = 0, skipped = 0;
  // live snow is left out of the compare: chunks are made wherever anything presses snow (traffic, skiers, animals), a
  // different set each run, and one made before the pines stood has no tree wells in it. With the table's entries set
  // aside every read goes through the stateless path (the snowpack, the wells, the plowed yards) and is the same each run.
  const hid = activeChunks.slice(), isMap = chunks instanceof Map; for (const c of hid) { if (isMap) chunkDrop(c); else chunks[c.key] = undefined; }
  try {
  while (n < N) {
    const x = (r() * 2 - 1) * 4094, z = (r() * 2 - 1) * 4094;
    if (Math.hypot(x - px, z - pz) < 150 || Math.hypot(x - P.x, z - P.z) < 150) { skipped++; continue; }
    const ix = Math.round((x + 4096) / 0.25), iz = Math.round((z + 4096) / 0.25), w = wlvAt(x, z);
    o.ground[n] = groundAt(x, z); o.bio[n] = bioAt(x, z); o.land[n] = landAt(x, z); o.wlv[n] = w === null ? -999 : w; o.far[n] = farMeshY(x, z);
    o.yard[n] = yardAt(x, z); o.depth[n] = depthAt(ix, iz); o.fresh[n] = freshAt(ix, iz); o.surf[n] = surf(x, z); n++;
  }
  } finally { for (const c of hid) { if (isMap) chunkPut(c); else chunks[c.key] = c; } }
  const out = { n, skipped, nan: 0 };
  for (const k in o) { out[k] = __h32(o[k]); for (let i = 0; i < N; i++) if (!(o[k][i] === o[k][i])) out.nan++; }
  out.chunks = activeChunks.length; out.hour = +GS.hour.toFixed(3); out.wells = WELLS_ON; out.obs = obGrid.size; out.kq = MELT.kq; out.felled = typeof felled === "undefined" ? -1 : felled.length; out.storm = +(GS.storm || 0).toFixed(3);
  return out; })()`;
const COST = `(() => {
  const r = __rnd(7), xs = new Float64Array(4096), zs = new Float64Array(4096); for (let i = 0; i < 4096; i++) { xs[i] = (r() * 2 - 1) * 4000; zs[i] = (r() * 2 - 1) * 4000; }
  const g = [], s = []; let sink = 0;
  for (let k = 0; k < 5; k++) {
    let t = performance.now(); for (let i = 0; i < 2000000; i++) sink += groundAt(xs[i & 4095], zs[(i * 7) & 4095]); g.push(performance.now() - t);
    t = performance.now(); for (let i = 0; i < 200000; i++) sink += surf(xs[i & 4095], zs[i & 4095]); s.push(performance.now() - t);
  }
  g.sort((a, b) => a - b); s.sort((a, b) => a - b);
  return { ground: g[2], surf: s[2], sink: sink === sink }; })()`;

await boot();
await ev("tutSkip(); true");
await ev(KIT);

// 1 + 2: at once after the boot, before any weather or traffic has had time to touch the snow
const pts = await J(POINTS);
const a = await J(FP);
console.log("1", JSON.stringify(a));
console.log("2", JSON.stringify(pts));
if (process.env.X16_WRITE) {
  const cost = await J(COST);
  fs.writeFileSync(process.env.X16_WRITE, JSON.stringify({ fp: a, pts, cost }));
  console.log("baseline written", JSON.stringify(cost));
  await done(0);
}
const fpGood = a.hg === FPW.hg && a.hf === FPW.hf && a.hbio === FPW.hbio && a.sites === FPW.sites && Math.abs(a.siteSum - FPW.siteSum) < 0.0015 && a.depot[0] === FPW.depot[0] && a.depot[1] === FPW.depot[1] && a.yards === FPW.yards;
ok(fpGood, "the Nordkinn's fingerprint (ground " + a.hg + ", fresh " + a.hf + ", bio " + a.hbio + ", " + a.sites + " sites, " + a.yards + " yards)");
const o0 = await J(`(() => { const o = TLX.api.world.origin(); return { wo: [WO.x, WO.z], api: [o.x, o.z], same: o === WO, half: TLX.api.world.half, fnIn: typeof TLX.api.world.inWorld, fnOut: typeof TLX.api.world.outWorld }; })()`);
ok(o0.wo[0] === 0 && o0.wo[1] === 0 && o0.api[0] === 0 && o0.api[1] === 0 && !o0.same && o0.half === 4096 && o0.fnIn === "function" && o0.fnOut === "function",
  "the Nordkinn's origin is (0, 0), the api hands out a copy of it with inWorld and outWorld, half is still 4096 " + JSON.stringify(o0));
ok(pts.n === WANT.n && pts.nan === 0, "20,000 points read, none NaN (" + pts.skipped + " left out near the rider, " + pts.chunks + " snow chunks alive, hour " + pts.hour + ")");
for (const k of ["ground", "bio", "land", "wlv", "far", "yard", "depth", "fresh", "surf"])
  ok(pts[k] === WANT[k], k + " at 20,000 points is main's to the bit (" + pts[k] + (pts[k] === WANT[k] ? "" : ", main " + WANT[k]) + ")");
if (process.env.X16_BASE) {
  const base = JSON.parse(fs.readFileSync(process.env.X16_BASE, "utf8"));
  ok(["ground", "bio", "land", "wlv", "far", "yard", "depth", "fresh", "surf"].every(k => base.pts[k] === WANT[k]) && base.fp.hg === FPW.hg, "main's own copy, run just now, still gives the recorded hashes (the reference has not drifted)");
}

// 3: the helpers
const h = await J(`(() => {
  const r = {};
  r.edge = [inWorld(4095.9, 0), inWorld(4096, 0), inWorld(0, -4096), inWorld(0, -4095.9), outWorld(4096, 0), outWorld(4096.1, 0), outWorld(0, -4096.1), outWorld(0, 0), inWorld(0, 0)];
  r.margin = [inWorld(3876, 0, 220), inWorld(3875.9, 0, 220), outWorld(3876, 0, 220), outWorld(3876.1, 0, 220), inWorld(3875.9, 3876, 220), outWorld(10, -4016.5, 80)];
  r.hand = 0; const q = __rnd(5);
  for (let i = 0; i < 20000; i++) { const x = (q() * 2 - 1) * 4300, z = (q() * 2 - 1) * 4300, m = [0, 24, 60, 80, 220, 500][i % 6];
    if (inWorld(x, z, m) !== (Math.abs(x) < 4096 - m && Math.abs(z) < 4096 - m) || outWorld(x, z, m) !== (Math.abs(x) > 4096 - m || Math.abs(z) > 4096 - m)) r.hand++;
    if (gU(x) !== x + 4096 || gV(z) !== z + 4096) r.hand++; }
  r.node = [gX(0), gZ(0), gX(2048), gZ(1024), gU(-4096), gV(4096)];
  const i0 = Math.round(gU(-1300) / 4), j0 = Math.round(gV(-385) / 4), g0 = groundAt(-1300, -385);
  WO.x = 2048; WO.z = -4096;
  try {
    r.moved = { i: Math.round(gU(-1300) / 4) - i0, j: Math.round(gV(-385) / 4) - j0, x0: gX(0), z0: gZ(0), xi: gX(i0 - 512), zj: gZ(j0 + 1024),
      inE: inWorld(6000, -8000), inW: inWorld(-2100, 0), outW: outWorld(-2100, -4096), outS: outWorld(2048, 1), inS: inWorld(2048, -1), api: [TLX.api.world.origin().x, TLX.api.world.origin().z],
      apiIn: TLX.api.world.inWorld(6000, -8000, 100), apiOut: TLX.api.world.outWorld(6100, -4096, 100) };
  } finally { WO.x = 0; WO.z = 0; }
  r.back = [WO.x, WO.z, groundAt(-1300, -385) === g0];
  return r; })()`);
console.log("3", JSON.stringify(h));
ok(JSON.stringify(h.edge) === JSON.stringify([true, false, false, true, false, true, true, false, true]), "at the edge: inside is strictly inside, outside strictly outside, as the hand-written tests were");
ok(JSON.stringify(h.margin) === JSON.stringify([false, true, false, true, false, true]), "a margin moves the edge inward on both axes");
ok(h.hand === 0, "inWorld, outWorld, gU and gV agree with the hand-written expressions at 20,000 points and six margins");
ok(JSON.stringify(h.node) === JSON.stringify([-4096, -4096, 4096, 0, 0, 8192]), "node 0 is the square's west / north edge, node 2048 its east edge");
ok(h.moved.i === -512 && h.moved.j === 1024 && h.moved.x0 === -2048 && h.moved.z0 === -8192 && h.moved.xi === -1300 && h.moved.zj === -384,
  "origin at (2048, -4096): the depot's node is 512 west and 1024 south in the arrays, and those nodes are the same place " + JSON.stringify(h.moved));
ok(h.moved.inE && !h.moved.inW && h.moved.outW && h.moved.outS && h.moved.inS && h.moved.api[0] === 2048 && h.moved.api[1] === -4096 && h.moved.apiIn && h.moved.apiOut, "and the edge tests move with it (the api's too)");
ok(h.back[0] === 0 && h.back[1] === 0 && h.back[2], "put back: (0, 0), the depot's ground as before");

// 4: the edge holds
const spot = await J(`(() => { for (let x = -3000; x < 3000; x += 40) { let good = true; for (let z = 3900; z <= 4090 && good; z += 10) if (bioAt(x, z) !== 0 || slopeAt(x, z, 6) > 0.25) good = false; if (good) return [x]; } return null; })()`);
if (!spot) ok(false, "no dry stretch of the south edge found");
else {
  await ev(`EDGE.off = true; crashCancel(); FOOT.on = true; FOOT.x = ${spot[0]}; FOOT.z = 4300; GS.warmth = 100; true`);   /* EDGE.off: since 16.4a a rider at the land edge is turned back before he reaches the clamp (x16_edge.mjs); this is the clamp, the backstop */
  await down("KeyW");
  await sleep(1200);
  const f = await J(`({ x: FOOT.x, z: FOOT.z, on: FOOT.on })`);
  await up("KeyW");
  ok(f.on && f.z <= 4072.0001 && f.z > 4040, "a walker put past the south edge and walking is held 24 m inside it (z " + f.z.toFixed(2) + ")");
  await ev(`FOOT.on = false; P.x = ${spot[0]}; P.z = 4400; P.vx = P.vz = 0; CRASH.cool = 1; true`);
  await sleep(700);
  const p = await J(`({ x: P.x, z: P.z })`);
  ok(p.z <= 4072.0001 && p.z > 4040, "the sled put past it is held at the same line (z " + p.z.toFixed(2) + ")");
  await ev(`P.z = 3950; P.vx = P.vz = 0; true`);
}

// 5: cost
const cost = await J(COST);
console.log("5 cost ms", JSON.stringify(cost));
if (process.env.X16_BASE) {
  const base = JSON.parse(fs.readFileSync(process.env.X16_BASE, "utf8"));
  console.log("5 main's", JSON.stringify(base.cost));
  ok(cost.ground <= base.cost.ground * 1.15 + 1 && cost.surf <= base.cost.surf * 1.15 + 1, "the hot readers cost what main's do (2 M groundAt " + cost.ground.toFixed(1) + " ms against " + base.cost.ground.toFixed(1) + ", 200 k surf " + cost.surf.toFixed(1) + " against " + base.cost.surf.toFixed(1) + "; limit +15%)");
} else ok(cost.sink && cost.ground < 400, "2 M groundAt in " + cost.ground.toFixed(1) + " ms, 200 k surf in " + cost.surf.toFixed(1) + " ms (no baseline given: X16_BASE compares against main)");

// 6: the same land from a moved origin (last: genWorld writes over the roads' beds)
const mv = await J(`(() => {
  const r = {}, N = 6000, q = __rnd(4242), X = new Float64Array(N), Z = new Float64Array(N);
  for (let i = 0; i < N; i++) { X[i] = -2040 + q() * 4080; Z[i] = -2040 + q() * 4080; }   // |x|, |z| < 2040: inside both squares
  const read = () => { const g = new Float64Array(N), b = new Uint8Array(N), l = new Float64Array(N), w = new Float64Array(N), f = new Float64Array(N);
    for (let i = 0; i < N; i++) { g[i] = groundAt(X[i], Z[i]); b[i] = bioAt(X[i], Z[i]); l[i] = landAt(X[i], Z[i]); const v = wlvAt(X[i], Z[i]); w[i] = v === null ? -999 : v; f[i] = farMeshY(X[i], Z[i]); } return { g, b, l, w, f }; };
  const hashes = () => [__h32(ground), __h32(freshG), __h8(bio), __h8(lakeId), __h8(lakeT)].join(" ");
  genWorld(); const A = read(); r.h0 = hashes(); r.lakeCells0 = lakeId.reduce((s, v) => s + (v ? 1 : 0), 0);
  WO.x = 2048; WO.z = -2048;
  try {
    genWorld(); const B = read();
    r.dg = 0; r.df = 0; r.dl = 0; r.bio = 0; r.wlv = 0; r.lakes = 0; r.dgAll = 0; r.edgeLake = 0;
    // a lake's level is the lowest of ten heights on a ring 1.1 r round it, read through the coast grid, which stops at the
    // square's edge: a lake whose ring pokes out of the moved square gets another level there, and its basin (to 1.7 r)
    // another shape. Those points are counted apart (left for 16.3b, which must give a streamed land's lakes one level).
    const cut = RG.lakes.filter(L => L.x - L.r * 1.2 < -2048 || L.z + L.r * 1.2 > 2048);
    for (let i = 0; i < N; i++) { const d = Math.abs(A.g[i] - B.g[i]); r.dgAll = Math.max(r.dgAll, d);
      const near = cut.some(L => Math.hypot(X[i] - L.x, Z[i] - L.z) < L.r * 1.8 + 12); if (near) r.edgeLake++;
      if (!near) { r.dg = Math.max(r.dg, d); if (A.b[i] === B.b[i]) r.df = Math.max(r.df, Math.abs(A.f[i] - B.f[i])); if (A.b[i] !== B.b[i]) r.bio++; if (Math.abs(A.w[i] - B.w[i]) > 1e-6) r.wlv++; }
      r.dl = Math.max(r.dl, Math.abs(A.l[i] - B.l[i])); if (A.b[i] === 1) r.lakes++; }
    r.cut = cut.length;
    r.h1 = hashes();
    // nodes only the moved square holds (east of x = 4096 or north of z = -4096), clear of every lake's pull
    r.newN = 0; r.newBad = 0; r.newWorst = 0;
    for (let k = 0; k < 4000; k++) { const i = (q() * GN) | 0, j = (q() * GN) | 0, x = gX(i), z = gZ(j); if (x <= 4096 && z >= -4096) continue;
      if (RG.lakes.some(L => Math.hypot(x - L.x, z - L.z) < L.r * 1.8)) continue;
      const want = Math.fround(RG.base(x, z)), got = ground[j * GN + i], d = Math.abs(want - got); r.newN++; if (d > 0) r.newBad++; if (d > r.newWorst) r.newWorst = d;
      if ((want < SEA) !== (bio[j * GN + i] === 3)) r.newBad++; }
    r.corner = [gX(0), gZ(0), gX(GN - 1), gZ(GN - 1)];
    r.edges = [inWorld(6000, -6000), inWorld(-2100, 0), outWorld(-2100, 0), outWorld(0, 2100), inWorld(0, 1900)];
    r.at = [groundAt(6000, -6000), Math.fround(RG.base(6000, -6000))];
  } finally { WO.x = 0; WO.z = 0; }
  genWorld(); r.h2 = hashes(); r.lakeCells2 = lakeId.reduce((s, v) => s + (v ? 1 : 0), 0);
  return r; })()`);
console.log("6", JSON.stringify(mv));
ok(mv.dg < 1e-6 && mv.dl < 1e-9 && mv.edgeLake < 600, "origin (2048, -2048): the ground at 6,000 points of the overlap is the same ground (worst " + mv.dg.toExponential(1) + " m; the coast function " + mv.dl.toExponential(1) + "; " + mv.edgeLake + " points beside the " + mv.cut + " lakes the moved square cuts are counted apart, worst there " + mv.dgAll.toFixed(2) + " m: 16.3b)");
ok(mv.bio === 0 && mv.wlv === 0 && mv.lakes > 0, "the same biome and water level at every one of them (" + mv.lakes + " of them on a lake)");
ok(mv.df < 1e-6, "the far mesh's height follows (worst " + mv.df.toExponential(1) + " m)");
ok(mv.newN > 1000 && mv.newBad === 0, "the " + mv.newN + " nodes only the moved square holds are the land's own height and sea (worst " + mv.newWorst + ")");
ok(JSON.stringify(mv.corner) === JSON.stringify([-2048, -6144, 6144, 2048]) && JSON.stringify(mv.edges) === JSON.stringify([true, false, true, true, true]) && mv.at[0] === mv.at[1],
  "the arrays' corners, the edge tests and a read at (6000, -6000) are the moved square's " + JSON.stringify(mv.corner));
ok(mv.h1 !== mv.h0, "the arrays did change while the origin was moved");
ok(mv.h2 === mv.h0 && mv.lakeCells2 === mv.lakeCells0, "back at (0, 0) all five arrays are what they were (" + mv.lakeCells0 + " lake nodes; genWorld clears the lakes' arrays first)");

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
