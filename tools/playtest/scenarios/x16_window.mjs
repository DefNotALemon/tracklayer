// Expansion 16.3b1: the window moves. windowMove(dcx, dcz) slides the loaded square over a streamed land by whole
// 2048 m chunks: the arrays are shifted, the uncovered strip is generated, the far terrain, the sea and the window's
// rasters are brought along. Nothing in play calls it yet (16.3b2 is the trigger and the staged strip), so this test
// calls it by hand in the proving ground.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_window.mjs  (NOSTILLS=1: no stills)
//  0 at home: the fingerprint; the Nordkinn is not streamed: windowMove refuses, WO stays (0, 0), nothing changes
//  1 the proving ground is streamed; as booted it IS the canonical world (genWorld afresh + the ground edits) at (0, 0)
//  2 after every move (east, south, west, a diagonal, back; the landing's bench leaving the window and coming back)
//    the six arrays are, byte for byte, what genWorld afresh at that origin gives; 300 points of the part both
//    windows hold read the same ground, biome, snow, coast and far height; nodes of the new strip are the land's own
//    height function; back at (0, 0) the arrays hash as booted
//  3 the far terrain, the sea and the shader's origin follow each move (vertex places and heights from the arrays,
//    finite normals, a bounding sphere on the window)
//  4 a ground edit that straddles the window's edge, lies on an old edge line, or is jumped over; jumps of two chunks
//    and of more than the square (a whole regeneration)
//  5 the rasters: a trail mark in the kept part moves with the land and one in the dropped part is gone, on the trail
//    texture and on the minimap's trail; the minimap's relief and the chart's route grid are the old ones shifted;
//    the route search runs; the chart's paper is dropped
//  6 played: the sled ridden at the landing, the window moved west under it: the rider stays on the snow, the trench
//    behind is cell for cell what it was, the game runs on with no page error; what a move costs
//  7 the melt's thresholds, once built, are rebuilt by a move and are the same after out and back; stills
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
  // the canonical world at the origin the window is at: genWorld afresh, then the land's ground edits. Compared with
  // what the arrays hold (counts of differing values per array, and where the first few are), then put back.
  WIN.auto = false;   /* 16.3b2b1: this test moves the window by hand with the rider parked; the trigger in play is x16_stream's */
  window.__canon = () => {
    const A = __A(), keep = A.map(a => a.slice()); genWorld(); for (const e of WIN.edits) benchApply(e);
    const where = [];
    const diff = A.map((a, q) => { const k = keep[q]; let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== k[i]) { n++; if (where.length < 4) where.push(q < 5 ? [q, i % GN, (i / GN) | 0, +k[i].toFixed(4), +a[i].toFixed(4)] : [q, i]); } return n; });
    A.forEach((a, q) => a.set(keep[q]));
    return { diff, sum: diff.reduce((s, v) => s + v, 0), where };
  };
  window.__read = pts => pts.map(([x, z]) => [groundAt(x, z), bioAt(x, z), sampleG(freshG, x, z), landAt(x, z), farMeshY(x, z)]);
  window.__farChk = () => { skirtTick();   /* the sea's plane and the far line follow the rider on the frame's tick: read them as the next frame will have them (16.3b2b2) */
    const G = far.geometry, A = G.attributes, p = A.position.array, nm = A.normal.array, ml = A.aMelt.array, n = (GN - 1) / 2 + 1, r = __rnd(5);
    let bad = 0, nan = 0;
    for (let q = 0; q < 4000; q++) {
      const i = (r() * n) | 0, j = (r() * n) | 0, v = j * n + i, k = j * 2 * GN + i * 2, y = bio[k] === 3 ? Math.min(ground[k], SEA - 1.5) : ground[k] + freshG[k];
      /* a vertex of the shore's two rows is drawn on the coast's own line (coastSnap, ART.md 6d): a moved window must give what a fresh fill gives there too */
      const sn = i > 1 && j > 1 && i < n - 2 && j < n - 2 && bio[k] !== 1 && coastSnap(i * 2, j * 2, bio[k] === 3, bio), ex = Math.fround(sn ? _csx : gX(i * 2)), ez = Math.fround(sn ? _csz : gZ(j * 2));
      if (p[v * 3] !== ex || p[v * 3 + 2] !== ez || p[v * 3 + 1] !== Math.fround(y) || ml[v * 3] !== freshG[k]) bad++;
      if (!(nm[v * 3 + 1] > 0) || !(Math.abs(nm[v * 3]) <= 1) || !(Math.abs(nm[v * 3 + 2]) <= 1)) nan++;
    }
    const bs = G.boundingSphere;
    return { bad, nan, bx: bs ? bs.center.x - WO.x : 999, bz: bs ? bs.center.z - WO.z : 999, br: bs ? Math.round(bs.radius) : 0, sx: sea.position.x - (SKIRT.mesh ? Math.round((FOOT.on ? FOOT : P).x / (WORLD * 1.6 / 96)) * (WORLD * 1.6 / 96) : WO.x), sz: sea.position.z - (SKIRT.mesh ? Math.round((FOOT.on ? FOOT : P).z / (WORLD * 1.6 / 96)) * (WORLD * 1.6 / 96) : WO.z) /* 16.3b2b2: with the far line the sea's plane is the rider's, a quad of its mesh at a time */,
      ux: farU.uWO.value.x - WO.x, uz: farU.uWO.value.y - WO.z, x0: p[0] - (WO.x - HALF), xN: p[(n * n - 1) * 3] - (WO.x + HALF), zN: p[(n * n - 1) * 3 + 2] - (WO.z + HALF) };
  };
  // one move, with everything the test wants to know about it
  window.__mv = (dcx, dcz, opt) => {
    opt = opt || {};
    const o0 = { x: WO.x, z: WO.z }, n1 = { x: WO.x + dcx * 2048, z: WO.z + dcz * 2048 }, M = 16;
    const x0 = Math.max(o0.x, n1.x) - HALF + M, x1 = Math.min(o0.x, n1.x) + HALF - M, z0 = Math.max(o0.z, n1.z) - HALF + M, z1 = Math.min(o0.z, n1.z) + HALF - M;
    const pts = [], r = __rnd(1631 + dcx * 7 + dcz * 13);
    if (x1 > x0 && z1 > z0) for (let i = 0; i < 300; i++) pts.push([x0 + (x1 - x0) * r(), z0 + (z1 - z0) * r()]);
    const before = __read(pts), res = windowMove(dcx, dcz, true) /* true: the mover's arithmetic anywhere, past the extent too (16.3b2a) */, after = __read(pts);
    let worst = 0, bioDiff = 0;
    for (let i = 0; i < pts.length; i++) { const a = before[i], b = after[i]; for (const q of [0, 2, 3, 4]) worst = Math.max(worst, Math.abs(a[q] - b[q])); if (a[1] !== b[1]) bioDiff++; if (!(b[0] === b[0])) worst = 1e9; }
    // nodes only the new window holds: the land's own height function (off the edit rectangles, off the east and south edge)
    let strip = 0, stripBad = 0;
    if (res) { const rr = __rnd(99); for (let q = 0; q < 6000 && strip < 1500; q++) {
      const i = (rr() * (GN - 1)) | 0, j = (rr() * (GN - 1)) | 0, x = gX(i), z = gZ(j);
      if (Math.abs(x - o0.x) <= HALF && Math.abs(z - o0.z) <= HALF) continue;
      if (WIN.edits.some(e => Math.abs(x - e.cx) <= e.r1 + 4 && Math.abs(z - e.cz) <= e.r1 + 4)) continue;
      strip++; if (ground[j * GN + i] !== Math.fround(RG.base(x, z))) stripBad++;
    } }
    return { res: res ? { x: res.x, z: res.z, nodes: res.nodes, ms: Math.round(res.ms) } : res, wo: [WO.x, WO.z], pts: pts.length, worst, bioDiff, strip, stripBad,
      canon: opt.noCanon ? null : __canon(), far: __farChk(), hash: __hash() };
  };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z], edits: WIN.edits.length, moves: WIN.n }))()`;
const farOk = f => f.bad === 0 && f.nan === 0 && Math.abs(f.bx) < 1 && Math.abs(f.bz) < 1 && f.br > 4000 && Math.abs(f.sx) < 140 && Math.abs(f.sz) < 140 && f.ux === 0 && f.uz === 0 && f.x0 === 0 && f.xN === 0 && f.zN === 0;
const moveOk = (m, want) => m.res && m.wo[0] === want[0] && m.wo[1] === want[1] && m.worst < 1e-6 && m.bioDiff === 0 && m.stripBad === 0 && (!m.canon || m.canon.sum === 0) && farOk(m.far);
const say = m => `WO (${m.wo}), ${m.res ? m.res.nodes + " nodes in " + m.res.ms + " ms" : "refused"}, ${m.pts} shared points worst ${m.worst.toExponential(1)} m / ${m.bioDiff} biome, strip ${m.strip - m.stripBad}/${m.strip} the land's own, canon diff ${m.canon ? m.canon.diff.join("/") + (m.canon.sum ? " at " + JSON.stringify(m.canon.where) : "") : "-"}, far bad ${m.far.bad} nan ${m.far.nan}`;

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
const h0 = await J(FP);
ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
const hm = await J(`(() => { const a = windowMove(1, 0), b = windowMove(0, -1), c = windowMove(3, 3); return { a, b, c }; })()`);
const h1 = await J(FP);
ok(h0.stream === false && hm.a === false && hm.b === false && hm.c === false && h1.wo[0] === 0 && h1.wo[1] === 0 && h1.moves === 0, "0 the Nordkinn is not streamed: windowMove refuses three times and WO stays (0, 0)");
ok(h1.hg === FPW.hg && h1.hf === FPW.hf && h1.hbio === FPW.hbio && h1.edits === 0, "0 and nothing changed (the fingerprint again; no ground edit recorded at home)");

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 4321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; true");

