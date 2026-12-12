// W5 (art & world lane, loop/ART.md item 5): the sea. It was shaded by one product of two sines (an 18 m by 22 m
// checker, the same square to the horizon) with 3.7 m stripes over it: from the quay, from a hill and from the air
// every stretch of water was a tablecloth (beta 0626 #4, 0629 #6, 0631 #2). It is waves now: eight trains of
// different length and heading whose crests wander and come in groups, lit through the surface normal, each fading
// into roughness as it gets smaller than the pixels that draw it, with wind patches over them.
//   What is measured: looking down on open water from 150 m and 60 m, a block of the frame is read back and each row
//   and column is compared with itself moved along (autocorrelation, lags from 2 m up). A repeating pattern scores
//   near 1 at its period; water with no repeat stays low at every lag.
//   NOSTILLS=1 for the asserts only. Stills: w5_<view>_<day|dusk|night>.jpg.  PERF=1 adds what the water costs (GPU timer).
import { boot, ev, shot, sleep, done, reload } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const STILLS = !process.env.NOSTILLS;

await boot();
const kit = async () => {
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; camMode = 0; camState.init = false; true");
await ev(`(() => {
  WX.at = () => 0; GS.storm = 0; GS.hour = (Math.floor(GS.hour / 24) + 120) * 24 + 12; GS.warmth = 100; updSky();
  QG.on = false; QG.apply(0); renderer.setPixelRatio(1.5); if (window.TLXPOST && TLXPOST.resize) TLXPOST.resize();
  const W = window.__w5 = {};
  const rr = renderer.render.bind(renderer); W.rr = rr; renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); };
  W.cam = (x, y, z, lx, ly, lz) => { window.camOv = c => { c.position.set(x, y, z); c.lookAt(lx, ly, lz); c.updateMatrixWorld(true); }; };
  W.park = (x, z) => { P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); };
  const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
  /* the nearest shore to (cx, cz) with open water for 400 m beyond it: the last dry point, and the heading out */
  W.shore = (cx, cz) => { let best = null;
    for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a);
      for (let r = 6; r < 400; r += 3) { if (!isSea(cx + dx * r, cz + dz * r)) continue;
        let open = true; for (let q = r; q < r + 400; q += 10) if (!isSea(cx + dx * q, cz + dz * q)) { open = false; break; }
        if (open && (!best || r < best.r)) best = { r, x: cx + dx * (r - 4), z: cz + dz * (r - 4), dx, dz };
        break; } }
    return best; };
  /* the middle n x n of the frame as the plain scene render draws it: luma rows */
  W.read = n => { const gl = renderer.getContext(); renderer.setRenderTarget(null); window.camOv(camera); W.rr(scene, camera); const b = new Uint8Array(n * n * 4);
    gl.readPixels((gl.drawingBufferWidth - n) >> 1, (gl.drawingBufferHeight - n) >> 1, n, n, gl.RGBA, gl.UNSIGNED_BYTE, b);
    const L = new Float32Array(n * n); for (let i = 0; i < n * n; i++) L[i] = 0.299 * b[i * 4] + 0.587 * b[i * 4 + 1] + 0.114 * b[i * 4 + 2]; return L; };
  /* one line's likeness to itself moved by lag (after its own mean and slope are taken off), averaged over lines */
  W.auto = (L, n, col, lagMin) => { const lags = []; const N = n, lines = [];
    for (let j = 4; j < n; j += 12) { const v = new Float32Array(N); let sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (let i = 0; i < N; i++) { const y = col ? L[i * n + j] : L[j * n + i]; v[i] = y; sx += i; sy += y; sxx += i * i; sxy += i * y; }
      const b = (N * sxy - sx * sy) / (N * sxx - sx * sx), a = (sy - b * sx) / N; for (let i = 0; i < N; i++) v[i] -= a + b * i; lines.push(v); }
    let peak = -1, at = 0;
    for (let lag = lagMin; lag <= N >> 1; lag++) { let num = 0, den = 0;
      for (const v of lines) { for (let i = 0; i + lag < N; i++) num += v[i] * v[i + lag]; for (let i = 0; i < N; i++) den += v[i] * v[i] * (N - lag) / N; }
      const c = den > 1e-6 ? num / den : 0; if (c > peak) { peak = c; at = lag; } }
    return { peak: +peak.toFixed(3), at }; };
  W.look = (n, mpp) => { const L = W.read(n); let s = 0, s2 = 0, hi = 0; for (let i = 0; i < L.length; i++) { s += L[i]; s2 += L[i] * L[i]; if (L[i] > 250) hi++; }
    const m = s / L.length, lagMin = Math.max(4, Math.round(2 / mpp));
    return { luma: +m.toFixed(1), std: +Math.sqrt(Math.max(0, s2 / L.length - m * m)).toFixed(2), clip: +(hi / L.length * 100).toFixed(2), row: W.auto(L, n, false, lagMin), col: W.auto(L, n, true, lagMin) }; };
  return true; })()`);
await sleep(1200);
};
await kit();

