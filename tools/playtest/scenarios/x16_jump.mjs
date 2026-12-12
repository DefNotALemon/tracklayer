// Expansion 16.3b2b3: the jump. A rider PUT DOWN far from the loaded square of a streamed land (a blackout's return
// to the landing from 7 km out, the reset to the last safe place, the mod menu's rows) gets ONE window move in that
// frame to the chunk nearest them, and is set on the real ground, instead of standing ten to thirty seconds on
// ground read clamped at the window's edge while three staged moves bring the window over. Riding never gets there:
// a chunk before that line the staged move (16.3b2b1) has started.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_jump.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0 and the boot always run).
//  0 at home: the fingerprint; the rider put at each edge of the Nordkinn: no move, no jump
//  1 the sled from the landing to 7 km east in one step: one move of three chunks in the next frame, no staged job,
//    the arrays canonical, the far terrain / shader origin / far line / minimap and chart theirs, a listener told
//    once; the sled on the snow in that frame and a second later
//  2 back by the game's own reset (N: resetSled to the landing): one move home, the arrays hash as booted
//  3 on foot the same, the sled left at the landing untouched; and the walker back
//  4 a rider one chunk past the trigger line by riding still gets the staged move; a jump while a staged move is
//    under way drops it and the window is canonical
//  5 at the land's extent nothing is asked again and again; WIN.hold and WIN.auto = false keep the window still
//  6 both axes at once, and one axis past the line with the other only past the staged trigger
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, sec = n => !ONLY || ONLY.test(String(n));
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
  window.__farChk = () => {
    const G = far.geometry, A = G.attributes, p = A.position.array, nm = A.normal.array, n = (GN - 1) / 2 + 1, r = __rnd(5), w = FOOT.on ? FOOT : P, q = WORLD * 1.6 / 96;
    let bad = 0, nan = 0;
    for (let t = 0; t < 4000; t++) {
      const i = (r() * n) | 0, j = (r() * n) | 0, v = j * n + i, k = j * 2 * GN + i * 2, y = bio[k] === 3 ? Math.min(ground[k], SEA - 1.5) : ground[k] + freshG[k];
      /* a vertex of the shore's two rows is drawn on the coast's own line (coastSnap, ART.md 6d) */
      const sn = i > 1 && j > 1 && i < n - 2 && j < n - 2 && bio[k] !== 1 && coastSnap(i * 2, j * 2, bio[k] === 3, bio), ex = Math.fround(sn ? _csx : gX(i * 2)), ez = Math.fround(sn ? _csz : gZ(j * 2));
      if (p[v * 3] !== ex || p[v * 3 + 2] !== ez || p[v * 3 + 1] !== Math.fround(y)) bad++;
      if (!(nm[v * 3 + 1] > 0)) nan++;
    }
    return { bad, nan, sx: sea.position.x - Math.round(w.x / q) * q, sz: sea.position.z - Math.round(w.z / q) * q, ux: farU.uWO.value.x - WO.x, uz: farU.uWO.value.y - WO.z, ski: SKIRT.ci - Math.round(w.x / SKIRT.S), skj: SKIRT.cj - Math.round(w.z / SKIRT.S) };
  };
  window.__mapsChk = () => {
    const g = mapBg.getContext("2d"), a = g.getImageData(0, 0, MB, MB).data, ct = {};
    for (const k of ["lv", "water", "coast", "lakes", "rh", "rm"]) ct[k] = CT[k];
    buildMapBg(); ctBuild();
    const b = g.getImageData(0, 0, MB, MB).data; let px = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) px++;
    const same = (x, y) => { if (Array.isArray(x)) return x.length === y.length && x.every((v, i) => same(v, y[i])); if (x.length !== y.length) return false; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; };
    let chart = 0; for (const k in ct) if (!same(ct[k], CT[k])) chart++;
    windowCharts();
    return { px, chart };
  };
  // one row a frame, after the game's own frame
  window.__rec = { on: false, fr: [], last: performance.now() };
  if (!window.__recLoop) { window.__recLoop = true; const loop = () => { requestAnimationFrame(loop); const R = window.__rec, now = performance.now(), dt = now - R.last; R.last = now;
    if (!R.on) return;
    CRASH.cool = 1;
    R.fr.push({ dt, n: WIN.n, j: WIN.jumps, s: WIN.staged, job: WIN.job ? WIN.job.phase : "", wx: WO.x, wz: WO.z, dy: P.y - surf(P.x, P.z), gnd: P.gnd ? 1 : 0, fy: FOOT.y - surf(FOOT.x, FOOT.z), px: P.x, pz: P.z, v: Math.hypot(P.vx, P.vz), po: [pox, poz] });
  }; requestAnimationFrame(loop); }
  window.__recStart = () => { const R = window.__rec; R.fr = []; R.base = { n: WIN.n, j: WIN.jumps, s: WIN.staged }; R.on = true; return true; };
  window.__recStop = () => { const R = window.__rec; R.on = false; return { base: R.base, fr: R.fr }; };
  window.__heard = [];
  if (!window.__lis && RG.stream) { window.__lis = true; TLX.api.world.onWindow((w, dx, dz) => __heard.push([w.x, w.z, dx, dz])); }
  // a place on dry land near (x, z): not sea, not a lake, a gentle slope, clear of things (read where the window is)
  window.__dry = (x, z) => { for (let r = 0; r < 600; r += 30) for (let a = 0; a < 6.28; a += 0.7) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!isSea(X, Z) && !isWater(X, Z) && slopeAt(X, Z, 8) < 0.1 && !obNear(X, Z, 30)) return [X, Z]; } return [x, z]; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z], moves: WIN.n, staged: WIN.staged, jumps: WIN.jumps, job: !!WIN.job }))()`;
// put the sled down the way the game's own callers do: y from surf() as it reads now, speeds zero, the patch recentred
const put = (x, z) => ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${x}; P.z = ${z}; P.vx = P.vz = P.vy = 0; P.yr = 0; P.y = surf(P.x, P.z) + 0.3; recenter(P.x, P.z, false); return true; })()`);
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
// bring the window to a chunk by putting the sled down at (x, z) and waiting until it is there with nothing under way
async function bring(x, z, wx, wz) { await put(x, z); for (let t = 0; t < 300; t++) { await sleep(200); const q = await J("({ job: !!WIN.job, wo: [WO.x, WO.z] })"); if (!q.job && q.wo[0] === wx && q.wo[1] === wz) break; }  await sleep(500); }
// after an action inside a recording: wait until a frame has been recorded with the window moved, then a second more
async function moved() { for (let t = 0; t < 600; t++) { await sleep(150); if (await J("__rec.fr.some(f => f.n !== __rec.base.n)")) break; } await sleep(1300); }
// the frames of a recording: the first one in which the window had moved, and the last
const read = R => { const fr = R.fr, B = R.base, i = fr.findIndex(f => f.n !== B.n), end = fr[fr.length - 1]; return { i, at: i < 0 ? null : fr[i], end, moves: end ? end.n - B.n : 0, jumps: end ? end.j - B.j : 0, staged: end ? end.s - B.s : 0, anyJob: fr.some(f => f.job), n: fr.length }; };

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h0 = await J(FP);
  ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
  const seen = [];
  for (const p of [[4050, 0], [-4050, 0], [0, 4050], [3990, -3990]]) {
    await ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${p[0]}; P.z = ${p[1]}; P.vx = P.vz = P.vy = 0; P.y = Math.max(surf(P.x, P.z), 0) + 0.2; return true; })()`);
    await sleep(700);
    seen.push(await J("({ wo: [WO.x, WO.z], job: !!WIN.job, n: WIN.n, j: WIN.jumps })"));
  }
  await ev("P.x = SPAWN.x; P.z = SPAWN.z; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); true");
  const h1 = await J(FP);
  ok(seen.every(s => s.wo[0] === 0 && s.wo[1] === 0 && !s.job && s.n === 0 && s.j === 0), "0 the rider put at each edge of the Nordkinn: no move, no jump, WO stays (0, 0)");
  ok(h1.hg === FPW.hg && h1.hf === FPW.hf && h1.hbio === FPW.hbio && h1.moves === 0 && h1.jumps === 0, "0 and nothing changed (the fingerprint again)");
}

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 4321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; WIN.auto = true; WIN.hold = false; true");
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream && p0.wo[0] === -2048 && p0.wo[1] === 0 && !p0.job && p0.moves === 0 && p0.jumps === 0 && errors.length === 0, `the proving ground boots on the landing's chunk, WO (${p0.wo}), nothing under way, no move yet, no page error` + errs());
const S0 = await ev("__hash()");
const LZ = await J("({ x: RG.landing.x, z: RG.landing.z, sx: SPAWN.x, sz: SPAWN.z, L: windowLim(), ext: RG.extent })");
const EX = LZ.x + 7000, Z0 = Math.round(LZ.z + 300);

