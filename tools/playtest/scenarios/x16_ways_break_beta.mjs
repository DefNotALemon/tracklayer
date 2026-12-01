// Beta break for 16.1b2c1 (woods per land): in the proving ground at night and in a storm, hours advanced 1.5 h at a
// time, a ride over the Nordkinn's old wood area, a mid-ride reload, then home: the tree counts must be back.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_ways_break_beta.mjs
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const CNT = `({ b: birchCells.reduce((n, c) => n + c.tm.count, 0), p: pineCells.reduce((n, c) => n + c.tm.count, 0), rg: RG.id, fin: isFinite(P.x + P.y + P.z + camera.position.x + camera.position.y) })`;
await boot();
await ev("tutSkip(); GS.cash = 5000; TUT.stage = 99; save(); true"); await sleep(800);
const home = await J(CNT); console.log("home", JSON.stringify(home));
const cur = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
cur.x = cur.x || {}; cur.x.region = "proving";
await reload(cur); await sleep(2500); errors.length = 0;
const a = await J(CNT); console.log("proving", JSON.stringify(a));
ok(a.rg === "proving" && a.b === 0 && a.p === 0, "proving ground has no birch or pine");
await ev("FOOT.on = false; CRASH.cool = 1; GS.warmth = 100; GS.fuel = 40; true");
for (let i = 0; i < 4; i++) {
  await ev(`GS.hour += 1.5; GS.storm = ${i % 2 ? 0 : 1}; true`); await sleep(500);
}
await ev(`GS.hour = 23; GS.storm = 1; P.vz = 20; true`); await sleep(2500);
const b = await J(CNT); ok(b.fin && b.b === 0 && b.p === 0, "night storm ride: finite camera, still no trees " + JSON.stringify(b));
// ride out over where the Nordkinn's wood stands
await ev(`P.x = -1500; P.z = -1000; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0; true`); await sleep(2500);
const c = await J(CNT); ok(c.fin && c.b === 0, "at old wood coordinates: no birch " + JSON.stringify(c));
ok(errors.length === 0, "no page errors in the land" + (errors.length ? ": " + errors[0].slice(0, 200) : ""));
// reload mid-ride
const s2 = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
await reload(s2); await sleep(2500);
const d = await J(CNT); ok(d.rg === "proving" && d.b === 0 && d.fin, "mid-ride reload stays in the proving ground " + JSON.stringify(d));
// home
s2.x.region = null; delete s2.x.region;
await reload(s2); await sleep(2500);
const e = await J(CNT); console.log("back", JSON.stringify(e));
ok(e.b === home.b && e.p === home.p && e.rg !== "proving", "home again: tree counts restored");
ok(errors.length === 0, "no page errors overall" + (errors.length ? ": " + errors[0].slice(0, 200) : ""));
console.log(fails ? "FAILED " + fails : "all passed");
await done(fails ? 1 : 0);
