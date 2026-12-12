// Expansion 16.3b2a: where the window boots and where it may go. A streamed land's loaded square boots on the 2048 m
// chunk nearest its landing (the proving ground: (-2048, 0), it booted round (0, 0) with the rider 1.4 km from the west
// edge), the land has an extent the window's edges never pass (the proving ground: 16 km a side), windowWant is the
// trigger as a question (more than 1536 m from the window's middle on an axis: one chunk that way), and the tlx files
// are told of a move (api.world.onWindow: the boat kind fills its sea again). Nothing in play moves the window yet:
// the trigger lands with the staged strip (16.3b2b).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_home.mjs  (NOSTILLS=1: no stills)
//  0 at home: the fingerprint; the Nordkinn's window is (0, 0) for good: no limit to move in, nothing wanted at any
//    edge, windowMove refuses with and without the tests' own argument; api.world says extent 4096, not streamed
//  1 the proving ground boots on the landing's chunk, canonical (genWorld afresh + the edits at that origin), the far
//    terrain, the sea's plane and the shader's origin on it, the rider at the landing on the ground, every rock and
//    boulder inside the window
//  2 the extent: the window goes to the land's west edge and no further, south to the edge and no further, canonical
//    in the corner; never outside the extent; back home the arrays hash as booted
//  3 windowWant: the threshold on each axis and both, quiet at the extent, quiet while held, does not ask back after
//    a move; a point walked 7.5 km east from the landing and back, the window following: three moves each way (the land is 16 km: no fourth),
//    the ground under the point the same across every move and the same on the way back, the window never outside
//    the extent, the point never further than the threshold from the middle; home again the arrays hash as booted
//  4 onWindow: a listener hears every move with the origin and the step; the boat kind's sea fill is made again:
//    the jetty's end is still on the sea, and water only the new window holds is in the fill
//  5 played: the sled ridden from the landing, no page error; stills
import { boot, reload, ev, raw, sleep, shot, done, down, up, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4079 };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.__A = () => [ground, freshG, bio, lakeId, lakeT, landG];
  window.__hash = () => [__h32(ground), __h32(freshG), __h8(bio), __h8(lakeId), __h8(lakeT), __h32(landG)].join(" ");
  window.__canon = () => {
    const A = __A(), keep = A.map(a => a.slice()); genWorld(); for (const e of WIN.edits) benchApply(e);
    const diff = A.map((a, q) => { const k = keep[q]; let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== k[i]) n++; return n; });
    A.forEach((a, q) => a.set(keep[q]));
    return { diff, sum: diff.reduce((s, v) => s + v, 0) };
  };
  window.__farChk = () => { skirtTick();   /* the sea's plane and the far line follow the rider on the frame's tick: read them as the next frame will have them (16.3b2b2) */
    const G = far.geometry, A = G.attributes, p = A.position.array, nm = A.normal.array, n = (GN - 1) / 2 + 1, r = __rnd(5);
    let bad = 0, nan = 0;
    for (let q = 0; q < 4000; q++) {
      const i = (r() * n) | 0, j = (r() * n) | 0, v = j * n + i, k = j * 2 * GN + i * 2, y = bio[k] === 3 ? Math.min(ground[k], SEA - 1.5) : ground[k] + freshG[k];
      /* a vertex of the shore's two rows is drawn on the coast's own line (coastSnap, ART.md 6d) */
      const sn = i > 1 && j > 1 && i < n - 2 && j < n - 2 && bio[k] !== 1 && coastSnap(i * 2, j * 2, bio[k] === 3, bio), ex = Math.fround(sn ? _csx : gX(i * 2)), ez = Math.fround(sn ? _csz : gZ(j * 2));
      if (p[v * 3] !== ex || p[v * 3 + 2] !== ez || p[v * 3 + 1] !== Math.fround(y)) bad++;
      if (!(nm[v * 3 + 1] > 0)) nan++;
    }
    return { bad, nan, sx: sea.position.x - (SKIRT.mesh ? Math.round((FOOT.on ? FOOT : P).x / (WORLD * 1.6 / 96)) * (WORLD * 1.6 / 96) : WO.x), sz: sea.position.z - (SKIRT.mesh ? Math.round((FOOT.on ? FOOT : P).z / (WORLD * 1.6 / 96)) * (WORLD * 1.6 / 96) : WO.z) /* 16.3b2b2: with the far line the sea's plane is the rider's, a quad of its mesh at a time */, ux: farU.uWO.value.x - WO.x, uz: farU.uWO.value.y - WO.z };
  };
  WIN.auto = false;   /* 16.3b2b1: this test moves the window by hand with the rider parked; the trigger in play is x16_stream's */
  window.__inExt = () => Math.abs(WO.x) + HALF <= RG.extent && Math.abs(WO.z) + HALF <= RG.extent;
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z], edits: WIN.edits.length, moves: WIN.n, lim: windowLim(), ext: TLX.api.world.extent, wstream: TLX.api.world.stream }))()`;

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
const h0 = await J(FP);
ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
ok(h0.wo[0] === 0 && h0.wo[1] === 0 && Object.is(h0.wo[0], 0) && h0.lim === 0 && h0.ext === 4096 && h0.wstream === false, `0 its window is (0, 0), there is no room to move it in (limit ${h0.lim}), api.world: extent ${h0.ext}, not streamed`);
const hw = await J(`(() => { const pts = [[4000, 0], [-4000, 0], [0, 4000], [0, -4000], [3900, -3900], [0, 0]]; let heard = 0; TLX.api.world.onWindow(() => heard++);
  return { want: pts.map(p => windowWant(p[0], p[1])), home: windowHome(), mv: [windowMove(1, 0), windowMove(-1, 0, true), windowMove(0, 2, true)], wo: [WO.x, WO.z], heard }; })()`);
ok(hw.want.every(w => w === null) && hw.home === false && hw.mv.every(m => m === false) && hw.wo[0] === 0 && hw.wo[1] === 0 && hw.heard === 0, "0 nothing is wanted at any edge of the Nordkinn, windowHome and windowMove refuse (the tests' own argument too), no listener hears a move");
const h1 = await J(FP);
ok(h1.hg === FPW.hg && h1.hf === FPW.hf && h1.hbio === FPW.hbio && h1.moves === 0, "0 and nothing changed (the fingerprint again)");

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 4321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; true");

// 1: the boot origin
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream === true && p0.wo[0] === -2048 && p0.wo[1] === 0 && p0.moves === 0 && errors.length === 0, `1 the proving ground boots with its window on the landing's chunk: WO (${p0.wo}), no move made, no page error` + errs());
ok(p0.lim === 4096 && p0.ext === 8192 && p0.wstream === true, `1 the land is 16 km a side (extent ${p0.ext}): the window's middle may sit up to ${p0.lim} m from the land's on each axis`);
const S0 = await ev("__hash()");
const c0 = await J("__canon()");
ok(c0.sum === 0 && p0.edits === 1, `1 as booted the arrays are genWorld afresh at that origin + the landing's bench, value for value (diff ${c0.diff.join("/")})`);
const b1 = await J(`(() => { const f = __farChk(), e = WIN.edits[0]; let out = 0, obs = 0; for (const a of obGrid.values()) for (const o of a) { obs++; if (outWorld(o.x, o.z, 0)) out++; }
  let shore = null; for (let x = depot.x; x > depot.x - 400; x -= 4) if (isSea(x, depot.z)) { shore = depot.x - x; break; }
  return { f, lx: depot.x, lz: depot.z, dx: depot.x - WO.x, dz: depot.z - WO.z, want: windowWant(RG.landing.x, RG.landing.z), px: P.x - RG.landing.x, pz: P.z - RG.landing.z, bench: groundAt(e.cx, e.cz) - e.h, shore, obs, out,
    west: WO.x - HALF, east: WO.x + HALF, seaW: isSea(WO.x - HALF + 300, 0), landE: !isSea(WO.x + HALF - 300, 0), hE: groundAt(WO.x + HALF - 300, 0) }; })()`);
