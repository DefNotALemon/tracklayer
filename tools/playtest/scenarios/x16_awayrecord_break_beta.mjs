// Beta break test for 16.2d3a: planted counts, empty record, home reset, junk awN.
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
const made = await J(`(() => { TUT.stage = 99; GS.cash = 90000; TLX.setOn("police", false); TLX.setOn("traffic", false); TLXPL.PDR.mine = 0; WX.at = () => 0; GS.storm = 0;
  const rs = TLXPL.con.routes(), pl = TLX.state("plow"), mk = (r, strikes) => { pl.con[r.id] = { name: r.name, since: GS.hour, strikes, due: {}, cover: false, told: false, warned: false, clean: true, wk: 0, wkM: 0 }; };
  mk(rs[0], 0);
  pl.conLast = [{ d: "plant 2", road: rs[0].name, pay: 520, m: 2400, w: 0, lapsed: false, dn: 5, dc: 500 }];
  TLX.staff.tick(); const a = TLX.staff.post({ id: "plow:" + rs[0].id, role: "plowdriver" }); Object.assign(a, { xp: 8, xpReal: 8, wage: 200, kit: "own" }); a.tr = { honest: true, temper: 0, work: 1.2 }; TLX.staff.hire(a.id);
  GS.cash = 30000; save(); return { road: rs[0].name, id: rs[0].id }; })()`);
const home = JSON.parse(await stored()); const away = JSON.parse(JSON.stringify(home)); away.x.region = "proving";
const R0 = made.road;
// A: planted count 3 (old save mid-streak): Monday 4 pays + says last; Monday 5 stops
const a3 = JSON.parse(JSON.stringify(away)); a3.x.sys.plow.s.awN = 3;
errors.length = 0;
if (await fresh(a3, "proving")) {
  let B = await week(); console.log("A4", JSON.stringify({ awN: B.awN, l: B.lines[0], n: B.notes }));
  ok(B.awN === 4 && B.lines[0].pay > 0 && B.notes.some(n => /last week/.test(n)), "A planted count 3: Monday 4 pays, says last");
  B = await week(); console.log("A5", JSON.stringify({ awN: B.awN, l: B.lines[0], n: B.notes.length }));
  ok(B.awN === 5 && B.lines[0].pay === 0 && B.lines[0].long === 1, "A Monday 5 waits");
}
// B: planted count 4 with record zero (no past statements): week 5 says nothing wrong; home Monday with no driver week resets
const a4 = JSON.parse(JSON.stringify(away)); a4.x.sys.plow.s.awN = 6; a4.x.sys.plow.s.conLast = [];
errors.length = 0;
if (await fresh(a4, "proving")) {
  const B = await week(); console.log("B", JSON.stringify({ awN: B.awN, lines: B.lines, notes: B.notes }));
  ok(B.awN === 7 && B.lines.every(q => q.pay === 0), "B count 6, empty record: nothing paid, count 7");
  ok(B.notes.filter(n => /pays no more/.test(n)).length === 0, "B no 'first week it stopped' note when count was already past the limit");
  ok(errors.length === 0, "B no page error");
}
// C: at home, count 7, a Monday settles with NO driver work and no pdr record: resets
const hh = JSON.parse(JSON.stringify(home)); hh.x.sys.plow.s.awN = 7;
if (await fresh(hh, "nordkinn")) {
  const B = await week(); console.log("C", JSON.stringify({ awN: B.awN, lines: B.lines[0], mon: B.mon }));
  ok(B.awN === 0, "C home Monday with a driver but no worked week resets the count (" + B.awN + ")");
}
// D: junk awN in the save
for (const junk of [NaN, -5, "abc", 1e15, null, {}, [3]]) {
  const j = JSON.parse(JSON.stringify(away)); j.x.sys.plow.s.awN = junk === undefined ? 1 : junk;
  if (await fresh(j, "proving")) { const B = await week(); ok(Number.isFinite(B.awN) && B.awN >= 0 && B.awN <= 999 && errors.length === 0, "D junk " + JSON.stringify(junk) + " -> awN " + B.awN); }
}
console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
