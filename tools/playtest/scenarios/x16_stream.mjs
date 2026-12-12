// Expansion 16.3b2b1: the trigger in play and the staged move. In a streamed land (the proving ground) the loaded
// square follows the rider: more than 1536 m from its middle on an axis starts a move of one 2048 m chunk that way,
// and the move is done over many frames (a spare set of the arrays generated a few ms a frame, the far terrain's
// attributes staged with them, one commit frame, the minimap and the chart in the frames after) instead of one call
// of half a second. The Nordkinn's window never moves.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_stream.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0 and the boot always run).
//  0 at home: the fingerprint; the rider stood at each edge of the Nordkinn for a second: no move starts, WO (0, 0)
//  1 the proving ground: nothing is under way at the landing; WIN.hold and WIN.auto = false each keep the window
//    still with the rider past the line; on foot past the line a move starts (the trigger reads the walker)
//  2 ridden: the sled under its own power over the line: a move starts, the sled stays on the snow through the
//    stage and the commit, the ground under it does not step; what the move cost, frame by frame
//  3 the long way: a puppet at 200 km/h east from the landing to 7.5 km out: three moves, the land's limit; across
//    each: the ground at 200 points both windows hold is the same, no step under the sled, the window inside the
//    extent, the arrays canonical, the far terrain theirs with three's own normals and sphere, no long frame; and
//    back west: three moves; home again the arrays hash as booted and 200 points read as they did
//  4 who is told: a listener hears every staged move; the boat kind's sea is filled again (the jetty's end on it)
//  5 a hand windowMove while a staged move is under way drops it and the window is canonical
//  6 a second boot: the same 200 points read the same
import { boot, reload, ev, raw, sleep, shot, done, down, up, errors } from "../lib.mjs";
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
  // the staged far terrain against three's own: every attribute refilled in one go, the normals and the sphere computed by three
  window.__farThree = () => {
    const G = far.geometry, A = G.attributes, keep = {}, o = { worst: 0, attr: 0 };
    for (const k of ["position", "color", "aMelt", "aMeltT", "normal"]) keep[k] = A[k].array.slice();
    const c0 = G.boundingSphere.center.clone(), r0 = G.boundingSphere.radius;
    farFill(A.position.array, A.color.array, A.aMelt.array, A.aMeltT.array); G.computeVertexNormals(); G.computeBoundingSphere();
    for (const k of ["position", "color", "aMelt", "aMeltT"]) { const a = A[k].array, b = keep[k]; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) o.attr++; }
    { const a = A.normal.array, b = keep.normal; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (!(d <= o.worst)) o.worst = d; } }
    o.dc = G.boundingSphere.center.distanceTo(c0); o.dr = Math.abs(G.boundingSphere.radius - r0); o.r = r0;
    for (const k in keep) { A[k].array.set(keep[k]); A[k].needsUpdate = true; }
    G.boundingSphere.center.copy(c0); G.boundingSphere.radius = r0;
    return o;
  };
  // the staged minimap relief and chart against the ones built in one go from the window's arrays
  window.__mapsChk = () => {
    const g = mapBg.getContext("2d"), a = g.getImageData(0, 0, MB, MB).data, ct = {};
    for (const k of ["lv", "water", "coast", "lakes", "rh", "rm"]) ct[k] = CT[k];
    buildMapBg(); ctBuild();
    const b = g.getImageData(0, 0, MB, MB).data; let px = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) px++;
    const same = (x, y) => { if (Array.isArray(x)) return x.length === y.length && x.every((v, i) => same(v, y[i])); if (x.length !== y.length) return false; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; };
    let chart = 0; for (const k in ct) if (!same(ct[k], CT[k])) chart++;
    windowCharts();
    return { px, chart, segs: CT.lv.reduce((s, v) => s + v.length / 4, 0), coast: CT.coast.length / 4 };
  };
  window.__inExt = () => Math.abs(WO.x) + HALF <= RG.extent && Math.abs(WO.z) + HALF <= RG.extent;
  // 200 seeded points in the rectangle (x0..x1, z0..z1): ground, snow, biome
  window.__pts = (x0, x1, z0, z1) => { const r = __rnd(77), o = []; for (let i = 0; i < 200; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); o.push([groundAt(x, z), sampleG(freshG, x, z), bioAt(x, z)]); } return o; };
  window.__ptsDiff = (a, b) => { let w = 0; for (let i = 0; i < a.length; i++) { w = Math.max(w, Math.abs(a[i][0] - b[i][0]), Math.abs(a[i][1] - b[i][1])); if (a[i][2] !== b[i][2]) w = 1e9; } return w; };
  // one row a frame, after the game's own frame: [ms since the last, the staged move's phase, WO.x, WO.z, on the ground]; the puppet; the ground under the last frame's place read again
  window.__rec = { on: false, fr: [], last: performance.now(), px: null, pz: 0, pg: 0, step: 0, out: 0, v: 0, dir: 1, z: 0, rt: 0 };
  // the main thread's ms inside renderer.render each frame (a moved window's far terrain is uploaded there)
  if (!renderer.__timed) { renderer.__timed = true; const o = renderer.render.bind(renderer); renderer.render = (a, b) => { const t = performance.now(); o(a, b); window.__rec.rt += performance.now() - t; }; }
  if (!window.__recLoop) { window.__recLoop = true; const loop = () => { requestAnimationFrame(loop); const R = window.__rec, now = performance.now(), dt = now - R.last; R.last = now;
    if (!R.on) { R.px = null; return; }
    if (R.v) { CRASH.cool = 1; const d = Math.min(0.05, dt / 1000); P.x += R.v * R.dir * d; P.z = R.z; P.y = surf(P.x, P.z) + 0.05; P.vx = R.v * R.dir; P.vz = 0; P.vy = 0; P.yaw = R.dir > 0 ? Math.PI / 2 : -Math.PI / 2; P.pitch = P.roll = 0; }
    if (R.px !== null) { const g = groundAt(R.px, R.pz); if (!(Math.abs(g - R.pg) <= R.step)) R.step = Math.abs(g - R.pg); }
    R.px = P.x; R.pz = P.z; R.pg = groundAt(P.x, P.z);
    if (!__inExt()) R.out++;
    R.fr.push([dt, WIN.job ? WIN.job.phase : "", WO.x, WO.z, P.gnd ? 1 : 0, P.y - surf(P.x, P.z), R.rt]); R.rt = 0;
  }; requestAnimationFrame(loop); }
  window.__recStart = (v, dir, z) => { const R = window.__rec; R.fr = []; R.step = 0; R.out = 0; R.px = null; R.v = v || 0; R.dir = dir || 1; R.z = z || 0; R.on = true; return true; };
  window.__recStop = () => { const R = window.__rec; R.on = false; if (R.v) { P.vx = P.vz = 0; } R.v = 0;
    const q = (a, p) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
    const F = R.fr, base = [], job = [], rend = []; let commit = 0, tail = 0, air = 0, airMax = 0, lift = 0, crend = 0;
    for (let i = 1; i < F.length; i++) { const f = F[i], moved = f[2] !== F[i - 1][2] || f[3] !== F[i - 1][3];
      if (moved) { commit = Math.max(f[0], F[i + 1] ? F[i + 1][0] : 0); crend = Math.max(f[6], F[i + 1] ? F[i + 1][6] : 0); tail = 4; }
      else { rend.push(f[6]); if (f[1] || tail > 0) { job.push(f[0]); tail--; } else if (!job.length && !commit) base.push(f[0]); }
      if (f[4]) air = 0; else { air++; if (air > airMax) airMax = air; } if (Math.abs(f[5]) > lift) lift = Math.abs(f[5]); }
    return { n: F.length, base: { n: base.length, p10: q(base, 0.1), p50: q(base, 0.5), p90: q(base, 0.9), max: q(base, 1) }, job: { n: job.length, p10: q(job, 0.1), p50: q(job, 0.5), p90: q(job, 0.9), max: q(job, 1) }, commit, crend, rend: { p50: q(rend, 0.5), p90: q(rend, 0.9) }, step: R.step, out: R.out, airMax, lift };
  };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z], moves: WIN.n, staged: WIN.staged, job: !!WIN.job }))()`;
const place = (x, z, yaw) => ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${x}; P.z = ${z}; P.yaw = ${yaw}; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); return true; })()`);
const f1 = v => v.toFixed(1);
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
// a staged move's steps: frames, ms in all, the longest slice
const stepsLine = L => "steps (frames / ms / longest): " + Object.entries(L.steps || {}).map(([k, v]) => `${k} ${v[0]}/${v[1].toFixed(0)}/${f1(v[2])}`).join(", ");

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h0 = await J(FP);
  ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
  const seen = [];
  for (const p of [[3990, 0], [-3990, 0], [0, 3990], [0, -3990]]) {
    await ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${p[0]}; P.z = ${p[1]}; P.vx = P.vz = P.vy = 0; P.y = Math.max(surf(P.x, P.z), 0) + 0.2; return true; })()`);
    await sleep(900);
    seen.push(await J("({ wo: [WO.x, WO.z], job: !!WIN.job, n: WIN.n, s: WIN.staged, sp: !!WIN.sp })"));
  }
  await ev("P.x = SPAWN.x; P.z = SPAWN.z; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); true");
  const h1 = await J(FP);
  ok(seen.every(s => s.wo[0] === 0 && s.wo[1] === 0 && !s.job && s.n === 0 && s.s === 0 && !s.sp), "0 the rider stood a second at each edge of the Nordkinn: no move starts, no spare array is made, WO stays (0, 0)");
  ok(h1.hg === FPW.hg && h1.hf === FPW.hf && h1.hbio === FPW.hbio && h1.moves === 0, "0 and nothing changed (the fingerprint again)");
}

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 4321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; true");
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream && p0.wo[0] === -2048 && p0.wo[1] === 0 && !p0.job && p0.staged === 0 && errors.length === 0, `the proving ground boots on the landing's chunk, WO (${p0.wo}), nothing under way, no page error` + errs());
const S0 = await ev("__hash()");
const LZ = await J("({ x: RG.landing.x, z: RG.landing.z })"), Z0 = Math.round(LZ.z + 300);
await ev(`window.__home = __pts(WO.x - HALF + 1300, WO.x + HALF - 50, WO.z - HALF + 50, WO.z + HALF - 50); true`);
const HOME = await J("__home");

