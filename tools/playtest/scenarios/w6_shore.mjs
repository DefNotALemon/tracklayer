// W6 (art & world lane, loop/ART.md item 6a): the bare shore. Ground under about 1.5 m over the sea holds no snow (the
// tideline), and on a flat bay head that is a hundred metres of it. It was one flat matte grey (the far terrain's
// rock colour), which from the air read as dark blotches lying on the snow (beta 0622 #3). It is a shore now: dark wet
// rock and weed at the water, an ice foot above it, stones standing out of ice and thin snow up to where the snow
// begins. The far terrain and the fine snow patch draw the same shore (no change as the patch arrives).
//   NOSTILLS=1 for the asserts only. Stills: w6_<view>_<day|night>.jpg.  PLACE="x,z" (default Mehamn's bay head).
import { boot, ev, shot, sleep, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const STILLS = !process.env.NOSTILLS;
const PLACE = (process.env.PLACE || "616,-3468").split(",").map(Number);

await boot();
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; camMode = 0; camState.init = false; true");
await ev(`(() => {
  WX.at = () => 0; GS.storm = 0; GS.hour = (Math.floor(GS.hour / 24) + 120) * 24 + 12; GS.warmth = 100; updSky();
  QG.on = false; QG.apply(0); renderer.setPixelRatio(1.5); if (window.TLXPOST && TLXPOST.resize) TLXPOST.resize();
  const W = window.__w6 = {};
  const rr = renderer.render.bind(renderer); W.rr = rr; renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); };
  W.cam = (x, z, h, lx, lz, lh) => { window.camOv = c => { c.position.set(x, surf(x, z) + h, z); c.lookAt(lx, surf(lx, lz) + lh, lz); c.updateMatrixWorld(true); }; };
  W.park = (x, z) => { P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); };
  const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
  /* bare shore: no snow, low, dry, and so is everything r metres round it */
  const bare1 = (x, z) => !isSea(x, z) && !isWater(x, z) && groundAt(x, z) > 0.45 && groundAt(x, z) < 1.2 && surf(x, z) - groundAt(x, z) < 0.03;
  W.bare = (x, z, r) => { if (!bare1(x, z)) return false; for (let k = 0; k < 8; k++) if (!bare1(x + Math.cos(k * 0.7854) * r, z + Math.sin(k * 0.7854) * r)) return false; return true; };
  W.spots = (cx, cz, R, r) => { const all = []; for (let z = cz - R; z <= cz + R; z += 8) for (let x = cx - R; x <= cx + R; x += 8) if (W.bare(x, z, r)) all.push([x, z]);
    const out = []; while (out.length < 4 && all.length) { let bi = 0, bd = -1; for (let i = 0; i < all.length; i++) { let d = 1e9; for (const o of out) d = Math.min(d, Math.hypot(all[i][0] - o[0], all[i][1] - o[1])); if (!out.length) d = -Math.hypot(all[i][0] - cx, all[i][1] - cz); if (d > bd) { bd = d; bi = i; } } out.push(all[bi]); all.splice(bi, 1); }
    return { n: all.length + out.length, out }; };
  /* the middle of the frame as the plain scene render draws it: mean colour, mean luma and its spread over a block */
  W.block = n => { const gl = renderer.getContext(); renderer.setRenderTarget(null); window.camOv(camera); W.rr(scene, camera); const b = new Uint8Array(n * n * 4);
    gl.readPixels((gl.drawingBufferWidth - n) >> 1, (gl.drawingBufferHeight - n) >> 1, n, n, gl.RGBA, gl.UNSIGNED_BYTE, b);
    let r = 0, g = 0, bl = 0, s = 0, s2 = 0; for (let i = 0; i < n * n; i++) { const R = b[i * 4], G = b[i * 4 + 1], B = b[i * 4 + 2], l = 0.299 * R + 0.587 * G + 0.114 * B; r += R; g += G; bl += B; s += l; s2 += l * l; }
    const N = n * n, m = s / N; return { rgb: [Math.round(r / N), Math.round(g / N), Math.round(bl / N)], luma: +m.toFixed(1), std: +Math.sqrt(Math.max(0, s2 / N - m * m)).toFixed(1) }; };
  return true; })()`);
await sleep(1200);

const SP = await J(`__w6.spots(${PLACE[0]}, ${PLACE[1]}, 320, 10)`);
console.log("bare shore spots", SP.n, JSON.stringify(SP.out));
ok(SP.out.length >= 2, `0 the place has bare shore flats to look at (${SP.n} grid points, ${SP.out.length} picked)`);
if (SP.out.length < 2) await done(1);

// each spot from 30 m up and 26 m to the side: drawn by the far terrain (sled 300 m off) and by the fine patch (sled on it)
const look = async (x, z, px, pz) => { await ev(`__w6.park(${px}, ${pz}); __w6.cam(${x + 18}, ${z + 18}, 30, ${x}, ${z}, 0); CRASH.cool = 1; GS.warmth = 100; true`); await sleep(1100); return J(`__w6.block(48)`); };
const away = async (x, z) => { for (const a of [0, 1.57, 3.14, 4.71, 0.78, 2.36, 3.93, 5.5]) { const px = x + Math.cos(a) * 300, pz = z + Math.sin(a) * 300; if (await J(`!isSea(${px}, ${pz}) && !isWater(${px}, ${pz}) && groundAt(${px}, ${pz}) > 3`)) return [px, pz]; } return [x + 300, z]; };
const rows = [], snowL = {};
const snowAt = await J(`(() => { for (let r = 60; r < 400; r += 20) for (let k = 0; k < 16; k++) { const x = ${PLACE[0]} + Math.cos(k * 0.3927) * r, z = ${PLACE[1]} + Math.sin(k * 0.3927) * r; if (!isSea(x, z) && !isWater(x, z) && surf(x, z) - groundAt(x, z) > 0.3 && slopeAt(x, z, 8) < 0.05 && yardAt(x, z) < 0.05 && !TLXRK.onRoad(x, z, 12)) return [x, z]; } return null; })()`);
for (const hour of [12, 23]) {
  await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + ${hour}; updSky(); true`); await sleep(1500);
  if (snowAt) { const [ax, az] = await away(snowAt[0], snowAt[1]); snowL[hour] = (await look(snowAt[0], snowAt[1], ax, az)).luma; console.log("open snow", JSON.stringify(snowAt), "luma", snowL[hour]); }
  for (const [x, z] of SP.out) {
    const [ax, az] = await away(x, z);
    const far = await look(x, z, ax, az), near = await look(x, z, x + 27, z + 14);   // 30 m off: inside the patch, the headlight's pool outside the block
    rows.push({ hour, x, z, far, near });
    console.log(hour === 12 ? "day  " : "night", x, z, "far", JSON.stringify(far), "patch", JSON.stringify(near));
  }
}
const day = rows.filter(r => r.hour === 12), night = rows.filter(r => r.hour === 23);
const min = (a, f) => Math.min(...a.map(f)), max = (a, f) => Math.max(...a.map(f));
ok(min(day, r => r.far.std) >= 6, `1a from the air the bare shore is not one flat tone, far terrain (luma spread ${day.map(r => r.far.std).join(", ")}; 6 at least)`);
ok(min(day, r => r.near.std) >= 6, `1b nor under the fine snow patch (${day.map(r => r.near.std).join(", ")})`);
ok(min(day, r => r.far.luma) >= 95 && max(day, r => r.far.luma) <= 225, `1c it is ice and stones in daylight, neither a dark card nor white (mean luma ${day.map(r => r.far.luma).join(", ")}; 95-225)`);
const step = r => Math.max(...[0, 1, 2].map(k => Math.abs(r.far.rgb[k] - r.near.rgb[k])));
ok(max(day, step) <= 30, `2a the far terrain and the patch draw the same shore by day (largest step ${max(day, step)} of 255; ${day.map(step).join(", ")})`);
ok(max(night, step) <= 22, `2b and by night (${night.map(step).join(", ")})`);
const nb = max(night, r => Math.max(r.far.luma, r.near.luma));
ok(nb <= (snowL[23] || 120) + 8, `3 nothing on the shore glows at night: no brighter than open snow (brightest mean luma ${nb}, snow ${snowL[23]})`);
// the fell's own rock is not the shore: a scoured slope high up keeps the plain rock colour
const fell = await J(`(() => { let best = null; for (let z = -4000; z <= 4000; z += 40) for (let x = -4000; x <= 4000; x += 40) { const g = groundAt(x, z); if (g > 120 && !isWater(x, z) && surf(x, z) - g < 0.03) { const d = Math.hypot(x - ${PLACE[0]}, z - ${PLACE[1]}); if (!best || d < best[2]) best = [x, z, d, +g.toFixed(0)]; } } return best; })()`);
if (fell) { await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + 12; updSky(); true`); await sleep(1200);
  const f = await look(fell[0], fell[1], fell[0] + 300, fell[1]);
  console.log("info 4 bare rock up on the fell, far terrain (the shore's look stops 4 m over the sea; compare with main's line):", JSON.stringify(fell), JSON.stringify(f)); }