// 1: streamed, and canonical as booted
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream === true && p0.wo[0] === -2048 && p0.wo[1] === 0 && p0.moves === 0 && errors.length === 0, "1 the proving ground boots streamed, its window on the landing's chunk (-2048, 0) (16.3b2a), no page error" + errs());
// this test's tours are written round (0, 0): the window is taken there by hand and held (x16_home.mjs is the boot origin's own test)
const toMid = await J("(() => { WIN.hold = true; const r = windowMove(1, 0); return { r: !!r, wo: [WO.x, WO.z] }; })()");
ok(toMid.r && toMid.wo[0] === 0 && toMid.wo[1] === 0, "1 moved by hand to (0, 0) for the tours");
ok(p0.edits === 1, `1 one ground edit on record: the landing's bench (${p0.edits})`);
const S0 = await ev("__hash()");
const c0 = await J("__canon()");
ok(c0.sum === 0, `1 at (0, 0) the arrays are genWorld afresh + the edits, value for value (diff ${c0.diff.join("/")}${c0.sum ? " at " + JSON.stringify(c0.where) : ""})`);
ok(await ev("__hash()") === S0, "1 and the compare put every array back");
const mut = await J(`(() => { const k = 700 * GN + 900, g = ground[k], b = bio[k + 1]; ground[k] += 0.5; bio[k + 1] = b === 3 ? 0 : 3; const c = __canon(); ground[k] = g; bio[k + 1] = b; return c.diff; })()`);
ok(mut[0] === 1 && mut[2] === 1 && mut[1] === 0, `1 the compare has teeth: one height and one biome byte changed by hand are the two it finds (${mut.join("/")})`);
const land = await J("({ x: depot.x, z: depot.z, e: WIN.edits[0] })");