// 1: the switches, and the walker
if (sec(1)) {
  await ev("WIN.hold = true; true"); await place(-2048 + 1536 + 60, Z0, Math.PI / 2); await sleep(900);
  const a = await J("({ job: !!WIN.job, wo: [WO.x, WO.z], want: windowWant(P.x, P.z) })");
  await ev("WIN.hold = false; WIN.auto = false; true"); await sleep(900);
  const b = await J("({ job: !!WIN.job, wo: [WO.x, WO.z], want: windowWant(P.x, P.z) })");
  ok(!a.job && a.want === null && a.wo[0] === -2048, "1 held (WIN.hold), a rider 60 m past the line starts nothing");
  ok(!b.job && b.want && b.want[0] === 1 && b.wo[0] === -2048, "1 with the trigger off (WIN.auto = false) the question is answered and nothing starts");
  // the walker past the line, the sled back at the landing
  await ev(`(() => { P.x = RG.landing.x + 30; P.z = RG.landing.z + 40; P.y = surf(P.x, P.z) + 0.2; FOOT.on = true; FOOT.x = ${-2048 + 1536 + 60}; FOOT.z = ${Z0}; FOOT.y = surf(FOOT.x, FOOT.z); WIN.auto = true; return true; })()`);
  let c = null; for (let t = 0; t < 40; t++) { await sleep(100); c = await J("({ job: WIN.job ? WIN.job.phase : null, d: WIN.job ? [WIN.job.dcx, WIN.job.dcz] : null, sledWant: windowWant(P.x, P.z) })"); if (c.job) break; }
  ok(c.job && c.d[0] === 1 && c.d[1] === 0 && c.sledWant === null, `1 on foot 60 m past the line (the sled left at the landing) a move east starts: the trigger reads the walker (phase ${c.job})`);
  let d = null; for (let t = 0; t < 400; t++) { await sleep(200); d = await J("({ job: !!WIN.job, wo: [WO.x, WO.z], last: WIN.last, fy: FOOT.y - surf(FOOT.x, FOOT.z) })"); if (!d.job) break; }
  ok(!d.job && d.wo[0] === 0 && d.last && !d.last.failed && d.last.far, `1 and it finishes: WO (${d.wo}) after ${d.last && d.last.frames} frames`);
  // back: the walker to the landing, the window follows it home
  await ev(`(() => { FOOT.x = RG.landing.x + 20; FOOT.z = RG.landing.z + 30; FOOT.y = surf(FOOT.x, FOOT.z); return true; })()`);
  for (let t = 0; t < 400; t++) { await sleep(200); d = await J("({ job: !!WIN.job, wo: [WO.x, WO.z], hash: __hash() })"); if (!d.job && d.wo[0] === -2048) break; }
  ok(d.wo[0] === -2048 && d.hash === S0, "1 the walker back at the landing: the window follows it home, and the six arrays hash as booted");
  await ev("FOOT.on = false; true");
}

