// On foot the left stick walks you the way you push it, seen from the camera (Lemon, 19 Dec 2026: "the left stick
// should walk in any direction, not just turn the player"). Asserts, on open snow with a scripted Xbox pad:
//  1. each push (up, right, down, left, up-left) moves the rider that way relative to the camera's heading when
//     the push began (within 25°), at least 1.2 m in ~2.5 s of game time;
//  2. a long push right walks a straight line (the chase camera swinging round doesn't turn it into a circle);
//  3. W A S D keep walk-and-turn: D alone turns on the spot, it doesn't walk sideways;
//  4. the touch stick does the same as the pad's;
//  5. the tutorial card names the left stick once ("walk / turn"), not twice.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x_walkstick.mjs [outdir]
import { boot, ev, done, sleep, down, up, padSet, padOff, shot } from "../lib.mjs";
await boot();
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
await ev("GS.hour = 12; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; true");
// an open, level spot away from everything
const spot = JSON.parse(await ev(`(() => { tutSkip(); for (let i = 0; i < 4000; i++) { const x = SPAWN.x + (Math.random() - 0.5) * 3000, z = SPAWN.z + (Math.random() - 0.5) * 3000;
  if (!isSea(x, z) && !isWater(x, z) && !obNear(x, z, 40) && slopeAt(x, z, 8) < 0.05 && !townWarmAt(x, z)) return JSON.stringify({ x, z }); } return "null"; })()`));
ok(!!spot, "found an open level spot");
const place = () => ev(`(() => { VEH.cur = null; FOOT.on = true; FOOT.ski = false; FOOT.shoe = false; FOOT.dig = false;
  FOOT.x = ${spot.x}; FOOT.z = ${spot.z}; FOOT.yaw = 0; recenter(FOOT.x, FOOT.z, true);
  P.x = FOOT.x + 60; P.z = FOOT.z + 60; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0;
  FOOT.y = surf(FOOT.x, FOOT.z) + 0.1; FOOT.sp = FOOT.go = FOOT.fwd = FOOT.turn = 0; FOOT.runW = 0; FOOT.wind = 0; FOOT.blown = false;
  if (FOOT.g) FOOT.g.visible = true; camState.init = false; camState.yaw = 0; GS.warmth = 100; return true; })()`);
const S = async () => JSON.parse(await ev(`(() => { const v = new THREE.Vector3(); camera.getWorldDirection(v); return JSON.stringify({ x: FOOT.x, z: FOOT.z, yaw: FOOT.yaw, cam: Math.atan2(v.x, v.z), t: gameClock }); })()`));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const deg = a => Math.round(a * 180 / Math.PI);
async function hold(axes, secs, fn = null) {   // game-clock hold of the pad's stick
  const s0 = await S(); const path = [s0];
  await padSet({}, axes);
  for (;;) { await sleep(120); const s = await S(); path.push(s); if (fn) await fn(s); if (s.t - s0.t >= secs) break; }
  await padSet({}, [0, 0, 0, 0]); await sleep(300);
  return path;
}
// 1. each direction
const dirs = [["up", [0, -1], 0], ["right", [1, 0], -Math.PI / 2], ["down", [0, 1], Math.PI], ["left", [-1, 0], Math.PI / 2], ["up-left", [-0.7, -0.7], Math.PI / 4]];
for (const [name, a, rel] of dirs) {
  await place(); await padSet({}, [0, 0, 0, 0]); await sleep(1200);
  const path = await hold([a[0], a[1], 0, 0], 2.5);
  const s0 = path[0], s1 = path[path.length - 1], dx = s1.x - s0.x, dz = s1.z - s0.z, m = Math.hypot(dx, dz);
  const want = wrap(s0.cam + rel), got = Math.atan2(dx, dz), err = Math.abs(wrap(got - want));
  ok(m > 1.2 && err < 25 * Math.PI / 180, `stick ${name}: walked ${m.toFixed(1)} m heading ${deg(got)}° for ${deg(want)}° (off ${deg(err)}°)`);
}
// 2. a long push right stays a line
await place(); await padSet({}, [0, 0, 0, 0]); await sleep(1200);
{ const path = await hold([1, 0, 0, 0], 7); const s0 = path[0], mid = path[Math.floor(path.length / 2)], s1 = path[path.length - 1];
  const h1 = Math.atan2(mid.x - s0.x, mid.z - s0.z), h2 = Math.atan2(s1.x - mid.x, s1.z - mid.z), m = Math.hypot(s1.x - s0.x, s1.z - s0.z);
  ok(m > 4 && Math.abs(wrap(h2 - h1)) < 15 * Math.PI / 180, `long push right: ${m.toFixed(1)} m, first half ${deg(h1)}°, second half ${deg(h2)}° (a line, not a circle)`);
  await shot("walkstick_right"); }
// 3. keyboard D turns on the spot
await padOff(); await place(); await sleep(1000);
{ const s0 = await S(); await down("KeyD"); await sleep(1500); await up("KeyD"); await sleep(200); const s1 = await S();
  const m = Math.hypot(s1.x - s0.x, s1.z - s0.z), dy = Math.abs(wrap(s1.yaw - s0.yaw));
  ok(m < 0.4 && dy > 0.5, `keyboard D: turned ${deg(dy)}°, moved ${m.toFixed(2)} m (turns, doesn't strafe)`); }
// 4. the touch stick
await place(); await sleep(1000);
{ await ev("SET.touch = 'on'; setTouchUI(); true"); await sleep(400); const s0 = await S(); await ev("TC.active = true; TC.sx = 1; TC.sy = 0; true");
  for (;;) { await sleep(120); const s = await S(); if (s.t - s0.t >= 2.5) break; }
  await ev("stickEnd(); true"); const s1 = await S();
  const want = wrap(s0.cam - Math.PI / 2), got = Math.atan2(s1.x - s0.x, s1.z - s0.z), m = Math.hypot(s1.x - s0.x, s1.z - s0.z);
  ok(m > 1.2 && Math.abs(wrap(got - want)) < 25 * Math.PI / 180, `touch stick right: ${m.toFixed(1)} m heading ${deg(got)}° for ${deg(want)}°`); }
// 5. tutorial card on a pad
await padSet({}, [0, 0, 0, 0]); await sleep(300);
{ const txt = await ev(`(() => { INP.dev = "pad"; INP.pad = "xbox"; TUT.stage = 0; const was = TUT.stage; TUT.key = ""; tutCard(0.016); const h = $("tuKeys").textContent; TUT.stage = 99; return String(h); })()`);
  const n = (txt.match(/Left stick/g) || []).length;
  ok(n <= 1, `tutorial card names the left stick once on a pad (${n}): ${JSON.stringify(txt.slice(0, 200))}`); }
await padOff();
console.log(fails ? `walkstick: ${fails} fail(s)` : "walkstick: all pass");
await done(fails ? 1 : 0);
