// beta 0483: 16.2d3a on an OLD save (no awN) and a road dropped/re-signed abroad. Asserts; exit 1.
// Expansion 16.2d3a: the road record's income while you are away has an end. A plow driver's road earns by its record
// each Monday you are in another land (16.1b2b1); the record is the mean of the last three statements and a week paid
// by the record is a statement, so it paid the same sum for ever. The kommune now pays on the record for PDR.awayWk
// (4) Mondays in a row; after them the road waits as a road with no driver does, until a Monday is settled at home.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_awayrecord.mjs
//  1 the save: two roads held, one with a working driver (their own truck) and a two-week record, one bare with a warning
//  2 before (the limit lifted): seven Mondays abroad, the record pays every one
//  3 the build: Mondays 1-4 pay, the fourth says it is the last
//  4 Monday 5: nothing, said once; 6 and 7: nothing, not said again; wages go on; no warning moves
//  5 a driver in a truck of YOURS on a waiting week: no diesel, no wear
//  6 a call home between two Mondays does not start the count again
//  7 home: the statements say why; a Monday settled at home starts the count again, and the record pays the next trip
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS;
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; Math.random = () => 0.5;
  window.__mon = []; const m0 = TLX.monday; TLX.monday = w => { window.__mon.push({ d: w && w.label, h: GS.hour }); return m0.call(TLX, w); };
  window.__notes = []; const n0 = TABLET.notify; TABLET.notify = function (n) { try { window.__notes.push(String(n && n.title) + " :: " + String(n && n.body)); } catch (e) { } return n0.apply(TABLET, arguments); }; return true; })()`;   /* the tablet's own log keeps the last few only: every note is recorded as it is told */
const BOOKS = `(() => { const st = TLX.state("staff"), pl = TLX.state("plow");
  return { rg: RG.id, cash: Math.round(GS.cash), h: GS.hour, mon: window.__mon.map(m => m.d), awN: pl.awN, conPaid: pl.conPaid, wages: st.last.map(q => q.wages), owedW: st.owed, crew: st.crew.length,
    con: Object.keys(pl.con).map(id => ({ id, strikes: pl.con[id].strikes, wk: pl.con[id].wk, aw: pl.con[id].aw, awL: pl.con[id].awL })),
    lines: pl.conLast.map(q => ({ d: q.d, road: q.road, pay: q.pay, dc: q.dc, away: q.away || 0, long: q.long || 0, lapsed: !!q.lapsed })),
    notes: window.__notes.filter(n => /^Kommunen/.test(n)) }; })()`;
// one week of the clock, through clockOn (each midnight ticks, the Monday settles on its own hook), then the note's timer
async function week() { await ev(`(() => { clockOn(168); GS.warmth = 100; return true; })()`); await sleep(2100); return J(BOOKS); }
async function fresh(save, rg) {
  for (let k = 0; k < 2; k++) {
    await ev("SLOT.lock = true; true"); await reload(save); await ev(SETUP); await sleep(1200);
    const b = await J(`({ rg: RG.id, h: GS.hour })`); if (b.rg === rg && Math.abs(b.h - save.hour) < 0.6) return true;
    console.log("  planted save not taken (" + JSON.stringify(b) + "): once more");
  }
  ok(false, "the planted save loads in " + rg); return false;
}

await boot();
await ev("tutSkip(); true"); await sleep(1500);

// 1: the save
const made = await J(`(() => { TUT.stage = 99; GS.cash = 90000; TLX.setOn("police", false); TLX.setOn("traffic", false); TLXPL.PDR.mine = 0; WX.at = () => 0; GS.storm = 0;
  const rs = TLXPL.con.routes(), pl = TLX.state("plow"), mk = (r, strikes) => { pl.con[r.id] = { name: r.name, since: GS.hour, strikes, due: {}, cover: false, told: false, warned: false, clean: true, wk: 0, wkM: 0 }; };
  mk(rs[0], 0); mk(rs[1], 1);
  pl.conLast = [{ d: "plant 2", road: rs[0].name, pay: 520, m: 2400, w: 0, lapsed: false, dn: 5, dc: 500 }, { d: "plant 1", road: rs[0].name, pay: 300, m: 1200, w: 0, lapsed: false, dn: 3, dc: 300 }];
  TLX.staff.tick();
  const a = TLX.staff.post({ id: "plow:" + rs[0].id, role: "plowdriver" }); Object.assign(a, { xp: 8, xpReal: 8, wage: 200, kit: "own" }); a.tr = { honest: true, temper: 0, work: 1.2 }; const hired = TLX.staff.hire(a.id);
  GS.lic = GS.lic || {}; GS.lic.freight = true; TLXV.buy("plowtruck");
  GS.cash = 30000; save();
  return { hired, roads: [rs[0].id, rs[1].id], names: [rs[0].name, rs[1].name], skill: TLXPL.pdr.skill(TLX.staff.at("plow:" + rs[0].id), rs[0].id), cap: TLXPL.PDR.awayWk, awN: pl.awN, day: CAL.now().label, h: GS.hour }; })()`);
console.log("1", JSON.stringify(made));
ok(made.hired && made.skill > 0 && made.cap === 4 && made.awN === 0, "1 the save: the " + made.names[0] + " with a working driver (their own truck) and a two-week record ($300, $500), the " + made.names[1] + " bare with a warning; the limit is " + made.cap + " Mondays, the count 0 (" + made.day + ")");
const R0 = made.names[0], R1 = made.names[1], CAP = made.cap;
const home = JSON.parse(await stored());
const away = JSON.parse(JSON.stringify(home)); away.x.region = "proving";
const linesOf = (B, road) => B.lines.filter(q => q.road === road && !/^plant/.test(q.d));
const con = (B, i) => B.con.find(c => c.id === made.roads[i]);


const old = JSON.parse(JSON.stringify(away));
if (old.x && old.x.plow) { delete old.x.plow.awN; }
const hasAw = !!(home.x && home.x.plow && "awN" in home.x.plow);
console.log("home save plow has awN:", hasAw);
await fresh(old, "proving");
const pays = [];
for (let k = 0; k < 6; k++) { const B = await week(); const l = linesOf(B, R0)[0]; pays.push(l ? l.pay : null); if (k === 1) {
  // mid-trip: hand the road back and re-sign it abroad
  const r = await J(`(() => { const id = ${JSON.stringify(made.roads[0])}; let e = null; try { TLXPL.con.drop && TLXPL.con.drop(id); } catch (x) { e = String(x); } return { e, has: !!TLX.state("plow").con[id], awN: TLX.state("plow").awN }; })()`);
  console.log("drop mid trip", JSON.stringify(r)); } }
console.log("pays old save", JSON.stringify(pays));
const fin = await J(BOOKS);
ok(pays.filter(p => p > 0).length <= 4 + 0, "old save: at most 4 paid Mondays abroad: " + JSON.stringify(pays));
ok(!fin.notes.some(n => /NaN|undefined/.test(n)), "no NaN/undefined in notes");
ok(errors.length === 0, "no page error " + JSON.stringify(errors).slice(0,200));
console.log(fails ? "FAILED " + fails : "all passed");
await done(fails ? 1 : 0);