const dep = await J("(() => { const s = SITES.find(s => s.type === 'depot') || SITES[0]; return { x: s.x, z: s.z }; })()");
const SH = await J(`__w5.shore(${dep.x}, ${dep.z})`);
ok(!!SH, `0 open water within 400 m of the quay (${SH ? `shore ${SH.r} m off at ${Math.round(SH.x)}, ${Math.round(SH.z)}` : "none"})`);
if (!SH) await done(1);
const O = { x: SH.x + SH.dx * 190, z: SH.z + SH.dz * 190 };                 // open water, 190 m out
await ev(`__w5.park(${SH.x - SH.dx * 12}, ${SH.z - SH.dz * 12}); true`); await sleep(2500);
const fov = await J("camera.fov"), bufH = await J("renderer.getContext().drawingBufferHeight");
const mpp = h => 2 * h * Math.tan(fov * Math.PI / 360) / bufH;             // metres a pixel, looking straight down from h
const hour = async h => { await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + ${h}; updSky(); true`); await sleep(1500); };
const down = async h => { await ev(`__w5.cam(${O.x}, ${h}, ${O.z}, ${O.x + SH.dx * h * 0.05}, 0, ${O.z + SH.dz * h * 0.05}); true`); await sleep(700); };

const N = 384, res = {};
for (const [cond, h] of [["day", 12], ["night", 23]]) {
  await hour(h);
  for (const up of [150, 60]) { await down(up); const r = res[cond + up] = await J(`__w5.look(${N}, ${mpp(up)})`);
    console.log(cond, "from", up, "m,", (mpp(up) * N).toFixed(0), "m of water across the block:", JSON.stringify(r), "(lag in px,", mpp(up).toFixed(3), "m each)"); }
}
const pk = k => Math.max(res[k].row.peak, res[k].col.peak);
ok(pk("day150") < 0.45 && pk("day60") < 0.45, `1a by day the water does not repeat: no line of it is like itself moved along (strongest likeness ${pk("day150")} from 150 m, ${pk("day60")} from 60 m; under 0.45, the old checker gave 0.8 and more)`);
ok(pk("night150") < 0.45 && pk("night60") < 0.45, `1b nor by night (${pk("night150")}, ${pk("night60")})`);
ok(res.day150.std >= 1.2 && res.day60.std >= 1.2, `2 it is not one flat tone either: waves show from above (luma spread ${res.day150.std} from 150 m, ${res.day60.std} from 60 m; 1.2 at least)`);
ok(res.day60.luma >= 25 && res.day60.luma <= 150 && res.day150.luma >= 25 && res.day150.luma <= 150, `3a by day it is dark water, not black and not milk (mean luma ${res.day150.luma}, ${res.day60.luma}; 25-150)`);
ok(res.night60.luma <= 60 && res.night150.luma <= 60 && res.night60.clip < 0.5, `3b nothing in it glows at night (mean luma ${res.night150.luma}, ${res.night60.luma}; 60 at most; ${res.night60.clip} % clipped)`);
// the waves move
await hour(12); await down(60);
const mv = await J(`(() => { const A = __w5.read(128); seaU.uTime.value += 1.5; const B = __w5.read(128); let d = 0; for (let i = 0; i < A.length; i++) d += Math.abs(A[i] - B[i]); return +(d / A.length).toFixed(2); })()`);
ok(mv >= 0.4, `4 the water moves: 1.5 s later the same block differs (mean ${mv} of 255 a pixel; 0.4 at least)`);
// the same sea at a grazing angle: far water is calm in the picture (no sparkle of unresolved waves)
await ev(`__w5.cam(${SH.x}, 35, ${SH.z}, ${SH.x + SH.dx * 2000}, 0, ${SH.z + SH.dz * 2000}); true`); await sleep(900);
const far = await J(`(() => { const n = 96, L = __w5.read(n); let d = 0, c = 0; for (let j = 0; j < n; j++) for (let i = 0; i + 1 < n; i++) { d += Math.abs(L[j * n + i] - L[j * n + i + 1]); c++; } return +(d / c).toFixed(2); })()`);
ok(far <= 6, `5 far water does not sparkle pixel to pixel (35 m up, looking 2 km out: neighbours differ by ${far} of 255 on average; 6 at most)`);

if (process.env.PERF) {
  // what the sea costs: the plain scene drawn 40 times with the water and 40 without it, in turn, each inside a GPU timer
  // query (headless frame times scatter; the difference of two medians of the same view, taken together, holds)
  await ev(`(() => { const gl = renderer.getContext(), ext = renderer.extensions.get("EXT_disjoint_timer_query_webgl2");
    __w5.gpu = async () => { if (!ext) return null; const run = async on => { sea.visible = on; const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.camOv(camera); __w5.rr(scene, camera); gl.endQuery(ext.TIME_ELAPSED_EXT);
        for (let i = 0; i < 200; i++) { await new Promise(r => setTimeout(r, 4)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) { const v = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); return v; } } return -1; };
      const A = [], B = []; for (let k = 0; k < 40; k++) { A.push(await run(true)); B.push(await run(false)); } sea.visible = true;
      const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], p10 = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length * 0.1)];
      return { withSea: +med(A).toFixed(2), without: +med(B).toFixed(2), sea: +(med(A) - med(B)).toFixed(2), p10with: +p10(A).toFixed(2), p10without: +p10(B).toFixed(2), px: gl.drawingBufferWidth + "x" + gl.drawingBufferHeight }; };
    return true; })()`);
  for (const up of [60, 6]) { await down(up); await sleep(600); console.log(`perf, water filling the frame from ${up} m (GPU ms a plain scene render):`, await ev("__w5.gpu().then(r => JSON.stringify(r))").catch(e => String(e))); }
  await ev(`__w5.cam(${SH.x - SH.dx * 2}, ${await J(`surf(${SH.x - SH.dx * 2}, ${SH.z - SH.dz * 2})`) + 1.7}, ${SH.z - SH.dz * 2}, ${SH.x + SH.dx * 300}, 0, ${SH.z + SH.dz * 300}); true`); await sleep(600);
  console.log("perf, standing at the quay's edge:", await ev("__w5.gpu().then(r => JSON.stringify(r))").catch(e => String(e)));
}

// a storm steepens it, and far water stays calm in the picture
await hour(12); await ev("WX.at = () => 1; GS.storm = 1; updSky(); true"); await sleep(1500); await down(60);
const stm = await J(`__w5.look(${N}, ${mpp(60)})`), ruf = await J("seaU.uRuf.value");
await ev("WX.at = () => 0; GS.storm = 0; updSky(); true"); await sleep(800);
console.log("storm from 60 m:", JSON.stringify(stm), "uRuf", ruf);
ok(ruf > 1.5 && Math.max(stm.row.peak, stm.col.peak) < 0.45 && stm.clip < 0.5, `6 a storm steepens the waves and they still do not repeat (steepness x${ruf}; likeness ${Math.max(stm.row.peak, stm.col.peak)}; ${stm.clip} % clipped)`);

if (STILLS) {
  const gy = await J(`surf(${SH.x - SH.dx * 2}, ${SH.z - SH.dz * 2})`);
  const px = -SH.dz, pz = SH.dx;                                           // along the shore
  for (const cond of (process.env.CONDS || "day,dusk,night").split(",")) {
    await hour(cond === "night" ? 23 : cond === "dusk" ? 17.2 : 12);
    const snap = async (name, c, l) => { await ev(`__w5.cam(${c[0]}, ${c[1]}, ${c[2]}, ${l[0]}, ${l[1]}, ${l[2]}); CRASH.cool = 1; GS.warmth = 100; true`); await sleep(1100); await shot(`w5_${name}_${cond}`); };
    await snap("seat", [SH.x - SH.dx * 2, gy + 1.7, SH.z - SH.dz * 2], [SH.x + SH.dx * 300, 0, SH.z + SH.dz * 300]);                  // standing at the water's edge
    await snap("seat_along", [SH.x - SH.dx * 2, gy + 1.7, SH.z - SH.dz * 2], [SH.x + SH.dx * 200 + px * 300, 0, SH.z + SH.dz * 200 + pz * 300]);
    await snap("near", [SH.x + SH.dx * 1, gy + 2.5, SH.z + SH.dz * 1], [SH.x + SH.dx * 14, 0, SH.z + SH.dz * 14]);                     // the water at your feet
    await snap("air35", [SH.x - SH.dx * 20, gy + 35, SH.z - SH.dz * 20], [SH.x + SH.dx * 160, 0, SH.z + SH.dz * 160]);
    await snap("air190", [SH.x - SH.dx * 60 - px * 200, 190, SH.z - SH.dz * 60 - pz * 200], [SH.x + SH.dx * 250 + px * 500, 0, SH.z + SH.dz * 250 + pz * 500]);   // along the fjord
    await snap("top150", [O.x, 150, O.z], [O.x + SH.dx * 8, 0, O.z + SH.dz * 8]);
    await snap("top60", [O.x, 60, O.z], [O.x + SH.dx * 3, 0, O.z + SH.dz * 3]);
    // toward the light: the sun's (or the moon's) road on the water
    const sun = await J(`(() => { const l = Math.hypot(sunDir.x, sunDir.z) || 1; return [sunDir.x / l, sunDir.z / l]; })()`).catch(() => null);   // the light the game lights the world with (the moon's by night)
    if (sun) await snap("glitter", [O.x, 3, O.z], [O.x + sun[0] * 400, 0, O.z + sun[1] * 400]);
  }
}
// the Low preset (phones) draws five of the trains: it must build, and not repeat either
await ev(`localStorage.setItem("tracklayer.set.v1", JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("tracklayer.set.v1") || "{}"), { gfx: "low" }))); true`);
await reload(); await kit();
const lowOn = await J("GFX.low");
await ev(`__w5.park(${SH.x - SH.dx * 12}, ${SH.z - SH.dz * 12}); true`); await sleep(2500); await hour(12);
const bufL = await J("renderer.getContext().drawingBufferHeight"), mppL = 2 * 60 * Math.tan(fov * Math.PI / 360) / bufL;
await down(60); const low = await J(`__w5.look(${Math.min(N, 256)}, ${mppL})`);
console.log("low preset from 60 m:", JSON.stringify(low), "GFX.low", lowOn);
ok(lowOn && Math.max(low.row.peak, low.col.peak) < 0.45 && low.std >= 1.2 && low.luma >= 25 && low.luma <= 180, `7 on the Low preset too (likeness ${Math.max(low.row.peak, low.col.peak)}, luma spread ${low.std}, mean ${low.luma})`);
if (STILLS) { const gy = await J(`surf(${SH.x - SH.dx * 2}, ${SH.z - SH.dz * 2})`);
  await ev(`__w5.cam(${SH.x - SH.dx * 2}, ${gy + 1.7}, ${SH.z - SH.dz * 2}, ${SH.x + SH.dx * 300}, 0, ${SH.z + SH.dz * 300}); true`); await sleep(1100); await shot("w5_seat_day_low"); }
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