// 1: the sled, 7 km east in one step
if (sec(1)) {
  errors.length = 0;
  await ev("P.safe = { x: SPAWN.x, z: SPAWN.z, yaw: SPAWN.yaw }; __heard.length = 0; true");
  const g0 = await J(`({ g: groundAt(${EX}, ${Z0}), b: RG.beyond(${EX}, ${Z0}) })`);
  await ev("__recStart()");
  await put(EX, Z0);
  await moved();
  const fr = await J("__recStop()"), r = read(fr);
  const e = await J("({ canon: __canon(), far: __farChk(), maps: __mapsChk(), wo: [WO.x, WO.z], ms: WIN.ms, g: groundAt(P.x, P.z), b: RG.beyond(P.x, P.z), heard: __heard, want: windowWant(P.x, P.z), po: [pox, poz], crash: CRASH.on })");
  ok(r.i >= 0 && r.i <= 2 && r.moves === 1 && r.jumps === 1 && r.staged === 0 && !r.anyJob && e.wo[0] === 4096 && e.wo[1] === 0, `1 put down 7 km east of the landing (x ${EX.toFixed(0)}): ONE move in the next frame (frame ${r.i} of the recording), three chunks, WO (-2048, 0) -> (${e.wo}), no staged job at any frame (${r.n} frames), ${f1(e.ms)} ms`);
  ok(e.canon.sum === 0, `1 the arrays are the canonical world's at that origin (diff ${e.canon.diff.join("/")})`);
  ok(e.far.bad === 0 && e.far.nan === 0 && e.far.ux === 0 && e.far.uz === 0 && Math.abs(e.far.sx) < 140 && e.far.ski === 0 && e.far.skj === 0, `1 the far terrain is theirs (bad ${e.far.bad}), the shader's origin the window's, the sea's plane and the far line under the rider`);
  ok(e.maps.px === 0 && e.maps.chart === 0, `1 the minimap's relief and the chart are the window's (${e.maps.px} pixel bytes, ${e.maps.chart} tables differ)`);
  ok(e.heard.length === 1 && String(e.heard[0]) === "4096,0,3,0", `1 the tlx files are told once, with the new origin and the three chunks (${JSON.stringify(e.heard)})`);
  ok(Math.abs(g0.g - g0.b) > 2 && Math.abs(e.g - e.b) < 1.5, `1 the ground under the sled is the land's own (${f1(e.g)} m against the land function's ${f1(e.b)}); before the move it read ${f1(g0.g)} there, the window's edge`);
  ok(r.at && r.at.dy > -0.25 && r.at.dy < 0.45 && r.at.v < 0.5, `1 in the frame of the move the sled is on the snow: ${f2(r.at ? r.at.dy : NaN)} m from its top, speed ${f2(r.at ? r.at.v : NaN)} m/s`);
  ok(r.end && Math.abs(r.end.dy) < 0.45 && r.end.gnd === 1 && Math.hypot(r.end.px - EX, r.end.pz - Z0) < 25 && !e.crash && e.want === null, `1 and still there after ${r.n - r.i} frames: ${f2(r.end ? r.end.dy : NaN)} m from the snow's top, on the ground, ${f1(Math.hypot(r.end.px - EX, r.end.pz - Z0))} m from where it was put, nothing more asked`);
  { const want = await J("(() => { const rs = GFX.recStep; return [Math.round(((P.x + HALF) / CELL - PHALF) / rs) * rs, Math.round(((P.z + HALF) / CELL - PHALF) / rs) * rs]; })()");
    ok(Math.abs(e.po[0] - want[0]) <= 64 && Math.abs(e.po[1] - want[1]) <= 64, `1 the snow patch is round the sled (its origin ${e.po}, the sled's cell ${want})`); }
  ok(errors.length === 0, "1 no page error" + errs());
  if (STILLS) { await sleep(300); await shot("s1_put_down_7km_east_the_window_came_at_once"); }
}

