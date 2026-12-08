// 0578 probe: enterBog(0.6) in the pickup, sample BOG.on over game time; and W on open snow 60 m off a lane.
import { boot, ev, sleep, tap, down, up, park, done } from "../lib.mjs";
const clock = async () => +(await ev("gameClock"));
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(150); }
async function waitUntil(expr, m = 12) { const t0 = await clock(); while ((await clock()) - t0 < m) { if (await ev(expr)) return true; await sleep(150); } return false; }
const J = async (c) => JSON.parse(await ev(`JSON.stringify(${c})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; true`); await sleep(600);
await park(); await sleep(400);
await ev(`GS.cash = 9000; GS.delivered = 12; garageTab = "trucks"; openGarage(); true`); await sleep(500);
await ev(`document.querySelector("#garageBody .row").click(); closeGarage(); true`); await sleep(400);
await ev(`(() => { const r = TLX.state("vehicles").owned[0]; const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw); crashCancel(); FOOT.on = true; FOOT.x = r.x + fz * 3.2; FOOT.z = r.z - fx * 3.2; FOOT.yaw = r.yaw - 1.4; FOOT.y = surf(FOOT.x, FOOT.z); recenter(FOOT.x, FOOT.z, true); return 1; })()`); await sleep(1200);
/* builder note on 0578 #1: this probe never checked that the walker got in. It had not (no pause before Q), so the W below
   walked the rider while the empty truck stood where P had been put: "thr 0, no toast, not moved". It now stops there. */
await tap("KeyQ"); if (!(await waitUntil("!MNT.on && !FOOT.on && !!VEH.cur", 14))) { console.log("FAIL not in the truck: nothing below would be a reading of the truck"); await done(1); } await sleep(500);
const s = () => J(`({ bog: BOG.on, depth: BOG.depth, sp: +Math.hypot(P.vx, P.vz).toFixed(2), veh: VEH.cur && VEH.cur.id, gnd: P.gnd, moved: BOG.moved })`);
console.log("before", JSON.stringify(await s()));
await ev(`enterBog(0.6); true`);
for (let i = 0; i < 6; i++) { console.log("t" + i, JSON.stringify(await s())); await waitGame(0.3); }
await ev(`BOG.on = false; P.x += 60; P.z += 60; P.y = surf(P.x, P.z); P.vx = P.vz = 0; true`); await waitGame(1.2);
const q0 = await J("({x:P.x,z:P.z})"); await ev("window.__ts=[]; setInterval(()=>{document.querySelectorAll(\"#toasts > *\").forEach(e=>{if(!__ts.includes(e.textContent))__ts.push(e.textContent)})},80); true"); await down("KeyW"); await waitGame(3);
console.log("moved", JSON.stringify(await J("({x:P.x,z:P.z,thr:input.thr,gear:GB.gear,toasts:__ts,veh:VEH.cur&&VEH.cur.name})")), JSON.stringify(q0));
console.log("snow W", JSON.stringify(await s()), JSON.stringify(await J(`({ fresh: freshAt ? 1 : 0, gnd: P.gnd, y: P.y, surf: surf(P.x, P.z) })`)));
await up("KeyW");
await done();