// 2: ridden under its own power over the line
if (sec(2)) {
  errors.length = 0;
  await ev("WIN.auto = true; true");
  await place(-2048 + 1536 - 170, Z0, Math.PI / 2); await sleep(1500);
  if (STILLS) await shot("s1_before_the_move_window_at_the_landing");
  await ev("__recStart(0, 1, 0)");
  await down("KeyW");
  let q = null, began = false;
  for (let t = 0; t < 600; t++) { await sleep(150); q = await J("({ job: WIN.job ? WIN.job.phase : null, staged: WIN.staged, x: P.x, wo: WO.x, crash: CRASH.on, foot: FOOT.on, n: __rec.fr.length })"); if (q.job) began = true; if ((began && !q.job) || q.crash || q.n > 6000) break; }
  await sleep(700);
  await up("KeyW");
  const s = await J("__recStop()"), L = await J("WIN.last"), e = await J("({ canon: __canon(), far: __farChk(), three: __farThree(), maps: __mapsChk(), wo: [WO.x, WO.z], x: P.x, dy: P.y - surf(P.x, P.z), crash: CRASH.on })");
  ok(began && e.wo[0] === 0 && e.wo[1] === 0 && L && !L.failed, `2 ridden east over the line the window moves a chunk east under the sled (WO ${e.wo}), no page error` + errs());
  ok(!e.crash && s.airMax <= 3 && s.lift < 0.9 && s.step < 1e-6, `2 the sled is on the snow all through (off the ground ${s.airMax} frames at most, never over ${s.lift.toFixed(2)} m from the snow's top), the ground under it does not step (${s.step.toExponential(1)} m)`);
  ok(e.canon.sum === 0 && e.far.bad === 0 && e.far.nan === 0 && Math.abs(e.far.sx) < 140 && e.far.ux === 0, `2 the arrays are the canonical world's (diff ${e.canon.diff.join("/")}), the far terrain and the shader's origin theirs, the sea's plane under the rider`);
  ok(e.three.attr === 0 && e.three.worst < 1e-5 && e.three.dc < 0.01 && e.three.dr < 0.01, `2 the staged far terrain is three's own: 0 attribute values differ (${e.three.attr}), normals within ${e.three.worst.toExponential(1)}, the sphere within ${e.three.dc.toFixed(4)} / ${e.three.dr.toFixed(4)} m (radius ${e.three.r.toFixed(0)})`);
  ok(e.maps.px === 0 && e.maps.chart === 0 && e.maps.segs > 1000, `2 the staged minimap relief and chart are the ones built in one go: ${e.maps.px} pixel bytes differ, ${e.maps.chart} of the chart's six tables (${e.maps.segs} contour segments, ${e.maps.coast} of coast)`);
  console.log(`     the move: ${L.frames} frames, ${L.wall.toFixed(0)} ms from the trigger to the last frame, ${L.ms.toFixed(0)} ms of slices (longest ${f1(L.max)} ms), the commit's own work ${f1(L.commit)} ms, ${L.nodes} nodes`);
  console.log(`     frames (ms): before p10 ${f1(s.base.p10)} p50 ${f1(s.base.p50)} p90 ${f1(s.base.p90)} max ${f1(s.base.max)} (${s.base.n}); during p10 ${f1(s.job.p10)} p50 ${f1(s.job.p50)} p90 ${f1(s.job.p90)} max ${f1(s.job.max)} (${s.job.n}); the commit's frame ${f1(s.commit)}`);
  console.log("     " + stepsLine(L));
  console.log(`     in renderer.render (ms a frame): p50 ${f1(s.rend.p50)} p90 ${f1(s.rend.p90)}; the commit's frame and the one after ${f1(s.crend)} (the far terrain's 55 MB go to the GPU there)`);
  timing("2", [{ L, s }]);
  if (STILLS) { await sleep(300); await shot("s2_after_the_move_a_chunk_east"); }
}