// 2: back by the game's own reset
if (sec(2)) {
  errors.length = 0;
  const w0 = await J("[WO.x, WO.z]");
  if (w0[0] !== 4096 || w0[1] !== 0) await bring(EX, Z0, 4096, 0);
  await ev("P.safe = { x: SPAWN.x, z: SPAWN.z, yaw: SPAWN.yaw }; __heard.length = 0; __recStart()");
  await ev("resetSled(); true");
  await moved();
  const fr = await J("__recStop()"), r = read(fr);
  const e = await J("({ wo: [WO.x, WO.z], hash: __hash(), far: __farChk(), ms: WIN.ms, d: Math.hypot(P.x - SPAWN.x, P.z - SPAWN.z), heard: __heard })");
  ok(r.i >= 0 && r.i <= 2 && r.moves === 1 && r.jumps === 1 && r.staged === 0 && !r.anyJob && e.wo[0] === -2048 && e.wo[1] === 0, `2 the reset (the last safe place: the landing) from 7 km east: one move home in the next frame, WO (${e.wo}), no staged job, ${f1(e.ms)} ms`);
  ok(e.hash === S0 && e.far.bad === 0 && e.far.ux === 0 && e.heard.length === 1, "2 home, the six arrays hash as booted, the far terrain theirs, told once");
  ok(r.at && r.at.dy > -0.25 && r.at.dy < 0.6 && r.end.gnd === 1 && Math.abs(r.end.dy) < 0.45 && e.d < 25, `2 the sled is on the snow at the landing in that frame (${f2(r.at ? r.at.dy : NaN)} m) and after (${f2(r.end.dy)} m, ${f1(e.d)} m from the spot)`);
  ok(errors.length === 0, "2 no page error" + errs());
  if (STILLS) { await sleep(300); await shot("s2_reset_home_to_the_landing"); }
}

