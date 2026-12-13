// W6f (art & world lane, loop/ART.md item 6f; beta 0634 #3): bare stone from arm's length. 6e broke the edge of bare
// stone with stone-sized noise, but drew that edge a fixed few centimetres wide and with nothing finer than 8 cm in
// it: from 3 m that is a line, from under a metre (on foot beside a bank, the seat against a bluff) it is a soft
// band 30 pixels wide round big smooth tongues, and the stone's grain is blurred the same way. Close to, the edge
// is now as wide as a pixel or two whatever the distance, and has detail down to a centimetre.
//   NOSTILLS=1 for the asserts only. Stills: w6f_<view><i>_<day|night>.jpg.  VILLAGE=<site id> (default dyfjord).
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
  const W = window.__w6f = {}; W.s = SITES.find(q => q.id === "${ID}");
  const rr = renderer.render.bind(renderer); W.rr = rr; renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); };
  W.cam = (x, y, z, lx, ly, lz) => { window.camOv = c => { c.position.set(x, y, z); c.lookAt(lx, ly, lz); c.updateMatrixWorld(true); }; };
  W.park = (x, z) => { P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); };
  const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
  W.lips = R => { const out = [], g = far.geometry, p = g.attributes.position, t = g.attributes.aMeltT, n = Math.round(Math.sqrt(p.count));
    for (let v = n; v < p.count - n; v++) { if (t.getX(v) < 0 || p.getY(v) < 4.5) continue; const x = p.getX(v), z = p.getZ(v); if (Math.hypot(x - W.s.x, z - W.s.z) > R) continue;
      let dx = 0, dz = 0; for (const [o, ox, oz] of [[-1, -1, 0], [1, 1, 0], [-n, 0, -1], [n, 0, 1]]) if (t.getX(v + o) < 0) { dx += ox; dz += oz; }
      const l = Math.hypot(dx, dz); if (l < 0.5) continue; out.push({ x, z, y: +p.getY(v).toFixed(1), dx: dx / l, dz: dz / l }); }
    return out; };
  /* where a ray from (x, y, z) toward (lx, ly, lz) meets the snow's top: the camera then stands back metres short of it, looking on along the ray */
  W.arm = (x, y, z, lx, ly, lz, back) => { let dx = lx - x, dy = ly - y, dz = lz - z; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    let t = 0; for (; t < 30; t += 0.04) if (y + dy * t < surf(x + dx * t, z + dz * t)) break;
    const c = t - back; W.cam(x + dx * c, y + dy * c, z + dz * c, x + dx * t, y + dy * t, z + dz * t); return +t.toFixed(2); };
  /* the middle w x h of the frame the game shows, every second pixel, each named stone (under 205 and grey: from
     arm's length sunlit stone reads 150-190), snow (over 222, or blue as snow in shade is) or neither. A crossing
     starts at each snow pixel with something else beside it, along rows and columns: its width is how far on the
     luma takes to fall 60% of the way from the snow's to the level 16-48 px beyond (the stone's own, whatever its
     tone in that light), in screen pixels. A soft edge is a long crossing; 2 px is the sharpest it can read. fine
     is the mean luma step between neighbours on the stone alone: grain. */
  W.draw = (w, h, corner) => { const gl = renderer.getContext(); renderer.setRenderTarget(null); window.camOv(camera);
    const chain = window.TLXPOST && TLXPOST.on(), gr = chain ? TLXPOST.fx.grain : 0, vg = chain ? TLXPOST.fx.vig : 0; if (chain) { TLXPOST.fx.grain = 0; TLXPOST.fx.vig = 0; }
    if (!(chain && TLXPOST.render(scene, camera))) W.rr(scene, camera);
    if (chain) { TLXPOST.fx.grain = gr; TLXPOST.fx.vig = vg; }
    const b = new Uint8Array(w * h * 4); gl.readPixels(corner ? 0 : (gl.drawingBufferWidth - w) >> 1, corner ? 0 : (gl.drawingBufferHeight - h) >> 1, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
  /* someone on foot at the top of a face: walk from 10 m inland of the far lip q toward the sea until the snow's top
     falls away (over 0.6 m in half a metre); the eye stands 0.9 m short of that edge and looks down over it */
  W.feet = q => { let u = -10; for (; u < 8; u += 0.25) if (surf(q.x + q.dx * u, q.z + q.dz * u) - surf(q.x + q.dx * (u + 0.5), q.z + q.dz * (u + 0.5)) > 0.6) break;
    const ex = q.x + q.dx * (u - 0.9), ez = q.z + q.dz * (u - 0.9), lx = q.x + q.dx * (u + 0.9), lz = q.z + q.dz * (u + 0.9);
    W.cam(ex, surf(ex, ez) + 1.6, ez, lx, surf(lx, lz), lz); return +u.toFixed(2); };
  W.edge = (w, h, corner) => { const b = W.draw(w, h, corner);
    const nw = w >> 1, nh = h >> 1, L = new Float32Array(nw * nh), C = new Int8Array(nw * nh); let st = 0, sn = 0, mid = 0, fine = 0, fn = 0;
    for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) { const o = ((j * 2) * w + i * 2) * 4, l = 0.299 * b[o] + 0.587 * b[o + 1] + 0.114 * b[o + 2], bl = b[o + 2] - b[o], k = j * nw + i;
      L[k] = l; const c = C[k] = l < 205 && bl < 18 ? -1 : l > 222 || bl > 30 ? 1 : 0; if (c < 0) st++; else if (c > 0) sn++; else mid++;
      if (i && c < 0 && C[k - 1] < 0) { fine += Math.abs(l - L[k - 1]); fn++; } }
    const runs = [], win = []; const scan = (len, n, at) => { for (let a = 0; a < n; a++) for (let q = 0; q < len; q++) { if (C[at(a, q)] <= 0) continue;
      for (const d of [1, -1]) { const e = q + d * 24; if (e < 0 || e >= len || C[at(a, q + d)] > 0) continue;
        win.length = 0; for (let k = 8; k <= 24; k++) win.push(L[at(a, q + d * k)]); win.sort((x, y) => x - y);
        const ls = L[at(a, q)], far = win[8]; if (ls - far < 40) continue;   /* more snow beyond, or shade: no stone edge here */
        const tg = ls - 0.6 * (ls - far); let m = 1; while (m < 24 && L[at(a, q + d * m)] > tg) m++; runs.push(m * 2); } } };
    scan(nw, nh, (a, q) => a * nw + q); scan(nh, nw, (a, q) => q * nw + a); runs.sort((x, y) => x - y);
    const pc = f => runs.length ? runs[Math.floor((runs.length - 1) * f)] : 0, N = L.length;
    return { stone: +(st / N).toFixed(3), snow: +(sn / N).toFixed(3), mid: +(mid / N).toFixed(3), fine: +(fine / Math.max(1, fn)).toFixed(2), n: runs.length, med: pc(0.5), p90: pc(0.9) }; };
  return true; })()`);
await sleep(1200);

const all = await J(`__w6f.lips(320)`);
const pick = []; for (const q of all.sort((a, b) => b.y - a.y || a.x - b.x)) { if (pick.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 60)) pick.push(q); if (pick.length === 3) break; }
ok(pick.length >= 2, `0 ${ID} has a shore bluff to look at (${all.length} lip vertices, ${pick.length} picked)`);
if (pick.length < 2) await done(1);

const park = q => `__w6f.park(${q.x - q.dx * 12}, ${q.z - q.dz * 12});`;
const V = {
  // the face from 0.8 m: an arm's length, square on, at half its height
  arm: q => `__w6f.arm(${q.x + q.dx * 9}, ${(q.y * 0.5 + 0.5).toFixed(2)}, ${q.z + q.dz * 9}, ${q.x + q.dx * 2}, ${(q.y * 0.5).toFixed(2)}, ${q.z + q.dz * 2}, 0.8);`,
  // the stone's edge at the lip from 1.2 m, as someone on foot looking down at where the snow ends
  feet: q => `__w6f.feet(${JSON.stringify(q)});`,
  // the same face from 3 m (w6e's view): what must not change
  face: q => `__w6f.cam(${q.x + q.dx * 7}, ${(q.y * 0.5 + 0.4).toFixed(2)}, ${q.z + q.dz * 7}, ${q.x + q.dx * 4}, ${(q.y * 0.5).toFixed(2)}, ${q.z + q.dz * 4});`,
};
const hour = h => `GS.hour = Math.floor(GS.hour / 24) * 24 + ${h}; updSky();`;
// beta 0634's own still: the seat on the shore street, looking along the lip with a bank at the shoulder (w6e's seat view)
const S = await J(`(() => { const s = __w6f.s, V = s.vplan; return { x: s.x, z: s.z, n: V ? V.n : [0, 1], t: V ? V.t : [1, 0], qd: V ? V.qd : 100 }; })()`);
const e2 = [S.x + S.t[0] * 200 + S.n[0] * (S.qd - 4), S.z + S.t[1] * 200 + S.n[1] * (S.qd - 4)];
const e = await J(`(() => { const S = ${JSON.stringify(S)}; for (let u = -60; u >= -260; u -= 8) for (const back of [14, 22, 30]) { const x = S.x + S.t[0] * u + S.n[0] * (S.qd - back), z = S.z + S.t[1] * u + S.n[1] * (S.qd - back); if (!isSea(x, z) && !obNear(x, z, 9)) return [x, z]; } return [S.x, S.z]; })()`);
const seat = `__w6f.park(${e[0]}, ${e[1]}); __w6f.cam(${e[0]}, surf(${e[0]}, ${e[1]}) + 1.7, ${e[1]}, ${e2[0]}, 2, ${e2[1]});`;

const R = [];
for (const q of pick) {
  const r = { q };
  for (const v of ["arm", "feet", "face"]) { r[v + "T"] = await J(`(() => { ${hour(12)} ${park(q)} return ${V[v](q).replace(/;$/, "")} || 0; })()`); await sleep(1500); r[v] = await J(`__w6f.edge(960, 540)`); }
  R.push(r); console.log("at", q.x, q.z, "arm", r.armT, JSON.stringify(r.arm), "feet", r.feetT, JSON.stringify(r.feet), "face", JSON.stringify(r.face));
}
await ev(`${hour(12)} ${seat} true`); await sleep(1500); const st = await J(`__w6f.edge(900, 640, true)`);   /* the frame's lower left: the bank at the shoulder, without the sky and the sun's bloom */ console.log("seat", JSON.stringify(st));
const L = (v, k) => R.map(r => r[v][k]).join(", ");
const seen = v => R.filter(r => r[v].n >= 40);
ok(seen("arm").length >= 2 && seen("arm").every(r => r.arm.p90 <= 12 && r.arm.med <= 6), `1a from 0.8 m the line between stone and snow is a line (the widest tenth of the crossings ${L("arm", "p90")} px of ${L("arm", "n")}, median ${L("arm", "med")} px; 12 and 6 px at most. Main 14, -, 8 and median 8, -, 4)`);
ok(R.every(r => r.arm.stone < 0.05 || r.arm.fine >= 2.2), `1c the stone has grain at arm's length (mean luma step between neighbours on stone ${L("arm", "fine")}; 2.2 at least. Main 3.4, 0.7, 3.1)`);
ok(seen("feet").every(r => r.feet.p90 <= 16), `2 at your feet on the lip the stone's edges are no softer than they were (widest tenth ${L("feet", "p90")} px of ${L("feet", "n")}, median ${L("feet", "med")} px; 16 at most. Main 12-14, -, 6)`);
ok(st.n < 40 || (st.med <= 6 && st.p90 <= 22), `3 from the seat with a bank at the shoulder (beta 0634's still) no soft tongues (median crossing ${st.med} px, widest tenth ${st.p90} px of ${st.n}; 6 and 22 px at most: the nearest metre is blurred by the picture's depth of field. Main 14 and 24)`);
ok(R.every(r => r.face.stone > 0.15) && R.filter(r => r.face.snow > 0.05).length >= 2, `4 from 3 m the face is still stone with snow on it (stone ${L("face", "stone")}, snow ${L("face", "snow")})`);

