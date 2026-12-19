// Santa's team with another vehicle in hand (Lemon, 19 Dec 2026: the nine's harness showed in front of his pickup).
// With Santa's Sled the garage's sled and a truck boarded, P is the truck: the team must stay with the parked sleigh
// (or out of sight), never in front of the truck. Also: riding the sleigh fast (the team flies) leaves no NaN anywhere.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x_santa_truck.mjs [outdir]
import { boot, ev, tap, sleep, done, shot } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitUntil(expr, m = 14) { const t0 = await clock(); while ((await clock()) - t0 < m) { if (await ev(expr)) return true; await sleep(150); } return false; }
const team = () => J(`(() => { const vis = TEAM.q.filter(q => q.g.visible); const s = VEH.sled || P; const lead = TEAM.q[8];
  return { n: TEAM.q.length, vis: vis.length, lines: !!(TEAM.lines && TEAM.lines.visible), vcur: !!VEH.cur,
    dP: lead ? Math.hypot(lead.x - P.x, lead.z - P.z) : -1, dSled: lead && VEH.sled ? Math.hypot(lead.x - VEH.sled.x, lead.z - VEH.sled.z) : -1,
    nan: TEAM.q.some(q => !isFinite(q.g.position.x + q.g.position.y + q.g.position.z)) || (TEAM.lines ? Array.from(TEAM.lines.geometry.attributes.position.array).some(v => !isFinite(v)) : false) }; })()`);

await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; true`); await sleep(600);
// own the sleigh and all nine, ride it
await ev(`(() => { const o = GS.own; if (!o.sleds.includes("santa")) o.sleds.push("santa"); santaSt().found = SANTA_TEAM.map(t => t[0]); buySled("santa"); restat(); return GS.own.sled; })()`);
await sleep(1500);
let t = await team();
console.log("  riding:", JSON.stringify(t));
ok(t.vis === 9 && t.lines && t.dP < 15, "riding the sleigh: nine in harness in front");
// fast run: the team lifts off; nothing goes NaN
await ev(`(() => { P.vx = Math.sin(P.yaw) * 28; P.vz = Math.cos(P.yaw) * 28; P.yr = 0.6; return 1; })()`);
await sleep(600); t = await team(); ok(!t.nan, "flying at 28 m/s: no NaN in the team");

// buy a pickup and board it
await ev(`P.vx = P.vz = 0; GS.cash = 20000; garageTab = "trucks"; openGarage(); true`); await sleep(400);
await ev(`document.querySelector("#garageBody .row").click(); closeGarage(); true`); await sleep(500);
const uid = await ev(`TLX.state("vehicles").owned[0] && TLX.state("vehicles").owned[0].uid`);
ok(!!uid, "truck bought " + uid);
await ev(`(() => { const r = TLX.state("vehicles").owned[0]; const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw);
  crashCancel(); FOOT.on = true; FOOT.x = r.x + fz * 3 - fx * 0.3; FOOT.z = r.z - fx * 3 - fz * 0.3; FOOT.yaw = r.yaw - 1.4; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.sp = 0; recenter(FOOT.x, FOOT.z, true); return 1; })()`);
await sleep(900); await tap("KeyQ");
ok(await waitUntil(`!MNT.on && !FOOT.on && !!VEH.cur`), "boarded the truck");
await sleep(800);
t = await team(); console.log("  in truck:", JSON.stringify(t));
ok(!t.lines || t.dSled < 15, "in the truck: the harness is with the parked sleigh, not in front of the truck");
ok(t.vis === 0 || t.dP > 15 || (t.dSled >= 0 && t.dSled < 15), "in the truck: no reindeer hitched to the truck");
// drive the truck 80 m off: nothing follows it
await ev(`(() => { P.x += Math.sin(P.yaw) * 80; P.z += Math.cos(P.yaw) * 80; P.y = surf(P.x, P.z); recenter(P.x, P.z, true); if (VEH.settle) VEH.settle(); return 1; })()`);
await sleep(1200);
t = await team(); console.log("  truck 80 m off:", JSON.stringify(t));
ok(t.vis === 0 || t.dP > 40, "truck 80 m off: the team did not come with it");
ok(t.vis === 0 || t.dSled < 15, "truck 80 m off: the team still stands at the sleigh (" + t.dSled.toFixed(1) + " m)");
// get off and back on the sleigh: the team is in front of it again
await ev(`(() => { const s = VEH.sled; P.x = s.x; P.z = s.z; P.yaw = s.yaw; P.y = surf(P.x, P.z); TLXV.swapTo(null); crashCancel(); FOOT.on = false; recenter(P.x, P.z, true); return 1; })()`);
await sleep(1200);
t = await team(); console.log("  back on the sleigh:", JSON.stringify(t));
ok(!t.vcur && t.vis === 9 && t.dP < 15, "back on the sleigh: the nine in front of it");
ok(!t.nan, "no NaN in the team");
await shot("truck_away");
const cam = await J(`[camera.position.x, camera.position.y, camera.position.z, camera.quaternion.w].every(isFinite)`);
ok(cam, "camera finite");
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
