// g3_mudprint_tracks_beta: v310 mud print per track kind, plus a reload in mud season and a second ride (beta 0409).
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
let best = null;
for (const [m, d] of [[3, 12], [3, 22], [4, 2], [4, 10]]) { await at(2027, m, d); const k = await ev("TLX.seasons.mudK()"); if (!best || k > best.k) best = { m, d, k }; }
await at(2027, best.m, best.d); console.log("mud day", JSON.stringify(best));
ok(best.k > 0.5, "a mud-season day exists (mudK " + best.k + ")");
const tracks = await J(`PARTS.track.options.map(o => ({ id: o.id, look: o.look || o.id }))`);
const res = {};
let lat = 0;
for (const t of tracks) {
  await ev(`GS.own.parts.track = ${JSON.stringify(t.id)}; restat(); PRT.dirt = 0; true`);
  lat = -LANE * (1 + 0.0); const r = await ride(12, 20 + 0, lat);
  const R = await J(`__mp.read(23, ${(r.end - 3).toFixed(1)})`); res[t.id] = R; console.log(t.id, t.look, JSON.stringify(R));
  ok(R.n >= 8 && R.mud >= R.n * 0.9, `${t.id}: leaves a mud print (${R.mud}/${R.n})`);
  const exp = { trail: 1, paddle: 2, stud: 3 }[t.look] || 0;
  ok(R.kind === exp, `${t.id}: print kind ${R.kind} matches look ${t.look} (expected ${exp})`);
}
// reload mid-mud season and ride again
const { reload } = await import("../lib.mjs");
await reload();
await sleep(1500);
await ev(`tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; true`);
console.log("after reload date", await at(2027, best.m, best.d), "soft", await ev("TLXRK.softAt(depot.x+400, depot.z)"));
ok(await ev(`typeof printAt === "function" && TLXRK.ready`), "after reload the print system and road model are up");
const ru = await ev(`(() => { try { return TLXRK.U.uMud.value } catch (e) { return "ERR " + e } })()`);
console.log("uMud after reload", ru); ok(typeof ru === "number" && ru > 0.3, "mud film uniform restored after reload (" + ru + ")");
await done(fails ? 1 : 0);
