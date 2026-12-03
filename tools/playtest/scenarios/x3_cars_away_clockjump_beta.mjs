// Beta 3.4b2b: cars out driving across clock jumps (clockOn), a storm while away, and reload with TL_AWAY. No stills.
process.env.TL_AWAY = "1";
import { boot, ev, sleep, done, reload } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e}) ?? "null"`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.hour = 34; true`); await sleep(800);
const st = async () => J(`({ n: TLXC.cars.length, away: TLXC.awayN(), buried: TLXC.buried(), err: TLXC.err || TLXC.tickErr || null, bad: TLXC.cars.filter(c => !isFinite(c.y) || !(c.b >= 0 && c.b <= 1) || (c.away && c.b !== 0)).length, awayObs: TLXC.cars.filter(c => c.away && (c.obs||[]).some(o => o.on !== false && o.live)).length, h: GS.hour })`);
// A: send a third away by hand, jump 1.5 h at a time for 30 h through a storm
await ev(`TLXC.cars.forEach((c, k) => TLXC.setAway(k, k % 3 === 0)); true`); await sleep(500);
let r = await st(); console.log("start", JSON.stringify(r));
ok(r.away > 0 && !r.err, "A: some cars away at start (" + r.away + ")");
await ev(`GS.storm = 1; WX.at = () => 1; true`);
let trail = [];
for (let k = 0; k < 20; k++) { await ev(`clockOn(1.5); true`); await sleep(350); r = await st(); trail.push(r.away + "/" + r.buried); if (r.err || r.bad) break; }
console.log("away/buried per 1.5h:", trail.join(" "), JSON.stringify(r));
ok(!r.err && r.bad === 0, "A: 30 h of jumps in a storm clean, no away car holds snow, no NaN");
// B: away at a save+reload during a storm
await ev(`TLXC.setAway(1, true); save(); true`); await sleep(300);
const before = await st();
await reload(); await sleep(900);
r = await st(); console.log("reload", JSON.stringify(before), JSON.stringify(r));
ok(!r.err && r.bad === 0, "B: reload clean");
// C: big jump of 3 days via clockOn in one call, then check everyone resolves home eventually
await ev(`clockOn(72); true`); await sleep(1500);
r = await st(); console.log("after 72h", JSON.stringify(r));
ok(!r.err && r.bad === 0, "C: 72 h jump clean");
await ev(`TLXC.cars.forEach((c, k) => TLXC.setAway(k, false)); true`); await sleep(1200);
r = await st();
ok(r.away === 0 && r.bad === 0 && !r.err, "D: all home, snow valid " + JSON.stringify(r));
await done(fails);
