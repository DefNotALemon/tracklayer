// Beta break test for 16.1b2c2 (the landing). Tries: reload inside the hut, reload mid-fill, on foot by the drum,
// night fill, enter the hut twice, back home afterwards. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_landing_break_beta.mjs
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const poll = async (expr, ms = 15000, step = 200) => { for (let t = 0; t < ms; t += step) { if (await ev(expr)) return true; await sleep(step); } return false; };
const park = (x, z) => ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${x}; P.z = ${z}; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); GS.warmth = 100; GS.storm = 0; return true; })()`);
await boot();
await ev("tutSkip(); true"); await sleep(1200);
await ev("TUT.stage = 99; crashCancel(); FOOT.on = false; GS.cash = 30000; GS.delivered = 12; save(); true"); await sleep(900);
const home = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
await reload(plant); await sleep(2500);
await ev("GS.hour = Math.floor(GS.hour / 24) * 24 + 23; GS.storm = 0; WX.at = () => 0; true"); await sleep(500);
const G = await J("({ drum: depot.drum, door: depot.hutDoor, rg: RG.id })");
ok(G.rg === "proving" && G.drum && G.door, "proving ground has drum and door");
// A: on foot beside the drum, night: must not fill or throw
errors.length = 0;
await park(G.drum.x - 0.3, G.drum.z + 3); await ev(`GS.fuel = 4; FOOT.on = true; FOOT.x = ${G.drum.x}; FOOT.z = ${G.drum.z} + 2; FOOT.y = surf(FOOT.x, FOOT.z); true`); await sleep(3000);
const a = await J("({ f: +GS.fuel.toFixed(2), cap: GS.cap })");
console.log("A on foot", JSON.stringify(a));
ok(errors.length === 0, "A no page error on foot by drum " + errors.slice(0, 2));
// B: ride up, fill starts, reload mid fill, resume
await park(G.drum.x - 0.3, G.drum.z + 3); await ev("GS.fuel = 3; true");
await poll("GS.fuel > 5", 20000, 200);
const b0 = await J("+GS.fuel.toFixed(2)"); await ev("save(); true");
const sv = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
await reload(sv); await sleep(2500);
const b1 = await J("({ f: +GS.fuel.toFixed(2), rg: RG.id, near: GS.near && GS.near.id })");
console.log("B", b0, JSON.stringify(b1));
ok(b1.rg === "proving" && b1.f >= b0 - 0.5, "B reload mid-fill keeps land and fuel (" + b0 + " -> " + b1.f + ")");
await poll("GS.fuel >= GS.cap - 0.03", 40000, 250);
ok(await J("GS.fuel >= GS.cap - 0.05"), "B fill resumes to the brim after reload");
// C: enter hut, reload inside, then out
await ev(`crashCancel(); FOOT.on = true; FOOT.x = ${G.door.x} + 3; FOOT.z = ${G.door.z} + 0.6; FOOT.y = surf(FOOT.x, FOOT.z); true`); await sleep(500);
await ev(`FOOT.x = ${G.door.x}; FOOT.z = ${G.door.z}; FOOT.y = surf(FOOT.x, FOOT.z); true`);
const inside = await poll("INT.on", 9000, 150); ok(inside, "C enters the hut");
await ev("save(); true");
const sv2 = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
errors.length = 0;
await reload(sv2); await sleep(2500);
const c = await J("({ rg: RG.id, on: INT.on, foot: FOOT.on, fin: isFinite(FOOT.x + FOOT.z + P.x + P.z + camera.position.x + camera.position.y), inSea: isSea(FOOT.x, FOOT.z) , hx: Math.round(FOOT.x - depot.x), hz: Math.round(FOOT.z - depot.z)})");
console.log("C", JSON.stringify(c));
ok(c.rg === "proving" && c.fin && !c.inSea && errors.length === 0, "C reload inside the hut lands somewhere sane " + errors.slice(0, 2));
// D: enter the hut a second time, leave, enter again (door ring re-arm)
for (let i = 0; i < 2; i++) {
  await ev(`INT.on && (INT.px = INT.room.exit.x, INT.pz = INT.room.exit.z); true`); await poll("!INT.on && !INT.ph", 9000, 150);
  await ev(`FOOT.on = true; FOOT.x = ${G.door.x} + 3; FOOT.z = ${G.door.z} + 0.6; FOOT.y = surf(FOOT.x, FOOT.z); true`); await sleep(700);
  await ev(`FOOT.x = ${G.door.x}; FOOT.z = ${G.door.z}; FOOT.y = surf(FOOT.x, FOOT.z); true`);
  ok(await poll("INT.on", 9000, 150), "D enter #" + (i + 1));
}
await ev(`INT.px = INT.room.exit.x; INT.pz = INT.room.exit.z; true`); await poll("!INT.on && !INT.ph", 9000, 150);
// E: home again
await ev("save(); true");
const sv3 = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`)); sv3.x.region = "nordkinn";
errors.length = 0; await reload(sv3); await sleep(2500);
const e = await J("({ rg: RG.id, drum: !!depot.drum, door: !!depot.hutDoor, beacons: INT.beacons.length > 0 })");
ok(e.rg === "nordkinn" && !e.drum && !e.door && errors.length === 0, "E home: no drum, no hut " + JSON.stringify(e));
console.log(fails ? fails + " FAILED" : "all passed");
await done(fails ? 1 : 0);
