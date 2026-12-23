// Street lamps light the ground (tracklayer.js LAMPL / lampLightTick, Lemon 19 Dec 2026: "the curb doesn't light up from the
// streetlight"). Asserts, exit 1 on a fail:
//  1  the light pool has a fixed size (no recompiles): lights stay in the scene, count never changes between day and night
//  2  at night, standing in Kjøllefjord, the nearest town lamp has a light hung under its globe with intensity > 0
//  3  the snow/road at that lamp's foot is brighter with the lamp lights than without (same frame, rendered twice)
//  4  by day (clear noon in March) every lamp light is at 0
//  5  inside a room (INT.on) every lamp light is at 0
// Run: tools/playtest/run.sh tools/playtest/scenarios/x_lamplight.mjs [outdir]
import { boot, ev, shot, sleep, done } from "../lib.mjs";
let fails = 0;
const ok = (c, msg) => { console.log((c ? "ok   " : "FAIL ") + msg); if (!c) fails++; };
await boot();
await ev("tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1.5); true");
const lights = () => ev(`JSON.stringify(LAMPL.groups.map(G => G.L.map(l => +l.intensity.toFixed(3))))`).then(JSON.parse);
const inScene = () => ev(`LAMPL.groups.every(G => G.L.every(l => l.parent === scene && l.visible))`);
const count = () => ev(`LAMPL.groups.reduce((a, G) => a + G.L.length, 0)`);
const n0 = await count();
await ev(`(() => { const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 22.5; return true; })()`);
// a town lamp beside a street, the sled parked 7 m off it facing it
const lp = JSON.parse(await ev(`(() => { const L = KIT.lamps.filter(l => Math.hypot(l.x - depot.x, l.z - depot.z) < TOWN_R);
  let best = null; for (const l of L) for (let a = 0; a < 6.28; a += 0.2) { const cx = l.x + Math.cos(a) * 7, cz = l.z + Math.sin(a) * 7; if (isSea(cx, cz) || obNear(cx, cz, 1.5) || !yardAt(cx, cz)) continue; best = { x: l.x, z: l.z, y: l.y, cx, cz }; break; }
  const b = best; P.x = b.cx; P.z = b.cz; P.y = surf(b.cx, b.cz); P.vx = P.vz = 0; P.yaw = Math.atan2(b.x - b.cx, b.z - b.cz); camMode = 0; camState.init = false; return JSON.stringify(b); })()`));
await sleep(2500);
const night = await lights();
console.log("night", JSON.stringify(night), "lamp", JSON.stringify(lp));
ok(await inScene(), "1a lamp lights all in the scene and visible at night");
const hung = JSON.parse(await ev(`JSON.stringify(LAMPL.groups[0].L.map(l => [Math.hypot(l.position.x - ${lp.x}, l.position.z - ${lp.z}), l.intensity]).sort((a, b) => a[0] - b[0])[0])`));
ok(hung[0] < 0.1 && hung[1] > 0.5, `2  a light hangs at the lamp (off by ${hung[0].toFixed(2)} m, intensity ${hung[1].toFixed(2)})`);
// 3: the lamp foot's luma, lights off vs on, same camera, one synchronous ev each
const luma = await ev(`(() => { const cam = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 3000), b = ${JSON.stringify(lp)};
  const ex = b.cx + (b.cx - b.x) * 0.5, ez = b.cz + (b.cz - b.z) * 0.5; cam.position.set(ex, surf(ex, ez) + 2.2, ez); cam.lookAt(b.x, surf(b.x, b.z), b.z); cam.updateMatrixWorld();
  const W = renderer.domElement.width, H = renderer.domElement.height; cam.aspect = W / H; cam.updateProjectionMatrix();
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const L = LAMPL.groups.flatMap(G => G.L), keep = L.map(l => l.intensity);
  const draw = () => { if (window.TLXPOST && TLXPOST.on()) { TLXPOST.fx.grain = 0; TLXPOST.fx.vig = 0; TLXPOST.render(scene, cam); } else renderer.render(scene, cam); g.drawImage(renderer.domElement, 0, 0);
    let s = 0, n = 0; for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { if (Math.hypot(dx, dz) < 0.8) continue; const v = new THREE.Vector3(b.x + dx, surf(b.x + dx, b.z + dz) + 0.05, b.z + dz).project(cam);
      const px = Math.round((v.x + 1) / 2 * W), py = Math.round((1 - v.y) / 2 * H); if (px < 2 || py < 2 || px > W - 3 || py > H - 3) continue; const d = g.getImageData(px - 2, py - 2, 5, 5).data;
      for (let i = 0; i < d.length; i += 4) { s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; n++; } } return n ? s / n : -1; };
  L.forEach(l => l.intensity = 0); const off = draw(); L.forEach((l, i) => l.intensity = keep[i]); const on = draw(); return JSON.stringify({ off, on }); })()`).then(JSON.parse);
ok(luma.on > luma.off * 1.25 && luma.on - luma.off > 12, `3  lamp foot brighter with the lamp lights: ${luma.off.toFixed(1)} -> ${luma.on.toFixed(1)}`);
if (!process.env.NOSTILLS) await shot("night_lamp");
// 4: noon in March
await ev(`(() => { const D = Math.round((Date.UTC(2027, 2, 15) - CAL_EPOCH) / 864e5); const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 12; CAL.off = (D - k) * 24; CAL.dc = null; CAL.lastDay = CAL.dayIndex(); return true; })()`);
await sleep(1500);
const day = await lights();
ok(day.flat().every(v => v === 0), `4  every lamp light off at noon ${JSON.stringify(day)}`);
ok(await count() === n0 && await inScene(), `1b same ${n0} lights in the scene by day`);
// 5: inside a room
await ev(`(() => { const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 22.5; return true; })()`); await sleep(800);
const inRoom = JSON.parse(await ev(`(() => { const was = INT.on; INT.on = true; lampLightTick(1, 0); const r = LAMPL.groups.flatMap(G => G.L).every(l => l.intensity === 0); INT.on = was; return JSON.stringify(r); })()`));
ok(inRoom, "5  lamp lights off while indoors");
console.log(fails ? `${fails} FAIL` : "all ok");
await done(fails ? 1 : 0);