// 3: on foot
if (sec(3)) {
  errors.length = 0;
  const w0 = await J("[WO.x, WO.z]");
  if (w0[0] !== -2048 || w0[1] !== 0) await bring(LZ.sx, LZ.sz, -2048, 0);
  await put(LZ.sx, LZ.sz); await sleep(900);
  const py0 = await J("P.y");
  await ev("__recStart()");
  await ev(`(() => { FOOT.on = true; FOOT.x = ${EX + 40}; FOOT.z = ${Z0 + 30}; FOOT.y = surf(FOOT.x, FOOT.z); return true; })()`);
  await moved();
  const fr = await J("__recStop()"), r = read(fr);
  const e = await J("({ wo: [WO.x, WO.z], canon: __canon(), far: __farChk(), py: P.y, px: P.x, g: groundAt(FOOT.x, FOOT.z), b: RG.beyond(FOOT.x, FOOT.z), foot: FOOT.on })");
  ok(r.i >= 0 && r.i <= 2 && r.moves === 1 && r.jumps === 1 && r.staged === 0 && !r.anyJob && e.wo[0] === 4096, `3 the walker put down 7 km east (the sled left at the landing): one move in the next frame, WO (${e.wo}), no staged job`);
  ok(r.at && Math.abs(r.at.fy) < 0.3 && Math.abs(r.end.fy) < 0.3 && e.foot && Math.abs(e.g - e.b) < 1.5, `3 the walker stands on the snow in that frame (${f2(r.at ? r.at.fy : NaN)} m) and after (${f2(r.end.fy)} m), on the land's own ground`);
  ok(e.canon.sum === 0 && e.far.bad === 0 && e.far.ski === 0 && Math.abs(e.far.sx) < 140, `3 canonical (diff ${e.canon.sum}), the far terrain theirs, the far line and the sea's plane under the walker`);
  ok(Math.abs(e.px - LZ.sx) < 0.05 && Math.abs(e.py - py0) < 0.05, `3 the sled left behind is not moved (x ${f1(LZ.sx)} -> ${f1(e.px)}, y ${f1(py0)} -> ${f1(e.py)}; 16.3b3b: a record at its place, x16_left has the rest)`);
  // the walker back beside the sled
  await ev("__recStart()");
  await ev(`(() => { FOOT.x = SPAWN.x + 3; FOOT.z = SPAWN.z + 3; FOOT.y = surf(FOOT.x, FOOT.z); return true; })()`);
  await moved();
  const fr2 = await J("__recStop()"), r2 = read(fr2);
  const e2 = await J("({ wo: [WO.x, WO.z], hash: __hash(), dy: P.y - surf(P.x, P.z) })");
  ok(r2.moves === 1 && r2.jumps === 1 && e2.wo[0] === -2048 && e2.hash === S0 && Math.abs(r2.end.fy) < 0.3 && Math.abs(e2.dy) < 0.6, `3 the walker back at the landing: one move home, hashed as booted, the walker on the snow (${f2(r2.end.fy)} m) and the sled on it where it stands (${f2(e2.dy)} m)`);
  await ev("FOOT.on = false; true");
  await bring(LZ.sx, LZ.sz, -2048, 0);
  ok(errors.length === 0, "3 no page error" + errs());
}

