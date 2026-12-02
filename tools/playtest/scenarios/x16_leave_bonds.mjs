// Beta fix 0460 #1-#4: a damaged load record's bond and name are read safely by everything that settles a load.
//  1 bondOf / cargoOf: what each kind of junk reads as (a sound bond is untouched)
//  2 a crossing's settlement (crossLeave): the numbers, the text, cash stays a number, undo
//  3 a delivery of damaged loads: cash moves by pay + the sane bond, the toast names "load"
//  4 a blackout with a damaged load aboard: no throw, the card reads clean
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_leave_bonds.mjs
import { boot, ev, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`(() => { tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 1000; GS.hour = 12; GS.warmth = 100; return true; })()`);
await sleep(800);
const mk = (bond, extra) => `Object.assign({ big: true, bays: 1, from: depot, dest: depot, cargo: "Crate", kg: 100, look: "crate", pay: 300, bond: ${bond}, cond: 100, hits: 0 }, ${extra || "{}"})`;

// 1 the readers
const u = await J(`(() => { const b = (bond, pay) => bondOf({ bond, pay }); return {
  sound: [b(40, 300), b(45, 300), b(75, 300), b(0, 300), b(250, 1000)],
  str: b("40", 300), strJunk: b("abc", 300), strEmpty: b(" ", 300), obj: b({ a: 1 }, 300), arr: b([40], 300), bool: b(true, 300), nul: b(null, 300),
  nan: b(NaN, 300), neg: b(-500, 300), huge: b(1e15, 300), inf: b(Infinity, 300), frac: b(40.4, 300),
  noPay: b(40, undefined), noPayHuge: b(1e15, "x"), none: bondOf(null), undef: bondOf(undefined),
  names: [cargoOf({ cargo: "Crate" }), cargoOf({}), cargoOf({ cargo: null }), cargoOf({ cargo: 7 }), cargoOf({ cargo: " " }), cargoOf(null)] }; })()`);
ok(JSON.stringify(u.sound) === "[40,45,75,0,250]", "1 a sound bond is read as written: " + JSON.stringify(u.sound));
ok(u.str === 40, "1 the text \"40\" is the number 40: " + u.str);
ok([u.strJunk, u.strEmpty, u.obj, u.arr, u.bool, u.nul, u.nan, u.neg, u.inf, u.none, u.undef].every(v => v === 0), "1 text, an object, a list, true, null, NaN, a negative, Infinity and no record are no bond");
ok(u.huge === 75, "1 a huge bond is at most a quarter of the load's pay: " + u.huge);
ok(u.frac === 40, "1 a bond is whole dollars: " + u.frac);
ok(u.noPay === 40 && u.noPayHuge === 500, "1 with no readable pay the cap is $500: " + u.noPay + ", " + u.noPayHuge);
ok(JSON.stringify(u.names) === '["Crate","load","load","load","load","load"]', "1 a load with no name is \"load\": " + JSON.stringify(u.names));

