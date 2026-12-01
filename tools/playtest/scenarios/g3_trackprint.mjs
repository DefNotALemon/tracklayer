// g3_trackprint: the belt leaves a lugged print in the snow, and in very deep powder the trench falls in behind the sled
// (Owner note 1 Dec 2026, part 2: "can you make the tracks have a snowmobile track imprint that gets covered as you drive if
// the snow is super deep"). tracklayer.js PRT / writePrint / printAt / stamp(), the patch shader's "track print" block.
//  A. 45 cm of snow, stock track, keyboard: every cell under the belt holds the line (heading, crisp), the line carried from
//     one cell agrees with its neighbours (the bars cannot break at a cell's edge), metres along the track run true
//  B. the picture: looking down on that track the brightness along it repeats every 6.4 cm (the lug pitch), and not with
//     the print switched off; a paddle track repeats every 8.9 cm
//  C. 1 m of untouched powder: the first pass leaves no print (crisp ~0), the trench floor stands higher than the same ride
//     with the print system off (the walls fell in), the picture shows no bars and a whiter trough; a second pass over the
//     same line is crisp
//  D. kinds: the studded hybrid writes a studded print, the mountain paddle a paddle print
//  E. it lasts and it goes: the print survives the snow patch moving away and back (texture = chunk), snowfall takes it
//  F. PRT.on = false leaves none; what the print costs a frame (logged)
//   tools/playtest/run.sh tools/playtest/scenarios/g3_trackprint.mjs <outdir>     NOSTILLS=1 skips the stills, ONLY='^[AB]'
import { boot, ev, sleep, done, shot, down, up } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, want = n => !ONLY || ONLY.test(n);
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1.5); true`);
await sleep(800);
// daylight for the pictures: the first noon from here with the sun well up and no melt yet (a new game starts in polar night)
const day = await J(`(() => { TLX.monday = () => { }; const b = Math.floor(GS.hour / 24) * 24; let k = 0, el = -9;
  for (; k <= 110; k += 5) { GS.hour = b + k * 24 + 12; el = sunEl(12); if (el > 5) break; }
  camState.init = false; return { k, el: +el.toFixed(1) }; })()`);
await sleep(2500);
console.log("day", JSON.stringify(day), "melt", await ev("MELT.kq"), "typeof printAt", await ev("typeof printAt"));

// ---------- the ground: three strips of 64 m side by side on open, gentle, unplowed snow
const SP = await J(`(() => {
  for (let r = 300; r < 4500; r += 50) for (let a = 0; a < 6.28; a += 0.2) {
    const x0 = depot.x + Math.cos(a) * r, z0 = depot.z + Math.sin(a) * r; let good = true;
    for (let u = -10; u <= 80 && good; u += 6) for (let w = -6; w <= 26; w += 4) { const x = x0 + u, z = z0 + w;
      if (isSea(x, z) || isWater(x, z) || yardAt(x, z) > 0.01 || obNear(x, z, 5) || bioAt(x, z) === 1 || Math.abs(groundAt(x, z) - groundAt(x0, z0)) > 5 || Math.abs(groundAt(x + 6, z) - groundAt(x, z)) > 0.6) { good = false; break; } }
    if (good) return { x: x0, z: z0, f: freshAt(Math.round((x0 + HALF) / CELL), Math.round((z0 + HALF) / CELL)) };
  }
  return null; })()`);
ok(!!SP, "found open flat snow for the strips" + (SP ? ` at ${Math.round(SP.x)}, ${Math.round(SP.z)} (the snow there lies ${SP.f.toFixed(2)} m)` : ""));
if (!SP) await done(1);
await ev(`(() => {
  if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; }
  const X0 = ${SP.x}, Z0 = ${SP.z}, v = new THREE.Vector3(), SF = {};
  const cellOf = (x, z) => [clamp(Math.round((x + HALF) / CELL), 0, FN - 1), clamp(Math.round((z + HALF) / CELL), 0, FN - 1)];
  // a strip's depth has to hold when its chunks are dropped behind the sled and made again: it is the snowpack there now
  { const fb = freshBase; freshBase = (ix, iz) => { const x = ix * CELL - HALF, z = iz * CELL - HALF; if (x >= X0 - 4.2 && x <= X0 + 68.2) for (const k in SF) if (Math.abs(z - (Z0 + k * 10)) <= 4.7) return SF[k]; return fb(ix, iz); }; }
  window.__pr = {
    path: [], pin: null,
    z(k) { return Z0 + [0, 10, 20, 20, 20][k]; },   // three strips 10 m apart; the paddle (3) and kinds (4) rides reuse the third
    // strip k: every cell of a 70 x 9 m rectangle set to F metres of untouched snow
    strip(k, F) { const zc = this.z(k); SF[[0, 1, 2, 2, 2][k]] = F;
      for (let x = X0 - 4; x <= X0 + 68; x += CELL) for (let z = zc - 4.5; z <= zc + 4.5; z += CELL) { const [ix, iz] = cellOf(x, z), c = getChunk(ix >> 5, iz >> 5), q = (iz & 31) * CH + (ix & 31); c.b[q] = c.f[q] = c.d[q] = F; if (c.p) c.p[q * 4 + 2] = c.p[q * 4 + 3] = 0; }
      return true; },
    place(k, along) { const x = X0 + along, z = this.z(k); crashCancel(); FOOT.on = false; VEH.cur = null; BOG.on = false; P.x = x; P.z = z; P.vx = P.vz = P.vy = 0; P.yaw = Math.PI / 2; P.yr = 0; recenter(x, z, true); P.y = surf(x, z) + 0.05; GS.fuel = GS.cap; this.path = []; this.pin = { yaw: Math.PI / 2 }; PRT.cov = 1; return true; },
    // the line the shader would carry to (x, z): the nearest cell's, moved along and across its heading
    at(x, z) { const [ix, iz] = cellOf(x, z), p = printAt(x, z); if (!p) return null; const rx = x - (ix * CELL - HALF), rz = z - (iz * CELL - HALF); return { s: p.s + rx * p.dx + rz * p.dz, q: p.q + rx * p.dz - rz * p.dx, crisp: p.crisp, kind: p.kind, dx: p.dx, dz: p.dz }; },
    // along the ridden path (leaving out its two ends): what the cells hold
    read(a0, a1) { const P0 = this.path.filter(p => p[0] - X0 >= a0 && p[0] - X0 <= a1); let n = 0, has = 0, cr = 0, crMin = 9, crMax = 0, qMax = 0, hd = 9, dErr = 0, seam = 0, seams = 0, df = 0, kind = -1; let prev = null;
      for (const p of P0) { n++; const a = this.at(p[0], p[1]); if (!a) { prev = null; continue; } has++; cr += a.crisp; crMin = Math.min(crMin, a.crisp); crMax = Math.max(crMax, a.crisp); qMax = Math.max(qMax, Math.abs(a.q)); hd = Math.min(hd, a.dx); kind = a.kind;
        const [ix, iz] = cellOf(p[0], p[1]); df += depthAt(ix, iz) / Math.max(0.01, freshAt(ix, iz));
        if (prev) { const L = Math.hypot(p[0] - prev.p[0], p[1] - prev.p[1]); let ds = a.s - prev.a.s; if (ds < -2000) ds += 4096; dErr = Math.max(dErr, Math.abs(ds - L)); }
        // the cell to the side: both carried to the point halfway between them must give the same metres along
        const b = this.at(p[0], p[1] + CELL * 0.5 + 0.01), c2 = this.at(p[0], p[1] + CELL * 0.5 - 0.01); if (b && c2 && Math.abs(b.q) < 0.3) { seams++; seam = Math.max(seam, Math.abs(b.s - c2.s)); }
        prev = { p, a }; }
      return { n, has, crisp: +(cr / Math.max(1, has)).toFixed(3), crMin: +crMin.toFixed(3), crMax: +crMax.toFixed(3), qMax: +qMax.toFixed(3), head: +hd.toFixed(4), dErr: +dErr.toFixed(4), seam: +seam.toFixed(4), seams, df: +(df / Math.max(1, has)).toFixed(3), kind, zDrift: +Math.max(...P0.map(p => Math.abs(p[1] - P0[0][1]))).toFixed(3) }; },
    cam(k, along, c) { const x = X0 + along, z = this.z(k) + (this.zoff || 0), y = surf(x, z); c.position.set(x + 0.1, y + 1.5, z + 0.4); c.lookAt(x, y, z); c.updateMatrixWorld(true); c.matrixWorldInverse.copy(c.matrixWorld).invert(); },
    grab() { renderer.setRenderTarget(null); renderer.render(scene, camera); const gl = renderer.getContext(), W = renderer.domElement.width, H = renderer.domElement.height, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { px, W, H }; },
    // brightness along the track at 4 mm steps, 12 cm off its centre line (an outer lug column), and how strongly it repeats
    // at each of the two pitches, with the print drawn and with it switched off
    wave(k, along, zline) { const co = window.camOv; window.camOv = null; const sv = sledRoot.visible; sledRoot.visible = false; this.zoff = zline - this.z(k); this.cam(k, along, camera);
      const pts = []; for (let i = 0; i < 300; i++) { const x = X0 + along - 0.6 + i * 0.004, z = zline + 0.12; v.set(x, surf(x, z), z).project(camera); pts.push([v.x, v.y]); }
      const run = () => { const I = this.grab(); return pts.map(p => { const X = Math.round((p[0] * 0.5 + 0.5) * (I.W - 1)), Y = Math.round((p[1] * 0.5 + 0.5) * (I.H - 1)), i = (Y * I.W + X) * 4; return 0.3 * I.px[i] + 0.59 * I.px[i + 1] + 0.11 * I.px[i + 2]; }); };
      const amp = (L, pitch) => { const m = L.reduce((a, b) => a + b, 0) / L.length; let re = 0, im = 0; L.forEach((l, i) => { const ph = 2 * Math.PI * i * 0.004 / pitch; re += (l - m) * Math.cos(ph); im += (l - m) * Math.sin(ph); }); return 2 * Math.hypot(re, im) / L.length; };
      const mean = L => L.reduce((a, b) => a + b, 0) / L.length;
      printU.uPrK.value = 1; const A = run(); printU.uPrK.value = 0; const B = run(); printU.uPrK.value = 1; renderer.render(scene, camera);
      sledRoot.visible = sv; window.camOv = co; this.zoff = 0;
      const inView = pts.filter(p => Math.abs(p[0]) < 0.97 && Math.abs(p[1]) < 0.97).length;
      return { inView, on64: +amp(A, 0.064).toFixed(2), off64: +amp(B, 0.064).toFixed(2), on89: +amp(A, 0.089).toFixed(2), off89: +amp(B, 0.089).toFixed(2), on50: +amp(A, 0.05).toFixed(2), meanOn: +mean(A).toFixed(1), meanOff: +mean(B).toFixed(1) }; }
  };
  (function loop() { requestAnimationFrame(loop); const R = window.__pr, pn = R.pin; if (!pn) return; P.yaw = pn.yaw; P.yr = 0; CRASH.cool = 1; BOG.immune = 9; BOG.on = false; GS.warmth = 100;
    const L = R.path[R.path.length - 1]; if (!L || Math.hypot(P.x - L[0], P.z - L[1]) > 0.2) R.path.push([P.x, P.z]); })();
  return true; })()`);

// ride strip k from `from` for `len` metres with W held, heading pinned east; comes back with the ride's numbers
async function ride(k, len, from = 2) {
  await ev(`__pr.place(${k}, ${from})`); await sleep(700);
  await ev(`P.vx = 5; __pr.path = []; true`);
  const t0 = await ev("gameClock"); let o; await down("KeyW");
  try { for (;;) { await sleep(150); o = await J(`({ t: gameClock, a: P.x - ${SP.x}, v: Math.hypot(P.vx, P.vz), dz: P.z - __pr.z(${k}), pack: P.pack, cov: PRT.cov, foot: FOOT.on, cr: CRASH.on })`); if (o.a >= from + len || o.t - t0 > 25) break; } }
  finally { await up("KeyW"); }
  const end = o.a;
  await ev(`P.vx = P.vz = 0; P.x += 9; __pr.pin = null; true`); await sleep(500);        // roll well clear so the last metres are behind the belt
  console.log(`  ride strip ${k}: ${(end - from).toFixed(1)} m in ${(o.t - t0).toFixed(1)} s, ${(o.v * 3.6).toFixed(0)} km/h at the end, drift ${o.dz.toFixed(2)} m, P.pack ${o.pack.toFixed(2)}, cov ${o.cov.toFixed(2)}`);
  return { from, end, v: o.v };
}
const still = async (name, k, along, zline) => { if (NOSTILLS) return; await ev(`__pr.zoff = ${zline === undefined ? 0 : zline + " - __pr.z(" + k + ")"}; window.camOv = c => __pr.cam(${k}, ${along}, c); sledRoot.visible = false; true`); await sleep(350); await shot(name); await ev(`window.camOv = null; sledRoot.visible = true; __pr.zoff = 0; true`); };
const lineZ = async (a0, a1) => await J(`(() => { const p = __pr.path.filter(q => q[0] - ${SP.x} >= ${a0} && q[0] - ${SP.x} <= ${a1}); return p.reduce((s, q) => s + q[1], 0) / p.length; })()`);

// ---------- A. 45 cm, stock track
let zA = 0;
if (want("A")) {
  await ev(`GS.own.parts.track = "stock"; restat(); __pr.strip(0, 0.45)`);
  const r = await ride(0, 34); const A = await J(`__pr.read(6, ${(r.end - 3).toFixed(1)})`); console.log("A", JSON.stringify(A));
  ok(r.end - r.from >= 30, `A the sled rode ${(r.end - r.from).toFixed(0)} m of the strip`);
  ok(A.n >= 25 && A.has === A.n, `A every point of the ridden line has a print under it (${A.has} of ${A.n})`);
  ok(A.crMin >= 0.9, `A 45 cm of snow takes a crisp print (crisp ${A.crisp}, least ${A.crMin})`);
  ok(A.head >= 0.995 && A.qMax <= 0.08, `A the cells hold the heading (east ${A.head}) and the ridden line passes within ${A.qMax} m of the belt's centre line as they carry it`);
  ok(A.dErr <= 0.02, `A metres along the track run true from cell to cell (worst slip ${A.dErr} m against a 0.064 m lug pitch)`);
  ok(A.seams >= 40 && A.seam <= 0.005, `A neighbouring cells carry the same line to the edge they share (${A.seams} edges, worst ${A.seam} m)`);
  ok(A.kind === 0, "A a stock track writes the stock print");
  zA = await lineZ(10, 20);
  if (!NOSTILLS) { await ev(`__pr.place(0, ${(r.end + 2).toFixed(1)}); __pr.pin = null; camState.init = false; true`); await sleep(900); await shot("print_chase"); }
}