// What a staged move may cost. Its own work is measured in the page and asserted always:
// (a) the slices keep to the budget: the median slice within 2 ms of WIN.budget and nine in ten within 8 (a slice the
//     system took the processor from is not the move's doing; the longest is printed);
// (b) the commit's own work under 40 ms.
// The frame times are the whole machine's, and this one is shared with a dozen other headless browsers: a frame of
// the plain ride before a move is itself 30-280 ms at times, and headless frames come in steps of 16.7 ms. So (c) and
// (d) are judged only for a move whose ride just before it had no frame over 120 ms itself, and printed for the rest:
// (c) no frame of the move over 120 ms that is the move's doing (the commit's frame or the one after it, where the far
//     terrain goes to the GPU; or any frame when one of its slices ran over 12 ms);
// (d) the median frame during the move within 17 ms (one step) of the median before it.
function timing(tag, T) {
  const sl = T.flatMap(t => t.L.slices), s50 = pct(sl, 0.5), s90 = pct(sl, 0.9), smax = Math.max(...sl), cm = Math.max(...T.map(t => t.L.commit));
  ok(s50 <= 6 && s90 <= 12, `${tag} the slices keep to the 4 ms budget: median ${f1(s50)} ms, nine in ten under ${f1(s90)} ms (${sl.length} slices, the longest ${f1(smax)} ms)`);
  ok(cm < 40, `${tag} the commit's own work is ${f1(cm)} ms at most (the arrays copied over, the far terrain's arrays swapped, the rasters shifted, the minimap and chart put in)`);
  const quiet = T.filter(t => t.s.base.n >= 20 && t.s.base.max < 120), row = t => `${f1(Math.max(t.s.job.max, t.s.commit))} longest / ${f1(t.s.job.p50)} median, the commit's ${f1(t.s.commit)} with ${f1(t.s.crend)} in the renderer (before: ${f1(t.s.base.max)} / ${f1(t.s.base.p50)})`;
  console.log(`     ${tag} frames of each move, ms: ${T.map(row).join("; ")}`);
  if (!quiet.length) { console.log(`     ${tag} frame times NOT JUDGED: the ride before every move had frames over 120 ms itself (the machine is loaded); the move's own work is asserted above`); return; }
  ok(quiet.every(t => t.s.commit < 120 && (t.s.job.max < 120 || Math.max(...t.L.slices) < 12)), `${tag} no frame over 120 ms is a move's doing (${quiet.length} of ${T.length} moves had a quiet enough ride before them to judge by)`);
  ok(quiet.every(t => t.s.job.p50 - t.s.base.p50 < 17), `${tag} the median frame during a move is within one 16.7 ms step of the median before it (${quiet.length} of ${T.length} judged)`);
}

