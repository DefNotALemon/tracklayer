// Beta break test for 16.2c: crossLeave() with a DAMAGED save's loads (bond as a string, NaN, negative, huge, null
// cond, null entries, a load with no cargo name) and a negative-cash start. Reads only (no crossing): the reading
// and the applied settlement (crossLeave(true) then .undo()) must keep GS.cash a finite number and the text free of junk.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_leave_damaged_break_beta.mjs
import { boot, ev, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`(() => { tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 1000; GS.hour = 12; return true; })()`);
await sleep(1000);
const mk = (bond, extra) => `Object.assign({ big: true, bays: 1, from: depot, dest: depot, cargo: "Crate", kg: 100, look: "crate", pay: 300, bond: ${bond}, cond: 100, hits: 0 }, ${extra || "{}"})`;
const cases = [
  ["string bond", mk('"40"')], ["NaN bond", mk("NaN")], ["negative bond", mk("-500")], ["huge bond", mk("1e15")],
  ["null cond with bond", mk("40", "{cond:null}")], ["string cond", mk("40", '{cond:"10"}')], ["no cargo name", mk("40", "{cargo:undefined}")],
  ["object bond", mk("{a:1}")],
];
for (const [name, expr] of cases) {
  const r = await J(`(() => { const c0 = GS.cash; GS.load.length = 0; GS.load.push(${expr}, null);
    let err = null, rd = null, ap = null, after = null, undone = null;
    try { rd = TLX.travelLeaves(); const l = crossLeave(true); ap = GS.cash; after = GS.load.length; l.undo(); undone = { cash: GS.cash, n: GS.load.length }; } catch (e) { err = String(e); }
    const out = { err, rd, ap, after, undone, c0 }; GS.cash = c0; GS.load.length = 0; return out; })()`);
  console.log(name, JSON.stringify(r));
  ok(!r.err, name + ": no throw " + (r.err || ""));
  ok(r.ap === null || (typeof r.ap === "number" && isFinite(r.ap)), name + ": cash after settle is a finite number (" + r.ap + ", was " + r.c0 + ")");
  ok(r.rd && !/undefined|NaN|null|\[object|Infinity/.test(r.rd.text), name + ": text clean: " + (r.rd && r.rd.text));
  ok(r.undone && r.undone.cash === r.c0 && r.undone.n === 2, name + ": undo restores cash and load");
}
// negative cash start with a returned bond
const n = await J(`(() => { GS.cash = -300; GS.load.length = 0; GS.load.push(${mk("40")}); const l = crossLeave(true); const c = GS.cash; l.undo(); return { c, back: GS.cash }; })()`);
ok(n.c === -260 && n.back === -300, "negative cash: bond added, undo restores " + JSON.stringify(n));
console.log(errors.length ? "page errors: " + errors.slice(0, 3).join("|") : "page errors: none");
if (errors.length) fails++;
await done();
console.log(fails ? "FAILED " + fails : "ALL PASSED");
process.exit(fails ? 1 : 0);