// 2, 3: a tour of moves, each checked against the canonical world at its origin
const tour = [[1, 0, "east: the landing leaves the window"], [0, 1, "south"], [-1, 0, "west: the landing comes back"], [1, 1, "a diagonal out"], [-1, -1, "the diagonal back"], [0, -1, "north, home"], [-1, 0, "west of home: the window's west edge 3.4 km out to sea"], [1, 0, "home again"]];
let wo = [0, 0]; const costs = [];
for (const [dx, dz, name] of tour) {
  wo = [wo[0] + dx * 2048, wo[1] + dz * 2048];
  const m = await J(`__mv(${dx}, ${dz})`);
  if (m.res) costs.push(m.res.ms);
  ok(moveOk(m, wo), `2 ${name}: ${say(m)}`);
  if (wo[0] === 0 && wo[1] === 0) ok(m.hash === S0, `2 back at (0, 0) the six arrays hash as booted`);
}
const benchBack = await J(`(() => { const e = WIN.edits[0]; return { g: groundAt(e.cx, e.cz), h: e.h, d: groundAt(depot.x, depot.z) - depot.y }; })()`);
ok(Math.abs(benchBack.g - benchBack.h) < 0.02 && Math.abs(benchBack.d) < 0.02, `2 the landing's bench is level at its height again (${benchBack.g.toFixed(2)} m for ${benchBack.h.toFixed(2)}; the landing's own ground moved ${benchBack.d.toFixed(3)} m)`);

