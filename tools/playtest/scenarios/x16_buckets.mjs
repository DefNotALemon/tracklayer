// Expansion 16.3a3a: the hash buckets (obGrid's obstacles in 16 m squares, YBK's plowed yards and lanes in 64 m, the
// pine and birch draw cells in 512 m) keep absolute columns and rows and get keys that no two pairs share: j * BKW + i
// with BKW = 32768, where the strides were the Nordkinn's own widths (514, 1000, 16). A pure refactor on the Nordkinn,
// so the test is that everything read through the buckets is main's, that the keys are right, and that something
// standing outside the Nordkinn's square is found where it stands and nowhere else.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_buckets.mjs
//   X16_WRITE=<file> on a `git archive` of main (TL_SRC) writes main's numbers; X16_BASE=<file> compares against them.
//  1 a fresh game: the Nordkinn's fingerprint
//  2 through the buckets, against main (WANT below, measured on main at faa25a9): obNear and obstaclesNear at 20,000
//    seeded points, yardAt at the same points, the snow in the tree wells of 300 pines (freshBase reads obGrid), the
//    pine and birch draw cells (how many trees each, where), every obstacle's place
//  3 against a search of every obstacle, no buckets: obNear at 3,000 points (600 of them within 30 m of the square's
//    edge, where a reader's loop looks at columns outside it), and obstaclesNear hands back every obstacle in reach
//  4 the keys: every obstacle is in the bucket obKey names and the key decodes to its column and row; every plowed
//    yard is in the bucket of its own place; 40,000 pairs within 16,384 each way decode from their keys, none shared
//  5 outside the square: an obstacle at (-9000, 12000) is found there and in one bucket only; one 40 m west of the
//    west edge is not handed to a reader at the east edge (on main it is: the old key's column -3 was column 511 of
//    the row above); taken out again both are gone; the buckets do not move when the origin does
//  6 what the readers cost (best of 7), against main's with X16_BASE, logged otherwise
//  7 played: the walker walks at a lone tree or rock and is held off it
import fs from "node:fs";
import { boot, ev, sleep, down, up, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4079 };
const WANT = { near: "7551bccc", nearN: 1743, cnt: "7f67bc45", cntN: 69881, yard: "5b40ab76", yardN: 88, trees: 38970, places: "7185542a", pines: 13954, wells: "54a4e70a", dug: 300, pc: [72, "65df0372", 14291], bc: [73, "2ace5caf", 25560] };   // main
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.__all = () => { const all = []; for (const a of obGrid.values()) for (const o of a) all.push(o); return all; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
  depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length }))()`;
/* everything here is main's own text too: it runs on an archive of main to write WANT */
const DUMP = `(() => {
  const r = __rnd(163003), N = 20000, nb = new Uint8Array(N), ya = new Float32Array(N), cn = new Float32Array(N), o = {}; let near = 0, cnt = 0, yards = 0;
  for (let i = 0; i < N; i++) { const x = (r() * 2 - 1) * 4040, z = (r() * 2 - 1) * 4040; nb[i] = obNear(x, z, 5) ? 1 : 0; near += nb[i]; const c = obstaclesNear(x, z, 20).length; cn[i] = c; cnt += c; ya[i] = yardAt(x, z); if (ya[i] > 0) yards++; }
  o.near = __h8(nb); o.nearN = near; o.cnt = __h32(cn); o.cntN = cnt; o.yard = __h32(ya); o.yardN = yards;
  /* the things that never move: trees, rocks, logs, walls. (Parked cars and the sled come and go with the run.) */
  const all = __all(), fixed = all.filter(q => q.tree !== undefined), pl = new Float32Array(fixed.length * 2);
  fixed.sort((a, b) => a.x - b.x || a.z - b.z); fixed.forEach((q, i) => { pl[i * 2] = q.x; pl[i * 2 + 1] = q.z; });
  o.all = all.length; o.trees = fixed.length; o.places = __h32(pl);
  const pines = fixed.filter(q => q.pine && !q.down), w = new Float32Array(300 * 81); let dug = 0;
  for (let k = 0; k < 300 && pines.length; k++) { const t = pines[Math.floor(r() * pines.length)], ix = Math.round((t.x + 4096) / 0.25), iz = Math.round((t.z + 4096) / 0.25);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) w[k * 81 + j * 9 + i] = freshCell(ix + (i - 4) * 3, iz + (j - 4) * 3);
    if (w[k * 81 + 40] < w[k * 81] - 0.02) dug++; }
  o.pines = pines.length; o.wells = __h32(w); o.dug = dug;
  const cells = l => { const a = new Float32Array(l.length * 3); l.forEach((c, i) => { a[i * 3] = c.tm.count; a[i * 3 + 1] = c.x; a[i * 3 + 2] = c.z; }); return __h32(a); };
  o.pc = [pineCells.length, cells(pineCells), pineCells.reduce((a, c) => a + c.tm.count, 0)]; o.bc = [birchCells.length, cells(birchCells), birchCells.reduce((a, c) => a + c.tm.count, 0)];
  const a1 = { x: -4136, z: 4, r: 1, top: 1e9 }; addOb(a1); o.alias = obstaclesNear(4088, -8, 2).includes(a1); o.aliasDrop = dropOb(a1);
  return o; })()`;
const COST = `(() => {
  const r = __rnd(9), xs = new Float64Array(4096), zs = new Float64Array(4096), ci = new Int32Array(4096), cj = new Int32Array(4096);
  for (let i = 0; i < 4096; i++) { xs[i] = (r() * 2 - 1) * 4000; zs[i] = (r() * 2 - 1) * 4000; ci[i] = Math.round((xs[i] + 4096) / 0.25); cj[i] = Math.round((zs[i] + 4096) / 0.25); }
  const A = [], B = [], C = []; let sink = 0;
  for (let k = 0; k < 7; k++) {
    let t = performance.now(); for (let i = 0; i < 300000; i++) sink += obNear(xs[i & 4095], zs[i & 4095], 12) ? 1 : 0; A.push(performance.now() - t);
    t = performance.now(); for (let i = 0; i < 300000; i++) sink += obstaclesNear(xs[i & 4095], zs[i & 4095], 8).length; B.push(performance.now() - t);
    t = performance.now(); for (let i = 0; i < 300000; i++) sink += freshCell(ci[i & 4095], cj[i & 4095]); C.push(performance.now() - t);
  }
  A.sort((a, b) => a - b); B.sort((a, b) => a - b); C.sort((a, b) => a - b);
  return { near: A[0], list: B[0], well: C[0], sink: sink === sink }; })()`;   // the best of 7: other lanes' browsers share the machine
const KEYS = ["near", "nearN", "cnt", "cntN", "yard", "yardN", "trees", "places", "pines", "wells", "dug"];

await boot();
await ev("tutSkip(); true");
await ev(KIT);

// 1
const a = await J(FP);
console.log("1", JSON.stringify(a));
ok(a.hg === FPW.hg && a.hf === FPW.hf && a.hbio === FPW.hbio && a.sites === FPW.sites && Math.abs(a.siteSum - FPW.siteSum) < 0.0015 && a.depot[0] === FPW.depot[0] && a.depot[1] === FPW.depot[1] && a.yards === FPW.yards,
  "the Nordkinn's fingerprint (ground " + a.hg + ", fresh " + a.hf + ", bio " + a.hbio + ", " + a.sites + " sites, " + a.yards + " yards)");

// 2
const d = await J(DUMP);
console.log("2", JSON.stringify(d));
if (process.env.X16_WRITE) {
  const cost = await J(COST);
  fs.writeFileSync(process.env.X16_WRITE, JSON.stringify({ fp: a, d, cost }));
  console.log("baseline written", JSON.stringify(cost));
  console.log("WANT", JSON.stringify(d));
  await done(0);
}
if (!WANT) ok(false, "WANT is not filled in: run with X16_WRITE on main");
else {
  ok(d.near === WANT.near && d.nearN === WANT.nearN && d.nearN > 200, "obNear within 5 m at 20,000 points is main's (" + d.nearN + " near something, " + d.near + ")");
  ok(d.cnt === WANT.cnt && d.cntN === WANT.cntN && d.cntN > 5000, "obstaclesNear within 20 m at the same points hands back main's obstacles, point by point (" + d.cntN + " in all, " + d.cnt + ")");
  ok(d.yard === WANT.yard && d.yardN === WANT.yardN && d.yardN > 20, "yardAt at the same points is main's to the bit (" + d.yardN + " on plowed ground, " + d.yard + ")");
  ok(d.trees === WANT.trees && d.places === WANT.places, "every tree, rock and log stands where main has it (" + d.trees + ", " + d.places + ")");
  ok(d.wells === WANT.wells && d.pines === WANT.pines && d.dug === WANT.dug && d.dug > 200, "the snow round 300 pines (81 cells each) is main's to the bit: " + d.dug + " of them have a well at the trunk (" + d.wells + ")");
  ok(JSON.stringify(d.pc) === JSON.stringify(WANT.pc) && JSON.stringify(d.bc) === JSON.stringify(WANT.bc) && d.pc[0] > 3 && d.bc[0] > 3, "the pine and birch draw cells are main's: " + d.pc[0] + " cells of " + d.pc[2] + " pines, " + d.bc[0] + " of " + d.bc[2] + " birches, each with the same trees at the same place");
}
let base = null;
if (process.env.X16_BASE) {
  base = JSON.parse(fs.readFileSync(process.env.X16_BASE, "utf8"));
  ok(KEYS.every(k => d[k] === base.d[k]) && JSON.stringify(d.pc) === JSON.stringify(base.d.pc) && JSON.stringify(d.bc) === JSON.stringify(base.d.bc), "main's own copy, run just now, gives the same dump");
  ok(base.d.alias === true, "and on main the obstacle west of the west edge IS handed to a reader at the east edge (the fault the new key ends)");
}

// 3
const br = await J(`(() => {
  const all = __all(), r = __rnd(31), o = { n: 0, bad: 0, miss: 0, edge: 0, hits: 0, all: all.length };
  for (let k = 0; k < 3000; k++) {
    let x = (r() * 2 - 1) * 4090, z = (r() * 2 - 1) * 4090; const R = 2 + r() * 38;
    if (k % 5 === 0) { const e = 4096 - r() * 30, s = r() < 0.5 ? -1 : 1; if (r() < 0.5) x = s * e; else z = s * e; o.edge++; }
    let want = false; const box = [];
    for (const q of all) { const dx = q.x - x, dz = q.z - z; if (Math.abs(dx) > R + 3 || Math.abs(dz) > R + 3) continue; if (Math.hypot(dx, dz) < R + (q.r || 0)) want = true; if (Math.abs(dx) <= R && Math.abs(dz) <= R) box.push(q); }
    if (obNear(x, z, R) !== want) o.bad++; if (want) o.hits++;
    const got = new Set(obstaclesNear(x, z, R)); for (const q of box) if (!got.has(q)) o.miss++;
    o.n++;
  }
  return o; })()`);
console.log("3", JSON.stringify(br));
ok(br.n === 3000 && br.bad === 0 && br.hits > 300 && br.edge === 600, "obNear at 3,000 points and reaches of 2 to 40 m (600 of them within 30 m of the square's edge) agrees with a search of all " + br.all + " obstacles (" + br.hits + " near one)");
ok(br.miss === 0, "obstaclesNear hands back every obstacle within its reach at each of them");

// 4
const ky = await J(`(() => {
  const o = { bkw: BKW, obw: OBW, buckets: obGrid.size, wrong: 0, dec: 0, n: 0, ybk: YBK.size, yIn: 0, yBad: 0, yDec: 0, pk: 0 };
  for (const [k, arr] of obGrid) { const i = ((k % 32768) + 49152) % 32768 - 16384, j = (k - i) / 32768;
    for (const q of arr) { o.n++; if (obKey(q.x, q.z) !== k) o.wrong++; if (i !== Math.floor((q.x + 4096) / 16) || j !== Math.floor((q.z + 4096) / 16)) o.dec++; } }
  for (const k of YBK.keys()) { const i = ((k % 32768) + 49152) % 32768 - 16384, j = (k - i) / 32768; if (!(i >= 0 && i < 128 && j >= 0 && j < 128 && Number.isInteger(j))) o.yDec++; }
  for (const Y of YARDS) { const b = YBK.get(ybk(Math.floor((Y.x + 4096) / 64), Math.floor((Y.z + 4096) / 64))); if (b && b.includes(Y)) o.yIn++; else o.yBad++; }
  const q = __rnd(11), seen = new Map(); o.keys = 0; o.dup = 0;
  for (let n = 0; n < 40000; n++) { const i = Math.floor((q() * 2 - 1) * 16384), j = Math.floor((q() * 2 - 1) * 16384), p = i + "," + j, ks = [j * OBW + i, ybk(i, j)];
    for (const k of ks) { const di = ((k % 32768) + 49152) % 32768 - 16384; if (di !== i || (k - di) / 32768 !== j || !Number.isInteger(k) || Math.abs(k) >= 1073741824) o.keys++; }
    if (ks[0] !== ks[1]) o.keys++;
    if (seen.has(ks[0]) && seen.get(ks[0]) !== p) o.dup++; seen.set(ks[0], p); }
  o.edges = [ybk(-1, 5) !== ybk(999, 4), -3 + 256 * OBW !== 511 + 255 * OBW, obKey(-4136, 4) !== obKey(4088, -8), pineKey(-4100, 600) !== pineKey(4000, 0), pineKey(100, 100) === pineKey(200, 200), pineKey(100, 100) !== pineKey(600, 100),
    obKey(-9000, 12000) === Math.floor((12000 + 4096) / 16) * 32768 + Math.floor((-9000 + 4096) / 16)];
  return o; })()`);
console.log("4", JSON.stringify(ky));
ok(ky.bkw === 32768 && ky.obw === 32768 && ky.n > 1000 && ky.wrong === 0 && ky.dec === 0, "all " + ky.n + " obstacles are in the bucket obKey names (" + ky.buckets + " buckets), and each key decodes to its column and row");
ok(ky.yBad === 0 && ky.yIn === a.yards && ky.yDec === 0 && ky.ybk > 50, "all " + ky.yIn + " plowed yards and lanes are in the 64 m bucket of their own place (" + ky.ybk + " buckets, columns and rows 0 .. 127 on the Nordkinn)");
ok(ky.keys === 0 && ky.dup === 0 && ky.edges.every(Boolean), "40,000 pairs within 16,384 buckets each way: every key decodes to its pair and stays a small integer, none shared; a column under 0 is not the row above's last (obstacles, yards, pine cells) " + JSON.stringify(ky.edges));

// 5
const far = await J(`(() => {
  const r = {}, o1 = { x: -9000, z: 12000, r: 1, top: 1e9 }, o2 = { x: -4136, z: 4, r: 1, top: 1e9 }, n0 = __all().length;
  addOb(o1); addOb(o2);
  let in1 = 0; for (const a of obGrid.values()) if (a.includes(o1)) in1++;
  r.found = obNear(-9000, 12000, 3) && obstaclesNear(-9000, 12000, 3).includes(o1) && obstaclesNear(-9003, 11998, 6).includes(o1) && in1 === 1;
  r.notNear = !obNear(-9000, 12040, 3) && !obNear(-8960, 12000, 3);
  /* where the old stride of 514 put the same key: column 207 of row 1005, and for o2 column 511 of row 255 */
  r.old = [obstaclesNear(207 * 16 - 4096 + 8, 1005 * 16 - 4096 + 8, 2).includes(o1), obstaclesNear(4088, -8, 2).includes(o2), obNear(4088, -8, 30)];
  r.o2 = obNear(-4136, 4, 3) && obstaclesNear(-4136, 4, 3).includes(o2);
  r.n = __all().length - n0;
  const tree = __all().find(q => q.tree !== undefined && !q.down), k0 = obKey(tree.x, tree.z);
  WO.x = 2048; WO.z = -2048;
  try { r.moved = obKey(tree.x, tree.z) === k0 && obNear(tree.x, tree.z, 1) && obstaclesNear(tree.x, tree.z, 1).includes(tree) && obNear(-9000, 12000, 3) && ybk(3, 4) === 4 * 32768 + 3; }
  finally { WO.x = 0; WO.z = 0; }
  r.drop = [dropOb(o1), dropOb(o2), dropOb(o1)];
  r.gone = !obNear(-9000, 12000, 3) && !obNear(-4136, 4, 3) && __all().length === n0;
  return r; })()`);
console.log("5", JSON.stringify(far));
ok(far.found && far.notNear && far.n === 2, "an obstacle put at (-9000, 12000), 5 km outside the Nordkinn's square, is found there, is in one bucket, and is not found 40 m away");
ok(far.old[0] === false && far.old[1] === false && far.old[2] === false && far.o2, "it is not in the bucket the old key shared with it; one 40 m west of the west edge is found there and is not handed to a reader at the east edge");
ok(far.moved, "with the origin at (2048, -2048) a tree's bucket and key are the same and both are still found: the buckets know no origin");
ok(far.drop[0] === true && far.drop[1] === true && far.drop[2] === false && far.gone, "taken out again both are gone, and the table is as it was");

// 6
const cost = await J(COST);
console.log("6", JSON.stringify(cost), base ? "main " + JSON.stringify(base.cost) : "");
if (base) ok(cost.near <= base.cost.near * 1.15 + 2 && cost.list <= base.cost.list * 1.15 + 2 && cost.well <= base.cost.well * 1.15 + 2,
  "the readers cost what main's do (limit +15% + 2 ms each): 300 k obNear " + cost.near.toFixed(1) + " ms against " + base.cost.near.toFixed(1) + ", 300 k obstaclesNear " + cost.list.toFixed(1) + " against " + base.cost.list.toFixed(1) + ", 300 k freshCell (the tree wells) " + cost.well.toFixed(1) + " against " + base.cost.well.toFixed(1));
else ok(cost.sink && cost.near < 400 && cost.list < 400 && cost.well < 400, "300 k obNear in " + cost.near.toFixed(1) + " ms, 300 k obstaclesNear in " + cost.list.toFixed(1) + " ms, 300 k freshCell in " + cost.well.toFixed(1) + " ms (no baseline given: X16_BASE compares against main)");

// 7
const lone = await J(`(() => {
  const all = __all(), c = all.filter(o => !o.log && !o.down && o.ax === undefined && o.r >= 0.25 && o.r <= 1.5).map(o => ({ o, d: Math.hypot(o.x - P.x, o.z - P.z) })).sort((a, b) => a.d - b.d);
  for (const { o } of c) {
    if (all.some(p => p !== o && Math.hypot(p.x - o.x, p.z - o.z) < 9 + p.r)) continue;
    if (slopeAt(o.x, o.z, 8) > 0.1 || yardAt(o.x, o.z) > 0) continue;
    const a = 0.7, ax = o.x + Math.sin(a) * 8, az = o.z + Math.cos(a) * 8;
    if (isSea(ax, az) || isWater(ax, az) || isSea(o.x - Math.sin(a) * 4, o.z - Math.cos(a) * 4) || isWater(o.x, o.z)) continue;
    return { x: o.x, z: o.z, r: o.r, a, tree: o.tree !== undefined };
  }
  return null; })()`);
if (!lone) ok(false, "no lone obstacle found to walk at");
else {
  const ax = lone.x + Math.sin(lone.a) * 8, az = lone.z + Math.cos(lone.a) * 8, yaw = Math.atan2(-Math.sin(lone.a), -Math.cos(lone.a));
  await ev(`(() => {
    crashCancel(); FOOT.on = true; FOOT.ski = false; FOOT.dig = false; FOOT.x = ${ax}; FOOT.z = ${az}; FOOT.yaw = ${yaw}; GS.warmth = 100; GS.storm = 0;
    P.x = FOOT.x + Math.sin(FOOT.yaw) * -5; P.z = FOOT.z + Math.cos(FOOT.yaw) * -5; P.y = surf(P.x, P.z) + 0.3; recenter(P.x, P.z, true);
    FOOT.y = surf(FOOT.x, FOOT.z) + 0.1; FOOT.sp = 0; FOOT.fwd = 0; FOOT.turn = 0; FOOT.tired = 0; FOOT.wind = 0; FOOT.blown = false;
    if (FOOT.g) FOOT.g.visible = true; camState.init = false; true; })()`);
  await sleep(500);
  const t0 = +(await ev("gameClock")); let minD = 99, moved = 0, t = t0;
  await down("KeyW");
  try {
    for (;;) {
      await sleep(120);
      const s = await J(`({ t: gameClock, x: FOOT.x, z: FOOT.z })`);
      minD = Math.min(minD, Math.hypot(s.x - lone.x, s.z - lone.z)); moved = Math.max(moved, Math.hypot(s.x - ax, s.z - az)); t = s.t;
      const along = -((s.x - lone.x) * Math.sin(lone.a) + (s.z - lone.z) * Math.cos(lone.a));
      if (along > 2 || s.t - t0 > 14) break;
    }
  } finally { await up("KeyW"); }
  console.log("7", JSON.stringify({ lone, minD, moved, secs: t - t0 }));
  ok(moved > 5 && minD < lone.r + 1.2 && minD > lone.r - 0.02, "the walker walked " + moved.toFixed(1) + " m at a lone " + (lone.tree ? "tree" : "obstacle") + " of radius " + lone.r.toFixed(2) + " m and came no nearer its middle than " + minD.toFixed(2) + " m");
}

console.log(fails ? `FAILS: ${fails}` : "all asserts passed");
await done(fails ? 1 : 0);
