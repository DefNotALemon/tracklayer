// W6e (art & world lane, loop/ART.md item 6e; beta 0631 #3): a shore bluff's face from a metre or three off. In the
// fine snow patch the rock's edge was a soft band metres wide (the patch reads the ground's slope from the 4 m grid,
// and the mask eased over a tenth of the normal's y), so the ground above the lip showed big soft dark blobs, and the
// ledge snow had no detail under a metre: smooth white lobes, "cartoon paint". Close to, the rock's edge is ragged at
// the scale of stones now and the ledge snow lies in thin broken lines; from far off both ease to what they were.
//   NOSTILLS=1 for the asserts only. Stills: w6e_<view><i>_<day|night>.jpg.  VILLAGE=<site id> (default dyfjord).
import { boot, ev, shot, sleep, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const STILLS = !process.env.NOSTILLS, ID = process.env.VILLAGE || "dyfjord";

await boot();
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; camMode = 0; camState.init = false; true");
await ev(`(() => {
  WX.at = () => 0; GS.storm = 0; GS.hour = (Math.floor(GS.hour / 24) + 120) * 24 + 12; GS.warmth = 100; updSky();
  QG.on = false; QG.apply(0); renderer.setPixelRatio(1.5); if (window.TLXPOST && TLXPOST.resize) TLXPOST.resize();
  const W = window.__w6e = {}; W.s = SITES.find(q => q.id === "${ID}");
  const rr = renderer.render.bind(renderer); W.rr = rr; renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); };
  W.cam = (x, y, z, lx, ly, lz) => { W.d = Math.hypot(x - lx, y - ly, z - lz); window.camOv = c => { c.position.set(x, y, z); c.lookAt(lx, ly, lz); c.updateMatrixWorld(true); }; };
  W.park = (x, z) => { P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); };
  const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
  W.lips = R => { const out = [], g = far.geometry, p = g.attributes.position, t = g.attributes.aMeltT, n = Math.round(Math.sqrt(p.count));
    for (let v = n; v < p.count - n; v++) { if (t.getX(v) < 0 || p.getY(v) < 4.5) continue; const x = p.getX(v), z = p.getZ(v); if (Math.hypot(x - W.s.x, z - W.s.z) > R) continue;
      let dx = 0, dz = 0; for (const [o, ox, oz] of [[-1, -1, 0], [1, 1, 0], [-n, 0, -1], [n, 0, 1]]) if (t.getX(v + o) < 0) { dx += ox; dz += oz; }
      const l = Math.hypot(dx, dz); if (l < 0.5) continue; out.push({ x, z, y: +p.getY(v).toFixed(1), dx: dx / l, dz: dz / l }); }
    return out; };
  /* the middle w x h of the frame the game shows, every second pixel. How sharp is the line between stone and snow:
     lo and hi are 30 % and 70 % of the way from the block's 5th to its 95th percentile; a crossing is a run of
     pixels between them with lo on one side and hi on the other, along rows and along columns. A soft band is a long
     crossing; soft paint is a lot of the block in between. px is metres a pixel at the look-at point. With stone set,
     the two sides are named by what they are instead (stone: under 150 and grey; snow: over 185, or blue as snow in
     shade is), so a drift's soft shadow on the snow above a lip is not counted as an edge. */
  W.edge = (w, h, stone) => { const gl = renderer.getContext(); renderer.setRenderTarget(null); window.camOv(camera);
    const chain = window.TLXPOST && TLXPOST.on(), gr = chain ? TLXPOST.fx.grain : 0, vg = chain ? TLXPOST.fx.vig : 0; if (chain) { TLXPOST.fx.grain = 0; TLXPOST.fx.vig = 0; }
    if (!(chain && TLXPOST.render(scene, camera))) W.rr(scene, camera);
    if (chain) { TLXPOST.fx.grain = gr; TLXPOST.fx.vig = vg; }
    const b = new Uint8Array(w * h * 4); gl.readPixels((gl.drawingBufferWidth - w) >> 1, (gl.drawingBufferHeight - h) >> 1, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    const nw = w >> 1, nh = h >> 1, L = new Float32Array(nw * nh), C = new Int8Array(nw * nh); let s = 0;
    for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) { const o = ((j * 2) * w + i * 2) * 4, l = 0.299 * b[o] + 0.587 * b[o + 1] + 0.114 * b[o + 2], bl = b[o + 2] - b[o]; s += L[j * nw + i] = l; C[j * nw + i] = l < 150 && bl < 18 ? -1 : l > 185 || bl > 30 ? 1 : 0; }
    const srt = Float32Array.from(L).sort(), p5 = srt[Math.floor(srt.length * 0.05)], p95 = srt[Math.floor(srt.length * 0.95)], lo = p5 + (p95 - p5) * 0.3, hi = p5 + (p95 - p5) * 0.7;
    if (!stone) for (let k = 0; k < L.length; k++) C[k] = L[k] <= lo ? -1 : L[k] >= hi ? 1 : 0;
    let mid = 0, fine = 0; for (let k = 0; k < L.length; k++) { if (C[k] === 0) mid++; if (k % nw) fine += Math.abs(L[k] - L[k - 1]); }
    const runs = []; const scan = (len, n, at) => { for (let a = 0; a < n; a++) { let side = 0, run = 0; for (let q = 0; q < len; q++) { const sd = C[at(a, q)];
      if (sd === 0) { run++; continue; } if (side && sd !== side) runs.push(run + 1); side = sd; run = 0; } } };
    scan(nw, nh, (a, q) => a * nw + q); scan(nh, nw, (a, q) => q * nw + a); runs.sort((x, y) => x - y);
    const px = 2 * W.d * Math.tan(camera.fov * Math.PI / 360) / gl.drawingBufferHeight * 2, pc = f => runs.length ? +(runs[Math.floor((runs.length - 1) * f)] * px).toFixed(3) : 0;
    return { luma: +(s / L.length).toFixed(1), p5: Math.round(p5), p95: Math.round(p95), mid: +(mid / L.length).toFixed(3), fine: +(fine / L.length).toFixed(2), n: runs.length, per: +(runs.length / (nw + nh)).toFixed(2), med: pc(0.5), p90: pc(0.9), px: +px.toFixed(4) }; };
  return true; })()`);
await sleep(1200);

const all = await J(`__w6e.lips(320)`);
const pick = []; for (const q of all.sort((a, b) => b.y - a.y || a.x - b.x)) { if (pick.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 60)) pick.push(q); if (pick.length === 3) break; }
console.log("lips", all.length, "picked", JSON.stringify(pick));
ok(pick.length >= 2, `0 ${ID} has a shore bluff to look at (${all.length} lip vertices, ${pick.length} picked)`);
if (pick.length < 2) await done(1);

