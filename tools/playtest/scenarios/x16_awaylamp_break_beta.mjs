// Beta break test for 16.2d3b1 (lamp clock over a long absence): broke owner, repeated jumps, backwards clock, reload after a jump.
import { boot, reload, ev, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const bad = s => /NaN|undefined|Infinity|\[object/.test(s);
await boot(); await ev("tutSkip(); true"); await sleep(1500);
const SNAP = `(() => { const li = TLX.state("lights"), r = li.lamps.slettnes; return { h: GS.hour, cash: GS.cash, lit: +r.lit.toFixed(1), oil: +r.oil.toFixed(1), on: !!r.on, long: TLX.lights.long(), log: TABLET.log.map(n => n.title + " :: " + n.body).filter(t => /lights|Kystverket/i.test(t)) }; })()`;
await J(`(() => { TUT.stage = 99; GS.cash = 90000; GS.apps.realestate = true; TLX.setOn("police", false); TLX.setOn("traffic", false); TLX.setOn("shiplog", false); /* 6.3c2a: the stipend alone is counted here */ WX.at = () => 0; GS.storm = 0; Math.random = () => 0.5;
  TLX.prop.buy("slettnes"); TLX.lights.step(); GS.hour += 0.05; TLX.lights.step(); const lr = TLX.lights.rec("slettnes"); lr.oil = 180; lr.on = true; lr.low = false; lr.store = 0; TLX.lights.monday({ label: "plant" }); lr.lit = 0; lr.need = 0; return 1; })()`);
await J(`(() => { TLX.staff.tick(); const mk = (p, r, w) => { const a = TLX.staff.post({ id: p, role: r }); Object.assign(a, { xp: 8, xpReal: 8, wage: w }); a.tr = Object.assign(a.tr || {}, { honest: true, temper: 0, work: 1 }); return TLX.staff.hire(a.id); }; mk("lt:slettnes", "keeper", 70); mk("oil:quay", "oildriver", 90); GS.cash = 0; save(); return 1; })()`);
// A: broke owner, 30 days in one jump
const A = await J(`(() => { GS.hour += 720; TLX.lights.step(); return ${SNAP}; })()`);
console.log("A", JSON.stringify(A).slice(0, 500));
ok(Number.isFinite(A.cash) && A.cash >= -1, "A broke owner: cash stays a number and not below zero after a 30-day catch-up (" + A.cash + ")");
ok(!bad(JSON.stringify(A.log)), "A no NaN/undefined in the lamp's notes");
// B: second jump straight after: must not re-pay or double count
const B = await J(`(() => { const d0 = TLX.lights.long() && TLX.lights.long().due; GS.hour += 0.5; TLX.lights.step(); const o = ${SNAP}; o.d0 = d0; return o; })()`);
ok(!B.long || !A.long || B.long.due === A.long.due || B.long.due < A.long.due * 1.05, "B a half-hour step after the catch-up does not rewrite the trip's stipend (" + (A.long && A.long.due) + " -> " + (B.long && B.long.due) + ")");
// C: clock goes backwards 10 days
const C = await J(`(() => { GS.hour -= 240; try { TLX.lights.step(); } catch (e) { return { err: String(e) }; } return ${SNAP}; })()`);
ok(!C.err && Number.isFinite(C.lit) && Number.isFinite(C.oil), "C clock set back 10 days: no throw, lamp numbers finite " + JSON.stringify(C).slice(0, 200));
// D: jump, reload, the trip must not be walked twice
await J(`(() => { GS.cash = 5000; GS.hour += 480; save(); return 1; })()`);
const D0 = await J(`(() => { TLX.lights.step(); return ${SNAP}; })()`);
await ev("SLOT.lock = false; save(); true");
const stash = await ev(`localStorage.getItem("tracklayer.save.v2")`);
await ev("SLOT.lock = true; true"); await reload(JSON.parse(stash)); await sleep(2500);
const D1 = await J(`(() => ${SNAP})()`);
console.log("D", JSON.stringify([D0.h, D1.h, D0.lit, D1.lit, D0.cash, D1.cash]));
ok(Math.abs(D1.lit - D0.lit) < 30 && D1.cash >= D0.cash - 400, "D reload after a catch-up: lit " + D0.lit + " -> " + D1.lit + ", cash " + Math.round(D0.cash) + " -> " + Math.round(D1.cash));
ok(errors.length === 0, "no page error " + errors.slice(0, 2).join("|").slice(0, 200));
console.log(fails ? "FAILED " + fails : "all passed");
await done(fails ? 1 : 0);