// ---------- B. the picture
if (want("B") && want("A")) {
  const w = await J(`__pr.wave(0, 14, ${zA})`); console.log("B stock", JSON.stringify(w));
  ok(w.inView === 300, "B the measured line is all in view");
  ok(w.on64 >= 1.5 && w.on64 >= 4 * Math.max(0.15, w.off64), `B the track's brightness repeats every 6.4 cm (${w.on64} with the print, ${w.off64} without)`);
  ok(w.on64 >= 2.5 * w.on50, `B and at that pitch, not at any (${w.on64} at 6.4 cm against ${w.on50} at 5 cm)`);
  await still("print_stock", 0, 14, zA);
  await ev(`GS.own.parts.track = "paddle"; restat(); __pr.strip(3, 0.45)`);
  const r = await ride(3, 22); const R = await J(`__pr.read(6, ${(r.end - 3).toFixed(1)})`), z3 = await lineZ(8, 16); console.log("B paddle", JSON.stringify(R));
  const w2 = await J(`__pr.wave(3, 12, ${z3})`); console.log("B paddle wave", JSON.stringify(w2));
  ok(R.kind === 2 && R.crMin >= 0.9, `B a paddle track writes a paddle print (kind ${R.kind}, crisp ${R.crisp})`);
  ok(w2.on89 >= 1.5 && w2.on89 >= 4 * Math.max(0.15, w2.off89) && w2.on89 > 2 * w2.on64, `B the paddle print repeats every 8.9 cm (${w2.on89}; ${w2.off89} without; ${w2.on64} at 6.4 cm)`);
  await still("print_paddle", 3, 12, z3);
  await ev(`GS.own.parts.track = "stock"; restat(); true`);
}

