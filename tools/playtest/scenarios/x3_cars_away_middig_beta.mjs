// Beta 3.4b2b: a car drives off while being dug out / while buried; away across reload; obstacle circles. No stills.
import { boot, ev, sleep, done, reload, tap } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e}) ?? "null"`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 34; true`); await sleep(800);
const i = 0;
// A: bury car, stand beside it, start dig, send it away mid-dig
await ev(`TLXC.setAway(${i}, false); TLXC.setSnow(${i}, 0.9); (() => { const c = TLXC.cars[${i}]; FOOT.on = true; const rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw); FOOT.x = c.x + rx * 2.4; FOOT.z = c.z + rz * 2.4; FOOT.y = surf(FOOT.x, FOOT.z); return true; })()`); await sleep(600);
const u0 = await J(`({ use: footUse(), hint: $("wnHint").textContent, dig: TLXC.dig })`);
console.log("before", JSON.stringify(u0));
await tap("KeyE"); await sleep(700);
const d1 = await J(`({ dig: TLXC.dig, fd: !!FOOT.dig, b: TLXC.cars[${i}].b })`);
console.log("digging", JSON.stringify(d1));
await ev(`TLXC.setAway(${i}, true)`); await sleep(800);
let r = await J(`({ dig: TLXC.dig, away: TLXC.cars[${i}].away, b: TLXC.cars[${i}].b, err: TLXC.err || TLXC.tickErr || null, hint: $("wnHint").textContent, use: footUse() })`);
console.log("after away", JSON.stringify(r));
ok(!r.err, "A: no error sending a digging car away");
ok((r.dig == null || r.dig === -1 || r.dig === false) && !(await J(`!!FOOT.dig`)), "A: dig state cleared (" + r.dig + ")");
ok(r.b === 0, "A: away car holds no snow");
ok(!/dig|shovel/i.test(r.hint + JSON.stringify(r.use)), "A: no dig offer on an empty spot");
// B: away car saved/reloaded
await ev(`save(); true`); await sleep(300);
const key = await J(`TLXC.cars[${i}].key`);
await reload(); await sleep(700);
r = await J(`({ n: TLXC.awayN(), a0: TLXC.cars[${i}].away, err: TLXC.err || TLXC.tickErr || null, b: TLXC.cars[${i}].b })`);
console.log("after reload", JSON.stringify(r), key);
ok(!r.err, "B: reload clean");
// C: bring home, circles restored, away->home idempotent
await ev(`TLXC.setAway(${i}, true); TLXC.setAway(${i}, true); TLXC.setAway(${i}, false); TLXC.setAway(${i}, false); true`); await sleep(500);
r = await J(`({ away: TLXC.cars[${i}].away, obs: (TLXC.cars[${i}].obs||[]).length, y: TLXC.cars[${i}].y, g: surf(TLXC.cars[${i}].x, TLXC.cars[${i}].z) })`);
console.log("home", JSON.stringify(r));
ok(!r.away && isFinite(r.y), "C: car home, finite y");
// D: bury every car then send all away then home: counts
await ev(`TLXC.cars.forEach((c, k) => TLXC.setAway(k, true)); true`); await sleep(500);
r = await J(`({ n: TLXC.cars.length, awayN: TLXC.awayN(), buried: TLXC.buried() })`);
ok(r.awayN === r.n && r.buried === 0, "D: all away -> buried 0 " + JSON.stringify(r));
await ev(`TLXC.cars.forEach((c, k) => TLXC.setAway(k, false)); true`); await sleep(1200);
r = await J(`({ awayN: TLXC.awayN(), err: TLXC.err || TLXC.tickErr || null, bad: TLXC.cars.filter(c => !isFinite(c.y) || !(c.b >= 0 && c.b <= 1)).length })`);
ok(r.awayN === 0 && !r.err && r.bad === 0, "D: all home clean " + JSON.stringify(r));
await done(fails);
