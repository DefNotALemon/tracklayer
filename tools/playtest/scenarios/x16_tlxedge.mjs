// Expansion 16.3a3c: the tlx files learn the grid's origin. Eleven places in nine tlx files did a sum with the world's
// half-width as if the loaded square were centred on (0, 0): edge tests (armed posts, raid sites, the small lights, the
// semitrailers' saved spots, a truck's saved place), the truck's and the boat's hold at the edge, four grids laid over
// the square (the roads' route search and their bed in the 4 m ground, the ski trails' search, the oil run's search,
// the sea's flood fill) and three painters of the minimap's chart (roads, the convoy's booms, the ski trails). They go
// through api.world now: inWorld / outWorld, origin(), gU / gV, clampX / clampZ, map.u / map.v. A pure refactor on the
// Nordkinn, so the test is that everything those lines build is main's, and that the helpers move with the origin.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_tlxedge.mjs
//   X16_WRITE=<file> on a `git archive` of main (TL_SRC) writes main's numbers; X16_BASE=<file> compares against them.
//  1 a fresh game: the Nordkinn's fingerprint (the ground's hash is taken after the roads cut their bed into it)
//  2 against main (WANT below, measured on main at 8cfa628): every road's line, stretches and runs; the ski trails'
//    lines; the oil run to each light; the sea's fill (cells, the bytes, seaLinked at 4,000 points, the jetties); the
//    armed posts' spots; the raid sites and spotOk at 4,000 points (800 by the edge); the small lights' places; the
//    semitrailers' spots; what the three painters hand the chart's canvas (roads, booms with one convoy road shut,
//    trails): every number of every moveTo / lineTo / arc
//  3 the api's new helpers on the Nordkinn: gU / gV / clampX / clampZ / map.u / map.v are the old sums to the bit
//  4 with the origin moved to (2048, -2048) inside one call: the helpers move, the painters' numbers move by 256 px
//    each way, a raid site is refused by the moved edge, the sea's fill keeps the origin it was made at; back at
//    (0, 0) the chart is painted as it was
//  5 played: a pickup set down past the east edge is held 24 m inside it (as on main)
import fs from "node:fs";
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const FPW = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -97304.756, depot: [-1300, -385], yards: 3965 };
const WANT = {"roads":[6,25,4300,25585,"bd7c7029"],"stretch":[51,6473,"9a910974",0],"near":"70db486c","trails":[7,1007,"d140327d"],"runs":[[5393,2903,3781],6105,"2af79609"],"lights":"2b34d6ff","sea":[512,42019,"9f03a1e4",668,"edbbbb85",[131328,0,262143,-1,-1,115884,130491]],"docks":[4,"855b17b9"],"posts":[[2717.3,-3524.7],[2339.6,1434.8],[2200.2,-3312],[-1372.9,-352.9],[652.5,-3071.7],[-554.8,-786.2],[1188.7,-1397.7],[-1448.6,-1204.2]],"raid":[74,800,"9647e3e0",[[527,-928],[1749,1509],[34,-880]]],"rig":[["kj",-1104.45,-391.89],["lb",-2937.79,1344.1],["mh",326.94,-2788.48]],"paint":[{"m":85,"l":6275,"a":4},12732,"939d33c4",{"m":85,"l":6275,"a":0},"858b9ec6"]};   // main, two runs
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__f = a => __h32(new Float32Array(a));
  window.__rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* what a repaint of the chart hands its canvas: the context's own methods are wrapped for one call */
  window.__paint = () => { const g = TLX.api.world.map.canvas.getContext("2d"), P = CanvasRenderingContext2D.prototype, rec = [], n = { m: 0, l: 0, a: 0 };
    g.moveTo = (x, y) => { rec.push(x, y); n.m++; P.moveTo.call(g, x, y); }; g.lineTo = (x, y) => { rec.push(x, y); n.l++; P.lineTo.call(g, x, y); };
    g.arc = (x, y, r, a, b) => { rec.push(x, y, r); n.a++; P.arc.call(g, x, y, r, a, b); };
    try { TLXR.repaint(); } finally { delete g.moveTo; delete g.lineTo; delete g.arc; }
    return { rec, n }; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
  depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length }))()`;
/* everything here is main's own text too: it runs on an archive of main to write WANT */
const DUMP = `(() => {
  const o = {}, W = TLX.api.world, r = __rnd(163303);
  { const p = [], q = [], sh = []; let len = 0, segs = 0, st = 0;
    for (const rt of TLXR.routes) { for (const sg of rt.segs) { segs++; for (let i = 0; i < sg.pts.length; i++) { p.push(sg.pts[i][0], sg.pts[i][1]); if (i) len += Math.hypot(sg.pts[i][0] - sg.pts[i - 1][0], sg.pts[i][1] - sg.pts[i - 1][1]); } }
      for (const s of rt.seg || []) { st++; sh.push(s.shut ? 1 : 0); q.push(s.a, s.mx, s.mz); for (const run of s.runs) for (const [x, z] of run) q.push(x, z); } }
    o.roads = [TLXR.routes.length, segs, p.length / 2, Math.round(len), __f(p)]; o.stretch = [st, q.length, __f(q), sh.reduce((a, b) => a + b, 0)];
    o.near = __f(Array.from({ length: 3000 }, () => { const n = TLXR.near((r() * 2 - 1) * 4000, (r() * 2 - 1) * 4000); return n.d; })); }
  { const p = []; for (const t of TLXSK.list) for (const [x, z] of t.pts) p.push(x, z); o.trails = [TLXSK.list.length, p.length / 2, __f(p)]; }
  { const p = [], L = []; for (const lp of TLX.lights.LAMPS) { const rt = TLX.lights.route(lp.id); L.push(rt ? Math.round(rt.len) : -1); if (rt) for (const k of Object.keys(rt)) { const v = rt[k]; if (Array.isArray(v)) for (const q of v) { if (Array.isArray(q)) p.push(q[0], q[1]); else if (typeof q === "number") p.push(q); } } }
    o.runs = [L, p.length, __f(p)]; o.lights = __f(TLX.lights.LAMPS.flatMap(lp => { const s = lp.site(W); return s ? [s.x, s.z] : [0, 0]; })); }
  { const S = TLXB.sea(), b = new Uint8Array(4000); let n = 0; for (let i = 0; i < 4000; i++) { b[i] = TLXB.seaLinked((r() * 2 - 1) * 4090, (r() * 2 - 1) * 4090) ? 1 : 0; n += b[i]; }
    const c = [[0, 0], [-4096, -4096], [4095.9, 4095.9], [-4096.1, 0], [0, 4096], [-1340, -465], [3000.5, -17.2]].map(q => S.cell(q[0], q[1]));
    o.sea = [S.N, S.cells, __h8(S.seen), n, __h8(b), c]; o.docks = [TLXB.DOCKS.length, __f(TLXB.DOCKS.flatMap(d => [d.x, d.z, d.yaw || 0]))]; }
  o.posts = TLXAW.POSTS.map(p => { const s = TLXAW.spotOf(p.id); return s ? [s.x, s.z] : null; });
  { const a = new Float32Array(4000); let n = 0, e = 0; for (let i = 0; i < 4000; i++) { let x = (r() * 2 - 1) * 4090, z = (r() * 2 - 1) * 4090;
      if (i % 5 === 0) { const d = 4096 - r() * 420, s = r() < 0.5 ? -1 : 1; if (r() < 0.5) x = s * d; else z = s * d; e++; }
      const k = TLXRD.spotOk(x, z, []); a[i] = k ? 1 + (k.ry || 0) : 0; if (k) n++; }
    o.raid = [n, e, __h32(a), TLXRD.live().map(s => [s.x, s.z])]; }
  { const t = TLX.state("rig").t; o.rig = Object.keys(t).sort().map(k => [k, t[k].x, t[k].z]); }
  { const cv = TLXCV.roads[0], was = cv && cv.st; if (cv) cv.st = "shut"; const a = __paint(); if (cv) cv.st = was; const b = __paint();
    o.paint = [a.n, a.rec.length, __f(a.rec), b.n, __f(b.rec)]; }
  return o; })()`;

await boot();
await ev("tutSkip(); true");
await ev(KIT);

// 1
const a = await J(FP);
console.log("1", JSON.stringify(a));
ok(a.hg === FPW.hg && a.hf === FPW.hf && a.hbio === FPW.hbio && a.sites === FPW.sites && Math.abs(a.siteSum - FPW.siteSum) < 0.0015 && a.depot[0] === FPW.depot[0] && a.depot[1] === FPW.depot[1] && a.yards === FPW.yards,
  "the Nordkinn's fingerprint (ground " + a.hg + " with the roads' bed cut into it, fresh " + a.hf + ", bio " + a.hbio + ", " + a.sites + " sites, " + a.yards + " yards)");

// 2
const d = await J(DUMP);
console.log("2", JSON.stringify(d));
if (process.env.X16_WRITE) {
  fs.writeFileSync(process.env.X16_WRITE, JSON.stringify({ fp: a, d }));
  console.log("WANT", JSON.stringify(d));
  await done(0);
}
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const cmp = (w, tag) => {
  ok(same(d.roads, w.roads) && d.roads[0] > 3 && d.roads[2] > 1000, tag + "every road's line: " + d.roads[0] + " routes, " + d.roads[1] + " legs, " + d.roads[2] + " points, " + d.roads[3] + " m (" + d.roads[4] + ")");
  ok(same(d.stretch, w.stretch) && d.stretch[0] > 20 && d.near === w.near, tag + "the roads' " + d.stretch[0] + " stretches, their runs and marks (" + d.stretch[2] + "), and the nearest road at 3,000 points (" + d.near + ")");
  ok(same(d.trails, w.trails) && d.trails[0] >= 5 && d.trails[1] > 500, tag + "the ski trails: " + d.trails[0] + " lines of " + d.trails[1] + " points (" + d.trails[2] + ")");
  ok(same(d.runs, w.runs) && d.runs[0].some(l => l > 500) && same(d.lights, w.lights), tag + "the oil run to each light (" + d.runs[0].join(" / ") + " m, " + d.runs[2] + ") and the lights' places");
  ok(same(d.sea, w.sea) && d.sea[1] > 10000 && same(d.docks, w.docks) && d.docks[0] >= 2, tag + "the sea's fill: " + d.sea[1] + " cells of " + d.sea[0] + " a side (" + d.sea[2] + "), seaLinked at 4,000 points (" + d.sea[3] + " linked), the cell of 7 places, " + d.docks[0] + " jetties");
  ok(same(d.posts, w.posts) && d.posts.filter(Boolean).length >= 6, tag + "the armed posts' " + d.posts.filter(Boolean).length + " spots");
  ok(same(d.raid, w.raid) && d.raid[0] > 50 && d.raid[1] === 800, tag + "a raid site may stand at " + d.raid[0] + " of 4,000 points (800 of them within 420 m of the edge), and this week's sites (" + d.raid[2] + ")");
  ok(same(d.rig, w.rig) && d.rig.length >= 3, tag + "the semitrailers stand at their " + d.rig.length + " spots");
  ok(same(d.paint, w.paint) && d.paint[0].m > 30 && d.paint[0].l > 1000 && d.paint[0].a >= 4 && d.paint[3].a === d.paint[0].a - 4,
    tag + "what the roads, the convoy's booms and the ski trails hand the chart: " + d.paint[0].m + " moveTo, " + d.paint[0].l + " lineTo, " + d.paint[0].a + " arcs with one convoy road shut (" + d.paint[2] + "), and with it open (" + d.paint[4] + ")");
};
if (!WANT) ok(false, "WANT is not filled in: run with X16_WRITE on main");
else cmp(WANT, "main's: ");
if (process.env.X16_BASE) { const base = JSON.parse(fs.readFileSync(process.env.X16_BASE, "utf8")); cmp(base.d, "main's copy run just now: "); }

// 3
const h = await J(`(() => { const W = TLX.api.world, r = __rnd(5), o = { n: 0, bad: 0, k: W.map.scale, w: W.map.canvas.width, half: W.half, org: W.origin() };
  for (let i = 0; i < 5000; i++) { const x = (r() * 2 - 1) * 5000, z = (r() * 2 - 1) * 5000, H = W.half, k = W.map.scale, cl = (v, a, b) => v < a ? a : v > b ? b : v; o.n++;
    if (W.gU(x) !== x + H || W.gV(z) !== z + H || W.map.u(x) !== (x + H) * k || W.map.v(z) !== (z + H) * k || W.clampX(x, 24) !== cl(x, -(H - 24), H - 24) || W.clampZ(z, 30) !== cl(z, -(H - 30), H - 30)
      || W.outWorld(x, z, 150) !== (Math.abs(x) > H - 150 || Math.abs(z) > H - 150)) o.bad++; }
  return o; })()`);
console.log("3", JSON.stringify(h));
ok(h.n === 5000 && h.bad === 0 && h.org.x === 0 && h.org.z === 0, "on the Nordkinn gU / gV, map.u / map.v, clampX / clampZ and outWorld are the old sums to the bit at 5,000 points");

// 4
const m = await J(`(() => { const W = TLX.api.world, o = {}, S = TLXB.sea(), c0 = S.cell(100, 100), cv = TLXCV.roads[0], was = cv.st; cv.st = "shut"; const p0 = __paint().rec;
  const inside = []; for (const q of [[527, -928], [1749, 1509], [34, -880], [-1300, -500], [900, -1400]]) inside.push(!!TLXRD.spotOk(q[0], q[1], []));
  WO.x = 2048; WO.z = -2048;
  try {
    o.org = W.origin(); o.g = [W.gU(2048), W.gV(-2048), W.gU(-2048), W.gV(2048)]; o.px = [W.map.u(2048), W.map.v(-2048), W.map.u(-2048), W.map.v(-6144)];
    o.cl = [W.clampX(1e9, 30), W.clampX(-1e9, 30), W.clampZ(1e9, 24), W.clampZ(-1e9, 24), W.clampX(2000, 24), W.clampZ(-2000, 24)];
    o.out = [W.outWorld(-2100, 0), W.outWorld(6100, -2048, 0), W.outWorld(6100, -2048, 100), W.inWorld(6100, -6100), W.inWorld(6200, -6100), W.inWorld(-2100, -2048)];
    /* -3800 is 248 m inside the Nordkinn's west edge and far outside the moved square's; 5820 is 324 m inside the moved one's east edge: both refused by the 320 m rim or the edge */
    o.raid = [TLXRD.spotOk(-3800, -2048, []), TLXRD.spotOk(5830, -2048, []), TLXRD.spotOk(2048, 1800, [])].map(v => v === null);
    const p1 = __paint().rec; let bad = 0; o.pn = [p0.length, p1.length];
    /* arcs carry a radius as every third number: a pair moves by 256 px, a radius does not: so compare as a set of differences */
    let dx = 0, dz = 0, same = 0; for (let i = 0; i < p0.length; i++) { const dd = p1[i] - p0[i]; if (Math.abs(dd + 256) < 1e-6) dx++; else if (Math.abs(dd - 256) < 1e-6) dz++; else if (dd === 0) same++; else bad++; }
    o.pd = [dx, dz, same, bad];
    o.sea = [S.cell(100, 100) === c0, TLXB.sea() === S];
  } finally { WO.x = 0; WO.z = 0; }
  const p2 = __paint().rec; cv.st = was; __paint(); o.back = p2.length === p0.length && p2.every((v, i) => v === p0[i]); o.inside = inside; o.again = inside.map((v, i) => !!TLXRD.spotOk([[527, -928], [1749, 1509], [34, -880], [-1300, -500], [900, -1400]][i][0], [[527, -928], [1749, 1509], [34, -880], [-1300, -500], [900, -1400]][i][1], []) === v);
  return o; })()`);
console.log("4", JSON.stringify(m));
ok(m.org.x === 2048 && m.org.z === -2048 && same(m.g, [4096, 4096, 0, 8192]) && same(m.px, [h.w / 2, h.w / 2, 0, 0]), "origin at (2048, -2048): the square's middle is " + m.g[0] + " m from its west and north edges and pixel (" + m.px[0] + ", " + m.px[1] + ") of the chart, its corner pixel (0, 0)");
ok(same(m.cl, [2048 + 4096 - 30, 2048 - 4096 + 30, -2048 + 4096 - 24, -2048 - 4096 + 24, 2000, -2000]), "a boat is held at x " + m.cl[1] + " .. " + m.cl[0] + ", a truck at z " + m.cl[3] + " .. " + m.cl[2] + ", and neither is moved inside the square");
ok(same(m.out, [true, false, true, true, false, false]), "outWorld / inWorld follow the moved edges " + JSON.stringify(m.out));
ok(m.raid.every(Boolean), "a raid site is refused outside the moved square and within 320 m of its edges");
ok(m.pn[0] === m.pn[1] && m.pd[3] === 0 && m.pd[0] > 500 && m.pd[1] > 500 && m.pd[0] === m.pd[1] && m.pd[2] === 4, "the painters' numbers with the origin moved: " + m.pd[0] + " x's 256 px less, " + m.pd[1] + " z's 256 px more, " + m.pd[2] + " radii of the booms' dots unchanged, " + m.pd[3] + " anything else");
ok(m.sea[0] && m.sea[1], "the sea's fill keeps the origin it was made at (a moved window fills again: 16.3b)");
ok(m.back && m.again.every(Boolean), "back at (0, 0) the chart is painted number for number as it was, and spotOk answers as before");

// 5
await ev(`(() => { GS.cash = 90000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false); TLXV.buy("pickup"); return true; })()`);
await sleep(600);
const tr = await J(`(() => { const s = TLXV.state(), r = s.owned.find(q => q.id === "pickup"); if (!r) return { no: 1 }; TLXV.swapTo(r.uid); FOOT.on = false; return { uid: r.uid, cur: s.cur || s.curUid || null, veh: !!VEH.cur }; })()`);
await sleep(500);
const ed = await J(`(() => { const o = { veh: !!VEH.cur, z0: P.z }; P.x = 5000; P.vx = P.vz = 0; window.__edge = o; return o; })()`);
let px = null; for (let i = 0; i < 40; i++) { await sleep(150); px = await J(`({ x: P.x, veh: !!VEH.cur, foot: FOOT.on })`); if (px.x <= 4072.001) break; }
console.log("5", JSON.stringify(tr), JSON.stringify(ed), JSON.stringify(px));
ok(tr.uid && ed.veh, "a pickup bought and driven");
ok(px && px.x <= 4072.001, "set down at x 5000, past the east edge, it is held at or inside x 4072, 24 m in (x " + (px && px.x.toFixed(1)) + ")");

console.log(fails ? "FAILED " + fails : "ALL OK");
await done(fails ? 1 : 0);