// ---------- C. 1.15 m of untouched powder
if (want("C")) {
  await ev(`GS.own.parts.track = "stock"; restat(); __pr.strip(1, 1.15); __pr.strip(2, 1.15)`);
  const r = await ride(1, 30); const C1 = await J(`__pr.read(12, ${(r.end - 3).toFixed(1)})`), z1 = await lineZ(12, 20); console.log("C first pass", JSON.stringify(C1));
  ok(r.end - r.from >= 20, `C the sled got ${(r.end - r.from).toFixed(0)} m through 1.15 m of powder`);
  ok(C1.has === C1.n && C1.crMax <= 0.1, `C the first pass through 1.15 m of powder leaves no print: covered (crisp ${C1.crisp}, most ${C1.crMax})`);
  const w = await J(`__pr.wave(1, 14, ${z1})`); console.log("C wave", JSON.stringify(w));
  ok(w.on64 <= Math.max(0.6, 1.8 * w.off64), `C no lug bars in the picture (${w.on64} with the print system, ${w.off64} without)`);
  ok(w.meanOn >= w.meanOff + 1, `C the trench reads as loose powder, whiter than a packed one (${w.meanOn} against ${w.meanOff})`);
  await still("print_deep_first", 1, 14, z1);
  // the same ride with the print system off: the plain packed trench
  await ev(`PRT.on = false; true`);
  const r0 = await ride(2, 30); await ev(`PRT.on = true; true`);
  const C0 = await J(`(() => { const P0 = __pr.path.filter(p => p[0] - ${SP.x} >= 12 && p[0] - ${SP.x} <= ${(r0.end - 3).toFixed(1)}); let df = 0, pr = 0; for (const p of P0) { const ix = Math.round((p[0] + HALF) / CELL), iz = Math.round((p[1] + HALF) / CELL); df += depthAt(ix, iz) / freshAt(ix, iz); if (printAt(p[0], p[1])) pr++; } return { n: P0.length, df: +(df / P0.length).toFixed(3), prints: pr }; })()`); console.log("C print off", JSON.stringify(C0));
  ok(C0.prints === 0, `F with PRT.on false the ride writes no print (${C0.prints} of ${C0.n} cells)`);
  ok(C1.df >= C0.df + 0.05 && C1.df <= 0.5, `C the powder fell back into the trench: its floor stands at ${C1.df} of the snow's depth, ${C0.df} with the print system off`);
  await still("print_deep_off", 2, 14, await lineZ(10, 20));
  // second pass down the first line
  const r2 = await ride(1, 30); const C2 = await J(`__pr.read(12, ${(Math.min(r.end, r2.end) - 5.5).toFixed(1)})`)   /* the belt reads the snow 2.4 m ahead and a cell is last written 1.7 m behind: the last 4 m of the first pass see untouched powder ahead */; console.log("C second pass", JSON.stringify(C2));
  console.log("C second pass, crisp by metre:", await ev(`(() => { const o = {}; for (const p of __pr.path) { const a = __pr.at(p[0], p[1]), m = Math.round(p[0] - ${SP.x}); if (a) o[m] = Math.min(o[m] === undefined ? 9 : o[m], +a.crisp.toFixed(2)); } return JSON.stringify(o); })()`), "soft", await ev("PRT.soft"), "dirt", await ev("PRT.dirt"));
  ok(C2.crMin >= 0.85, `C a second pass over the packed line leaves a crisp print (crisp ${C2.crisp}, least ${C2.crMin})`);
  const w2 = await J(`__pr.wave(1, 14, ${await lineZ(10, 20)})`); console.log("C second wave", JSON.stringify(w2));
  ok(w2.on64 >= 1.5 && w2.on64 >= 4 * Math.max(0.15, w2.off64), `C and the bars are in the picture now (${w2.on64}, ${w2.off64} without)`);
  await still("print_deep_second", 1, 14, await lineZ(10, 20));
}