ok(Math.abs(b1.dx) < 1536 && Math.abs(b1.dz) < 1536 && b1.want === null, `1 the landing (${b1.lx.toFixed(0)}, ${b1.lz.toFixed(0)}) is ${Math.abs(b1.dx).toFixed(0)} m from the window's middle (it was 2.7 km): nothing is wanted there`);
ok(b1.shore !== null && b1.shore >= 45 && b1.shore <= 125 && Math.abs(b1.bench) < 0.02, `1 it stands on its shore as before (${b1.shore} m from the tideline) on its level bench (${b1.bench.toFixed(3)} m off)`);
ok(b1.f.bad === 0 && b1.f.nan === 0 && Math.abs(b1.f.sx) < 140 && Math.abs(b1.f.sz) < 140 && b1.f.ux === 0 && b1.f.uz === 0, `1 the far terrain is the arrays' (bad ${b1.f.bad}, normals ${b1.f.nan}), the sea's plane is under the rider, the shader's origin on the window`);
ok(b1.seaW && b1.landE && b1.hE > 100, `1 the window runs from x ${b1.west} (open sea) to x ${b1.east} (the fell, ${b1.hE.toFixed(0)} m up)`);
ok(b1.out === 0 && b1.obs > 0, `1 every rock and boulder stands inside the window (${b1.obs} obstacles, ${b1.out} outside)`);
ok(Math.abs(b1.px) < 30 && Math.abs(b1.pz) < 30, "1 the rider starts at the landing");