// 4: riding still gets the staged move; a jump drops one under way
if (sec(4)) {
  errors.length = 0;
  const w0 = await J("[WO.x, WO.z]");
  if (w0[0] !== -2048 || w0[1] !== 0) await bring(LZ.sx, LZ.sz, -2048, 0);
  const a0 = await J("({ n: WIN.n, j: WIN.jumps, s: WIN.staged })");
  // one chunk past the trigger line less 100 m: as far as a rider can be before the jump's line
  await put(-2048 + 1536 + 2048 - 100, Z0);
  let c = null; for (let t = 0; t < 40; t++) { await sleep(100); c = await J("({ job: WIN.job ? WIN.job.phase : null, d: WIN.job ? [WIN.job.dcx, WIN.job.dcz] : null, j: WIN.jumps, n: WIN.n })"); if (c.job) break; }
  ok(c.job && c.d[0] === 1 && c.j === a0.j && c.n === a0.n, `4 a rider 100 m short of the jump's line (1948 m past the trigger) gets the staged move, not a jump (phase ${c.job})`);
  let ph = null; for (let t = 0; t < 100; t++) { await sleep(80); ph = await ev("WIN.job ? WIN.job.phase : ''"); if (ph === "stage") break; }
  await sleep(200);
  // put down far away mid-stage
  await ev("__recStart()");
  await put(EX, Z0);
  await moved();
  const fr = await J("__recStop()"), r = read(fr);
  const e = await J("({ wo: [WO.x, WO.z], canon: __canon(), far: __farChk(), gen: GEN.ground === ground && GEN.landG === landG, job: !!WIN.job, s: WIN.staged })");
  ok(ph === "stage" && r.moves === 1 && r.jumps === 1 && e.s === a0.s && !e.job && fr.fr.slice(r.i).every(f => !f.job), `4 put down 7 km east while that move is mid-stage: the jump drops it (no staged commit: ${e.s - a0.s}), one move, nothing under way after`);
  ok(e.wo[0] === 4096 && e.canon.sum === 0 && e.far.bad === 0 && e.gen && Math.abs(r.end.dy) < 0.45, `4 and the window is canonical at (${e.wo}) (diff ${e.canon.sum}), the game reads its own arrays, the sled on the snow (${f2(r.end.dy)} m)`);
  // and from there the staged move still works: west over the line under a puppet
  const b0 = await J("({ n: WIN.n, j: WIN.jumps, s: WIN.staged })");
  await put(4096 - 1536 - 60, Z0);
  let d = null; for (let t = 0; t < 400; t++) { await sleep(200); d = await J("({ job: !!WIN.job, wo: [WO.x, WO.z], n: WIN.n, j: WIN.jumps, s: WIN.staged, last: WIN.last && { failed: WIN.last.failed, frames: WIN.last.frames } })"); if (!d.job && d.n > b0.n) break; }
  ok(d.wo[0] === 2048 && d.s === b0.s + 1 && d.j === b0.j && d.last && !d.last.failed, `4 a staged move after a jump: 60 m past the west line, a chunk west in ${d.last && d.last.frames} frames (WO ${d.wo}), no jump`);
  ok(errors.length === 0, "4 no page error" + errs());
}