// ---------- D. kinds
if (want("D")) {
  await ev(`__pr.strip(4, 0.45)`);
  for (const [id, kind, from] of [["hybrid", 3, 2], ["mountain", 2, 22], ["trail", 1, 42]]) {
    await ev(`GS.own.parts.track = ${JSON.stringify(id)}; restat(); true`);
    const r = await ride(4, 12, from); const D = await J(`__pr.read(${from + 4}, ${(r.end - 3).toFixed(1)})`);
    ok(D.has === D.n && D.n >= 6 && D.kind === kind, `D the ${id} track writes print kind ${kind} (got ${D.kind}, ${D.has} of ${D.n} cells)`);
    if (id === "hybrid") await still("print_stud", 4, from + 7, await lineZ(from + 4, from + 10));
  }
  await ev(`GS.own.parts.track = "stock"; restat(); true`);
}

// ---------- E. it lasts, and snowfall takes it
if (want("E") && want("A")) {
  const X = SP.x + 14;
  const tex = `(() => { const ix = Math.round((${X} + HALF) / CELL), iz = Math.round((${zA} + HALF) / CELL), c = chunks[(iz >> 5) * CPR + (ix >> 5)], k = ((iz & 31) * CH + (ix & 31)) * 4, o = ((iz - poz) * S + ix - pox) * 4; return { chunk: c && c.p ? [c.p[k], c.p[k + 1], c.p[k + 2], c.p[k + 3]] : null, tex: [prData[o], prData[o + 1], prData[o + 2], prData[o + 3]], d: depthAt(ix, iz) }; })()`;
  const e0 = await J(tex);
  await ev(`P.x = ${SP.x} + 400; P.z = ${SP.z} + 30; P.vx = P.vz = 0; recenter(P.x, P.z, true); true`); await sleep(1500);
  await ev(`__pr.place(0, 20); __pr.pin = null; true`); await sleep(800);
  const e1 = await J(tex), same = (a, b) => a && b && a.every((v, i) => Math.abs(v - b[i]) < 1e-4), near = (a, b) => a && b && Math.abs(a[0] - b[0]) < 1e-4 && Math.abs(a[1] - b[1]) < 1e-4 && Math.abs(a[2] - b[2]) < 0.05;   // a little snow settles back meanwhile
  console.log("E", JSON.stringify(e0), JSON.stringify(e1));
  ok(same(e0.chunk, e0.tex) && same(e1.chunk, e1.tex) && near(e0.chunk, e1.chunk) && Math.hypot(e1.chunk[2], e1.chunk[3]) > 0.85, "E the print is still there after the snow patch went 400 m away and came back, and the texture holds what the chunk holds");
  // twenty minutes of snowfall settling, in one step
  const before = await J(`printAt(${X}, ${zA})`);
  await ev(`(() => { const ix = Math.round((${X} + HALF) / CELL), iz = Math.round((${zA} + HALF) / CELL), c = chunks[(iz >> 5) * CPR + (ix >> 5)]; c.t = gameClock - 1200; return true; })()`);
  let after = before; for (let i = 0; i < 40; i++) { await sleep(250); after = await J(`printAt(${X}, ${zA})`); if (!after || after.crisp < before.crisp - 0.3) break; }
  const e2 = await J(tex);
  console.log("E snowfall", JSON.stringify(before), JSON.stringify(after), "depth", e0.d.toFixed(3), "->", e2.d.toFixed(3));
  ok(before && before.crisp > 0.9 && (!after || after.crisp < 0.2) && e2.d > e0.d + 0.1, `E snow settling back over the track takes the print with it (crisp ${before && before.crisp.toFixed(2)} -> ${after ? after.crisp.toFixed(2) : "gone"}, the trench ${e0.d.toFixed(2)} -> ${e2.d.toFixed(2)} m)`);
  ok(same(e2.chunk, e2.tex), "E and the texture followed");
}