// 2: the extent
const ex = await J(`(() => { const o = { steps: [] }, rec = (n, r) => o.steps.push({ n, r: !!r, wo: [WO.x, WO.z], in: __inExt() });
  rec("west", windowMove(-1, 0)); rec("west again", windowMove(-1, 0)); rec("two west", windowMove(-2, 0)); rec("three south", windowMove(0, 3)); rec("two south", windowMove(0, 2)); rec("south again", windowMove(0, 1)); rec("diagonal out", windowMove(-1, 1));
  o.canon = __canon(); o.far = __farChk(); o.want = [windowWant(WO.x - 1900, WO.z), windowWant(WO.x, WO.z + 1900), windowWant(WO.x + 1900, WO.z - 1900)];
  rec("north-east", windowMove(1, -1)); rec("north", windowMove(0, -1)); o.hash = __hash(); return o; })()`);
const exWant = [[true, -4096, 0], [false, -4096, 0], [false, -4096, 0], [false, -4096, 0], [true, -4096, 4096], [false, -4096, 4096], [false, -4096, 4096], [true, -2048, 2048], [true, -2048, 0]];
ok(ex.steps.every((s, i) => s.r === exWant[i][0] && s.wo[0] === exWant[i][1] && s.wo[1] === exWant[i][2] && s.in), `2 the window goes to the land's edge and no further: ${ex.steps.map(s => s.n + (s.r ? "" : " REFUSED") + " (" + s.wo + ")").join(", ")}`);
ok(ex.canon.sum === 0 && ex.far.bad === 0 && ex.far.nan === 0, `2 in the land's south-west corner the arrays are the canonical world's (diff ${ex.canon.diff.join("/")}), the far terrain theirs`);
ok(ex.want[0] === null && ex.want[1] === null && ex.want[2] && ex.want[2][0] === 1 && ex.want[2][1] === -1, `2 in the corner nothing is wanted toward the land's edge, and a chunk back inland is (${JSON.stringify(ex.want)})`);
ok(ex.hash === S0, "2 back on the landing's chunk the six arrays hash as booted");

// 3: windowWant
const ww = await J(`(() => { const E = WIN.edge, q = (dx, dz) => windowWant(WO.x + dx, WO.z + dz), o = {};
  o.in = [q(0, 0), q(E, 0), q(-E, E), q(E - 1, -E + 1)]; o.e = q(E + 1, 0); o.w = q(-E - 1, 0); o.s = q(0, E + 1); o.n = q(0, -E - 1); o.ne = q(E + 1, -E - 1); o.far = q(6000, 0);
  WIN.hold = true; o.held = q(E + 500, E + 500); WIN.hold = false;
  const x = WO.x + E + 1; windowMove(1, 0); o.after = windowWant(x, WO.z); o.off = x - WO.x; windowMove(-1, 0); o.edge = E; o.hash = __hash(); return o; })()`);
