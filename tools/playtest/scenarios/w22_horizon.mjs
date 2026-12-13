// W22 (art & world lane, loop/ART.md item 22; beta 0633 #4): the horizon. From the air at night two thin bright streaks
// lay on the horizon line, and by day a thin dark line crossed the far end of the fjord. Both were the sea's plane past
// about 5.5 km: the post chain lays fog on from the depth buffer and reads anything that far as sky, so the plane's last
// kilometre was drawn with no haze on it (bright under the moon, dark under the sun) against the haze-coloured sky.
// Now the water out there is drawn as the haze itself, and the chain hazes anything lit it finds past its depth reach.
//   What is measured: the frame as the player gets it (through the post chain), in a band of rows round where the
//   horizon projects: a LINE is a run of 160 px of one row that stands above (or below) BOTH the rows 6 px over and
//   under it. A plain skyline is a step, not a line, and scores nothing.
//   The pale pillar over the town in the same report is the depot's guide beacon (a 1 km column that marks where to go
//   when you are away from it: `beaconMat`): a guide, not a defect. Line 5 holds that it still stands.
//   NOSTILLS=1 for the asserts only. Stills: w22_<view>_<day|dusk|night>.jpg.
import { boot, ev, shot, sleep, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const STILLS = !process.env.NOSTILLS;

await boot();
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; camMode = 0; camState.init = false; true");
await ev(`(() => {
  WX.at = () => 0; GS.storm = 0; GS.hour = (Math.floor(GS.hour / 24) + 120) * 24 + 12; GS.warmth = 100; updSky();
  QG.on = false; QG.apply(0); renderer.setPixelRatio(1.5); if (window.TLXPOST && TLXPOST.resize) TLXPOST.resize();
  const W = window.__w22 = {};
  const rr = renderer.render.bind(renderer); W.rr = rr; renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); };
  /* the dome and the stars ride with the game's camera, so they go with this one too (5 km off, the dome's far side passed the far plane: a white hole on the horizon) */
  W.cam = (x, y, z, lx, ly, lz) => { window.camOv = c => { c.position.set(x, y, z); c.lookAt(lx, ly, lz); c.updateMatrixWorld(true); if (c === camera) { sky.position.copy(c.position); stars.position.copy(c.position); } }; };
  W.park = (x, z) => { P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); };
  const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
  W.shore = (cx, cz) => { let best = null;
    for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a);
      for (let r = 6; r < 400; r += 3) { if (!isSea(cx + dx * r, cz + dz * r)) continue;
        let open = true; for (let q = r; q < r + 400; q += 10) if (!isSea(cx + dx * q, cz + dz * q)) { open = false; break; }
        if (open && (!best || r < best.r)) best = { r, x: cx + dx * (r - 4), z: cz + dz * (r - 4), dx, dz };
        break; } }
    return best; };
  /* the frame the player gets: the post chain's (grain and vignette off for the reading), luma rows, y up */
  W.full = () => { renderer.setRenderTarget(null); let chain = false;
    if (window.TLXPOST && TLXPOST.on()) { const g = TLXPOST.fx.grain, v = TLXPOST.fx.vig; TLXPOST.fx.grain = 0; TLXPOST.fx.vig = 0; chain = !!TLXPOST.render(scene, camera); TLXPOST.fx.grain = g; TLXPOST.fx.vig = v; }
    if (!chain) { window.camOv(camera); W.rr(scene, camera); }
    const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    const L = new Float32Array(w * h); for (let i = 0; i < w * h; i++) L[i] = 0.299 * b[i * 4] + 0.587 * b[i * 4 + 1] + 0.114 * b[i * 4 + 2]; return { L, w, h, chain }; };
  W.line = () => { const { L, w, h, chain } = W.full();
    window.camOv(camera); camera.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    const f = new THREE.Vector3(); camera.getWorldDirection(f); const fl = Math.hypot(f.x, f.z) || 1;
    const hz = new THREE.Vector3(camera.position.x + f.x / fl * 1e6, 0, camera.position.z + f.z / fl * 1e6).project(camera), row = Math.round((hz.y * 0.5 + 0.5) * h);
    const win = (y, x0) => { let s = 0; for (let x = x0; x < x0 + 160; x++) s += L[y * w + x]; return s / 160; };
    let hi = { v: -1 }, lo = { v: -1 };
    /* the band: from where ground 5 km off would show (the haze's far end, lower in the frame the higher the camera) up to the horizon itself */
    const dip = Math.round(Math.atan(Math.max(0, camera.position.y) / 5000) / (camera.fov * Math.PI / 180) * h), yA = Math.max(8, row - dip - 15), yB = Math.min(h - 9, row + 6);
    for (let y = yA; y <= yB; y++) for (let x0 = 0; x0 + 160 <= w; x0 += 80) { const m = win(y, x0), a = win(y - 6, x0), b = win(y + 6, x0);
      const up = m - Math.max(a, b), dn = Math.min(a, b) - m; if (up > hi.v) hi = { v: +up.toFixed(1), x: x0, y, lum: +m.toFixed(1) }; if (dn > lo.v) lo = { v: +dn.toFixed(1), x: x0, y, lum: +m.toFixed(1) }; }
    /* the sky over it: its median tone, and how many pixels stand well above it (stars by night) */
    const hist = new Uint32Array(256); let n = 0; const y0 = Math.min(h - 2, row + 80), y1 = Math.min(h - 1, row + 380);
    for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { hist[Math.min(255, L[y * w + x] | 0)]++; n++; }
    let med = 0, c = 0; for (; med < 256; med++) { c += hist[med]; if (c >= n / 2) break; }
    let stars = 0; for (let v = Math.min(255, med + 25); v < 256; v++) stars += hist[v];
    return { chain, row, h, hi, lo, sky: med, stars, skyRows: y1 - y0 }; };
  return true; })()`);
await sleep(1200);

const chainOn = await J("!!(window.TLXPOST && TLXPOST.on())");
ok(chainOn, `0 the post chain is drawing the frame (the streaks were its own: the plain render never had them)`);
const dep = await J("(() => { const s = SITES.find(s => s.type === 'depot') || SITES[0]; return { x: s.x, z: s.z }; })()");
const SH = await J(`__w22.shore(${dep.x}, ${dep.z})`);
if (!SH) { ok(false, "no open water by the quay"); await done(1); }
await ev(`__w22.park(${SH.x - SH.dx * 12}, ${SH.z - SH.dz * 12}); true`); await sleep(2500);
const px = -SH.dz, pz = SH.dx, gy = await J(`surf(${SH.x - SH.dx * 2}, ${SH.z - SH.dz * 2})`);
const hour = async h => { await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + ${h}; updSky(); true`); await sleep(1500); };
// open water at the map's edge, looking out: nothing but sea to the horizon, from a boat's height and from a hill's
const OP = await J(`(() => { for (let x = -3600; x <= 3600; x += 200) for (const z of [-3900, 3900]) { let o = true; for (let q = 0; q < 900 && o; q += 60) if (!isSea(x, z - Math.sign(z) * q) || !isSea(x - 300, z) || !isSea(x + 300, z)) o = false; if (o) return { x, z, dz: Math.sign(z) }; } return null; })()`);
console.log("open water at the map's edge:", JSON.stringify(OP));
const VIEWS = {
  air190: [[SH.x - SH.dx * 60 - px * 200, 190, SH.z - SH.dz * 60 - pz * 200], [SH.x + SH.dx * 250 + px * 500, 0, SH.z + SH.dz * 250 + pz * 500]],   // beta 0633's own view, along the fjord
  across: [[-3500, 650, -3500], [3500, 0, 3500]],                                                                                                    // corner to corner: fell and sea 6-10 km off
  across2: [[3500, 650, -3500], [-3500, 0, 3500]],
  high: [[SH.x, 900, SH.z], [SH.x + SH.dx * 3000, 0, SH.z + SH.dz * 3000]],
};
if (OP) { VIEWS.open8 = [[OP.x, 8, OP.z], [OP.x + 300, 8, OP.z + OP.dz * 3000]]; VIEWS.open35 = [[OP.x, 35, OP.z], [OP.x - 400, 0, OP.z + OP.dz * 3000]]; }
/* stills and numbers only: the fjord's own shores lie in the band here (a dark shore under a white fell is a line, and a true one) */
const LOOK = {
  air190b: [[SH.x - SH.dx * 60 + px * 200, 190, SH.z - SH.dz * 60 + pz * 200], [SH.x + SH.dx * 250 - px * 500, 0, SH.z + SH.dz * 250 - pz * 500]],  // the other way along the fjord (a fell crosses the band at the frame's edge)
  seat: [[SH.x - SH.dx * 2, gy + 1.7, SH.z - SH.dz * 2], [SH.x + SH.dx * 300, gy + 1.7, SH.z + SH.dz * 300]],                                        // standing at the water's edge, looking out
  air35: [[SH.x - SH.dx * 20, gy + 35, SH.z - SH.dz * 20], [SH.x + SH.dx * 160, 0, SH.z + SH.dz * 160]],
};
const res = {};
for (const cond of (process.env.CONDS || "day,dusk,night").split(",")) {
  await hour(cond === "night" ? 23 : cond === "dusk" ? 17.2 : 12);
  for (const [name, [c, l]] of Object.entries(VIEWS).concat(Object.entries(LOOK))) {
    await ev(`__w22.cam(${c.join(",")}, ${l.join(",")}); CRASH.cool = 1; GS.warmth = 100; true`); await sleep(900);
    const r = await J("__w22.line()"); if (VIEWS[name]) res[name + "_" + cond] = r;
    console.log(name, cond, VIEWS[name] ? "" : "(not held)", JSON.stringify(r));
    if (STILLS) await shot(`w22_${name}_${cond}`);
  }
}
const worst = (cond, k) => Object.entries(res).filter(([n]) => n.endsWith("_" + cond)).reduce((a, [n, r]) => r[k].v > a.v ? { v: r[k].v, n, at: [r[k].x, r[k].y] } : a, { v: -1, n: "" });
const conds = [...new Set(Object.keys(res).map(k => k.split("_").pop()))];
for (const cond of conds) {
  const hi = worst(cond, "hi"), lo = worst(cond, "lo");
  ok(hi.v < 8, `1 ${cond}: no bright line along the horizon in any of ${Object.keys(VIEWS).length} views (strongest ${hi.v} of 255 over the rows beside it, in ${hi.n} at ${hi.at}; under 8; the streaks gave 30-46)`);
  ok(lo.v < 8, `2 ${cond}: no dark line either (strongest ${lo.v}, in ${lo.n} at ${lo.at}; under 8; the far water by day gave 30-50)`);
}
if (res.air190_night) {
  const n = res.air190_night;
  ok(n.stars >= 40, `3 the night sky keeps its stars (the haze goes on what is drawn out there, not on the sky): ${n.stars} pixels stand 25 above the sky's ${n.sky} in ${n.skyRows} rows over the horizon (40 at least)`);
  ok(n.sky <= 40, `4 and stays dark (median ${n.sky} of 255; 40 at most)`);
}
const bc = await J("(() => { const s = SITES.find(s => s.type === 'depot'); return s && s.beacon ? { vis: s.beacon.visible, shaded: !!s.beacon.material.userData.shaded, d: Math.round(Math.hypot(P.x - s.x, P.z - s.z)) } : null; })()");
ok(bc && bc.shaded, `5 the depot's guide pillar is still the game's (a guide for a rider away from the quay, not a defect): ${JSON.stringify(bc)}`);
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
