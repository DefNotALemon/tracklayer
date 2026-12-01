// g3_hardroad_feather_beta: is a feathered (30%/50%) pad trigger from rest stalled by v308's asphalt drag?
// Compares distance in 4 s of game time: bare summer road, same road with HARD.drag zeroed, and snow-free ground off the road.
//   tools/playtest/run.sh tools/playtest/scenarios/g3_hardroad_feather_beta.mjs
import { boot, ev, sleep, done, padSet, padOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1); true`);
await ev(`(() => { const D = Math.round((Date.UTC(2027, 6, 15) - CAL_EPOCH) / 864e5); const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 12; CAL.off = (D - k) * 24; CAL.dc = null; CAL.lastDay = CAL.dayIndex(); meltBoot(); if (TLX.seasons) TLX.seasons.dress(TLX.seasons.look()); return true; })()`);
await sleep(1500);
const RD = await J(`(() => { const d = depot; for (const rt of TLXR.routes) { if (rt.closed) continue; for (const sg of rt.segs) { if (sg.street || sg.pts.length < 60) continue; const p = sg.pts;
  for (let i = 4; i + 30 < p.length; i += 6) { const a = p[i - 4], b = p[i + 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; let g = true, g0 = groundAt(p[i][0], p[i][1]);
   for (let t = -20; t <= 120; t += 2) { const x = p[i][0] + dx * t, z = p[i][1] + dz * t; if (yardAt(x, z) < 0.85 || Math.hypot(x - d.x, z - d.z) < 400 || Math.abs(groundAt(x, z) - g0) > 0.03 * Math.abs(t) + 0.6) { g = false; break; } }
   if (g) return { x: p[i][0], z: p[i][1], dx, dz }; } } } return null; })()`);
if (!RD) await done(1);
const place = async (lat) => {
  const x = RD.x + RD.dx * 6 + RD.dz * lat, z = RD.z + RD.dz * 6 - RD.dx * lat;
  await ev(`(() => { crashCancel(); FOOT.on = false; VEH.cur = null; CRASH.cool = 1; P.x = ${x}; P.z = ${z}; P.y = surf(${x}, ${z}) + 0.1; P.vx = P.vz = P.vy = 0; P.yaw = Math.atan2(${RD.dx}, ${RD.dz}); P.yr = 0; GS.fuel = GS.cap; recenter(${x}, ${z}, true); return true; })()`);
  await sleep(1200);
};
async function run(label, lat, trig, nodrag) {
  await place(lat);
  if (nodrag) await ev(`window.__hd = HARD.drag; HARD.drag = [0, 0]; true`);
  const p0 = await J(`({ x: P.x, z: P.z })`), t0 = await ev("gameClock");
  await padSet({ 7: trig });
  for (let i = 0; i < 40; i++) { await sleep(150); await ev("CRASH.cool = 1; true"); if ((await ev("gameClock")) - t0 >= 4) break; }
  const o = await J(`({ x: P.x, z: P.z, v: Math.hypot(P.vx, P.vz), h: P.hard, t: gameClock })`);
  await padSet({}); await sleep(100); await padOff();
  if (nodrag) await ev(`HARD.drag = window.__hd; true`);
  const m = Math.hypot(o.x - p0.x, o.z - p0.z);
  console.log(JSON.stringify({ label, trig, dt: +(o.t - t0).toFixed(1), metres: +m.toFixed(1), mph: +(o.v * 2.237).toFixed(1), hard: o.h }));
  return m;
}
for (const trig of [0.3, 0.5, 1]) {
  const a = await run("road", 1.55, trig, false), b = await run("road, drag off", 1.55, trig, true), c = await run("off road", 14, trig, false);
  ok(a >= b * 0.6, `trigger ${trig}: bare road ${a.toFixed(1)} m vs drag off ${b.toFixed(1)} m (off road ${c.toFixed(1)} m)`);
}
await done(fails ? 1 : 0);