ok(ww.in.every(w => w === null), `3 within ${ww.edge} m of the window's middle on both axes nothing is wanted`);
ok(String(ww.e) === "1,0" && String(ww.w) === "-1,0" && String(ww.s) === "0,1" && String(ww.n) === "0,-1" && String(ww.ne) === "1,-1" && String(ww.far) === "1,0", `3 a metre past it: one chunk that way, both axes at once, never more than one (${[ww.e, ww.w, ww.s, ww.n, ww.ne, ww.far].map(w => "[" + w + "]").join(" ")})`);
ok(ww.held === null && ww.after === null && ww.off === -511 && ww.hash === S0, `3 held, nothing is wanted; after the move the point is ${-ww.off} m the other side of the middle and does not ask back`);
const walk = await J(`(() => { const o = { out: 0, back: 0, worst: 0, off: 0, inExt: true, ms: [] }, z = RG.landing.z + 300, x0 = RG.landing.x + 200, seen = new Map();
  const step = (x, dir) => { const w = windowWant(x, z); if (w) { const g0 = groundAt(x, z), b0 = bioAt(x, z), r = windowMove(w[0], w[1]); if (!r) { o.refused = [x, w]; return; } o.ms.push(Math.round(r.ms)); o[dir]++; o.worst = Math.max(o.worst, Math.abs(groundAt(x, z) - g0)); if (bioAt(x, z) !== b0) o.worst = 1e9; if (windowWant(x, z)) o.again = x; if (!__inExt()) o.inExt = false; }
    o.off = Math.max(o.off, Math.abs(x - WO.x)); return groundAt(x, z); };
  for (let x = x0; x <= x0 + 7500; x += 50) seen.set(x, step(x, "out"));
  o.east = [WO.x, WO.z]; o.top = groundAt(x0 + 7500, z);
  let ret = 0; for (let x = x0 + 7500; x >= x0; x -= 50) { const g = step(x, "back"); ret = Math.max(ret, Math.abs(g - seen.get(x))); }
  o.ret = ret; o.pts = seen.size; o.wo = [WO.x, WO.z]; o.hash = __hash(); o.canon = __canon(); return o; })()`);
ok(walk.out === 3 && walk.back === 3 && walk.east[0] === 4096 && !walk.refused && !walk.again, `3 a point walked 7.5 km east of the landing and back: the window follows in ${walk.out} moves out (to WO ${walk.east}, the land's east limit; the fell there ${walk.top.toFixed(0)} m up) and ${walk.back} back, each asked once (${walk.ms.join(", ")} ms each, one call: the staged strip is 16.3b2b)`);
ok(walk.worst < 1e-6 && walk.ret < 1e-6, `3 the ground under the point is the same before and after every move (worst ${walk.worst.toExponential(1)} m) and the same land on the way back at ${walk.pts} places (worst ${walk.ret.toExponential(1)} m)`);
ok(walk.inExt && walk.off <= ww.edge + 50, `3 the window never left the land's extent and the point was never over ${walk.off.toFixed(0)} m from its middle`);
ok(walk.wo[0] === -2048 && walk.wo[1] === 0 && walk.hash === S0 && walk.canon.sum === 0, `3 home again on the landing's chunk the arrays hash as booted and are canonical`);

