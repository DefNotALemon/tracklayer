// rd_snowband: no snow lies on a road at any distance that is not there up close. Lemon (1 Dec 2026): "the roads are only weird at
// one spot about 30 meters from the person, where there's like a chunk of loaded snow that loads the same distance from the
// player but isn't there".
//
// Cause (measured here on v306): the fine snow patch round the player is ~100 m square and plowed (a road is a trench in it); the
// far terrain outside it is an 8 m grid of unplowed ground + fresh snow and has no trench. The road ribbon (tlx-roadkit.js) rode
// up to the far snow by CAMERA distance (40-105 m), so at the patch's edge it was still 0.2-0.5 m under the far snow: a wall of
// snow across the road, at a fixed distance from the rider, that went away when the patch arrived. v307 rides the ribbon up by the
// patch rectangle instead.
//
// Measured, for each 10 m band of road 0-120 m ahead, from a low view behind the rider (a town street and three straight plowed
// network roads; fresh, and again after riding 60 m along the road so the patch has recentred and the chunks have loaded):
//   visible share = road pixels drawn with the depth test / the same road pixels drawn with it off (the roads tinted magenta,
//   emissive only, so it does not depend on how the road or the snow is shaded). 1.0 = nothing lies on the road.
// The share must be >= SHARE (0.9) in every band. v306 reads ~0.5-0.8 in the bands from the patch's edge out.
// Also printed (not asserted): the step between the patch's snow and the far snow on the road's cells at the patch edge (the
// root cause: 0.2-0.5 m).
//
//   tools/playtest/run.sh tools/playtest/scenarios/rd_snowband.mjs <outdir>
// ONLY='^road0' limits the spots; NOPROOF=1 skips the A/B stills (normal / no ribbon / no patch / no far terrain in one low view,
// proof_*.jpg); NOSTILLS=1 skips the chase stills. Exit 1 on a failed assert.
import { boot, ev, shot, sleep, done, OUT } from "../lib.mjs";
import fs from "node:fs";
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const SHARE = +(process.env.SHARE || 0.9);
let fails = 0; const FAIL = (m) => { fails++; console.log("FAIL", m); }; const OK = (m) => console.log("ok  ", m);
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot({ width: 1600, height: 900 });
await ev("tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1); true");
await sleep(800);
await ev(`(() => { if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; } return true; })()`);
const spots = await J(`(() => {
  const d = depot, G = TOWNG, out = [{ name: "town", x: d.x + G.X[0] + 12, z: d.z + G.Z[1], dx: 1, dz: 0 }]; const seen = new Set();
  for (const rt of TLXR.routes) { if (rt.closed || out.length > 3 || seen.has(rt.id)) continue;
    for (const sg of rt.segs) { if (sg.street || sg.pts.length < 60 || seen.has(rt.id)) continue; const p = sg.pts;
      for (let i = 4; i + 30 < p.length; i += 6) { const a = p[i - 4], b = p[i + 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
        let ok = true; for (let t = -20; t <= 190; t += 2) { const x = p[i][0] + dx * t, z = p[i][1] + dz * t; if (yardAt(x, z) < 0.85 || Math.hypot(x - d.x, z - d.z) < 400) { ok = false; break; } }
        if (!ok) continue; seen.add(rt.id); out.push({ name: "road" + (out.length - 1), id: rt.id, x: p[i][0], z: p[i][1], dx, dz }); break; } } }
  return out;
})()`);
console.log("spots", JSON.stringify(spots.map(s => [s.name, s.id, Math.round(s.x), Math.round(s.z)])));
if (spots.length < 3) FAIL("fewer than 2 straight plowed network roads found");
const park = async (s, along) => {
  await ev(`(() => { crashCancel(); FOOT.on = false; VEH.cur = null; CRASH.cool = 1; const x = ${s.x + s.dx * along}, z = ${s.z + s.dz * along}; P.x = x; P.z = z; P.y = surf(x, z); P.vx = P.vz = 0; P.yaw = Math.atan2(${s.dx}, ${s.dz}); window.camOv = null; camMode = 0; camState.init = false; return true; })()`);
  await sleep(1500); await ev("TLXRK.fillAll(); true"); await sleep(1200); await ev("TLXRK.fillAll(); true"); await sleep(500);
};
// a ride: the sled really moves along the road in 4 m steps (the patch recentres, chunks load, the ribbon refills)
const ride = async (s, from, to) => {
  for (let a = from; a <= to; a += 4) { await ev(`(() => { P.x = ${s.x} + ${s.dx} * ${a}; P.z = ${s.z} + ${s.dz} * ${a}; P.y = surf(P.x, P.z); P.vx = ${s.dx} * 12; P.vz = ${s.dz} * 12; CRASH.cool = 1; return true; })()`); await sleep(260); }
  await ev("P.vx = P.vz = 0; true"); await sleep(1200); await ev("TLXRK.fillAll(); true"); await sleep(900);
};
// the measuring kit, in the page: one synchronous call sets the low camera, tints the roads and counts road pixels per band
await ev(`(() => {
  const RK = TLXRK, mats = [...new Set(RK.meshes.map(m => m.material))], v = new THREE.Vector3();
  const farY = typeof farMeshY === "function" ? farMeshY : (x, z) => groundAt(x, z) + sampleG(freshG, x, z), top = (x, z) => Math.max(surf(x, z), farY(x, z));
  function count(box) {
    renderer.setRenderTarget(null); renderer.render(scene, camera);
    const gl = renderer.getContext(), H = renderer.domElement.height, w = box.x1 - box.x0 + 1, h = box.y1 - box.y0 + 1, px = new Uint8Array(w * h * 4);
    gl.readPixels(box.x0, H - 1 - box.y1, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let n = 0; for (let i = 0; i < w * h; i++) { const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]; if (r - g > 30 && b - g > 30) n++; }
    return n;
  }
  window.__sb = { bands(s, along) {
    window.camOv = null; const sv = sledRoot.visible; sledRoot.visible = false;      // the sled itself stands over the first bands
    const cx = s.x + s.dx * (along - 6), cz = s.z + s.dz * (along - 6), ty = surf(s.x + s.dx * (along + 80), s.z + s.dz * (along + 80)) + 0.2;
    camera.position.set(cx, surf(cx, cz) + 2.4, cz); camera.lookAt(s.x + s.dx * (along + 80), ty, s.z + s.dz * (along + 80)); camera.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    const Wd = renderer.domElement.width, Hd = renderer.domElement.height, out = [];
    const keep = mats.map(m => [m.emissive.getHex(), m.depthTest]); for (const m of mats) m.emissive.setRGB(4, 0, 4);
    const boxes = [];
    for (let b = 0; b < 12; b++) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, ok = true;
      for (const sx of [-1.2, 1.2]) for (const sa of [b * 10 + 1, b * 10 + 10]) { const x = s.x + s.dx * (along + sa) - s.dz * sx, z = s.z + s.dz * (along + sa) + s.dx * sx;
        for (const y of [surf(x, z), top(x, z) + 0.5]) { v.set(x, y, z).project(camera); if (v.z > 1) ok = false; const X = (v.x * 0.5 + 0.5) * Wd, Y = (0.5 - v.y * 0.5) * Hd; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } }
      boxes.push(ok ? { x0: Math.max(0, Math.floor(x0) - 1), x1: Math.min(Wd - 1, Math.ceil(x1) + 1), y0: Math.max(0, Math.floor(y0) - 1), y1: Math.min(Hd - 1, Math.ceil(y1) + 1) } : null); }
    const seen = boxes.map(bx => bx && bx.x1 > bx.x0 && bx.y1 > bx.y0 ? count(bx) : 0);
    for (const m of mats) m.depthTest = false; for (const m of RK.meshes) m.renderOrder = 999;
    const all = boxes.map(bx => bx && bx.x1 > bx.x0 && bx.y1 > bx.y0 ? count(bx) : 0);
    mats.forEach((m, i) => { m.emissive.setHex(keep[i][0]); m.depthTest = keep[i][1]; }); for (const m of RK.meshes) m.renderOrder = 0;
    sledRoot.visible = sv;
    for (let b = 0; b < 12; b++) out.push({ b, seen: seen[b], all: all[b], share: all[b] >= 8 ? Math.min(1, seen[b] / all[b]) : null });
    return out;
  },
  // the root cause, on the road's cells: the snow the player sees (the patch inside it, the far mesh outside)
  edge(s, along) {
    const rows = []; for (let d = 0; d <= 120; d++) { const x = s.x + s.dx * (along + d), z = s.z + s.dz * (along + d), ix = Math.floor((x + HALF) / CELL), iz = Math.floor((z + HALF) / CELL), g = groundAt(x, z), i = ix - pox, j = iz - poz, inP = i >= 3 && j >= 3 && i < S - 3 && j < S - 3;
      rows.push({ d, inP, snow: (inP ? pdata[(j * S + i) * 4] : farY(x, z)) - g }); }
    let e = -1; for (let k = 1; k < rows.length; k++) if (rows[k - 1].inP && !rows[k].inP) { e = k; break; }
    return { edge: e, near: e > 0 ? rows[e - 1].snow : null, far: e > 0 ? rows[e].snow : null };
  } };
  return true; })()`);