// 2 the crossing's settlement
const cases = [
  ["string bond", mk('"40"'), 40, 0], ["NaN bond", mk("NaN"), 0, 0], ["negative bond", mk("-500"), 0, 0], ["huge bond", mk("1e15"), 75, 0],
  ["object bond", mk("{a:1}"), 0, 0], ["null cond", mk("40", "{cond:null}"), 0, 40], ["priority, string bond", mk('"40"', "{priority:true}"), 0, 40],
  ["no cargo name", mk("40", "{cargo:undefined}"), 40, 0], ["sound", mk("45"), 45, 0],
];
for (const [name, expr, back, kept] of cases) {
  const r = await J(`(() => { const c0 = GS.cash; GS.load.length = 0; GS.load.push(${expr}, null);
    let err = null, rd = null, ap = null, undone = null;
    try { rd = TLX.travelLeaves(); const l = crossLeave(true); ap = GS.cash; l.undo(); undone = { cash: GS.cash, n: GS.load.length }; } catch (e) { err = String(e); }
    const out = { err, rd, ap, apT: typeof ap, undone, c0 }; GS.cash = c0; GS.load.length = 0; return out; })()`);
  ok(!r.err, "2 " + name + ": no throw " + (r.err || ""));
  ok(r.rd && r.rd.back === back && r.rd.kept === kept, "2 " + name + ": back $" + back + ", kept $" + kept + " (read " + (r.rd && r.rd.back) + ", " + (r.rd && r.rd.kept) + ")");
  ok(r.apT === "number" && r.ap === r.c0 + back, "2 " + name + ": cash " + r.c0 + " -> " + r.ap);
  ok(r.rd && !/undefined|NaN|null|\[object|Infinity|\$-/.test(r.rd.text), "2 " + name + ": " + (r.rd && r.rd.text));
  ok(r.undone && r.undone.cash === r.c0 && r.undone.n === 2, "2 " + name + ": undo restores cash and load");
}
const nm = await J(`(() => { GS.load.length = 0; GS.load.push(${mk("40", "{cargo:undefined}")}); const t = TLX.travelLeaves().text; GS.load.length = 0; return t; })()`);
ok(/the load aboard goes back to its shipper, unpaid, \$40 in bonds returned/.test(nm), "2 a nameless load reads \"the load aboard\": " + nm);

// 3 a delivery
const d = await J(`(() => { const site = SITES.find(s => s !== depot && s.type !== "depot"); window.__tsaw = []; const t0 = toast; 
  const run = (items) => { GS.cash = 1000; GS.load = items.map(j => Object.assign(j, { dest: site })); const seen = []; const box = $("toasts"); const q0 = (TOASTQ || []).length;
    let err = null; try { deliver(site); } catch (e) { err = String(e); }
    const txt = [...box.children].map(c => c.textContent).concat((TOASTQ || []).map(t => t.msg)).filter(m => /^Delivered/.test(m));
    return { err, cash: GS.cash, t: typeof GS.cash, left: GS.load.filter(j => j && j.dest === site && j.big).length, txt }; };
  const m = payMul();
  const a = run([${mk('"40"')}]);
  const b = run([${mk("-500")}]);
  const c = run([${mk("1e15", "{cargo:undefined}")}]);
  const e = run([${mk("{a:1}", "{cond:10}")}]);
  const s = run([${mk("45")}]);
  return { m, a, b, c, e, s }; })()`);
const pay = Math.round(300 * (d.m > 1 ? d.m : 1));
for (const [k, name, bond] of [["a", "string bond", 40], ["b", "negative bond", 0], ["c", "huge bond, no name", 75], ["s", "sound", 45]]) {
  const r = d[k];
  ok(!r.err && r.t === "number" && r.cash === 1000 + Math.round(300 * (d.m > 1 ? d.m : 1) + bond), "3 " + name + ": delivered for pay $" + pay + " + bond $" + bond + ": cash 1000 -> " + r.cash + " " + (r.err || ""));
}
ok(!d.e.err && d.e.cash === 1000, "3 an object bond on a refused load takes and gives nothing: cash " + d.e.cash + " " + (d.e.err || ""));
ok(d.c.txt.some(t => /^Delivered load to /.test(t)) && !d.c.txt.some(t => /undefined|NaN/.test(t)), "3 a nameless load is \"Delivered load\": " + JSON.stringify(d.c.txt));
ok(!d.b.txt.some(t => /bond/.test(t)) && !d.e.txt.some(t => /NaN|object/.test(t)), "3 no bond line for a bond that is none: " + JSON.stringify(d.b.txt.concat(d.e.txt)));

// 4 a blackout
const k = await J(`(() => { GS.cash = 1000; GS.dead = false; GS.load = [${mk('"40"', "{cargo:undefined}")}];
  let err = null; try { blackout("crash"); } catch (e) { err = String(e); }
  return { err, msg: $("blackMsg").textContent, cash: GS.cash, t: typeof GS.cash, n: GS.load.length }; })()`);
ok(!k.err, "4 a blackout with a damaged load aboard does not throw " + (k.err || ""));
ok(/The load didn't make it\. The shippers keep your \$40 in bonds\./.test(k.msg) && !/undefined|NaN|\[object/.test(k.msg), "4 the card: " + k.msg);
ok(k.t === "number" && isFinite(k.cash) && k.cash < 1000 && k.n === 0, "4 cash is a number after the fee: " + k.cash);
await sleep(4500);
if (errors.length) fails++;
console.log(fails ? "FAILED " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
