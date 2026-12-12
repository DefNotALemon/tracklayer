// W6c (art & world lane, loop/ART.md item 6c): a shore bluff's face. Where the land drops 6-8 m to the sea (Gamvik,
// Dyfjord) the far terrain drew the face white with a soft flat grey blob hanging from each vertex of the lip (rock
// came from the snow depth at the 8 m grid's corners, and the corner under the sea counts as snowed). A steep face is
// rock by its own slope now: bedded dark stone with snow along its ledges, wet at the water with an ice foot over it,
// and the fine snow patch draws the same face when the rider is near.
//   NOSTILLS=1 for the asserts only. Stills: w6c_<view>_<day|night>.jpg.  VILLAGE=<site id> (default dyfjord).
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
  const W = window.__w6c = {}; W.s = SITES.find(q => q.id === "${ID}");
  const rr = renderer.render.bind(renderer); W.rr = rr; renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); };
  W.cam = (x, y, z, lx, ly, lz) => { window.camOv = c => { c.position.set(x, y, z); c.lookAt(lx, ly, lz); c.updateMatrixWorld(true); }; };
  W.park = (x, z) => { P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); };
  const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
  /* the bluff's lip: far-terrain land vertices 4.5 m or more over the sea with a vertex under the sea beside them */
  W.lips = R => { const out = [], g = far.geometry, p = g.attributes.position, t = g.attributes.aMeltT, n = Math.round(Math.sqrt(p.count));
    for (let v = n; v < p.count - n; v++) { if (t.getX(v) < 0 || p.getY(v) < 4.5) continue; const x = p.getX(v), z = p.getZ(v); if (Math.hypot(x - W.s.x, z - W.s.z) > R) continue;
      let dx = 0, dz = 0; for (const [o, ox, oz] of [[-1, -1, 0], [1, 1, 0], [-n, 0, -1], [n, 0, 1]]) if (t.getX(v + o) < 0) { dx += ox; dz += oz; }
      const l = Math.hypot(dx, dz); if (l < 0.5) continue; out.push({ x, z, y: +p.getY(v).toFixed(1), dx: dx / l, dz: dz / l }); }
    return out; };
  /* the middle of the frame as the game shows it (the post chain when it is on): mean luma and its spread over an n px block */
  W.block = n => { const gl = renderer.getContext(); renderer.setRenderTarget(null); window.camOv(camera);
    const chain = window.TLXPOST && TLXPOST.on(), gr = chain ? TLXPOST.fx.grain : 0, vg = chain ? TLXPOST.fx.vig : 0; if (chain) { TLXPOST.fx.grain = 0; TLXPOST.fx.vig = 0; }
    if (!(chain && TLXPOST.render(scene, camera))) W.rr(scene, camera);   /* the frame the game shows */
    if (chain) { TLXPOST.fx.grain = gr; TLXPOST.fx.vig = vg; }
    const b = new Uint8Array(n * n * 4);
    gl.readPixels((gl.drawingBufferWidth - n) >> 1, (gl.drawingBufferHeight - n) >> 1, n, n, gl.RGBA, gl.UNSIGNED_BYTE, b);
    let s = 0, s2 = 0, dark = 0, white = 0, rock = 0; for (let i = 0; i < n * n; i++) { const l = 0.299 * b[i * 4] + 0.587 * b[i * 4 + 1] + 0.114 * b[i * 4 + 2]; s += l; s2 += l * l; if (l < 110) dark++; if (l < 150) rock++; if (l > 170) white++; }
    const N = n * n, m = s / N; let hi = 0; for (let i = 0; i < N; i++) if (0.299 * b[i * 4] + 0.587 * b[i * 4 + 1] + 0.114 * b[i * 4 + 2] > m + 30) hi++; return { hi: +(hi / N).toFixed(2), luma: +m.toFixed(1), std: +Math.sqrt(Math.max(0, s2 / N - m * m)).toFixed(1), dark: +(dark / N).toFixed(2), rock: +(rock / N).toFixed(2), white: +(white / N).toFixed(2) }; };
  return true; })()`);
await sleep(1200);

const all = await J(`__w6c.lips(320)`);
// the three highest lips that stand well apart
const pick = []; for (const q of all.sort((a, b) => b.y - a.y || a.x - b.x)) { if (pick.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 60)) pick.push(q); if (pick.length === 3) break; }
console.log("lips", all.length, "picked", JSON.stringify(pick));
ok(pick.length >= 2, `0 ${ID} has a shore bluff to look at (${all.length} lip vertices, ${pick.length} picked)`);
if (pick.length < 2) await done(1);

// the face 4 m out from the lip, seen square on from 30 m off shore, 6 m over the sea
const aim = (q, hour, parkAt) => `(() => { GS.hour = Math.floor(GS.hour / 24) * 24 + ${hour}; updSky(); __w6c.park(${parkAt[0]}, ${parkAt[1]});
  __w6c.cam(${q.x + q.dx * 34}, 6, ${q.z + q.dz * 34}, ${q.x + q.dx * 4}, ${(q.y * 0.5).toFixed(2)}, ${q.z + q.dz * 4}); true; })()`;
const farOf = q => [q.x - q.dx * 300, q.z - q.dz * 300], nearOf = q => [q.x - q.dx * 14, q.z - q.dz * 14];
const R = [];
for (const q of pick) {
  await ev(aim(q, 12, farOf(q))); await sleep(1400); const f = await J(`__w6c.block(200)`);
  await ev(aim(q, 12, nearOf(q))); await sleep(1800); const n = await J(`__w6c.block(200)`);
  R.push({ q, f, n }); console.log("face", q.x, q.z, "far", JSON.stringify(f), "near", JSON.stringify(n));
}
ok(R.every(r => r.f.std >= 14), `1a from far the face is not one flat tone (luma spread of a 200 px block ${R.map(r => r.f.std).join(", ")}; 14 at least)`);
ok(R.every(r => r.f.rock >= 0.3 && r.f.dark <= 0.85), `1b it is rock (${R.map(r => Math.round(r.f.rock * 100) + " %").join(", ")} of the block under 150, 30 % at least; ${R.map(r => Math.round(r.f.dark * 100) + " %").join(", ")} darker than 110. Since 6d the far face stands on the coast's own line, as steep as the patch's, and takes the same light: its rock reads 110-150 where the old shallow face read under 110)`);
ok(R.every(r => r.f.hi >= 0.06), `1c with snow lying on it (${R.map(r => Math.round(r.f.hi * 100) + " %").join(", ")} of the block 30 or more over its mean, in sun or in shade; 6 % at least)`);
ok(R.every(r => r.n.std >= 14 && r.n.rock >= 0.3), `2a the fine snow patch draws rock there too (spread ${R.map(r => r.n.std).join(", ")}; ${R.map(r => Math.round(r.n.rock * 100) + " %").join(", ")} of the block under 150, 30 % at least: the patch's steeper face takes more light than the far terrain's, so its rock reads 110-140)`);
ok(R.every(r => Math.abs(r.n.luma - r.f.luma) <= 45), `2b and the face keeps its tone as the patch arrives (mean luma far ${R.map(r => r.f.luma).join(", ")}, near ${R.map(r => r.n.luma).join(", ")}; within 45)`);

// the top of the bluff is still snow: 20 m in from the lip, looked at from 25 m up
const T = [];
for (const q of pick) { await ev(`__w6c.park(${farOf(q)[0]}, ${farOf(q)[1]}); __w6c.cam(${q.x + q.dx * 10}, ${q.y + 25}, ${q.z + q.dz * 10}, ${q.x - q.dx * 20}, ${q.y}, ${q.z - q.dz * 20}); true`); await sleep(900); T.push(await J(`__w6c.block(48)`)); }
ok(T.every(t => t.dark <= 0.1), `3 the top of the bluff, 20 m in from the lip, is snow (${T.map(t => Math.round(t.dark * 100) + " %").join(", ")} dark; 10 % at most)`);

// night: nothing on the face is brighter than the snow above it
const q0 = pick[0];
await ev(aim(q0, 23, farOf(q0))); await sleep(1500); const nf = await J(`__w6c.block(200)`);
await ev(`__w6c.cam(${q0.x + q0.dx * 10}, ${q0.y + 25}, ${q0.z + q0.dz * 10}, ${q0.x - q0.dx * 20}, ${q0.y}, ${q0.z - q0.dz * 20}); true`); await sleep(900); const nt = await J(`__w6c.block(48)`);
ok(nf.luma <= nt.luma + 4, `4 at night the face is no brighter than the snow above it (face ${nf.luma}, snow ${nt.luma})`);

if (STILLS) {
  const S = await J(`(() => { const s = __w6c.s, V = s.vplan; return { x: s.x, z: s.z, n: V ? V.n : [0, 1], t: V ? V.t : [1, 0], qd: V ? V.qd : 100 }; })()`);
  const [nx, nz] = S.n, [tx, tz] = S.t, at = (u, v) => [S.x + tx * u + nx * v, S.z + tz * u + nz * v];
  for (const cond of (process.env.CONDS || "day,night").split(",")) {
    const hr = cond === "night" ? 23 : 12;
    // the village from over the bay (w3_village's air_sea view, where beta 0626 saw the blobs)
    const c = at(40, S.qd + 60), l = at(30, 10);
    await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + ${hr}; updSky(); __w6c.park(${l[0] + 3}, ${l[1] + 3}); __w6c.cam(${c[0]}, ${55}, ${c[1]}, ${l[0]}, surf(${l[0]}, ${l[1]}), ${l[1]}); true`);
    await sleep(1500); await shot(`w6c_air_sea_${cond}`);
    for (let i = 0; i < pick.length; i++) { const q = pick[i];
      await ev(aim(q, hr, farOf(q))); await sleep(1300); await shot(`w6c_face${i}_far_${cond}`);
      await ev(aim(q, hr, nearOf(q))); await sleep(1700); await shot(`w6c_face${i}_near_${cond}`);
    }
  }
}
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
