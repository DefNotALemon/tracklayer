// Town keeps you warm (Lemon, Dec 2026: "in tracklayer i should not lose warmth in town, yet i am").
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/w1_townwarm.mjs
//  1 on foot in a Kjøllefjord street, away from the quay's 22 m stove ring, at night in a storm: warmth holds
//  2 the same riding the sled in town
//  3 starving and parched in town (tlx-survival's empty penalty): warmth still holds
//  4 out on the fell the cold still bites (the fix is town-only)
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));

await boot();
await ev(`tutSkip(); GOD.warm = false; true`);
// a street spot inside the town limit, clear of every site's warm ring and the helsesenter
const spot = await J(`(() => { for (let r = 50; r < TOWN_R - 6; r += 6) for (let a = 0; a < 6.28; a += 0.2) {
  const x = depot.x + Math.cos(a) * r, z = depot.z + Math.sin(a) * r;
  if (isSea(x, z) || isWater(x, z) || SITES.some(s => s.x !== undefined && Math.hypot(s.x - x, s.z - z) < 30) || hospHere(x, z, 30)) continue;
  return { x, z, r }; } return null; })()`);
ok(!!spot, "found a town street spot away from the stoves (" + JSON.stringify(spot) + ")");
const cold = `GS.storm = 1; GS.hour = Math.floor(GS.hour / 24) * 24 + 23;`;
const watch = async (label, setup, secs) => {
  await ev(`${setup}; ${cold} GS.warmth = 50; window.__g0 = gameClock; true`);
  for (let i = 0; i < 80; i++) { await sleep(250); if (await J(`gameClock - window.__g0`) > secs) break; }
  const s = await J(`{ w: GS.warmth, near: GS.near ? GS.near.name : null, town: townWarmAt(FOOT.on ? FOOT.x : P.x, FOOT.on ? FOOT.z : P.z), foot: FOOT.on, camp: GS.camping, t: gameClock - window.__g0 }`);
  console.log(label, JSON.stringify(s)); return s;
};
const foot = `FOOT.on = true; FOOT.x = ${spot.x}; FOOT.z = ${spot.z}; FOOT.y = surf(FOOT.x, FOOT.z); P.x = ${spot.x} + 2; P.z = ${spot.z}; P.vx = P.vz = 0; P.y = surf(P.x, P.z)`;
let s = await watch("1", foot, 3);
ok(s.foot && s.town && !s.near && s.w >= 49.99, "on foot in town at night in a storm, warmth holds (" + s.w.toFixed(2) + ")");
s = await watch("2", `FOOT.on = false; crashCancel && crashCancel(); P.x = ${spot.x}; P.z = ${spot.z}; P.vx = P.vz = 0; P.y = surf(P.x, P.z)`, 3);
ok(!s.foot && s.town && !s.near && s.w >= 49.99, "riding in town, warmth holds (" + s.w.toFixed(2) + ")");
s = await watch("3", `${foot}; TLX.state("survival").hunger = 0; TLX.state("survival").thirst = 0`, 3);
ok(s.town && s.w >= 49.99, "starving and parched in town, warmth still holds (" + s.w.toFixed(2) + ")");
const fell = await J(`(() => { for (let r = 400; r < 1600; r += 50) for (let a = 0; a < 6.28; a += 0.3) {
  const x = depot.x + Math.cos(a) * r, z = depot.z + Math.sin(a) * r;
  if (isSea(x, z) || isWater(x, z) || townWarmAt(x, z) || SITES.some(s => s.x !== undefined && Math.hypot(s.x - x, s.z - z) < 60) || hospHere(x, z, 60) || (GS.re && reNearCab(x, z, 40))) continue;
  return { x, z }; } return null; })()`);
s = await watch("4", `TLX.state("survival").hunger = 80; TLX.state("survival").thirst = 80; FOOT.on = false; P.x = ${fell.x}; P.z = ${fell.z}; P.vx = P.vz = 0; P.y = surf(P.x, P.z)`, 3);
ok(!s.town && !s.near && s.w < 49, "out on the fell the cold still takes warmth (" + s.w.toFixed(2) + ")");
await done(fails ? 1 : 0);