await ev(`(() => { ${hour(23)} ${park(pick[0])} ${V.arm(pick[0])} return true; })()`); await sleep(1500);
const nt = await J(`(() => { const b = __w6f.draw(960, 540), v = []; for (let k = 0; k < b.length; k += 4) v.push(Math.max(b[k], b[k + 1], b[k + 2])); v.sort((x, y) => x - y); return [v[v.length >> 1], v[Math.floor(v.length * 0.99)]]; })()`);
ok(nt[1] > 4 && nt[1] < 150, `5 at night nothing in the stone at arm's length glows (brightest channel in the block: median ${nt[0]}, 99th percentile ${nt[1]}; under 150)`);

if (STILLS) {
  for (const cond of (process.env.CONDS || "day,night").split(",")) {
    const hr = cond === "night" ? 23 : 12;
    for (let i = 0; i < pick.length; i++) { const q = pick[i];
      for (const v of ["arm", "feet", "face"]) { await ev(`(() => { ${hour(hr)} ${park(q)} ${V[v](q)} return true; })()`); await sleep(1500); await shot(`w6f_${v}${i}_${cond}`); } }
    await ev(`${hour(hr)} ${seat} true`); await sleep(1500); await shot(`w6f_seat_${cond}`);
  }
}
if (process.env.PERF) {
  await ev(`(() => { const gl = renderer.getContext(), ext = renderer.extensions.get("EXT_disjoint_timer_query_webgl2");
    __w6f.gpu = async () => { if (!ext) return null; const v = [];
      for (let k = 0; k < 40; k++) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.camOv(camera); __w6f.rr(scene, camera); gl.endQuery(ext.TIME_ELAPSED_EXT);
        for (let i = 0; i < 200; i++) { await new Promise(r => setTimeout(r, 4)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) { v.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); break; } } }
      v.sort((a, b) => a - b); return { n: v.length, p10: +v[Math.floor(v.length * 0.1)].toFixed(2), med: +v[v.length >> 1].toFixed(2) }; };
    return true; })()`);
  for (const v of ["arm", "feet", "face"]) { await ev(`(() => { ${hour(12)} ${park(pick[0])} ${V[v](pick[0])} return true; })()`); await sleep(1500);
    console.log(`perf ${v} (GPU ms a plain scene render):`, await ev("__w6f.gpu().then(r => JSON.stringify(r))").catch(x => String(x))); }
  await ev(`${hour(12)} ${seat} true`); await sleep(1500); console.log("perf seat:", await ev("__w6f.gpu().then(r => JSON.stringify(r))").catch(x => String(x)));
}
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
