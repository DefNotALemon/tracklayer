// Expansion 16.3a3b: the window's rasters and the Map's clamps take the origin. Five pictures hold a pixel per so-many
// metres of the SQUARE (the trail texture, the minimap's source, the chart and its route grid, the weather radar, the
// melt overlay); their index maths goes through gU / gV, the whole-map views centre on WO, the Map's pan and marker
// clamps are the window's edges. A pure refactor on the Nordkinn, so the test is that every picture and every drawn
// place is main's, and that each of them moves when the origin does.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_rasters.mjs
//   X16_WRITE=<file> on a `git archive` of main (TL_SRC) writes main's numbers; X16_BASE=<file> compares against them.
//  1 a fresh game: the Nordkinn's fingerprint
//  2 against main (WANT below): the minimap's relief picture, the chart's paper, ctX; with the trail texture emptied
//    and 8,000 seeded marks made: its bytes, routeGroom, the route search (cost and parent of every node), ctNode at
//    3,000 points, the plotted line to every place; what drawMap, the dash tablet's map and markMap hand the canvas
//    (translate, the groom job's dots, the trail's line)
//  3 the Weather app's radar with a seeded field and one front: the field's bytes, its box and the front's line
//  4 the Map app: the view box and the paper's source rectangle at five zooms and pans, a marker tapped past the edge
//  5 a melt (k = 0.5) through the game's own step: the route grid, the overlay's bytes, every place's route state,
//    the overlay's box on the Map; then the refreeze and the fingerprint again
//  6 the far terrain's program has the origin's uniform beside the trail texture
//  7 the origin moved inside one call: ctX / ctZ, the trail mark and routeGroom, ctNode, the paper's source
//    rectangle, the Map's view and clamps, the marker's clamp, the radar's field and which fronts it draws, the uniform
//  8 what drawMap, markTrail and ctNode cost (best of 7), against main's with X16_BASE
//  9 played: the sled ridden; the trail texture and the minimap's trail are marked under it, and every line drawn on
//    the minimap's trail (yours, the other riders') starts and ends at a rider's own place
// 10 LAST (genWorld writes over the roads' beds): the land made from (2048, -2048), the minimap's relief built
//    there is the same picture moved 256 px, and back at (0, 0) it is what it was
import fs from "node:fs";
import { boot, ev, sleep, down, up, park, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4079 };
const WANT = { A: { bg: "3507b0a9", paper: "79d98b74", trail: "9807b3bf", trailN: 9203, groom: "d6ebc26b", groomFar: 1, dist: "6521563e", par: "e0f900f4", tf: "1c715db9", reach: 46723, nodes: "84b08e8e", paths: "2c788025", pathN: 1808 }, ctx: [0, 350, 455.487060546875, 700],
  B: { miniH: "a72890b3", dashH: "4e11dddb", markH: "3490639d" }, R: { field: "8b2d8411", h: "fe85450d" }, M: "5dc0c562", W: { rm: "720f4e7c", ov: "f4cad1e9", ovPx: 66677, routes: "18b15fcd", closed: 0, melting: 3, boxH: "dc92bd2c" } };   // main at f36450b (v357), X16_WRITE on its archive (16.5b: the art lane's villages and roads had moved the relief, the routes and the melt's overlay since e6f4dc5; M, the Map's views, did not change)
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__hf = l => __h32(new Float32Array(l));
  window.__rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* record the numbers a canvas is handed: one row per call, [name, ...numbers] */
  window.__rec = (g, names) => { const rec = []; for (const n of names) { const f = Object.getPrototypeOf(g)[n]; g[n] = function (...a) { rec.push([n].concat(a.filter(v => typeof v === "number"))); return f.apply(this, a); }; } return rec; };
  window.__unrec = (g, names) => { for (const n of names) delete g[n]; };
  window.__nums = (rec, n) => rec.filter(r => !n || r[0] === n).map(r => r.slice(1)).flat();
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
  depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length }))()`;
/* everything in the DUMPs is main's own text too: they run on an archive of main to write WANT */
const DUMP_A = `(() => {
  const o = {};
  /* other systems paint the roads into mapBg as their snow comes and goes: build the relief afresh, read it, put theirs back */
  { const g = mapBg.getContext("2d"), was = g.getImageData(0, 0, MB, MB); buildMapBg(); o.bg = __h8(g.getImageData(0, 0, MB, MB).data); g.putImageData(was, 0, 0); }
  const c = document.createElement("canvas"); c.width = c.height = 256; const cg = c.getContext("2d"); ctRaster(cg, 256); o.paper = __h8(cg.getImageData(0, 0, 256, 256).data);
  o.ctx = [ctX(-4096), ctX(0), ctX(1234.5), ctX(4096)];
  const keep = trailData.slice(), r = __rnd(163301); trailData.fill(0);
  for (let i = 0; i < 8000; i++) markTrail((r() * 2 - 1) * 4200, (r() * 2 - 1) * 4200, i % 3 === 0);
  /* a packed line from the depot to a far place, so the route search has a trail to like */
  const far = SITES.filter(s => s.type !== "shop").sort((a, b) => Math.hypot(b.x - depot.x, b.z - depot.z) - Math.hypot(a.x - depot.x, a.z - depot.z))[3];
  for (let t = 0; t <= 1; t += 0.0004) markTrail(lerp(depot.x, far.x, t), lerp(depot.z, far.z, t));
  o.trail = __h8(trailData); let set = 0; for (let i = 0; i < trailData.length; i += 4) if (trailData[i]) set++; o.trailN = set;
  const gr = new Float32Array(SITES.length + 60); SITES.forEach((s, i) => gr[i] = routeGroom(depot, s));
  for (let i = 0; i < 60; i++) gr[SITES.length + i] = routeGroom({ x: (r() * 2 - 1) * 4200, z: (r() * 2 - 1) * 4200 }, { x: (r() * 2 - 1) * 4200, z: (r() * 2 - 1) * 4200 });
  o.groom = __h32(gr); o.groomFar = +routeGroom(depot, far).toFixed(4);
  ctRoutes(); o.dist = __h32(new Float32Array(CT.dist)); o.par = __h32(CT.par); o.tf = __h32(CT.tf);
  let reach = 0; for (let i = 0; i < CT.dist.length; i++) if (CT.dist[i] < Infinity) reach++; o.reach = reach;
  const nd = new Int32Array(3000); for (let i = 0; i < 3000; i++) nd[i] = ctNode((r() * 2 - 1) * 4300, (r() * 2 - 1) * 4300); o.nodes = __h32(nd);
  const pts = []; let n = 0; for (const s of SITES) { const p = ctPath(s); n += p.P.length; for (const q of p.P) pts.push(q[0], q[1]); pts.push(p.L); }
  o.paths = __hf(pts); o.pathN = n;
  trailData.set(keep); trailTex.needsUpdate = true; ctRoutes();
  return o; })()`;
const DUMP_B = `(() => {
  const o = {}, sv = { x: P.x, z: P.z, yaw: P.yaw, gnd: P.gnd, gj: GS.groomJob, lm: lastMark, cm: camMode, foot: FOOT.on, dt: TABLET.dashT, vis: V.tab.visible, mode: TABLET.mode, e: TABLET.e };
  try {
    FOOT.on = false; P.x = -1234.5; P.z = -401.25; P.yaw = 0.7; GS.groomJob = Object.assign({ dest: { x: -1100, z: -350 } }, sv.gj || {}, { pts: [{ x: -1200, z: -300, done: false }, { x: -1100.5, z: -350.25, done: true }] });
    let rec = __rec(mctx, ["translate", "arc"]);
    try { drawMap(); } catch (e) { o.err = String(e); } finally { __unrec(mctx, ["translate", "arc"]); }
    const k = M2DISP / M2SRC, dots = rec.filter(q => q[0] === "arc" && Math.abs(q[3] - 2.6 / k) < 1e-9);
    o.mini = rec.filter(q => q[0] === "translate").slice(0, 2).concat(dots); o.miniH = __hf(__nums(o.mini));
    /* the dash tablet's own map (first person only) */
    const fp = VIEWS.findIndex(v => v.fp), g = V.tabCv.getContext("2d");
    camMode = fp; TABLET.dashT = 9; V.tab.visible = true; if (TABLET.mode === "dash") TABLET.e = 0;
    rec = __rec(g, ["translate", "arc"]);
    try { tabDash(0); } catch (e) { o.err2 = String(e); } finally { __unrec(g, ["translate", "arc"]); }
    const dd = rec.filter(q => q[0] === "arc" && Math.abs(q[3] - 2.4 * M2SRC / (V.tabCv.width / 520)) < 1e-9);
    o.dash = rec.filter(q => q[0] === "translate").slice(0, 2).concat(dd); o.dashH = __hf(__nums(o.dash));
    lastMark = null; rec = __rec(tctx, ["moveTo", "lineTo"]);
    try { markMap(); P.x += 3; P.z -= 4; P.gnd = true; markMap(); } finally { __unrec(tctx, ["moveTo", "lineTo"]); }
    o.mark = rec; o.last = lastMark ? lastMark.slice() : null; o.markH = __hf(__nums(rec).concat(o.last || []));
  } finally { P.x = sv.x; P.z = sv.z; P.yaw = sv.yaw; P.gnd = sv.gnd; GS.groomJob = sv.gj; lastMark = sv.lm; camMode = sv.cm; FOOT.on = sv.foot; TABLET.dashT = sv.dt; V.tab.visible = sv.vis; TABLET.e = sv.e; }
  return o; })()`;
/* the radar: a seeded field over absolute places and one front; fronts = the list of [c] to try */
const RADAR = cs => `(() => {
  const o = {}, sv = { at: WX.at, f: WX.f, df: WX.dayFronts, force: WX.force, t: WXR.t, play: WXR.play }, g = WXR.cv.getContext("2d");
  const T = CAL.abs(GS.hour), D = Math.floor(T / 24), xs = [1e9, -1e9, 1e9, -1e9];
  try {
    WX.at = (x, z) => { if (x < xs[0]) xs[0] = x; if (x > xs[1]) xs[1] = x; if (z < xs[2]) xs[2] = z; if (z > xs[3]) xs[3] = z; return 0.5 + 0.5 * Math.sin(x / 700) * Math.cos(z / 900); };
    WX.f = null; WX.force = null; WX.dayFronts = d => d === D ? ${JSON.stringify(cs)}.map(c => ({ v: 40, t0: T - c / 40, s: 1, dx: 0.6, dz: 0.8 })) : [];
    WXR.play = false; WXR.t = 0; WXR.dt = 1;
    const rec = __rec(g, ["drawImage", "moveTo", "rect"]);
    try { wxRadarTick(0); } finally { __unrec(g, ["drawImage", "moveTo", "rect"]); }
    /* a clear pixel keeps the colour of whatever storm was there last: read the field with those zeroed */
    { const d = WXR.buf.data.slice(); for (let i = 0; i < d.length; i += 4) if (!d[i + 3]) d[i] = d[i + 1] = d[i + 2] = 0; o.field = __h8(d); }
    o.xs = xs; o.box = (rec.find(q => q[0] === "drawImage" && q.length === 5) || []).slice(1);
    o.view = (rec.find(q => q[0] === "drawImage" && q.length === 9) || []).slice(1);
    o.fronts = rec.filter(q => q[0] === "rect").length; o.line = (rec.find(q => q[0] === "moveTo") || []).slice(1);
    o.h = __hf(o.box.concat(o.view, o.line, xs));
  } finally { WX.at = sv.at; WX.f = sv.f; WX.dayFronts = sv.df; WX.force = sv.force; WXR.t = sv.t; WXR.play = sv.play; if (WX.at === Object.getPrototypeOf(WX).at) delete WX.at; }
  return o; })()`;
/* the Map app: views = [px, pz, span, panX, panZ]; then a tap in the corner of a view far wider than the land */
const MAPV = (views, ox, oz) => `(() => {
  const m = TABLET.apps.find(a => a.id === "map"), o = { views: [] }, g = m.cv.getContext("2d");
  const sv = { x: P.x, z: P.z, foot: FOOT.on, span: m.span, spanT: m.spanT, panX: m.panX, panZ: m.panZ, wx: WP.x, wz: WP.z };
  try {
    FOOT.on = false;
    for (const [px, pz, span, panX, panZ] of ${JSON.stringify(views)}) {
      P.x = px + ${ox}; P.z = pz + ${oz}; m.span = m.spanT = span; m.panX = panX; m.panZ = panZ; m.t = 1; m.wt = 0;
      const rec = __rec(g, ["drawImage"]); try { m.tick(0); } finally { __unrec(g, ["drawImage"]); }
      const v = rec.find(q => q.length === 9) || [], ov = rec.find(q => q.length === 5) || [];
      o.views.push([m._mv.ox, m._mv.oz, m._mv.sx, m._mv.sz].concat(v.slice(1, 5), ov.slice(1)));
    }
    P.x = ${ox}; P.z = ${oz}; m.span = m.spanT = 40000; m.panX = m.panZ = 0;
    /* the hint under the chart changes with the first marker and the chart's box with it: tick and measure before each tap.
       The tablet is drawn scaled and the game divides a tap's screen pixels by the chart's unscaled width (found here,
       listed in LOOP.md): a tap is placed in the game's own pixels (w = true) where the test needs a known place. */
    const pe = (fx, fy, w) => { m.t = 1; m.tick(0); const b = m.cv.getBoundingClientRect(); o.scale = +(b.width / m._mv.W).toFixed(4);
      for (const t of ["pointerdown", "pointerup"]) m.cv.dispatchEvent(new PointerEvent(t, { clientX: b.left + (w ? m._mv.W : b.width) * fx, clientY: b.top + (w ? m._mv.H : b.height) * fy, pointerId: 7, bubbles: true })); return [WP.x, WP.z]; };
    o.wp1 = pe(0.995, 0.995); o.wp0 = pe(0.004, 0.004); o.wpm = pe(0.5, 0.5, true); m.t = 1; m.tick(0);
    o.h = __hf(o.views.flat().concat(o.wp1, o.wp0)); o.wide = (0.995 * o.scale - 0.5) * m._mv.sx > 4200 && (0.995 * o.scale - 0.5) * m._mv.sz > 4200;
  } finally { P.x = sv.x; P.z = sv.z; FOOT.on = sv.foot; m.span = sv.span; m.spanT = sv.spanT; m.panX = sv.panX; m.panZ = sv.panZ; WP.x = sv.wx; WP.z = sv.wz; }
  return o; })()`;
const VIEWS5 = [[-1234.5, -401.25, 8028.16, 0, 0], [-3950, 3900, 2000, 0, 0], [3990, -3990, 900, 300, -200], [100, 50, 600, -150, 80], [0, 0, 20000, 0, 0]];
const MELTD = `(() => {
  const o = {}, m = TABLET.apps.find(a => a.id === "map"), g = m.cv.getContext("2d"), sv = { x: P.x, z: P.z, foot: FOOT.on, span: m.span, spanT: m.spanT };
  if (!MELT.grid) { const G = meltGridG(false); while (!G.next().done); }
  o.grid = MELT.grid; const rm0 = __h32(CT.rm);
  try {
    meltStep(0.5); let n = 0; while (MELT.sweep && !MELT.sweep.next().done) n++; MELT.sweep = null; o.steps = n;
    o.kq = MELT.kq; o.rm = __h32(CT.rm); o.rmSame = o.rm === rm0; o.ov = __h8(MELT.ovImg.data); o.ovOn = MELT.ovOn;
    let px = 0; for (let i = 3; i < MELT.ovImg.data.length; i += 4) if (MELT.ovImg.data[i]) px++; o.ovPx = px;
    const st = SITES.map(s => s.id + ":" + (MELT.route[s.id] || "-")).join(","); o.routes = __h8(Array.from(st, c => c.charCodeAt(0))); o.closed = (st.match(/closed/g) || []).length; o.melting = (st.match(/melting/g) || []).length;
    FOOT.on = false; P.x = -1234.5; P.z = -401.25; m.span = m.spanT = 8028.16; m.t = 1; m.layersOn.routes = true;
    const rec = __rec(g, ["drawImage"]); try { m.tick(0); } finally { __unrec(g, ["drawImage"]); }
    o.box = (rec.find(q => q.length === 5) || []).slice(1); o.boxH = __hf(o.box);
  } finally {
    meltStep(0); while (MELT.sweep && !MELT.sweep.next().done); MELT.sweep = null;
    P.x = sv.x; P.z = sv.z; FOOT.on = sv.foot; m.span = sv.span; m.spanT = sv.spanT;
  }
  o.rmBack = __h32(CT.rm) === rm0; o.kq1 = MELT.kq; ctRoutes();
  return o; })()`;
const COST = `(() => {
  const r = __rnd(9), xs = new Float64Array(4096), zs = new Float64Array(4096); for (let i = 0; i < 4096; i++) { xs[i] = (r() * 2 - 1) * 4000; zs[i] = (r() * 2 - 1) * 4000; }
  const keep = trailData.slice(), A = [], B = [], C = []; let sink = 0;
  for (let k = 0; k < 7; k++) {
    let t = performance.now(); for (let i = 0; i < 150; i++) drawMap(); A.push(performance.now() - t);
    t = performance.now(); for (let i = 0; i < 1000000; i++) markTrail(xs[i & 4095], zs[i & 4095], true); B.push(performance.now() - t);
    t = performance.now(); for (let i = 0; i < 300000; i++) sink += ctNode(xs[i & 4095], zs[i & 4095]); C.push(performance.now() - t);
  }
  trailData.set(keep); trailTex.needsUpdate = true;
  A.sort((a, b) => a - b); B.sort((a, b) => a - b); C.sort((a, b) => a - b);
  return { map: A[0], mark: B[0], node: C[0], sink: sink === sink }; })()`;   // the best of 7: other lanes' browsers share the machine
const KA = ["bg", "paper", "trail", "trailN", "groom", "groomFar", "dist", "par", "tf", "reach", "nodes", "paths", "pathN"], KB = ["miniH", "dashH", "markH"], KM = ["rm", "ov", "ovPx", "routes", "closed", "melting", "boxH"];
const same = (a, b, keys) => keys.every(k => a[k] === b[k]);

await boot();
await ev("tutSkip(); true");
await ev(KIT);
await ev("GS.hour = 34; GS.storm = 0; GS.warmth = 100; FOOT.on = false; true");
await sleep(400);

// 1
const a = await J(FP);
console.log("1", JSON.stringify(a));
ok(a.hg === FPW.hg && a.hf === FPW.hf && a.hbio === FPW.hbio && a.sites === FPW.sites && Math.abs(a.siteSum - FPW.siteSum) < 0.0015 && a.depot[0] === FPW.depot[0] && a.depot[1] === FPW.depot[1] && a.yards === FPW.yards,
  "the Nordkinn's fingerprint (ground " + a.hg + ", fresh " + a.hf + ", bio " + a.hbio + ", " + a.sites + " sites, " + a.yards + " yards)");

// 2 (the dash and the minimap first, with the tablet down; the chart is built by opening the Map)
const dB = await J(DUMP_B);
console.log("2b", JSON.stringify(dB));
await ev(`TABLET.toggle(true, "map"); true`); await sleep(1500);
const dA = await J(DUMP_A);
console.log("2a", JSON.stringify(dA));
// 3
await ev(`TABLET.toggle(true, "weather"); true`); await sleep(900);
const dR = await J(RADAR([1000]));
console.log("3", JSON.stringify(dR));
// 4
const openMap = async () => {
  await ev(`TABLET.toggle(true, "map"); true`); await sleep(900);
  /* the tablet opens with a scale that eases in: taps are measured against the chart's box, so wait until it stands still */
  for (let i = 0, w0 = -1; i < 40; i++) { const w = +(await ev(`(() => { const m = TABLET.apps.find(a => a.id === "map"); return m.cv ? m.cv.getBoundingClientRect().width : 0; })()`)); if (w > 100 && Math.abs(w - w0) < 0.01) break; w0 = w; await sleep(300); }
};
await openMap();
const dM = await J(MAPV(VIEWS5, 0, 0));
console.log("4", JSON.stringify(dM));
// 5
const dW = await J(MELTD);
console.log("5", JSON.stringify(dW));
const a5 = await J(FP);

if (process.env.X16_WRITE) {
  const cost = await J(COST);
  const want = { A: Object.fromEntries(KA.map(k => [k, dA[k]])), ctx: dA.ctx, B: Object.fromEntries(KB.map(k => [k, dB[k]])), R: { field: dR.field, h: dR.h }, M: dM.h, W: Object.fromEntries(KM.map(k => [k, dW[k]])) };
  fs.writeFileSync(process.env.X16_WRITE, JSON.stringify({ fp: a, want, cost, dB, dR, dM }));
  console.log("baseline written", JSON.stringify(cost));
  console.log("WANT", JSON.stringify(want));
  await done(0);
}
let base = null; if (process.env.X16_BASE) base = JSON.parse(fs.readFileSync(process.env.X16_BASE, "utf8"));
for (const [W, who] of [[WANT, "main's"], [base && base.want, "main's own copy's, run just now"]]) {
  if (!W) { if (who === "main's") ok(false, "WANT is not filled in: run with X16_WRITE on main"); continue; }
  ok(dA.bg === W.A.bg && dA.paper === W.A.paper && JSON.stringify(dA.ctx) === JSON.stringify(W.ctx), "the minimap's relief picture (1024 px) and the chart's paper are " + who + " to the byte (" + dA.bg + ", " + dA.paper + "), ctX too");
  ok(dA.trail === W.A.trail && dA.trailN === W.A.trailN && dA.trailN > 5000 && dA.groom === W.A.groom && dA.groomFar === W.A.groomFar && dA.groomFar > 0.9, "8,000 seeded trail marks and a packed line to a far place: the trail texture's bytes are " + who + " (" + dA.trailN + " texels, " + dA.trail + "), and routeGroom to every place and between 60 pairs (" + dA.groomFar + " along the line)");
  ok(dA.dist === W.A.dist && dA.par === W.A.par && dA.tf === W.A.tf && dA.reach === W.A.reach && dA.reach > 10000, "the route search over that trail gives " + who + " cost and parent at every node (" + dA.reach + " reached)");
  ok(dA.nodes === W.A.nodes && dA.paths === W.A.paths && dA.pathN === W.A.pathN && dA.pathN > 100, "ctNode at 3,000 points and the plotted line to every place (" + dA.pathN + " points) are " + who);
  ok(same(dB, W.B, KB) && !dB.err && !dB.err2, "drawMap, the dash tablet's map and markMap hand the canvas " + who + " numbers (the map's shift, the groom job's dots, the trail's line) " + JSON.stringify([dB.miniH, dB.dashH, dB.markH]));
  ok(dR.field === W.R.field && dR.h === W.R.h, "the radar's field (a seeded storm over the whole square), its box, its view of the paper and the front's line are " + who + " (" + dR.field + ", " + dR.h + ")");
  ok(dM.h === W.M, "the Map app at five zooms and pans (the whole peninsula, by the south-west corner, panned in the north-east, close in, wider than the land): the view box and the paper's source rectangle are " + who + "; so are three markers tapped (" + dM.h + ")");
  ok(same(dW, W.W, KM), "a melt at k = 0.5: the route grid, the overlay's bytes (" + dW.ovPx + " px drawn), every place's route state (" + dW.closed + " closed, " + dW.melting + " melting) and the overlay's box on the Map are " + who);
}
// what the numbers should be on their own, so that the hashes are not hashes of nothing
ok(dB.mini.length === 4 && dB.dash.length === 4 && Math.abs(dB.mini[1][1] + (-1234.5 + 4096) * 0.125) < 1e-9 && Math.abs(dB.mini[2][1] - (-1200 + 4096) * 0.125) < 1e-9 && Math.abs(dB.dash[3][2] - (-350.25 + 4096) * 0.125) < 1e-9,
  "the minimap and the dash map shift by the rider's own pixel and draw both dots of the groom job (" + dB.mini.length + " + " + dB.dash.length + " calls read)");
ok(dB.mark.length === 2 && dB.last && Math.abs(dB.last[0] - (-1231.5 + 4096) * 0.125) < 1e-9 && Math.abs(dB.mark[0][1] - (-1234.5 + 4096) * 0.125) < 1e-9, "markMap draws one line from the last mark to the rider's pixel");
ok(dR.box.length === 4 && dR.view.length === 8 && dR.fronts === 1 && Math.abs(dR.xs[0] - (-4096 + 0.5 / 72 * 8192)) < 1e-6 && Math.abs(dR.xs[3] - (4096 - 0.5 / 72 * 8192)) < 1e-6, "the radar samples the whole square (x and z " + dR.xs[0].toFixed(1) + " .. " + dR.xs[1].toFixed(1) + ") and draws the one front");
ok(dM.views.length === 5 && dM.wide && dM.wp1[0] === 4096 && dM.wp1[1] === 4096 && dM.wp0[0] === -4096 && dM.wp0[1] === -4096 && Math.abs(dM.wpm[0]) < 1 && Math.abs(dM.wpm[1]) < 1
  && Math.abs(dM.views[1][0] + 4096) < 1e-9 && Math.abs(dM.views[1][1] + dM.views[1][3] - 4096) < 1e-9 && Math.abs(dM.views[2][0] + dM.views[2][2] - 4096) < 1e-9 && Math.abs(dM.views[2][1] + 4096) < 1e-9,
  "zoomed in by a corner the view stops at the square's edge; a marker tapped past the land is held at the edge (" + dM.wp0 + " / " + dM.wp1 + "), one in the middle is at " + dM.wpm.map(v => v.toFixed(0)));
ok(dW.grid && dW.kq === 0.5 && dW.ovOn && dW.ovPx > 5000 && !dW.rmSame && dW.box.length === 4 && dW.rmBack && dW.kq1 === 0, "the melt ran through the game's own step (" + dW.steps + " slices), changed the route grid and drew the overlay; the refreeze put the grid back");
ok(a5.hg === a.hg && a5.hf === a.hf && a5.hbio === a.hbio, "and the land is what it was after the refreeze");

// 6
const pr = await J(`(() => { const ps = renderer.info.programs || [], w = ps.filter(p => { const m = p.getUniforms().map; return m.uTrail; }); return { n: ps.length, trail: w.length, wo: w.filter(p => p.getUniforms().map.uWO).length, u: [farU.uWO.value.x, farU.uWO.value.y] }; })()`);
console.log("6", JSON.stringify(pr));
ok(pr.trail >= 1 && pr.wo === pr.trail && pr.u[0] === 0 && pr.u[1] === 0, "the far terrain's program (" + pr.trail + " of " + pr.n + " read the trail texture) has the origin's uniform, (0, 0) on the Nordkinn");

// 7
await ev(`TABLET.toggle(true, "weather"); true`); await sleep(900);
const rM = await J(RADAR([-6400, 6000]).replace("const o = {}, sv", "WO.x = 2048; WO.z = -2048; const o = {}, sv").replace("return o; })()", "WO.x = 0; WO.z = 0; return o; })()"));
await openMap();
const mM = await J(MAPV([[0, 0, 8028.16, 0, 0], [3900, -3990, 900, 0, 0], [-3990, 3990, 900, 0, 0]], 2048, -2048).replace("const m = TABLET", "WO.x = 2048; WO.z = -2048; const m = TABLET").replace("return o; })()", "WO.x = 0; WO.z = 0; return o; })()"));
const mv = await J(`(() => {
  const r = {}, keep = trailData.slice(), rmKeep = CT.rm.slice();
  WO.x = 2048; WO.z = -2048;
  try {
    r.ct = [ctX(2048), ctZ(-2048), ctX(-2048), ctZ(2048), ctX(0), ctZ(0)];
    trailData.fill(0); markTrail(2050, -2046); markTrail(-3000, 3000); markTrail(0, 0);
    r.tr = [trailData[(1024 * TR + 1024) * 4], trailData[((TR - 1) * TR) * 4], trailData[(1536 * TR + 512) * 4]]; let n = 0; for (let i = 0; i < trailData.length; i += 4) if (trailData[i]) n++; r.trN = n;
    for (let x = 1900; x <= 2200; x += 1) markTrail(x, -2046);
    r.groom = [routeGroom({ x: 1948, z: -2046 }, { x: 2148, z: -2046 }), routeGroom({ x: 1948, z: -1746 }, { x: 2148, z: -1746 })];
    CT.rm.fill(1); r.node = [ctNode(2048, -2048), ctNode(-2048, -6144), ctNode(6144, 2048), ctNode(0, 0), ctNode(-9000, 9000)];
    const calls = [], g = { fillRect() {}, drawImage(...q) { calls.push(q.slice(1)); } }, w2c = tabView(g, 100, 100, WO.x - 4096, WO.z - 4096, 8192, 8192), pw = tabPaper().width;
    r.paper = calls[0] ? calls[0].map(v => v / pw) : null; r.w2c = w2c(2048, -2048);
    rasterOrigin(); r.u = [farU.uWO.value.x, farU.uWO.value.y];
    r.edge = [inWorld(5000, -5000, 100), inWorld(-3000, 0, 100)];
  } finally { WO.x = 0; WO.z = 0; rasterOrigin(); trailData.set(keep); trailTex.needsUpdate = true; CT.rm.set(rmKeep); ctRoutes(); }
  r.u0 = [farU.uWO.value.x, farU.uWO.value.y];
  return r; })()`);
console.log("7", JSON.stringify(mv), JSON.stringify(rM), JSON.stringify(mM));
ok(JSON.stringify(mv.ct) === JSON.stringify([350, 350, 0, 700, 175, 525]), "origin at (2048, -2048): the window's middle is the chart's middle, its corners the chart's corners, and the Nordkinn's middle is a quarter in (" + mv.ct + ")");
ok(mv.tr[0] > 0 && mv.tr[1] > 0 && mv.tr[2] > 0 && mv.trN === 3 && mv.groom[0] === 1 && mv.groom[1] === 0, "a trail mark at the window's middle is the texture's middle texel, one outside the window lands on its edge texel, one at (0, 0) at (512, 1536); routeGroom reads a packed line where it lies (1) and nothing 300 m beside it (0)");
ok(JSON.stringify(mv.node) === JSON.stringify([128 * 257 + 128, 0, 257 * 257 - 1, 192 * 257 + 64, 256 * 257]), "ctNode: the window's middle is the route grid's middle node, its corners the corner nodes, a place outside clamps to the edge (" + mv.node + ")");
ok(mv.paper && Math.abs(mv.paper[0]) < 1e-9 && Math.abs(mv.paper[1]) < 1e-9 && Math.abs(mv.paper[2] - 1) < 1e-9 && mv.w2c[0] === 50 && mv.w2c[1] === 50, "a view of the whole window takes the whole paper");
ok(mv.u[0] === 2048 && mv.u[1] === -2048 && mv.u0[0] === 0 && mv.u0[1] === 0 && mv.edge[0] === true && mv.edge[1] === false, "rasterOrigin hands the shader the origin; the last hand-written edge test moves with it");
ok(Math.abs(rM.xs[0] - (2048 - 4096 + 0.5 / 72 * 8192)) < 1e-6 && Math.abs(rM.xs[3] - (-2048 + 4096 - 0.5 / 72 * 8192)) < 1e-6 && JSON.stringify(rM.box) === JSON.stringify(dR.box) && JSON.stringify(rM.view) === JSON.stringify(dR.view),
  "the radar's field is sampled over the moved window (x " + rM.xs[0].toFixed(0) + " .. " + rM.xs[1].toFixed(0) + ", z " + rM.xs[2].toFixed(0) + " .. " + rM.xs[3].toFixed(0) + ") and fills the same box on the screen");
ok(rM.fronts === 1, "of two fronts it draws the one within reach of the moved window (6.0 km from it, 6.4 km from the Nordkinn's middle) and leaves the one that is 6.4 km from it and 6.0 from the Nordkinn's (" + rM.fronts + " drawn)");
ok(Math.abs(mM.views[0][0] + mM.views[0][2] / 2) < 1e-6 && Math.abs(mM.views[0][1] + mM.views[0][3] / 2) < 1e-6 && Math.abs(mM.views[1][0] + mM.views[1][2] - 4096) < 1e-9 && Math.abs(mM.views[1][1] + 4096) < 1e-9 && Math.abs(mM.views[2][0] + mM.views[2][2] / 2 + 1942) < 1e-6 && Math.abs(mM.views[2][1] + mM.views[2][3] / 2 - (1942 - 45)) < 1e-6,
  "the Map is the LAND's since 16.5b, not the window's: with the origin put at (2048, -2048) by hand on the Nordkinn it is still centred on the land's middle zoomed out, stops at the land's edges zoomed in by a corner (4096 east, -4096 north), and follows the rider where he is inside them");
ok(mM.wp1[0] === 4096 && mM.wp1[1] === 4096 && mM.wp0[0] === -4096 && mM.wp0[1] === -4096, "a marker tapped past the land is held at the land's edge, wherever the window is (" + mM.wp0 + " / " + mM.wp1 + ")");

// 8
const cost = await J(COST);
console.log("8", JSON.stringify(cost), base ? "main " + JSON.stringify(base.cost) : "");
if (base) ok(cost.map <= base.cost.map * 1.15 + 2 && cost.mark <= base.cost.mark * 1.15 + 2 && cost.node <= base.cost.node * 1.15 + 2,
  "they cost what main's do (limit +15% + 2 ms each): 150 drawMap " + cost.map.toFixed(1) + " ms against " + base.cost.map.toFixed(1) + ", 1 M markTrail " + cost.mark.toFixed(1) + " against " + base.cost.mark.toFixed(1) + ", 300 k ctNode " + cost.node.toFixed(1) + " against " + base.cost.node.toFixed(1));
else ok(cost.sink && cost.map < 1500 && cost.mark < 400 && cost.node < 400, "150 drawMap in " + cost.map.toFixed(1) + " ms, 1 M markTrail in " + cost.mark.toFixed(1) + " ms, 300 k ctNode in " + cost.node.toFixed(1) + " ms (no baseline given: X16_BASE compares against main)");

// 9
await ev(`TABLET.toggle(false); true`); await sleep(400);
await park();
await ev(`(() => {
  crashCancel(); FOOT.on = false; GS.warmth = 100; GS.storm = 0; camState.init = false; lastMark = null;
  window.__ln = { n: 0, worst: 0, mine: 0 };
  const chk = (px, pz) => { let d = Math.hypot((P.x + 4096) * 0.125 - px, (P.z + 4096) * 0.125 - pz), me = d; for (const q of NPCS) { const e = Math.hypot((q.x + 4096) * 0.125 - px, (q.z + 4096) * 0.125 - pz); if (e < d) d = e; if (q.mark) { const f = Math.hypot((q.mark[0] + 4096) * 0.125 - px, (q.mark[1] + 4096) * 0.125 - pz); if (f < d) d = f; } } if (lastMark) { const f = Math.hypot(lastMark[0] - px, lastMark[1] - pz); if (f < d) d = f; } if (me < 1e-9) __ln.mine++; return d; };
  const L = Object.getPrototypeOf(tctx).lineTo, M = Object.getPrototypeOf(tctx).moveTo;
  tctx.lineTo = function (x, y) { __ln.n++; __ln.worst = Math.max(__ln.worst, chk(x, y)); return L.call(this, x, y); };
  tctx.moveTo = function (x, y) { __ln.worst = Math.max(__ln.worst, chk(x, y)); return M.call(this, x, y); };
  return true; })()`);
await sleep(400);
{
  const p0 = await J(`({ t: gameClock, x: P.x, z: P.z })`), path = [p0]; let moved = 0;
  await down("KeyW");
  try {
    for (;;) {
      await sleep(120);
      const s = await J(`(CRASH.cool = 1, { t: gameClock, x: P.x, z: P.z, gnd: P.gnd })`); path.push(s);
      moved = Math.hypot(s.x - p0.x, s.z - p0.z);
      if (moved > 60 || s.t - p0.t > 16) break;
    }
  } finally { await up("KeyW"); }
  await sleep(300);
  const rd = await J(`(() => { const pts = ${JSON.stringify(path.map(p => [p.x, p.z]))}, im = tctx.getImageData(0, 0, MB, MB).data; let tex = 0, cv = 0;
    for (const [x, z] of pts) { const tx = ((x + 4096) / 4) | 0, tz = ((z + 4096) / 4) | 0; let v = 0, al = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v = Math.max(v, trailData[((tz + j) * TR + tx + i) * 4]);
      const mx = Math.round((x + 4096) * 0.125), mz = Math.round((z + 4096) * 0.125); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) al = Math.max(al, im[((mz + j) * MB + mx + i) * 4 + 3]);
      if (v > 70) tex++; if (al > 0) cv++; }
    tctx.lineTo; delete tctx.lineTo; delete tctx.moveTo;
    return { n: pts.length, tex, cv, ln: window.__ln }; })()`);
  console.log("9", JSON.stringify({ moved, secs: path[path.length - 1].t - p0.t, rd }));
  ok(moved > 40 && rd.tex >= rd.n - 2 && rd.cv >= rd.n - 2, "the sled ridden " + moved.toFixed(0) + " m: the trail texture is packed under " + rd.tex + " of " + rd.n + " places sampled on the way and the minimap's trail is drawn at " + rd.cv);
  ok(rd.ln.n >= 3 && rd.ln.mine >= 3 && rd.ln.worst < 1e-6, "every line drawn on the minimap's trail meanwhile (" + rd.ln.n + ", " + rd.ln.mine + " ends at the sled) starts and ends at a rider's own pixel (worst miss " + rd.ln.worst.toExponential(1) + " px)");
}

// 10
const gw = await J(`(() => {
  const r = {}, g = mapBg.getContext("2d"), pic = () => g.getImageData(0, 0, MB, MB).data;
  genWorld(); buildMapBg(); const A = pic(); r.a = __h8(A);
  WO.x = 2048; WO.z = -2048;
  try {
    genWorld(); buildMapBg(); const B = pic(); r.b = __h8(B);
    let n = 0, eq = 0, raw = 0;
    for (let j = 256; j < 1024; j++) for (let i = 0; i < 768; i++) { const p = (j * MB + i) * 4, q = ((j - 256) * MB + i + 256) * 4; n++;
      if (B[p] === A[q] && B[p + 1] === A[q + 1] && B[p + 2] === A[q + 2]) eq++; if (B[p] === A[p] && B[p + 1] === A[p + 1] && B[p + 2] === A[p + 2]) raw++; }
    r.n = n; r.eq = eq; r.raw = raw;
  } finally { WO.x = 0; WO.z = 0; }
  genWorld(); buildMapBg(); r.a2 = __h8(pic());
  return r; })()`);
console.log("10", JSON.stringify(gw));
ok(gw.eq / gw.n > 0.97 && gw.raw / gw.n < 0.6 && gw.b !== gw.a, "the land made from (2048, -2048): the minimap's relief built there is the Nordkinn's picture moved 256 px east and 256 south (" + gw.eq + " of " + gw.n + " px of the overlap equal, " + (100 * gw.eq / gw.n).toFixed(2) + "%; unmoved " + (100 * gw.raw / gw.n).toFixed(0) + "%)");
ok(gw.a2 === gw.a, "and back at (0, 0) it is the picture it was (" + gw.a + ")");

console.log(fails ? `FAILS: ${fails}` : "all asserts passed");
await done(fails ? 1 : 0);
