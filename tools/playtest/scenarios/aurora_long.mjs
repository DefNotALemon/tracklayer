// Longer auroras and a gentler cold (Lemon, Dec 2026: "the auroras need to be longer, I've still not made it to an
// aurora sightseeing spot on time, and the cold keeps getting to me").
// A) AUR.level over 40 polar nights: each display above the tour line (0.38) lasts long enough, in real seconds, to
//    ride from the quay to the farthest lookout with plenty to spare.
// B) The cold: the drain on the open fell at night is half the old formula, and under the freezing warning a third less again.
// Run: tools/playtest/run.sh tools/playtest/scenarios/aurora_long.mjs
import { boot, ev, sleep, park, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
await boot();
await ev(`tutSkip(); true`);

// A) displays
const A = JSON.parse(await ev(`(() => {
  const h0 = Math.floor(GS.hour / 24) * 24 + 12, sp = [], vis = [];
  // sp: hours above the tour line; vis: from rising past it (tours posted) to fading under 0.15 (tourists pay a third)
  let on = false, t0 = 0, rise = null;
  for (let t = 0; t < 40 * 24; t += 0.05) { const v = AUR.level(h0 + t), i = v > 0.38;
    if (i && !on) { on = true; t0 = t; if (rise === null) rise = t; } else if (!i && on) { on = false; if (t0 > 0) sp.push(t - t0); }
    if (rise !== null && v < 0.15) { if (rise > 0) vis.push(t - rise); rise = null; } }
  sp.sort((a, b) => a - b); vis.sort((a, b) => a - b);
  const vis25 = vis.length ? vis[vis.length >> 2] : 99;
  const far = Math.max(...LOOKOUTS.map(v => Math.hypot(v.x - depot.x, v.z - depot.z)));
  return JSON.stringify({ n: sp.length, med: sp[sp.length >> 1], p25: sp[sp.length >> 2], vis25, nvis: vis.length, far, pn: CAL.isPolarNight(), GAMEHOUR });
})()`));
console.log("displays", JSON.stringify(A));
const rideS = A.far * 1.3 / 13;   // a winding trail 1.3x the straight line at a stock sled's powder pace, 13 m/s (g2_cruise)
ok(A.n >= 20, `a display most nights (${A.n} in 40)`);
ok(A.med >= 6, `median display above the tour line ${A.med.toFixed(1)} game h (was 1.4)`);
ok(A.p25 * A.GAMEHOUR > rideS, `a short display (p25 ${(A.p25 * A.GAMEHOUR / 60).toFixed(1)} min real above the tour line) outlasts the ride to the farthest lookout (${(rideS / 60).toFixed(1)} min)`);
ok(A.vis25 * A.GAMEHOUR > rideS * 1.5, `tour posted to faded: p25 ${(A.vis25 * A.GAMEHOUR / 60).toFixed(1)} min, half again the ride`);

// B) the cold, calm, on the sled, parked away from every warm place
await ev(`WX.at = () => 0; GS.storm = 0; true`);
// out of town: Kjøllefjord's limit and a village's streets keep warmth (townWarmAt), so measure on the open land beyond
const spot = JSON.parse(await ev(`(() => { for (let r = TOWN_R + 300; r < 4000; r += 150) for (let a = 0; a < 6.28; a += 0.5) {
  const x = depot.x + Math.cos(a) * r, z = depot.z + Math.sin(a) * r;
  if (!townWarmAt(x, z) && !isSea(x, z) && !isWater(x, z) && !outWorld(x, z, 300) && slopeAt(x, z, 8) < 0.1 && !SITES.some(s => Math.hypot(s.x - x, s.z - z) < 200)) return JSON.stringify([x, z]); }
  return "null"; })()`));
await park(String(spot[0]), String(spot[1]));
await ev(`crashCancelSafe(); FOOT.on = false; P.vx = P.vz = 0; true`);   // riding, not standing back in town
await sleep(800);
async function rate(w) {
  await ev(`GS.warmth = ${w}; GS.coldWarned = true; true`);
  const a = JSON.parse(await ev(`JSON.stringify({ t: gameClock, w: GS.warmth })`));
  await sleep(4000);
  const b = JSON.parse(await ev(`JSON.stringify({ t: gameClock, w: GS.warmth, near: !!GS.near, camp: !!GS.camping,
    old: (0.3 + 0.35 * (1 - dayFactor()) + 0.9 * GS.storm + 0.35 * clamp((groundAt(P.x, P.z) - 110) / 220, 0, 1)) * ST.coldMul * (window.TLXG ? TLXG.coldK() : 1) })`));
  return { r: (a.w - b.w) / (b.t - a.t), old: b.old, near: b.near, camp: b.camp };
}
const hi = await rate(90), lo = await rate(25);
console.log("cold", JSON.stringify({ hi, lo }));
ok(!hi.near && !hi.camp && !(await ev("townWarmAt(P.x, P.z)")), "parked out of town, away from stoves, not camping");
ok(Math.abs(hi.r / hi.old - 0.5) < 0.08, `drain ${hi.r.toFixed(3)}/s is half the old ${hi.old.toFixed(3)}/s`);
ok(Math.abs(lo.r / hi.r - 0.67) < 0.1, `under the warning it slows again (x${(lo.r / hi.r).toFixed(2)})`);
console.log(`stock kit here: ${(70 / hi.r / 60).toFixed(1)} min to the warning, ${((70 / hi.r + 30 / lo.r) / 60).toFixed(1)} min to a blackout (old ${(100 / hi.old / 60).toFixed(1)})`);
console.log(fails ? `FAILS ${fails}` : "all ok");
await done();
if (fails) process.exit(1);