// 4: edits in awkward places, and bigger jumps
const e2 = await J(`(() => { const x = 2054, z = 500; benchGround(x, z, groundAt(x, z) + 3, 20, 50); const x2 = 4090, z2 = -700; benchGround(x2, z2, groundAt(x2, z2) + 2, 16, 40); return { n: WIN.edits.length, g: groundAt(x, z), land: bioAt(x, z) !== 3 && bioAt(x2, z2) !== 3 }; })()`);
ok(e2.n === 3 && e2.land, "4 two more ground edits laid for the test: one across x = 2048 (a window's edge one chunk west), one on the east edge line itself");
const SB = await ev("__hash()");
const cb = await J("__canon()");
ok(cb.sum === 0, `4 with them the world at (0, 0) is still canonical (diff ${cb.diff.join("/")}${cb.sum ? " at " + JSON.stringify(cb.where) : ""})`);
const tour2 = [[-1, 0, "west: an edit straddles the east edge, one is cut off"], [1, 0, "back"], [1, 0, "east: the old edge line under an edit becomes inland"], [-1, 0, "back"], [2, 0, "two chunks east at once"], [-2, 0, "two back"], [0, -1, "north"], [5, 3, "further than the square: everything generated"], [-5, -2, "and all the way back"]];
wo = [0, 0];
for (const [dx, dz, name] of tour2) {
  wo = [wo[0] + dx * 2048, wo[1] + dz * 2048];
  const m = await J(`__mv(${dx}, ${dz})`);
  ok(moveOk(m, wo), `4 ${name}: ${say(m)}`);
  if (wo[0] === 0 && wo[1] === 0) ok(m.hash === SB, `4 back at (0, 0) the arrays hash as they did before the jumps`);
}
ok(wo[0] === 0 && wo[1] === 0, "4 the tour ends at (0, 0)");