// ---------- F. what it costs
if (want("F") && want("A")) {
  await ev(`__pr.place(0, 20); __pr.pin = null; camState.init = false; true`); await sleep(1200);
  const cost = JSON.parse(await ev(`(async () => { const run = k => new Promise(res => { printU.uPrK.value = k; const T = []; let last = performance.now(); const f = () => { const n = performance.now(); T.push(n - last); last = n; if (T.length < 90) requestAnimationFrame(f); else { T.sort((a, b) => a - b); res(T[45]); } }; requestAnimationFrame(f); });
    const on = [], off = []; await run(1); for (let i = 0; i < 5; i++) { off.push(await run(0)); on.push(await run(1)); } printU.uPrK.value = 1; return JSON.stringify({ on: Math.min(...on), off: Math.min(...off), calls: renderer.info.render.calls }); })()`));
  console.log("F frame", JSON.stringify(cost));
  console.log(`  (logged, not asserted: frame-to-frame wall time in a headless window jumps by whole vsyncs, 12 to 44 ms either way on the same build; the GPU timer in g3_printperf.mjs is the measure) F the print adds ${(cost.on - cost.off).toFixed(2)} ms to a ${cost.off.toFixed(1)} ms frame looking down the track (headless, median of 90, best of 5)`);
}
console.log(fails ? `FAILED ${fails}` : "ALL OK");
await done(fails ? 1 : 0);
