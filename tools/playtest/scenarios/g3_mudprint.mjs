// g3_mudprint: the belt leaves a dark lugged print on a dirty road (Owner note 1 Dec 2026, part 3: "and the track is also
// left on dirty muddy roads"). tracklayer.js PRT.mud / stamp() / mudFade, tlx-roadkit.js TLXRK.softAt + the print block and the
// mud film in the road shader.
//  A. mud season, a road outside town, keyboard: the road model says the road is soft (softAt = the season's mud), every cell
//     under the belt holds a MUD print at that strength, and the picture shows it: a darker band with bars every 6.4 cm
//  B. a pad's trigger leaves the same print
//  C. it stays for a while and goes: the print survives the patch going away and back, fades to about a third in 300 s, and
//     rain takes it; the texture follows the chunk
//  D. summer: clean dry asphalt takes no print; a belt that comes off mud carries it on and it runs out within ~30 m; the
//     gravel shoulder takes one; off the road model there is none (softAt -1)
//  E. a wet winter: slush on the road takes a print, the bare wheel tracks less
//  F. PRT.mud.on = false writes none
//   tools/playtest/run.sh tools/playtest/scenarios/g3_mudprint.mjs <outdir>     NOSTILLS=1 skips the stills, ONLY='^[AB]'
import { boot, ev, sleep, done, shot, down, up, padSet, padOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, want = n => !ONLY || ONLY.test(n);
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; TLX.monday = () => { }; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1.5); true`);
await sleep(1200);
ok(await ev(`TLXR.ready && TLXRK.ready && typeof TLXRK.softAt === "function" && typeof printAt === "function" && !!TLX.api.world.print`), "roads, the road model's softAt and the print texture are there");
const at = async (y, m, d, h = 12) => { const l = await ev(`(() => { const D = Math.round((Date.UTC(${y}, ${m}, ${d}) - CAL_EPOCH) / 864e5); const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + ${h}; CAL.off = (D - k) * 24; CAL.dc = null; CAL.lastDay = CAL.dayIndex(); meltBoot(); if (TLX.seasons) TLX.seasons.dress(TLX.seasons.look()); camState.init = false; return CAL.now().label; })()`); await sleep(2500); return l; };

// a straight, flat road outside town (as g3_hardroad picks it)
const RD = await J(`(() => { const d = depot;
  for (const rt of TLXR.routes) { if (rt.closed) continue;
    for (const sg of rt.segs) { if (sg.street || sg.pts.length < 60) continue; const p = sg.pts;
      for (let i = 4; i + 30 < p.length; i += 6) { const a = p[i - 4], b = p[i + 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
        let ok = true, g0 = groundAt(p[i][0], p[i][1]); for (let t = -20; t <= 190; t += 2) { const x = p[i][0] + dx * t, z = p[i][1] + dz * t; if (yardAt(x, z) < 0.85 || Math.hypot(x - d.x, z - d.z) < 400 || Math.abs(groundAt(x, z) - g0) > 0.03 * Math.abs(t) + 0.6) { ok = false; break; } }
        if (!ok) continue; const A = TLXRK.roads.find(r => { const nb = TLXRK.nearest(r, p[i][0], p[i][1]); return nb && nb.d < 1.5; });
        return { id: rt.id, x: p[i][0], z: p[i][1], dx, dz, hw: A ? A.hw : 0, sh: A ? A.K.sh : 0, kind: A ? A.kind : null }; } } }
  return null; })()`);
ok(!!RD && RD.hw > 1, "found a straight, flat road outside town" + (RD ? ` (${RD.id}, a ${RD.kind}, ${RD.hw} m to the asphalt's edge, ${RD.sh} m of shoulder)` : ""));
if (!RD) await done(1);
const LANE = RD.hw * 0.5;

await ev(`(() => {
  if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; }
  const R = ${JSON.stringify(RD)}, v = new THREE.Vector3();
  const pt = (a, l) => [R.x + R.dx * a + R.dz * l, R.z + R.dz * a - R.dx * l];
  const al = (x, z) => (x - R.x) * R.dx + (z - R.z) * R.dz, la = (x, z) => (x - R.x) * R.dz - (z - R.z) * R.dx;
  window.__mp = { path: [], pin: null, pt, al, la,
    place(a, l) { const [x, z] = pt(a, l); crashCancel(); FOOT.on = false; VEH.cur = null; BOG.on = false; P.x = x; P.z = z; P.vx = P.vz = P.vy = 0; P.yaw = Math.atan2(R.dx, R.dz); P.yr = 0; recenter(x, z, true); P.y = surf(x, z) + 0.05; GS.fuel = GS.cap; this.path = []; this.pin = { yaw: P.yaw }; PRT.cov = 1; return true; },
    // along the ridden path between a0 and a1 metres along the road: what the cells hold
    read(a0, a1) { const P0 = this.path.filter(p => al(p[0], p[1]) >= a0 && al(p[0], p[1]) <= a1); let n = 0, has = 0, mud = 0, st = 0, lo = 9, hi = 0, kind = -1, hd = 9, lat = 0;
      for (const p of P0) { n++; lat += la(p[0], p[1]); const a = printAt(p[0], p[1]); if (!a) continue; has++; if (!a.mud) continue; mud++; st += a.crisp; lo = Math.min(lo, a.crisp); hi = Math.max(hi, a.crisp); kind = a.kind; hd = Math.min(hd, a.dx * R.dx + a.dz * R.dz); }
      return { n, has, mud, st: +(st / Math.max(1, mud)).toFixed(3), lo: +lo.toFixed(3), hi: +hi.toFixed(3), kind, head: +hd.toFixed(4), lat: +(lat / Math.max(1, n)).toFixed(3) }; },
    // strength of the mud print by metres along the road (2 m bins), for the carried dirt
    bins(a0, a1) { const out = []; for (let a = a0; a < a1; a += 2) { const P0 = this.path.filter(p => al(p[0], p[1]) >= a && al(p[0], p[1]) < a + 2); let s = 0, n = 0; for (const p of P0) { const q = printAt(p[0], p[1]); n++; if (q && q.mud) s += q.crisp; } out.push(n ? +(s / n).toFixed(3) : -1); } return out; },
    cam(a, l, c) { const [x, z] = pt(a, l), y = surf(x, z); c.position.set(x + 0.1, y + 1.5, z + 0.4); c.lookAt(x, y, z); c.updateMatrixWorld(true); c.matrixWorldInverse.copy(c.matrixWorld).invert(); },
    grab() { renderer.setRenderTarget(null); renderer.render(scene, camera); const gl = renderer.getContext(), W = renderer.domElement.width, H = renderer.domElement.height, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { px, W, H }; },
    // brightness along the track at 4 mm steps, 12 cm off the belt's centre line, with the print drawn and with it switched off
    wave(a, l) { const co = window.camOv; window.camOv = null; const sv = sledRoot.visible; sledRoot.visible = false; this.cam(a, l, camera);
      const pts = []; for (let i = 0; i < 300; i++) { const [x, z] = pt(a - 0.6 + i * 0.004, l + 0.12); v.set(x, surf(x, z), z).project(camera); pts.push([v.x, v.y]); }
      const run = () => { const I = this.grab(); return pts.map(p => { const X = Math.round((p[0] * 0.5 + 0.5) * (I.W - 1)), Y = Math.round((p[1] * 0.5 + 0.5) * (I.H - 1)), i = (Y * I.W + X) * 4; return 0.3 * I.px[i] + 0.59 * I.px[i + 1] + 0.11 * I.px[i + 2]; }); };
      const amp = (L, pitch) => { const m = L.reduce((a, b) => a + b, 0) / L.length; let re = 0, im = 0; L.forEach((q, i) => { const ph = 2 * Math.PI * i * 0.004 / pitch; re += (q - m) * Math.cos(ph); im += (q - m) * Math.sin(ph); }); return 2 * Math.hypot(re, im) / L.length; };
      const mean = L => L.reduce((a, b) => a + b, 0) / L.length;
      printU.uPrK.value = 1; const A = run(); printU.uPrK.value = 0; const B = run(); printU.uPrK.value = 1; renderer.render(scene, camera);
      sledRoot.visible = sv; window.camOv = co;
      const inView = pts.filter(p => Math.abs(p[0]) < 0.97 && Math.abs(p[1]) < 0.97).length;
      return { inView, on64: +amp(A, 0.064).toFixed(2), off64: +amp(B, 0.064).toFixed(2), on50: +amp(A, 0.05).toFixed(2), meanOn: +mean(A).toFixed(1), meanOff: +mean(B).toFixed(1) }; },
    cell(x, z) { const ix = Math.round((x + HALF) / CELL), iz = Math.round((z + HALF) / CELL), c = chunks[(iz >> 5) * CPR + (ix >> 5)], k = ((iz & 31) * CH + (ix & 31)) * 4, o = ((iz - poz) * S + ix - pox) * 4; return { chunk: c && c.p ? [c.p[k], c.p[k + 1], c.p[k + 2], c.p[k + 3]] : null, tex: [prData[o], prData[o + 1], prData[o + 2], prData[o + 3]] }; },
    age(x, z, secs) { const ix = Math.round((x + HALF) / CELL), iz = Math.round((z + HALF) / CELL), c = chunks[(iz >> 5) * CPR + (ix >> 5)]; if (!c) return false; c.t = gameClock - secs; return true; }
  };
  (function loop() { requestAnimationFrame(loop); const M = window.__mp, pn = M.pin; if (!pn) return; P.yaw = pn.yaw; P.yr = 0; CRASH.cool = 1; BOG.immune = 9; BOG.on = false; GS.warmth = 100;
    const L = M.path[M.path.length - 1]; if (!L || Math.hypot(P.x - L[0], P.z - L[1]) > 0.2) M.path.push([P.x, P.z]); })();
  return true; })()`);

// ride the road from `from` for `len` metres, `lat` metres left of the centre line, heading pinned along it
async function ride(len, from, lat, o = {}) {
  await ev(`__mp.place(${from}, ${lat})`); await sleep(1200); await ev("TLXRK.fillAll(); true"); await sleep(400);
  await ev(`(() => { ${o.pre || ""}; P.vx = ${RD.dx} * 4; P.vz = ${RD.dz} * 4; __mp.path = []; return true; })()`);
  const t0 = await ev("gameClock"); let q;
  if (o.pad) await padSet({ 7: 1 }); else await down("KeyW");
  try { for (;;) { await sleep(150); q = await J(`({ t: gameClock, a: __mp.al(P.x, P.z), v: Math.hypot(P.vx, P.vz), soft: PRT.soft, dirt: PRT.dirt, foot: FOOT.on })`); if (q.a >= from + len || q.t - t0 > 30) break; } }
  finally { if (o.pad) { await padSet({}); await sleep(100); await padOff(); } else await up("KeyW"); }
  await ev(`(() => { P.vx = P.vz = 0; const [x, z] = __mp.pt(${(q.a + 9).toFixed(2)}, ${lat}); P.x = x; P.z = z; __mp.pin = null; return true; })()`); await sleep(500);
  console.log(`  ride: ${(q.a - from).toFixed(1)} m in ${(q.t - t0).toFixed(1)} s, ${(q.v * 3.6).toFixed(0)} km/h at the end, soft ${q.soft.toFixed(2)}, dirt ${q.dirt.toFixed(2)}`);
  return { from, end: q.a, soft: q.soft };
}
const still = async (name, a, l) => { if (NOSTILLS) return; await ev(`window.camOv = c => __mp.cam(${a}, ${l}, c); sledRoot.visible = false; true`); await sleep(350); await shot(name); await ev(`window.camOv = null; sledRoot.visible = true; true`); };
const chase = async (name, a, l) => { if (NOSTILLS) return; await ev(`__mp.place(${a}, ${l}); __mp.pin = null; camState.init = false; true`); await sleep(1200); await shot(name); };

// ---------- A. mud season
let mudDay = null, A = null, latA = LANE;
if (want("A") || want("B") || want("C")) {
  let best = null;
  for (const [m, d] of [[3, 12], [3, 22], [4, 2], [4, 10]]) { const lbl = await at(2027, m, d); const s = await J(`({ k: TLX.seasons.mudK(), wk: TLXRK.winterK(), wet: MELT.wet, spr: MELT.spr })`); console.log("  ", lbl, JSON.stringify(s)); if (!best || s.k > best.k) best = { m, d, lbl, ...s }; }
  mudDay = best; await at(2027, best.m, best.d); await ev(`__mp.place(0, ${LANE}); __mp.pin = null; true`); await sleep(2500);
  const s = await J(`(() => { const p = __mp.pt(10, ${LANE}), q = __mp.pt(10, ${RD.hw + RD.sh + 6}), t = [depot.x + TOWNG.X[0] + 12, depot.z + TOWNG.Z[1]]; return { k: TLX.seasons.mudK(), uMud: TLXRK.U.uMud.value, road: TLXRK.softAt(p[0], p[1]), off: TLXRK.softAt(q[0], q[1]), town: TLXRK.softAt(t[0], t[1]), wk: TLXRK.U.uWinter.value, wet: TLXRK.U.uWet.value }; })()`);
  console.log("A soft", mudDay.lbl, JSON.stringify(s));
  ok(s.k >= 0.3, `A ${mudDay.lbl} is mud season (the season's mud ${s.k.toFixed(2)})`);
  ok(s.road >= s.k - 0.02 && s.road <= 1 && Math.abs(s.uMud - s.k) < 0.08, `A the road model calls the road soft (softAt ${s.road.toFixed(2)}) and draws the mud film (uMud ${s.uMud.toFixed(2)})`);
  ok(s.off === -1, "A off the road model softAt is -1");
  ok(s.town >= 0 && s.town < s.k - 0.1, `A a paved town street is not mud (softAt ${s.town.toFixed(2)})`);
  if (want("A")) {
    await ev(`GS.own.parts.track = "stock"; restat(); PRT.dirt = 0; true`);
    const r = await ride(30, 2, LANE); A = await J(`__mp.read(6, ${(r.end - 3).toFixed(1)})`); latA = A.lat; console.log("A", JSON.stringify(A));
    ok(r.end - r.from >= 26, `A the sled rode ${(r.end - r.from).toFixed(0)} m of the muddy road`);
    ok(A.n >= 50 && A.mud === A.n, `A every point of the ridden line has a mud print under it (${A.mud} of ${A.n})`);
    ok(A.lo >= s.road - 0.06 && A.hi <= Math.min(1, s.road + 0.06), `A at the road's softness (${A.lo} to ${A.hi}, softAt ${s.road.toFixed(2)})`);
    ok(A.head >= 0.995 && A.kind === 0, `A the cells hold the heading (${A.head}) and the stock track's kind`);
    const w = await J(`__mp.wave(14, ${latA})`); console.log("A wave", JSON.stringify(w));
    ok(w.inView === 300, "A the measured line is all in view");
    ok(w.on64 >= 1.0 && w.on64 >= 3 * Math.max(0.15, w.off64) && w.on64 >= 2 * w.on50, `A the road's brightness along the track repeats every 6.4 cm (${w.on64} with the print, ${w.off64} without, ${w.on50} at 5 cm)`);
    ok(w.meanOn <= w.meanOff - 2, `A the print is dark: the line reads ${w.meanOn} against ${w.meanOff} without it`);
    await still("mud_down", 14, latA); await chase("mud_chase", r.end + 2, LANE);
  }
}

// ---------- B. a pad
if (want("B") && mudDay) {
  await ev(`PRT.dirt = 0; true`);
  const r = await ride(14, 44, -LANE, { pad: true }); const B = await J(`__mp.read(47, ${(r.end - 3).toFixed(1)})`); console.log("B", JSON.stringify(B));
  ok(B.n >= 12 && B.mud === B.n, `B a pad's trigger leaves the same print (${B.mud} of ${B.n} points)`);
}

// ---------- C. it stays for a while, and goes
if (want("C") && want("A") && A) {
  const [X, Z] = await J(`__mp.pt(14, ${latA})`), cell = `__mp.cell(${X}, ${Z})`, pa = `printAt(${X}, ${Z})`;
  const c0 = await J(cell), p0 = await J(pa);
  await ev(`(() => { const [x, z] = __mp.pt(420, ${LANE}); P.x = x; P.z = z; P.vx = P.vz = 0; recenter(x, z, true); return true; })()`); await sleep(1500);
  await ev(`__mp.place(20, ${LANE}); __mp.pin = null; true`); await sleep(800);
  const c1 = await J(cell), p1 = await J(pa), same = (a, b) => a && b && a.every((v, i) => Math.abs(v - b[i]) < 1e-4);
  console.log("C", JSON.stringify(p0), JSON.stringify(p1));
  ok(p0 && p0.mud && p1 && p1.mud && p1.crisp >= p0.crisp * 0.9 && same(c0.chunk, c0.tex) && same(c1.chunk, c1.tex), `C the print is still there after the patch went 400 m away and came back (${p0 && p0.crisp.toFixed(2)} -> ${p1 && p1.crisp.toFixed(2)}), and the texture holds what the chunk holds`);
  // 300 s in one step: the print's own fading (PRT.mud.keep), dry
  await ev(`__mp.age(${X}, ${Z}, 300)`); let p2 = p1; for (let i = 0; i < 40; i++) { await sleep(250); p2 = await J(pa); if (!p2 || p2.crisp < p1.crisp * 0.6) break; }
  const L = c => 0.04 + 0.96 * c, r2 = p2 ? L(p2.crisp) / L(p1.crisp) : 0;
  ok(p2 && p2.mud && r2 > 0.3 && r2 < 0.45, `C 300 s later it has faded to ${(r2 * 100).toFixed(0)}% (${p1.crisp.toFixed(2)} -> ${p2 ? p2.crisp.toFixed(2) : "gone"}): it stays for a while`);
  ok(same((await J(cell)).chunk, (await J(cell)).tex), "C and the texture followed");
  // another 300 s in the rain
  await ev(`WX.at = () => 1; __mp.age(${X}, ${Z}, 300)`); let p3 = p2; for (let i = 0; i < 40; i++) { await sleep(250); p3 = await J(pa); if (!p3) break; }
  await ev(`WX.at = () => 0; true`);
  ok(!p3, `C 300 s of rain takes it (${p3 ? p3.crisp.toFixed(2) : "gone"})`);
}

// ---------- D. summer
if (want("D")) {
  const lbl = await at(2027, 6, 15); await ev(`__mp.place(60, ${LANE}); __mp.pin = null; true`); await sleep(2500);
  const s = await J(`(() => { const g = (a, l) => { const p = __mp.pt(a, l); return +TLXRK.softAt(p[0], p[1]).toFixed(3); }; return { k: TLX.seasons.mudK(), wk: TLXRK.U.uWinter.value, wet: TLXRK.U.uWet.value, lane: g(70, ${LANE}), shoulder: g(70, ${RD.hw + RD.sh * 0.6}), off: g(70, ${RD.hw + RD.sh + 6}), hard: TLXRK.hardAt(__mp.pt(70, ${LANE})[0], __mp.pt(70, ${LANE})[1]) }; })()`);
  console.log("D", lbl, JSON.stringify(s));
  ok(s.k < 0.02 && s.wk < 0.05 && s.lane === 0 && s.hard > 0.9, `D ${lbl}: a dry summer lane is clean hard asphalt (softAt ${s.lane}, hardAt ${s.hard.toFixed(2)})`);
  ok(Math.abs(s.shoulder - (0.45 + 0.55 * s.wet)) < 0.1, `D the gravel shoulder is soft enough to take a print (softAt ${s.shoulder}; the road is ${s.wet.toFixed(2)} wet)`);
  ok(s.off === -1, "D beyond the shoulder softAt is -1");
  await ev(`PRT.dirt = 0; true`);
  let r = await ride(12, 60, LANE); const D0 = await J(`__mp.read(62, ${(r.end - 2).toFixed(1)})`); console.log("D clean", JSON.stringify(D0));
  ok(D0.n >= 20 && D0.mud === 0, `D a clean belt on clean asphalt leaves no print (${D0.mud} of ${D0.n} points)`);
  // a belt that has just come off mud (PRT.dirt set to 1 at the start of the ride)
  r = await ride(44, 80, LANE, { pre: "PRT.dirt = 1" }); const bins = await J(`__mp.bins(82, ${Math.floor(r.end - 2)})`); console.log("D carried", JSON.stringify(bins));
  const near = bins[0], mid = bins[5], far = bins.slice(17).filter(v => v >= 0);
  ok(near >= 0.45 && near <= 0.86, `D a belt off the mud prints the first metres of clean asphalt (strength ${near})`);
  ok(mid > 0.15 && mid < near * 0.6, `D weaker by 10 m (${mid})`);
  ok(far.length >= 2 && far.every(v => v === 0), `D and it has run out by 34 m (${far.join(", ")})`);
  let mono = true; for (let i = 1; i < bins.length; i++) if (bins[i] >= 0 && bins[i - 1] >= 0 && bins[i] > bins[i - 1] + 0.02) mono = false;
  ok(mono, "D never stronger further on");
  const w = await J(`__mp.wave(83.5, ${(await J(`__mp.read(82, 86)`)).lat})`); console.log("D wave", JSON.stringify(w));
  ok(w.on64 >= 0.5 && w.on64 >= 2.5 * Math.max(0.1, w.off64), `D the carried dirt's bars show on the asphalt (${w.on64}, ${w.off64} without)`);
  await still("mud_carried", 83.5, LANE); await chase("mud_carried_chase", 96, LANE);
  // the shoulder
  await ev(`PRT.dirt = 0; true`);
  const ls = RD.hw + RD.sh * 0.35; r = await ride(14, 140, ls); const D2 = await J(`__mp.read(143, ${(r.end - 2).toFixed(1)})`); console.log("D shoulder", JSON.stringify(D2));
  ok(D2.n >= 15 && D2.mud >= D2.n * 0.9 && D2.st >= 0.3, `D riding the gravel shoulder leaves a print (${D2.mud} of ${D2.n} points, strength ${D2.st})`);
  await still("mud_shoulder", 148, D2.lat);
  // open ground beside the road
  await ev(`PRT.dirt = 0; true`);
  r = await ride(12, 60, RD.hw + RD.sh + 7); const D3 = await J(`__mp.read(62, ${(r.end - 2).toFixed(1)})`); console.log("D off the road", JSON.stringify(D3), "soft", r.soft);
  ok(D3.n >= 10 && D3.mud === 0 && r.soft === -1, `D beside the road no mud print is written (${D3.mud} of ${D3.n})`);
}

// ---------- E. a wet winter: slush
if (want("E")) {
  let best = null;
  for (const [m, d] of [[2, 25], [3, 5], [3, 12], [3, 18]]) { const lbl = await at(2027, m, d); const s = await J(`({ wk: TLXRK.winterK(), wet: Math.min(1, MELT.wet * 0.8) })`); s.q = s.wk * s.wet; console.log("  ", lbl, JSON.stringify(s)); if (!best || s.q > best.q) best = { m, d, lbl, ...s }; }
  await at(2027, best.m, best.d);
  await ev(`TLX.seasons.__mudK = TLX.seasons.mudK; TLX.seasons.mudK = () => 0; __mp.place(100, ${LANE}); __mp.pin = null; true`); await sleep(4000);     // the mud taken out: the slush alone
  const s = await J(`(() => { let hi = 0, lo = 9, hs = 0, hb = 0, n = 0, cs = 0, cb = 0, ns = 0, nb = 0; for (let a = 100; a < 140; a += 0.5) for (let l = 0.3; l < ${RD.hw - 0.3}; l += 0.3) { const p = __mp.pt(a, l), h = TLXRK.hardAt(p[0], p[1]), f = TLXRK.softAt(p[0], p[1]); n++; hi = Math.max(hi, f); lo = Math.min(lo, f); if (h < 0.15) { cs += f; ns++; } else if (h > 0.85) { cb += f; nb++; } }
    return { wk: TLXRK.U.uWinter.value, wet: TLXRK.U.uWet.value, n, hi, lo, snow: ns ? cs / ns : -1, bare: nb ? cb / nb : -1, ns, nb }; })()`);
  console.log("E", best.lbl, JSON.stringify(s));
  if (s.wk * s.wet < 0.15) console.log("  (no day in the scan has both a winter road and a thaw: section E's ride is skipped)");
  else {
    ok(s.ns > 20 && s.snow >= 0.85 * 0.9 * s.wk * s.wet && s.snow <= 0.95 * s.wk * s.wet + 0.05, `E ${best.lbl}: the road's wet snow is slush that takes a print (softAt ${s.snow.toFixed(2)} on ${s.ns} snow-covered points; winter ${s.wk.toFixed(2)} x wet ${s.wet.toFixed(2)})`);
    ok(s.nb < 5 || s.bare < s.snow * 0.3, `E the bare wheel tracks take less (${s.bare.toFixed(2)} on ${s.nb} points)`);
    await ev(`PRT.dirt = 0; true`);
    const r = await ride(24, 100, LANE); const E = await J(`__mp.read(104, ${(r.end - 3).toFixed(1)})`); console.log("E ride", JSON.stringify(E));
    ok(E.n >= 30 && E.mud >= E.n * 0.9, `E the belt prints the slushy road (${E.mud} of ${E.n} points, strength ${E.st})`);
    await still("mud_slush", 112, E.lat); await chase("mud_slush_chase", r.end + 2, LANE);
  }
  await ev(`TLX.seasons.mudK = TLX.seasons.__mudK; true`);
}

// ---------- F. off
if (want("F")) {
  await at(2027, 6, 15); await ev(`PRT.mud.on = false; PRT.dirt = 1; true`);
  const r = await ride(12, 160, LANE); const F = await J(`__mp.read(162, ${(r.end - 2).toFixed(1)})`); await ev(`PRT.mud.on = true; PRT.dirt = 0; true`);
  ok(F.n >= 20 && F.mud === 0, `F with PRT.mud.on false no mud print is written (${F.mud} of ${F.n})`);
}
console.log(fails ? `FAILED ${fails}` : "ALL OK");
await done(fails ? 1 : 0);