// the views: the sled stands 12 m in from the lip, so the fine patch draws the face and the ground above it
const park = q => `__w6e.park(${q.x - q.dx * 12}, ${q.z - q.dz * 12});`;
const V = {
  // the face square on from 3 m off it, at half its height
  face: q => `__w6e.cam(${q.x + q.dx * 7}, ${(q.y * 0.5 + 0.4).toFixed(2)}, ${q.z + q.dz * 7}, ${q.x + q.dx * 4}, ${(q.y * 0.5).toFixed(2)}, ${q.z + q.dz * 4});`,
  // the ground above the lip, from a rider's eye 6 m in from it
  lip: q => `__w6e.cam(${q.x - q.dx * 6}, surf(${q.x - q.dx * 6}, ${q.z - q.dz * 6}) + 1.7, ${q.z - q.dz * 6}, ${q.x + q.dx * 1}, ${(q.y - 0.6).toFixed(2)}, ${q.z + q.dz * 1});`,
  // along the face from the lip, as a rider standing at the edge sees it
  along: q => `__w6e.cam(${q.x + q.dx * 1 + q.dz * 2}, ${(q.y + 1.2).toFixed(2)}, ${q.z + q.dz * 1 - q.dx * 2}, ${q.x + q.dx * 5 - q.dz * 14}, ${(q.y * 0.4).toFixed(2)}, ${q.z + q.dz * 5 + q.dx * 14});`,
  // where the face meets the snow, from a rider's eye standing a metre inside the lip and looking down over it
  top: q => `__w6e.cam(${q.x - q.dx * 1 + q.dz * 1}, ${(q.y + 1.7).toFixed(2)}, ${q.z - q.dz * 1 - q.dx * 1}, ${q.x + q.dx * 2.5 - q.dz * 3}, ${(q.y - 2.5).toFixed(2)}, ${q.z + q.dz * 2.5 + q.dx * 3});`,
  // the same face from 34 m off shore (w6c's view): what it has to keep
  off: q => `__w6e.cam(${q.x + q.dx * 34}, 6, ${q.z + q.dz * 34}, ${q.x + q.dx * 4}, ${(q.y * 0.5).toFixed(2)}, ${q.z + q.dz * 4});`,
};
const hour = h => `GS.hour = Math.floor(GS.hour / 24) * 24 + ${h}; updSky();`;
const R = [];
for (const q of pick) {
  const r = { q };
  for (const v of ["face", "top", "off"]) { await ev(`(() => { ${hour(12)} ${park(q)} ${V[v](q)} return true; })()`); await sleep(v === "face" ? 1800 : 900); r[v] = await J(`__w6e.edge(960, 540, ${v === "top"})`); }
  R.push(r); console.log("at", q.x, q.z, "face", JSON.stringify(r.face), "top", JSON.stringify(r.top), "off", JSON.stringify(r.off));
}
const L = (v, k) => R.map(r => r[v][k]).join(", ");
ok(R.every(r => r.face.p95 - r.face.p5 >= 60), `1a from 3 m the face shows stone and snow (5th to 95th percentile of luma ${R.map(r => r.face.p5 + "-" + r.face.p95).join(", ")}; 60 apart at least)`);
ok(R.every(r => r.face.p90 <= 0.3), `1b the line between stone and snow is no soft band (the widest tenth of the crossings ${L("face", "p90")} m, median ${L("face", "med")} m; 0.3 m at most. Main 0.38, 0.03, 0.36)`);
ok(R.every(r => r.face.per >= 3.4), `1c and the snow on it lies in broken lines, not in a few smooth lobes (edges crossed per row or column of the block ${L("face", "per")}; 3.4 at least. Main 2.6, 4.2, 3.1)`);
ok(R.every(r => r.face.fine >= 3.0), `1d the face has grain at this distance (mean luma step between neighbours ${L("face", "fine")}; 3 at least. Main 2.0, 1.1, 2.1)`);
ok(R.every(r => r.top.n < 40 || r.top.p90 <= 0.3), `2 where the face meets the snow above it, seen from the lip, the stone ends in a ragged line and not in a grey haze (stone to snow, the widest tenth of the crossings ${L("top", "p90")} m of ${L("top", "n")}, median ${L("top", "med")} m; 0.3 m at most. Main 0.48, 0.13, 0.35)`);
ok(R.every(r => r.off.p95 - r.off.p5 >= 60 && r.off.luma > 70 && r.off.luma < 190), `3 from 34 m off shore it is still bedded rock with snow on it (mean luma ${L("off", "luma")}, 5th to 95th ${R.map(r => r.off.p5 + "-" + r.off.p95).join(", ")})`);