// 5: the rasters
const ras = await J(`(() => {
  trailData.fill(0); tctx.clearRect(0, 0, MB, MB);
  const kept = [1000, 600], lost = [-3000, 900], px = p => [gU(p[0]) * M2SRC, gV(p[1]) * M2SRC], tx = p => (((gV(p[1]) / (WORLD / TR)) | 0) * TR + ((gU(p[0]) / (WORLD / TR)) | 0)) * 4;
  markTrail(kept[0], kept[1]); markTrail(lost[0], lost[1]);
  for (const p of [kept, lost]) { const q = px(p); tctx.fillStyle = "#fff"; tctx.fillRect(q[0] - 3, q[1] - 3, 6, 6); }
  const cnt = () => { let n = 0; for (let o = 0; o < trailData.length; o += 4) if (trailData[o]) n++; return n; };
  const alpha = p => { const q = px(p); return q[0] < 0 || q[1] < 0 || q[0] >= MB || q[1] >= MB ? -1 : tctx.getImageData(q[0] | 0, q[1] | 0, 1, 1).data[3]; };
  const ink = () => { const d = tctx.getImageData(0, 0, MB, MB).data; let n = 0; for (let o = 3; o < d.length; o += 4) if (d[o]) n++; return n; };
  const bg0 = mapBg.getContext("2d").getImageData(0, 0, MB, MB).data, rh0 = CT.rh.slice(), rm0 = CT.rm.slice(), rn = CT.RN;
  const o = { n0: cnt(), ink0: ink() };
  CT.baseKey = "x"; ctRoutes();
  windowMove(1, 0);
  o.keptT = trailData[tx(kept)]; o.n1 = cnt(); o.keptA = alpha(kept); o.ink1 = ink(); o.baseKey = CT.baseKey; o.routes = Object.keys(CT.routes).length;
  // the relief: the part both windows hold is the old picture 256 px to the west (8 px in from every edge)
  const bg1 = mapBg.getContext("2d").getImageData(0, 0, MB, MB).data; let same = 0, tot = 0, still = 0;
  for (let j = 8; j < MB - 8; j += 3) for (let i = 8; i < MB - 256 - 8; i += 3) { tot++; const a = (j * MB + i) * 4, b = (j * MB + i + 256) * 4; if (bg1[a] === bg0[b] && bg1[a + 1] === bg0[b + 1] && bg1[a + 2] === bg0[b + 2]) same++; if (bg1[a] === bg0[a] && bg1[a + 1] === bg0[a + 1] && bg1[a + 2] === bg0[a + 2]) still++; }
  o.bgSame = same / tot; o.bgStill = still / tot;
  // the route grid: 64 nodes west (off the old east edge's line)
  let rs = 0, rt = 0; for (let j = 0; j < rn; j++) for (let i = 0; i < rn - 64 - 1; i++) { rt++; if (CT.rh[j * rn + i] === rh0[j * rn + i + 64] && CT.rm[j * rn + i] === rm0[j * rn + i + 64]) rs++; }
  o.rh = rs / rt; o.contours = CT.lv.reduce((s, a) => s + a.length, 0);
  let thrown = ""; try { ctRoutes(); } catch (e) { thrown = String(e); } o.thrown = thrown; o.dist = Array.from(CT.dist).filter(v => v < Infinity).length;
  windowMove(-1, 0);
  o.keptT2 = trailData[tx(kept)]; o.lostT2 = trailData[tx(lost)]; o.n2 = cnt(); o.keptA2 = alpha(kept); o.lostA2 = alpha(lost); o.ink2 = ink();
  const bg2 = mapBg.getContext("2d").getImageData(0, 0, MB, MB).data; let eq = 0; for (let q = 0; q < bg2.length; q++) if (bg2[q] !== bg0[q]) eq++; o.bgBack = eq;
  let rb = 0; for (let q = 0; q < rh0.length; q++) if (CT.rh[q] !== rh0[q] || CT.rm[q] !== rm0[q]) rb++; o.rhBack = rb;
  o.hash = __hash(); trailData.fill(0); tctx.clearRect(0, 0, MB, MB);
  return o; })()`);
ok(ras.n0 === 2 && ras.keptT === 255 && ras.n1 === 1, `5 the trail texture: of two marks the one in the kept part is at its new texel and the one in the dropped part is gone (${ras.n0} -> ${ras.n1}, kept ${ras.keptT})`);
ok(ras.keptT2 === 255 && ras.lostT2 === 0 && ras.n2 === 1, `5 moved back, the kept mark is where it was made and the dropped one stays gone (${ras.n2} marks)`);
ok(ras.keptA > 0 && ras.ink1 > 0 && ras.ink1 < ras.ink0 && ras.keptA2 > 0 && ras.lostA2 === 0, `5 the minimap's trail moves the same way (painted px ${ras.ink0} -> ${ras.ink1} -> ${ras.ink2})`);
ok(ras.bgSame > 0.995 && ras.bgStill < 0.9, `5 the minimap's relief is rebuilt: the shared part is the old picture 256 px west (${(ras.bgSame * 100).toFixed(2)}% of sampled px equal; unmoved ${(ras.bgStill * 100).toFixed(1)}%)`);
ok(ras.rh > 0.9999 && ras.contours > 0, `5 the chart's route grid is the old one 64 nodes west (${(ras.rh * 100).toFixed(3)}%), contours drawn (${ras.contours} numbers)`);
ok(ras.baseKey === "" && ras.routes === 0 && !ras.thrown && ras.dist > 1000, `5 the chart's paper and routes are dropped by a move and the route search runs on the new grid (${ras.dist} nodes reached${ras.thrown ? ", threw " + ras.thrown : ""})`);
ok(ras.bgBack === 0 && ras.rhBack === 0 && ras.hash === SB, `5 moved back: the relief byte for byte, the route grid, and the arrays as before (${ras.bgBack} bytes, ${ras.rhBack} nodes differ)`);