// 5: the extent, and the switches
if (sec(5)) {
  errors.length = 0;
  await ev("EDGE.off = true; true");   /* the edge of the land (16.4a) would turn a rider put 30 m from it back: this section measures the window (x16_edge.mjs has the edge) */
  await bring(EX, Z0, 4096, 0);
  const a = await J("({ n: WIN.n, j: WIN.jumps, wo: [WO.x, WO.z] })");
  // 90 m inside the land's east edge, and its north-east corner: past the jump's line on the window, nowhere for it to go
  const seen = [];
  for (const p of [[LZ.ext - 90, Z0], [LZ.ext - 90, -(LZ.ext - 90)], [LZ.ext + 300, Z0]]) {
    const at = await J(`__dry(${p[0]}, ${p[1]})`);
    await put(at[0], at[1]);
    await sleep(1200);
    seen.push(await J("({ n: WIN.n, j: WIN.jumps, wo: [WO.x, WO.z], job: !!WIN.job, x: P.x, z: P.z })"));
  }
  ok(a.wo[0] === 4096 && seen[0].n === a.n && seen[0].j === a.j && !seen[0].job && seen[0].wo[0] === 4096, `5 at the land's east edge (x ${f1(seen[0].x)}, ${f1(seen[0].x - 4096)} m from the window's middle) for a second: nothing is asked, no move, no jump (WIN.n ${a.n} -> ${seen[0].n})`);
  ok(seen[1].n === a.n + 1 && seen[1].j === a.j + 1 && seen[1].wo[0] === 4096 && seen[1].wo[1] === -4096 && !seen[1].job, `5 put in the land's north-east corner: one jump to the corner's chunk, WO (${seen[1].wo}), and then nothing more (WIN.n ${seen[1].n})`);
  ok(seen[2].n === seen[1].n + 1 && seen[2].wo[0] === 4096 && seen[2].wo[1] === 0 && !seen[2].job, `5 put 300 m past the land's edge: the window comes as near as the extent lets it, WO (${seen[2].wo}), once (WIN.n ${seen[2].n})`);
  await sleep(1000);
  const b = await J("({ n: WIN.n, j: WIN.jumps })");
  ok(b.n === seen[2].n && b.j === seen[2].j, "5 and a second later still nothing more");
  // the switches: a rider inside the window but 3.9 km from its middle (past the jump's line)
  const sw = await J(`__dry(${4096 - 3900}, ${Z0})`);
  await ev("WIN.hold = true; true"); await put(sw[0], sw[1]); await sleep(900);
  const h = await J("({ n: WIN.n, j: WIN.jumps, wo: [WO.x, WO.z], job: !!WIN.job })");
  await ev("WIN.hold = false; WIN.auto = false; true"); await sleep(900);
  const u = await J("({ n: WIN.n, j: WIN.jumps, wo: [WO.x, WO.z], job: !!WIN.job, x: P.x })");
  ok(h.n === b.n && !h.job && u.n === b.n && !u.job && u.wo[0] === 4096 && Math.abs(u.x - sw[0]) < 30, `5 held (WIN.hold) and with the trigger off (WIN.auto = false) a rider ${f1(4096 - u.x)} m from the window's middle gets no move`);
  await ev("WIN.auto = true; true"); await sleep(900);
  const v = await J("({ n: WIN.n, j: WIN.jumps, wo: [WO.x, WO.z], canon: __canon(), dy: P.y - surf(P.x, P.z) })");
  ok(v.n === b.n + 1 && v.j === b.j + 1 && v.wo[0] === 0 && v.wo[1] === 0 && v.canon.sum === 0 && Math.abs(v.dy) < 0.6, `5 the trigger back on: one jump to the rider's chunk, WO (${v.wo}), canonical, the sled on the snow (${f2(v.dy)} m)`);
  await ev("EDGE.off = false; true");
  await bring(LZ.sx, LZ.sz, -2048, 0);
  // for scale on this machine at this moment: what windowMove costs for one chunk and for three
  const T = await J("(() => { WIN.auto = false; const a = windowMove(1, 0).ms, b = windowMove(-1, 0).ms, c = windowMove(3, 0).ms, d = windowMove(-3, 0).ms; WIN.auto = true; return { a, b, c, d, hash: __hash() }; })()");
  ok(T.hash === S0, "5 home again the six arrays hash as booted");
  console.log(`     for scale, windowMove in one call here and now: one chunk ${T.a.toFixed(0)} / ${T.b.toFixed(0)} ms, three chunks ${T.c.toFixed(0)} / ${T.d.toFixed(0)} ms (headless, the machine shared)`);
  ok(errors.length === 0, "5 no page error" + errs());
}