const results = [];
for (const s of spots) {
  if (only && !only.test(s.name)) continue;
  for (const [phase, along] of [["fresh", 0], ["ridden", 60]]) {
    if (phase === "fresh") await park(s, 0); else await ride(s, 4, 60);
    await sleep(600);
    const bands = await J(`__sb.bands(${JSON.stringify(s)}, ${along})`);
    const ed = await J(`__sb.edge(${JSON.stringify(s)}, ${along})`);
    const seen = bands.filter(r => r.share !== null);
    const low = seen.filter(r => r.share < SHARE);
    console.log(`${s.name} ${phase}: visible share per 10 m band: ${bands.map(r => r.share === null ? "-" : r.share.toFixed(2)).join(" ")}; patch edge ${ed.edge} m ahead, snow on the road's cells ${ed.near === null ? "n/a" : `${ed.near.toFixed(2)} m inside -> ${ed.far.toFixed(2)} m outside`}`);
    if (seen.length < 6) FAIL(`${s.name} ${phase}: only ${seen.length} bands measurable`);
    else if (low.length) FAIL(`${s.name} ${phase}: road under snow in ${low.map(r => `${r.b * 10}-${r.b * 10 + 10} m (${r.share.toFixed(2)})`).join(", ")} (limit ${SHARE})`);
    else OK(`${s.name} ${phase}: nothing lies on the road, ${seen.length} bands, lowest share ${Math.min(...seen.map(r => r.share)).toFixed(2)}`);
    results.push({ s: s.name, phase, bands, ed });
    if (phase === "fresh" && !process.env.NOSTILLS) { await ev("window.camOv = null; true"); await sleep(500); await shot(`${s.name}_${phase}_chase`, 90); }
  }
}
// ---- which layer makes the chunk: the same low view with each drawn layer switched off in turn (A/B in one frame)
if (!process.env.NOPROOF && !only) {
  const s = spots[spots.length - 1];
  await park(s, 0);
  await ev(`(() => { const s = ${JSON.stringify(s)}; window.camOv = c => { const px = s.x - s.dx * 6, pz = s.z - s.dz * 6, qx = s.x + s.dx * 80, qz = s.z + s.dz * 80; c.position.set(px, surf(px, pz) + 2.4, pz); c.lookAt(qx, surf(qx, qz) + 0.2, qz); }; return true; })()`);
  await sleep(800);
  for (const [name, off] of [["normal", ""], ["noribbon", "for (const ch of TLXRK.chunks) if (ch.mesh) ch.mesh.visible = false;"], ["nopatch", "patchMesh.visible = false;"], ["nofar", "far.visible = false;"]]) {
    await ev(`${off} true`); await sleep(500); await shot(`proof_${name}`, 92);
    await ev("patchMesh.visible = true; far.visible = true; for (const ch of TLXRK.chunks) if (ch.mesh) ch.mesh.visible = true; true");
  }
  await ev("window.camOv = null; true");
}
fs.writeFileSync(`${OUT}/rd_snowband.json`, JSON.stringify(results));
console.log(fails ? `rd_snowband: ${fails} FAIL` : "rd_snowband: all ok");
await done(fails ? 1 : 0);