// night: the stone's new detail does not glow
const q0 = pick[0];
await ev(`(() => { ${hour(23)} ${park(q0)} ${V.face(q0)} return true; })()`); await sleep(1500); const nf = await J(`__w6e.edge(960, 540)`);
await ev(`(() => { ${V.lip(q0)} return true; })()`); await sleep(900); const nl = await J(`__w6e.edge(960, 540)`);
ok(nf.p95 <= nl.p95 + 6, `4 at night nothing on the face is brighter than the snow above it (95th percentile: face ${nf.p95}, top ${nl.p95})`);

if (STILLS) {
  const S = await J(`(() => { const s = __w6e.s, V = s.vplan; return { x: s.x, z: s.z, n: V ? V.n : [0, 1], t: V ? V.t : [1, 0], qd: V ? V.qd : 100 }; })()`);
  const [nx, nz] = S.n, [tx, tz] = S.t, at = (u, v) => [S.x + tx * u + nx * v, S.z + tz * u + nz * v];
  for (const cond of (process.env.CONDS || "day,night").split(",")) {
    const hr = cond === "night" ? 23 : 12;
    for (let i = 0; i < pick.length; i++) { const q = pick[i];
      for (const v of ["face", "top", "lip", "along", "off"]) { await ev(`(() => { ${hour(hr)} ${park(q)} ${V[v](q)} return true; })()`); await sleep(v === "face" ? 1700 : 900); await shot(`w6e_${v}${i}_${cond}`); }
    }
    // beta 0631's own still: from the seat on the shore street, looking along the lip (w6d_coast's seat view)
    const e2 = at(200, S.qd - 4);
    const e = await J(`(() => { const S = ${JSON.stringify(S)}; for (let u = -60; u >= -260; u -= 8) for (const back of [14, 22, 30]) { const x = S.x + S.t[0] * u + S.n[0] * (S.qd - back), z = S.z + S.t[1] * u + S.n[1] * (S.qd - back); if (!isSea(x, z) && !obNear(x, z, 9)) return [x, z]; } return [S.x, S.z]; })()`);
    await ev(`${hour(hr)} __w6e.park(${e[0]}, ${e[1]}); __w6e.cam(${e[0]}, surf(${e[0]}, ${e[1]}) + 1.7, ${e[1]}, ${e2[0]}, 2, ${e2[1]}); true`); await sleep(1500); await shot(`w6e_seat_${cond}`);
  }
}
if (process.env.PERF) {
  // what a face filling the frame costs: the plain scene drawn 40 times inside a GPU timer, from 3 m and from the lip (run on main and on the worktree, compare the p10)
  await ev(`(() => { const gl = renderer.getContext(), ext = renderer.extensions.get("EXT_disjoint_timer_query_webgl2");
    __w6e.gpu = async () => { if (!ext) return null; const v = [];
      for (let k = 0; k < 40; k++) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.camOv(camera); __w6e.rr(scene, camera); gl.endQuery(ext.TIME_ELAPSED_EXT);
        for (let i = 0; i < 200; i++) { await new Promise(r => setTimeout(r, 4)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) { v.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); break; } } }
      v.sort((a, b) => a - b); return { n: v.length, p10: +v[Math.floor(v.length * 0.1)].toFixed(2), med: +v[v.length >> 1].toFixed(2), calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; };
    return true; })()`);
  for (const v of ["face", "top", "along"]) { await ev(`(() => { ${hour(12)} ${park(q0)} ${V[v](q0)} return true; })()`); await sleep(1500);
    console.log(`perf ${v} (GPU ms a plain scene render):`, await ev("__w6e.gpu().then(r => JSON.stringify(r))").catch(e => String(e))); }
}
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