// 3: the long way, a puppet at 200 km/h
const tour = [];
async function cross(dir, n) {
  const w0 = await J("[WO.x, WO.z]"), line = w0[0] + dir * 1536;
  await place(line - dir * 200, Z0, dir > 0 ? Math.PI / 2 : -Math.PI / 2); await sleep(900);
  const pre = await J("({ job: !!WIN.job, wo: [WO.x, WO.z] })");
  // the rectangle both windows hold
  const x0 = w0[0] - 4096 + (dir > 0 ? 2048 : 0) + 30, x1 = w0[0] + 4096 - (dir < 0 ? 2048 : 0) - 30;
  await ev(`window.__p0 = __pts(${x0}, ${x1}, ${w0[1] - 4066}, ${w0[1] + 4066}); true`);
  await ev(`__recStart(55.6, ${dir}, ${Z0})`);
  let q = null, began = false;
  for (let t = 0; t < 500; t++) { await sleep(150); q = await J("({ job: WIN.job ? WIN.job.phase : null, wo: WO.x, x: P.x })"); if (q.job) began = true; if (began && !q.job) break; }
  await sleep(400);
  const s = await J("__recStop()"), L = await J("WIN.last");
  const e = await J(`({ pts: __ptsDiff(__p0, __pts(${x0}, ${x1}, ${w0[1] - 4066}, ${w0[1] + 4066})), canon: __canon(), far: __farChk(), three: __farThree(), maps: __mapsChk(), wo: [WO.x, WO.z], x: P.x, want: windowWant(P.x, P.z), inExt: __inExt() })`);
  const good = !pre.job && began && e.wo[0] === w0[0] + dir * 2048 && e.wo[1] === w0[1] && L && !L.failed && L.far && e.pts < 1e-6 && s.step < 1e-6 && s.out === 0 && e.inExt && e.canon.sum === 0 && e.far.bad === 0 && e.far.nan === 0 && e.three.attr === 0 && e.three.worst < 1e-5 && e.maps.px === 0 && e.maps.chart === 0 && e.want === null;
  tour.push({ dir, L, s, e });
  if (L) console.log("     " + stepsLine(L));
  ok(good, `3 move ${n} (${dir > 0 ? "east" : "west"}): WO ${w0[0]} -> ${e.wo[0]}, 200 shared points the same (${e.pts.toExponential(1)}), no step under the sled (${s.step.toExponential(1)} m), canonical (diff ${e.canon.sum}), far terrain theirs (bad ${e.far.bad}, attr ${e.three.attr}, normals ${e.three.worst.toExponential(1)}), minimap and chart the one-go ones (${e.maps.px} / ${e.maps.chart}), nothing asked after; ${L && L.frames} frames, ${L && L.wall.toFixed(0)} ms, longest slice ${L && f1(L.max)}, frames p50 ${f1(s.job.p50)} max ${f1(Math.max(s.job.max, s.commit))} ms (before: p50 ${f1(s.base.p50)})`);
  return e;
}
if (sec(3)) {
  errors.length = 0;
  await ev("WIN.auto = true; true");
  const at = await J("[WO.x, WO.z]");
  if (at[0] !== -2048) ok(true, `3 (the tour starts from WO ${at}: section 2 left the window a chunk east)`);
  let n = 0, e = null;
  for (let w = at[0]; w < 4096; w += 2048) e = await cross(1, ++n);
  ok(e && e.wo[0] === 4096, `3 east: the window is at the land's limit (WO ${e && e.wo})`);
  // on to 7.5 km from the landing: nothing more is asked, the window stays
  await ev(`__recStart(55.6, 1, ${Z0})`);
  for (let t = 0; t < 200; t++) { await sleep(150); const x = await J("P.x"); if (x > LZ.x + 7500) break; }
  const sE = await J("__recStop()"), eE = await J("({ x: P.x, wo: [WO.x, WO.z], job: !!WIN.job, want: windowWant(P.x, P.z), g: groundAt(P.x, P.z) })");
  ok(eE.x > LZ.x + 7400 && eE.wo[0] === 4096 && !eE.job && eE.want === null && sE.out === 0, `3 7.5 km east of the landing (x ${eE.x.toFixed(0)}, the fell ${eE.g.toFixed(0)} m up): the land's limit, nothing more is asked, the window never left the extent`);
  if (STILLS) { await sleep(400); await shot("s3_7km_east_at_the_lands_limit"); }
  for (let w = 4096; w > -2048; w -= 2048) e = await cross(-1, ++n);
  const hm = await J("({ wo: [WO.x, WO.z], hash: __hash(), pts: __ptsDiff(__home, __pts(WO.x - HALF + 1300, WO.x + HALF - 50, WO.z - HALF + 50, WO.z + HALF - 50)), moves: WIN.n, staged: WIN.staged })");
  ok(hm.wo[0] === -2048 && hm.wo[1] === 0 && hm.hash === S0 && hm.pts === 0, `3 back west in three moves: home on the landing's chunk the six arrays hash as booted and 200 points read what they read at boot (${n} moves in the tour)`);
  timing("3", tour);
  ok(errors.length === 0, "3 no page error on the tour" + errs());
}