// 6: played
await ev(`(() => { crashCancel(); FOOT.on = false; P.x = RG.landing.x + 30; P.z = RG.landing.z + 40; P.yaw = Math.PI / 2; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); GS.hour = Math.floor(GS.hour / 24) * 24 + 12; return true; })()`);
await sleep(1200);
const r0 = await J("({ x: P.x, z: P.z, t: gameClock })");
errors.length = 0;
await down("KeyW");
for (let t = 0; t < 60; t++) { await sleep(250); if (await ev(`Math.hypot(P.x - ${r0.x}, P.z - ${r0.z}) > 45`)) break; }
const tr = await J(`(() => {
  // the deepest-pressed cell along the line ridden
  const x0 = ${r0.x}, z0 = ${r0.z}; let best = null;
  for (let s = 0.1; s <= 0.9; s += 0.02) { const x = x0 + (P.x - x0) * s, z = z0 + (P.z - z0) * s, ix = Math.round((x + HALF) / CELL), iz = Math.round((z + HALF) / CELL), d = depthAt(ix, iz), f = freshAt(ix, iz), pk = packOf(d, f); if (!best || pk > best.pk) best = { ix, iz, d, f, pk }; }
  window.__cells = []; for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) window.__cells.push(depthAt(best.ix + a, best.iz + b));
  return { best, rode: Math.hypot(P.x - x0, P.z - z0), chunks: chunks.size, gnd: P.gnd, dy: P.y - surf(P.x, P.z) }; })()`);
ok(tr.rode > 30 && tr.best && tr.best.pk > 0.8, `6 the sled rides ${tr.rode.toFixed(0)} m from the landing and leaves a trench (pack ${tr.best ? tr.best.pk.toFixed(2) : "-"}, ${tr.chunks} snow chunks)`);
if (STILLS) await shot("w1_riding_before_the_move");
const mvp = await J(`(() => { const before = { x: P.x, z: P.z, y: P.y, t: gameClock }, B = ${JSON.stringify(tr.best)}, rd = () => { const c = []; for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) c.push(depthAt(B.ix + a, B.iz + b)); return c; };
  const c0 = rd(), r = windowMove(-1, 0), c1 = rd(); let diff = 0; for (let i = 0; i < c0.length; i++) if (c0[i] !== c1[i]) diff++;
  return { before, diff, n: c0.length, r: r && { x: r.x, z: r.z, ms: Math.round(r.ms), nodes: r.nodes } }; })()`);
if (mvp.r) costs.push(mvp.r.ms);
let air = 0, maxDy = 0;
for (let t = 0; t < 10; t++) { await sleep(200); const q = await J("({ g: P.gnd, dy: P.y - surf(P.x, P.z) })"); if (!q.g) air++; maxDy = Math.max(maxDy, Math.abs(q.dy)); }
await up("KeyW");
const af = await J(`(() => { const B = ${JSON.stringify(tr.best)};
  return { pk: packOf(depthAt(B.ix, B.iz), freshAt(B.ix, B.iz)), wo: [WO.x, WO.z], rode: Math.hypot(P.x - ${r0.x}, P.z - ${r0.z}), t: gameClock, chunks: chunks.size, crash: CRASH.on, foot: FOOT.on, x: P.x }; })()`);