// 4: who is told
const tl = await J(`(() => { const o = { heard: [] }, B = window.TLXB, D = B && B.DOCKS[0]; TLX.api.world.onWindow((w, dx, dz) => o.heard.push([w.x, w.z, dx, dz]));
  if (!D) return o; const e = B.dockEnd(D), s0 = B.sea(), wx = WO.x - HALF - 1000, on = (s, x, z) => { const k = s.cell(x, z); return k < 0 ? -1 : s.seen[k]; };
  o.dock = true; o.end0 = on(s0, e.x, e.z); o.far0 = on(s0, wx, 0); o.cells0 = s0.cells; o.km0 = B.seaKmAt(D, e.x - 400, e.z);
  windowMove(-1, 0); const s1 = B.sea(); o.fresh = s1 !== s0; o.end1 = on(s1, e.x, e.z); o.far1 = on(s1, wx, 0); o.wet = isSea(wx, 0); o.cells1 = s1.cells; o.linked = B.seaLinked(e.x, e.z); o.km1 = B.seaKmAt(D, e.x - 400, e.z);
  windowMove(1, 0); const s2 = B.sea(); o.end2 = on(s2, e.x, e.z); o.far2 = on(s2, wx, 0); o.cells2 = s2.cells; o.hash = __hash(); return o; })()`);
ok(tl.heard.length === 2 && String(tl.heard[0]) === "-4096,0,-1,0" && String(tl.heard[1]) === "-2048,0,1,0", `4 a listener on api.world.onWindow hears each move with the new origin and the step (${JSON.stringify(tl.heard)})`);
ok(tl.dock && tl.end0 === 1 && tl.far0 === -1 && tl.fresh && tl.end1 === 1 && tl.far1 === 1 && tl.wet && tl.linked, `4 the boat kind fills its sea again on a move: the jetty's end is on it before and after, and water a kilometre west of the old window (off the old fill) is in the new one`);
ok(tl.end2 === 1 && tl.far2 === -1 && tl.cells2 === tl.cells0 && tl.cells1 > tl.cells0 && Math.abs(tl.km0 - tl.km1) < 0.05 && tl.hash === S0, `4 moved back the fill is the booted one's size (${tl.cells0} -> ${tl.cells1} -> ${tl.cells2} cells of sea), a way by water from the jetty reads the same (${tl.km0.toFixed(2)} / ${tl.km1.toFixed(2)} km)`);

// 5: played
await ev(`(() => { crashCancel(); FOOT.on = false; P.x = RG.landing.x + 30; P.z = RG.landing.z + 40; P.yaw = Math.PI / 2; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); GS.hour = Math.floor(GS.hour / 24) * 24 + 12; return true; })()`);
await sleep(1500);
if (STILLS) await shot("h1_landing_window_on_its_chunk");
const r0 = await J("({ x: P.x, z: P.z, t: gameClock })");
errors.length = 0;
await down("KeyW");
let air = 0, reads = 0;
for (let t = 0; t < 60; t++) { await sleep(250); const q = await J(`({ g: P.gnd, d: Math.hypot(P.x - ${r0.x}, P.z - ${r0.z}) })`); reads++; if (!q.g) air++; if (q.d > 60) break; }
await up("KeyW");
const r1 = await J(`({ rode: Math.hypot(P.x - ${r0.x}, P.z - ${r0.z}), t: gameClock, crash: CRASH.on, foot: FOOT.on, wo: [WO.x, WO.z], moves: WIN.n, dy: P.y - surf(P.x, P.z) })`);
ok(r1.rode > 40 && r1.t > r0.t + 1 && !r1.crash && !r1.foot && air <= 2 && Math.abs(r1.dy) < 0.6 && errors.length === 0, `5 the sled rides ${r1.rode.toFixed(0)} m from the landing on the snow (off the ground in ${air} of ${reads} reads), no page error` + errs());
ok(r1.wo[0] === -2048 && r1.wo[1] === 0, `5 nothing in play has moved the window (WO ${r1.wo})`);
if (STILLS) {
  await sleep(400); await shot("h2_ridden_east_from_the_landing");
  await ev(`(() => { crashCancel(); FOOT.on = false; P.x = WO.x + HALF - 700; P.z = 300; P.yaw = Math.PI / 2; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); return true; })()`);
  await sleep(1500); await shot("h3_700m_from_the_east_edge");
}
await sleep(600);
ok(errors.length === 0, "the whole run: no page error" + errs());

await done(fails ? 1 : 0);