// 4: who is told
if (sec(4)) {
  await ev("WIN.auto = true; window.__heard = []; TLX.api.world.onWindow((w, dx, dz) => __heard.push([w.x, w.z, dx, dz])); true");
  const b0 = await J(`(() => { const B = window.TLXB, D = B && B.DOCKS[0]; if (!D) return { dock: false }; const e = B.dockEnd(D), s = B.sea(); window.__sea0 = s; const k = s.cell(e.x, e.z); return { dock: true, end: k < 0 ? -1 : s.seen[k], cells: s.cells }; })()`);
  const w0 = await J("WO.x");
  await place(w0 + 1536 - 150, Z0, Math.PI / 2); await sleep(600);
  await ev(`__recStart(55.6, 1, ${Z0})`);
  let began = false; for (let t = 0; t < 500; t++) { await sleep(150); const q = await J("!!WIN.job"); if (q) began = true; if (began && !q) break; }
  await J("__recStop()");
  const b1 = await J(`(() => { const B = window.TLXB, D = B && B.DOCKS[0]; if (!D) return { dock: false }; const e = B.dockEnd(D), s = B.sea(), k = s.cell(e.x, e.z); return { heard: __heard, fresh: s !== __sea0, end: k < 0 ? -1 : s.seen[k], cells: s.cells, linked: B.seaLinked(e.x, e.z), wo: [WO.x, WO.z] }; })()`);
  ok(b1.heard.length === 1 && String(b1.heard[0]) === `${w0 + 2048},0,1,0`, `4 a listener on api.world.onWindow hears the staged move, once, with the new origin and the step (${JSON.stringify(b1.heard)})`);
  ok(b0.dock && b0.end === 1 && b1.fresh && b1.end === 1 && b1.linked, `4 the boat kind's sea is filled again after it: the jetty's end is on the water before and after (${b0.cells} -> ${b1.cells} cells of sea)`);
}