ok(mvp.r && af.wo[0] === -2048 && af.wo[1] === 0, `6 the window moved west under the riding sled (${mvp.r ? mvp.r.nodes + " nodes, " + mvp.r.ms + " ms" : "refused"})`);
ok(air <= 2 && maxDy < 0.6 && !af.crash && !af.foot, `6 the rider stays on the snow through it (off the ground in ${air} of 10 reads, at most ${maxDy.toFixed(2)} m from the surface, not thrown)`);
ok(af.rode > tr.rode + 3 && af.t > mvp.before.t + 0.5 && errors.length === 0, `6 the game runs on: ${(af.rode - tr.rode).toFixed(0)} m more ridden, the clock moved, no page error` + errs());
ok(mvp.diff === 0 && af.pk > 0.8 && af.chunks >= tr.chunks, `6 the trench behind is cell for cell what it was across the move (${mvp.n} cells, ${mvp.diff} differ) and still packed two seconds on (pack ${af.pk.toFixed(2)}; ${af.chunks} chunks alive)`);
if (STILLS) { await sleep(500); await shot("w2_riding_after_the_move"); }
const mback = await J("__mv(1, 0)");
ok(moveOk(mback, [0, 0]) && mback.hash === SB, `6 and back east to (0, 0): ${say(mback)}`);
costs.sort((a, b) => a - b);
console.log(`     cost of a one-chunk move, done in one call: median ${costs[costs.length >> 1]} ms, ${costs[0]} .. ${costs[costs.length - 1]} ms over ${costs.length} moves (headless; the staged strip is 16.3b2)`);
ok(costs[costs.length - 1] < 4000, `6 no one-chunk move took over 4 s here (worst ${costs[costs.length - 1]} ms)`);

// stills of the same spot with the window at home and a chunk east: the same fell, more of it ahead
if (STILLS) {
  await ev(`(() => { crashCancel(); FOOT.on = false; P.x = 900; P.z = 300; P.yaw = Math.PI / 2; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); return true; })()`);
  await sleep(1500); await shot("w3_fell_window_home");
  await ev("windowMove(1, 0); true"); await sleep(1500); await shot("w4_fell_window_east");
  await ev("windowMove(-1, 0); true"); await sleep(600);
}

// 7: the melt's thresholds
const ml = await J(`(() => {
  for (const _ of meltGridG(false)); const m0 = meltG.slice(), g0 = MELT.grid;
  windowMove(0, 1); const g1 = MELT.grid, at = far.geometry.attributes.aMeltT.array, n = (GN - 1) / 2 + 1; let bad = 0;
  for (let v = 0; v < at.length; v += 97) { const k = ((v / n) | 0) * 2 * GN + (v % n) * 2; if (at[v] !== (bio[k] === 3 ? -1 : Math.fround(meltG[v] / 200))) bad++; }
  let shifted = 0, tot = 0; const MT = n; for (let j = 4; j < MT - 256 - 4; j += 5) for (let i = 4; i < MT - 4; i += 5) { tot++; if (meltG[j * MT + i] === m0[(j + 256) * MT + i]) shifted++; }
  windowMove(0, -1); let diff = 0; for (let i = 0; i < m0.length; i++) if (meltG[i] !== m0[i]) diff++;
  const o = { g0, g1, bad, shifted: shifted / tot, diff, hash: __hash() };
  MELT.grid = false; farFill(far.geometry.attributes.position.array, far.geometry.attributes.color.array, far.geometry.attributes.aMelt.array, far.geometry.attributes.aMeltT.array); far.geometry.attributes.aMeltT.needsUpdate = true;
  return o; })()`);
ok(ml.g0 && ml.g1 && ml.bad === 0, `7 thresholds built before a move are built again by it, and the far terrain's copy is theirs (${ml.bad} of the sampled vertices differ)`);
ok(ml.shifted > 0.99 && ml.diff === 0 && ml.hash === SB, `7 they are the old ones 256 nodes north in the shared part (${(ml.shifted * 100).toFixed(2)}%), and after out and back byte for byte (${ml.diff} differ)`);
await sleep(800);
ok(errors.length === 0, "the whole run: no page error" + errs());

await done(fails ? 1 : 0);
