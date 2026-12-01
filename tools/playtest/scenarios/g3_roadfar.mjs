// g3_roadfar: a road looks the same from far as from near (Owner note 1 Dec 2026, part 1: "the road looks like it's
// loading out snow as you drive closer to the further away parts ... fix it so that it's not there to begin with").
//
// What is measured. The road ribbon (tlx-roadkit.js) drapes the fine snow patch near the rider; past the patch the
// ground is the far terrain (an 8 m grid of ground + fresh snow), which stands above a plowed road bed, so the ribbon
// has to ride up onto it. Wherever it does not ride high enough, far snow covers the road, and the cover vanishes when
// the fine patch arrives: the pop. So, for points on the open roads all over the map, seen from 300 m down to 10 m
// (the rider set down at the camera, the patch centred there, sight line clear of hills):
//   visible share = road pixels drawn with the depth test / road pixels drawn without it, in a window on that point.
// The roads are tinted magenta for the count (emissive, no shader change), so it does not depend on how the road or the
// snow is shaded. 1.0 = nothing lies on the road; a share that is low far out and 1.0 close up is the defect.
//
//   tools/playtest/run.sh tools/playtest/scenarios/g3_roadfar.mjs <outdir>
// NOSTILLS=1 skips the rider's-view stills (far_300 ... far_15 of the worst stretch found). N=<targets> (default 30).
import { boot, ev, shot, sleep, done } from "../lib.mjs";
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev("tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1); true");
await sleep(1200);
await ev("TLXRK.fillAll(); true");
await sleep(600);
await ev(`(() => {
  const RK = TLXRK, mats = [...new Set(RK.meshes.map(m => m.material))], W = typeof farMeshY === "function" ? farMeshY : (x, z) => groundAt(x, z) + sampleG(freshG, x, z);
  const top = (x, z) => Math.max(surf(x, z), W(x, z));
  const v = new THREE.Vector3();
  function count(box) {
    renderer.setRenderTarget(null); renderer.render(scene, camera);
    const gl = renderer.getContext(), H = renderer.domElement.height, w = box.x1 - box.x0 + 1, h = box.y1 - box.y0 + 1, px = new Uint8Array(w * h * 4);
    gl.readPixels(box.x0, H - 1 - box.y1, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let n = 0; for (let i = 0; i < w * h; i++) { const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]; if (r - g > 30 && b - g > 30) n++; }
    return n;
  }
  window.__rf = {
    targets(nWant) {
      const all = [];
      for (const rt of TLXR.routes) { if (rt.closed) continue; for (const sg of rt.segs) { if (sg.street) continue; const p = sg.pts; let s = 0, next = 80;
        for (let i = 1; i < p.length - 3; i++) { s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s < next || i < 3) continue; next = s + 180;
          const a = p[i - 2], b = p[i + 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; all.push({ id: rt.id, x: p[i][0], z: p[i][1], dx: (b[0] - a[0]) / L, dz: (b[1] - a[1]) / L }); } } }
      const out = [], st = Math.max(1, all.length / nWant); for (let k = 0; k < all.length && out.length < nWant; k += st) { const t = all[Math.floor(k)]; if (out.length & 1) { t.dx = -t.dx; t.dz = -t.dz; } out.push(t); }
      return { total: all.length, list: out };
    },
    measure(t, d) {
      const hgt = 3 + d * 0.05, cx = t.x - t.dx * d, cz = t.z - t.dz * d;
      if (Math.abs(cx) > HALF - 80 || Math.abs(cz) > HALF - 80 || isSea(cx, cz) || isWater(cx, cz)) return null;
      const cy = top(cx, cz) + hgt, ty = surf(t.x, t.z);
      for (let k = 1; k < 48; k++) { const f = k / 48; if ((1 - f) * d < 12) break; const x = cx + (t.x - cx) * f, z = cz + (t.z - cz) * f; if (cy + (ty - cy) * f < top(x, z) + 0.4) return null; }
      crashCancel(); FOOT.on = false; CRASH.cool = 1; P.x = cx; P.z = cz; P.y = surf(cx, cz) + 0.3; P.vx = P.vz = 0; recenter(cx, cz, true);
      camera.position.set(cx, cy, cz); camera.lookAt(t.x, ty, t.z); camera.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      const Wd = renderer.domElement.width, Hd = renderer.domElement.height; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const sx of [-1.2, 1.2]) for (const sa of [-8, 8]) { const x = t.x + t.dx * sa - t.dz * sx, z = t.z + t.dz * sa + t.dx * sx;
        for (const y of [surf(x, z), top(x, z) + 0.5]) { v.set(x, y, z).project(camera); const X = (v.x * 0.5 + 0.5) * Wd, Y = (0.5 - v.y * 0.5) * Hd; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } }
      const box = { x0: Math.max(0, Math.floor(x0) - 2), x1: Math.min(Wd - 1, Math.ceil(x1) + 2), y0: Math.max(0, Math.floor(y0) - 2), y1: Math.min(Hd - 1, Math.ceil(y1) + 2) };
      if (box.x1 <= box.x0 || box.y1 <= box.y0) return null;
      const keep = mats.map(m => [m.emissive.getHex(), m.depthTest]);
      for (const m of mats) m.emissive.setRGB(4, 0, 4);
      const seen = count(box);
      for (const m of mats) m.depthTest = false; for (const m of RK.meshes) m.renderOrder = 999;
      const all = count(box);
      mats.forEach((m, i) => { m.emissive.setHex(keep[i][0]); m.depthTest = keep[i][1]; }); for (const m of RK.meshes) m.renderOrder = 0;
      return { seen, all };
    }
  };
  return true; })()`);