// 5: a hand move drops a staged one
if (sec(5)) {
  await ev("WIN.auto = true; true");
  const w0 = await J("WO.x"), dir = w0 >= 4096 ? -1 : 1;
  await place(w0 + dir * (1536 + 40), Z0, Math.PI / 2);
  let ph = null; for (let t = 0; t < 100; t++) { await sleep(80); ph = await ev("WIN.job ? WIN.job.phase : ''"); if (ph === "stage") break; }
  await sleep(250);
  const r = await J(`(() => { const o = { ph: WIN.job ? WIN.job.phase : null, wo0: WO.x, gen: GEN.ground === ground }; WIN.auto = false; const m = windowMove(${dir}, 0); o.moved = !!m; o.job = !!WIN.job; o.wo = WO.x; o.canon = __canon(); o.far = __farChk(); return o; })()`);
  await sleep(500);
  const r2 = await J("({ job: !!WIN.job, wo: WO.x, gen: GEN.ground === ground && GEN.landG === landG })");
  ok(r.ph === "stage" && r.gen && r.wo0 === w0, `5 mid-stage the live window is untouched: WO ${r.wo0}, the game reads its own arrays`);
  ok(r.moved && !r.job && r.wo === w0 + dir * 2048 && r.canon.sum === 0 && r.far.bad === 0 && !r2.job && r2.wo === r.wo && r2.gen, `5 a hand windowMove drops the staged move and does it all itself: WO ${r.wo}, canonical (diff ${r.canon.sum}), nothing left under way`);
  await ev("WIN.auto = true; true");
}

// 6: a second boot
if (sec(6)) {
  await ev("WIN.auto = false; true");
  await ev("SLOT.lock = true; true");
  await reload(plant); await sleep(2500); await ev(KIT);
  const b = await J(`({ wo: [WO.x, WO.z], hash: __hash(), pts: __pts(WO.x - HALF + 1300, WO.x + HALF - 50, WO.z - HALF + 50, WO.z + HALF - 50) })`);
  const pd = (() => { let w = 0; for (let i = 0; i < b.pts.length; i++) w = Math.max(w, Math.abs(b.pts[i][0] - HOME[i][0]), Math.abs(b.pts[i][1] - HOME[i][1]), b.pts[i][2] === HOME[i][2] ? 0 : 1e9); return w; })();
  ok(b.wo[0] === -2048 && b.hash === S0 && pd === 0, `6 a second boot: WO (${b.wo}), the six arrays hash as the first boot's and the 200 points read the same (${pd})`);
}

await sleep(400);
ok(errors.length === 0, "the whole run: no page error" + errs());
await done(fails ? 1 : 0);