// 6: both axes, and one axis only
if (sec(6)) {
  errors.length = 0;
  const w0 = await J("[WO.x, WO.z]");
  if (w0[0] !== -2048 || w0[1] !== 0) await bring(LZ.sx, LZ.sz, -2048, 0);
  const a = await J("({ n: WIN.n, j: WIN.jumps, s: WIN.staged })");
  const at = await J("__dry(2100, 4000)");
  await ev("__recStart()");
  await put(at[0], at[1]);
  await moved();
  const r = read(await J("__recStop()"));
  const e = await J("({ wo: [WO.x, WO.z], canon: __canon(), far: __farChk(), want: windowWant(P.x, P.z) })");
  ok(r.moves === 1 && r.jumps === 1 && e.wo[0] === 2048 && e.wo[1] === 4096 && e.canon.sum === 0 && e.far.bad === 0 && e.want === null, `6 put down two chunks east and two south at once (${f1(at[0])}, ${f1(at[1])}): one move on both axes, WO (${e.wo}), canonical (diff ${e.canon.sum}), nothing asked after`);
  // from (2048, 4096): past the jump's line on x only, z just past the staged trigger: the jump moves x, the staged move then brings z
  const b = await J("({ n: WIN.n, j: WIN.jumps, s: WIN.staged })");
  const at2 = await J(`__dry(${2048 - 3800}, ${4096 - 1536 - 150})`);
  await put(at2[0], at2[1]);
  await sleep(700);
  const m = await J("({ n: WIN.n, j: WIN.jumps, wo: [WO.x, WO.z], job: WIN.job ? [WIN.job.dcx, WIN.job.dcz] : null })");
  ok(m.j === b.j + 1 && m.wo[0] === -2048 && m.wo[1] === 4096, `6 past the jump's line on x only (z ${f1(4096 - at2[1])} m off the middle): the jump moves x alone, WO (${m.wo})`);
  let d = null; for (let t = 0; t < 400; t++) { await sleep(200); d = await J("({ job: !!WIN.job, wo: [WO.x, WO.z], j: WIN.jumps, s: WIN.staged, canon: WIN.job ? null : __canon() })"); if (!d.job && d.s > b.s) break; }
  ok(d.wo[0] === -2048 && d.wo[1] === 2048 && d.j === b.j + 1 && d.s === b.s + 1 && d.canon && d.canon.sum === 0, `6 and the staged move brings z a chunk after it: WO (${d.wo}), canonical`);
  await bring(LZ.sx, LZ.sz, -2048, 0);
  const hm = await J("({ wo: [WO.x, WO.z], hash: __hash() })");
  ok(hm.wo[0] === -2048 && hm.wo[1] === 0 && hm.hash === S0, "6 home again the six arrays hash as booted");
  ok(errors.length === 0, "6 no page error" + errs());
}

await sleep(400);
ok(errors.length === 0, "the whole run: no page error" + errs());
await done(fails ? 1 : 0);