const T = await J(`__rf.targets(${+process.env.N || 44})`);
console.log(`targets: ${T.list.length} of ${T.total} road points, routes ${[...new Set(T.list.map(t => t.id))].join(" ")}`);
const DIST = [300, 200, 150, 110, 80, 60, 45, 25, 10];
const rows = {}; let worst = null;
for (const d of DIST) rows[d] = [];
for (let i = 0; i < T.list.length; i++) for (const d of DIST) {
  const r = await J(`__rf.measure(${JSON.stringify(T.list[i])}, ${d})`);
  if (!r || r.all < 8) continue;
  const vis = Math.min(1, r.seen / r.all); rows[d].push(vis);
  if (d >= 60 && d <= 150 && (!worst || vis < worst.vis)) worst = { vis, d, t: T.list[i] };
}
console.log("dist  n   mean   min    under 0.6");
const stat = {};
for (const d of DIST) { const a = rows[d], n = a.length, mean = n ? a.reduce((s, x) => s + x, 0) / n : 0, min = n ? Math.min(...a) : 0, bad = a.filter(x => x < 0.6).length; stat[d] = { n, mean, min, bad };
  console.log(`${String(d).padStart(4)} ${String(n).padStart(3)}  ${mean.toFixed(3)}  ${min.toFixed(3)}  ${bad}`); }
if (process.env.AT && worst) { const [x, z, dx, dz] = process.env.AT.split(",").map(Number); worst.t = { id: "AT", x, z, dx, dz }; }   // stills of a named stretch (a before/after pair)
if (worst) console.log(`worst 60-150 m: ${worst.vis.toFixed(3)} at ${worst.d} m, ${worst.t.id} AT=${worst.t.x.toFixed(1)},${worst.t.z.toFixed(1)},${worst.t.dx.toFixed(4)},${worst.t.dz.toFixed(4)}`);
ok(DIST.every(d => stat[d].n >= 8), `enough clear sight lines at every distance (${DIST.map(d => stat[d].n).join(" ")})`);
const near = (stat[10].mean + stat[25].mean) / 2;
ok(near > 0.9, `up close the road is clear of the ground (${near.toFixed(3)} seen at 10-25 m)`);
for (const d of DIST.filter(d => d >= 45)) {
  ok(stat[d].mean >= near - 0.06, `from ${d} m the road shows as much as from near (${stat[d].mean.toFixed(3)} vs ${near.toFixed(3)})`);
  ok(stat[d].bad === 0, `from ${d} m no stretch is more than 40% under the far snow (${stat[d].bad} of ${stat[d].n}, worst ${stat[d].min.toFixed(3)})`);
}

if (!process.env.NOSTILLS && worst) {
  await ev(`(() => { if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; }
    const D = Math.round((Date.UTC(2027, 2, 1) - CAL_EPOCH) / 864e5), k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 12; CAL.off = (D - k) * 24; CAL.dc = null; CAL.lastDay = CAL.dayIndex(); meltBoot();
    renderer.setPixelRatio(1.5); for (const id of ["toasts", "job", "wnHint"]) { const e = document.getElementById(id); if (e) e.style.visibility = "hidden"; } return true; })()`);
  await sleep(2500);
  const t = worst.t;
  for (const d of [300, 150, 80, 45, 15]) {
    await ev(`(() => { const t = ${JSON.stringify(t)}, d = ${d}, cx = t.x - t.dx * d, cz = t.z - t.dz * d; crashCancel(); FOOT.on = false; P.x = cx; P.z = cz; P.y = surf(cx, cz) + 0.3; P.vx = P.vz = 0; P.yaw = Math.atan2(t.dx, t.dz); recenter(cx, cz, true);
      V.rider.visible = false; window.camOv = c => { CRASH.cool = 1; P.x = cx; P.z = cz; P.vx = P.vz = 0; const y = Math.max(surf(cx, cz), groundAt(cx, cz) + sampleG(freshG, cx, cz)) + 2.3 + d * 0.012; c.position.set(cx - t.dx * 5, y, cz - t.dz * 5); c.lookAt(t.x, surf(t.x, t.z), t.z); }; return true; })()`);
    await sleep(1300);
    await shot(`far_${String(d).padStart(3, "0")}`);
  }
  await ev("window.camOv = null; true");
}
console.log(`fails ${fails}`);
await done(fails ? 1 : 0);