if (STILLS) {
  const [x0, z0] = SP.out[0], [x1, z1] = SP.out[1] || SP.out[0];
  const snap = async (name, c, h, l, lh, park) => { await ev(`__w6.park(${park[0]}, ${park[1]}); __w6.cam(${c[0]}, ${c[1]}, ${h}, ${l[0]}, ${l[1]}, ${lh}); CRASH.cool = 1; GS.warmth = 100; true`); await sleep(1300); await shot(name); };
  for (const cond of (process.env.CONDS || "day,night").split(",")) {
    await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + ${cond === "night" ? 23 : cond === "dusk" ? 17 : 12}; updSky(); true`); await sleep(1500);
    const [ax, az] = await away(x0, z0);
    await snap(`w6_air150_${cond}`, [PLACE[0] + 20, PLACE[1] + 60], 150, [PLACE[0] + 20, PLACE[1] - 30], 0, [PLACE[0] + 3, PLACE[1] + 3]);   // the whole bay head (far terrain)
    await snap(`w6_air35_far_${cond}`, [x0 + 30, z0 + 45], 35, [x0, z0], 0, [ax, az]);
    await snap(`w6_air35_patch_${cond}`, [x0 + 30, z0 + 45], 35, [x0, z0], 0, [x0 + 12, z0 + 6]);
    await snap(`w6_eye_on_${cond}`, [x0 + 10, z0 + 14], 1.7, [x0 - 30, z0 - 20], 0.5, [x0 + 4, z0 + 6]);                                   // standing on the flat
    await snap(`w6_eye_edge_${cond}`, [x1 + 4, z1 + 26], 1.7, [x1, z1 - 20], 0.3, [x1 + 8, z1 + 20]);
    const inl = await J(`(() => { for (const r of [110, 90, 140, 70]) for (let k = 0; k < 16; k++) { const x = ${x0} + Math.cos(k * 0.3927) * r, z = ${z0} + Math.sin(k * 0.3927) * r; let dry = true; for (let u = 0; u <= 1; u += 0.1) if (isSea(${x0} + (x - ${x0}) * u, ${z0} + (z - ${z0}) * u)) dry = false; if (dry && groundAt(x, z) > 2 && !isWater(x, z)) return [x, z]; } return [${x0} + 60, ${z0} + 110]; })()`);
    await snap(`w6_eye_far_${cond}`, inl, 4, [x0, z0], 0, [inl[0] + (inl[0] - x0) * 0.09, inl[1] + (inl[1] - z0) * 0.09]);                    // riding toward it (far terrain at a low angle)
  }
}
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
