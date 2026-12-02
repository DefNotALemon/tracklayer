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

// 2: before: the limit lifted
const BEFORE = [], sum = a => a.reduce((t, v) => t + v, 0);
errors.length = 0;
if (await fresh(away, "proving")) {
  await ev("TLXPL.PDR.awayWk = 1e9; true");
  let B = null; const paid = BEFORE;
  for (let i = 0; i < 7; i++) { const p0 = B ? B.conPaid : 0; B = await week(); paid.push(B.conPaid - p0); }
  console.log("2 before", JSON.stringify(paid), "mondays", B.mon.length, "awN", B.awN);
  ok(B.mon.length === 7 && paid.every(v => v >= 380 && v <= 450) && B.conPaid === sum(paid), "2 before (the limit lifted): seven Mondays abroad pay the record seven times, $" + paid.join(", $") + " = $" + B.conPaid + " (the mean of the last three weeks on file, which the record's own weeks keep full), and would for ever");
  ok(errors.length === 0, "2 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}

// 3-4: the build
errors.length = 0;
let A = null;
if (await fresh(away, "proving")) {
  const paid = [], seen = [];
  for (let i = 0; i < 4; i++) { const p0 = A ? A.conPaid : 0; A = await week(); paid.push(A.conPaid - p0); seen.push(A.awN); }
  console.log("3 four Mondays", JSON.stringify(paid), JSON.stringify(seen), JSON.stringify(linesOf(A, R0)));
  ok(A.mon.length === 4 && paid.length === 4 && paid.every((v, i) => v > 0 && v === BEFORE[i]) && JSON.stringify(seen) === "[1,2,3,4]", "3 the first four Mondays abroad pay the record: $" + paid.join(", $") + " (count " + seen.join(", ") + ")");
  ok(linesOf(A, R0).length === 3 && linesOf(A, R0).every((q, i) => q.away === 1 && q.pay === paid[3 - i] && !q.long), "3 their statement lines are marked paid by the record (three weeks kept)");
  ok(A.notes.filter(n => /the last week the kommune pays on the record: 4 weeks away is its limit/.test(n)).length === 1 && /while you are away: \$\d+,/.test(A.notes.find(n => /the last week/.test(n)) || ""), "3 the fourth Monday's note says it is the last: " + (A.notes.find(n => /the last week/.test(n)) || "(none)"));
  ok(!A.notes.some(n => /pays no more/.test(n)), "3 nothing is said of a limit reached yet");
  const cash4 = A.cash, w4 = A.wages.length;
  A = await week();
  const l5 = linesOf(A, R0)[0], b5 = linesOf(A, R1)[0];
  console.log("4 Monday five", JSON.stringify({ awN: A.awN, conPaid: A.conPaid, l5, b5, con: A.con, dCash: A.cash - cash4, wages: A.wages.slice(0, 2) }));
  ok(A.mon.length === 5 && A.awN === 5 && A.conPaid === sum(paid) && l5 && l5.pay === 0 && l5.away === 2 && l5.long === 1 && !l5.lapsed, "4 the fifth Monday pays nothing on the " + R0 + ": the line is marked as a road that waited (count 5, $" + A.conPaid + " paid in all)");
  ok(b5 && b5.away === 2 && !b5.long && b5.pay === 0, "4 the bare road's line is as before (away, nothing earned, not the limit's wording)");
  ok(con(A, 0).strikes === 0 && con(A, 1).strikes === 1 && A.con.every(c => c.aw === undefined && c.awL === undefined && c.wk === 0), "4 no warning is added or struck off, and no working field is left on the contracts");
  ok(A.wages.length === w4 + 1 || (A.wages.length === w4 && A.wages[0] > 0), "4 the driver's wages go on ($" + A.wages[0] + " that week)");
  ok(A.cash < cash4, "4 the week costs the wage and earns nothing: cash $" + cash4 + " -> $" + A.cash);
  const said = A.notes.filter(n => /more than 4 weeks: the kommune pays no more on a road's record/.test(n));
  ok(said.length === 1, "4 it is said once: " + (said[0] || "(none)"));
  ok(!A.notes.some(n => /Kjøllefjord|quay|ferry|NaN|undefined/i.test(n)), "4 no note names Kjøllefjord, the quay or a ferry, or shows NaN");
  const n5 = A.notes.length, PAID = A.conPaid;
  A = await week(); A = await week();
  console.log("4 Mondays six and seven", JSON.stringify({ awN: A.awN, conPaid: A.conPaid, notes: A.notes.length - n5, lines: linesOf(A, R0) }));
  ok(A.mon.length === 7 && A.awN === 7 && A.conPaid === sum(paid) && A.conPaid < sum(BEFORE) - 1000 && linesOf(A, R0).every(q => q.long === 1 && q.pay === 0), "4 Mondays six and seven: still nothing ($" + A.conPaid + " in seven weeks against the $" + sum(BEFORE) + " of before)");
  ok(A.notes.length === n5, "4 and the kommune does not say it again (" + (A.notes.length - n5) + " more notes)");
  ok(errors.length === 0, "4 seven weeks abroad with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));

  // 5: on a copy of the books (the save for home is taken first)
  await ev("SLOT.lock = false; save(); true");
  const back = JSON.parse(await stored()); back.x.region = "nordkinn";
  ok(back.x.sys.plow.s.awN === 7 && back.x.region === "nordkinn", "5 the count rides in the save (7)");
  const m5 = await J(`(() => { const s = TLX.state("plow"), id = ${JSON.stringify(made.roads[0])}, m = TLX.staff.at("plow:" + id), q = s.pdr[id] || (s.pdr[id] = { st: "home", wkN: 0, wkCash: 0 }), T = ((TLXV.state().lands || {}).nordkinn || { owned: [] }).owned.find(r => r.id === "plowtruck");
    if (!m || !T) return { err: "no driver or truck: " + !!m + !!T };
    m.kit = "mine"; q.truck = T.uid; if (!s.blades[T.uid]) s.blades[T.uid] = { id: "b35", cond: 100, throw: "r" };
    s.conLast = [{ d: "p2", road: ${JSON.stringify(R0)}, pay: 500, m: 2400, w: 0, lapsed: false, dn: 5, dc: 500 }];
    const sys = TLX.systems.find(d => d.id === "plow"), run = (n, lab) => { s.awN = n; T.fuel = 60; s.blades[T.uid].cond = 100; const c0 = GS.cash; sys.monday({ label: lab }); const l = s.conLast.find(v => v.road === ${JSON.stringify(R0)} && v.d === lab); return { pay: Math.round(GS.cash - c0), away: l.away || 0, long: l.long || 0, fuel: +T.fuel.toFixed(2), cond: +s.blades[T.uid].cond.toFixed(2), awN: s.awN }; };
    const w4 = run(3, "t four"), w5 = run(4, "t five"), junk = [NaN, -3, "x", null, 1e12].map(v => { s.awN = v; s.conLast = s.conLast.filter(q => !q.long); sys.monday({ label: "t junk " + v }); return s.awN; });
    return { w4, w5, junk }; })()`);
  console.log("5", JSON.stringify(m5));
  ok(!m5.err && m5.w4.pay > 300 && m5.w4.away === 1 && m5.w4.fuel < 60 && m5.w4.cond < 100, "5 a driver in your truck on the fourth Monday: $" + (m5.w4 && m5.w4.pay) + ", " + (m5.w4 && (60 - m5.w4.fuel).toFixed(1)) + " L of your diesel, the edge 100 -> " + (m5.w4 && m5.w4.cond));
  ok(!m5.err && m5.w5.pay === 0 && m5.w5.long === 1 && m5.w5.fuel === 60 && m5.w5.cond === 100 && m5.w5.awN === 5, "5 and on the fifth: nothing earned, no diesel burned, the edge not worn");
  ok(!m5.err && m5.junk.every(v => Number.isFinite(v) && v >= 1 && v <= 999), "5 a damaged count (NaN, negative, text, null, 1e12) is read as a number and never throws: " + JSON.stringify(m5.junk));

  // 6: a call home between two Mondays, then abroad again
  errors.length = 0;
  if (await fresh(back, "nordkinn")) {
    await sleep(1500);
    const H0 = await J(BOOKS);
    console.log("6 home", JSON.stringify({ awN: H0.awN, con: H0.con, cash: H0.cash }));
    ok(H0.awN === 7 && H0.con.length === 2 && con(H0, 0).strikes === 0 && con(H0, 1).strikes === 1 && errors.length === 0, "6 home after seven weeks: both roads still held, the warnings as they were, the count still 7, no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
    await ev(`(() => { FOOT.on = true; TABLET.toggle(true, "plow"); return true; })()`); await sleep(600);
    const txt = await ev(`$("tabS").textContent.replace(/\\s+/g, " ")`);
    ok(/you were away more than 4 weeks: the road waited, nothing earned/.test(txt) && !/NaN|undefined/.test(txt), "6 the Plow app's statements say why the weeks paid nothing");
    if (!NOSTILLS) { await ev(`(() => { document.getElementById("toasts").style.visibility = "hidden"; const l = [...$("tabS").querySelectorAll(".tsml2")].pop(); if (l) l.scrollIntoView({ block: "center" }); return true; })()`); await sleep(400); await shot("01_statements_home"); }
    await ev(`(() => { TABLET.toggle(false); FOOT.on = false; SLOT.lock = false; save(); return true; })()`); await sleep(300);
    const again = JSON.parse(await stored()); again.x.region = "proving";
    if (await fresh(again, "proving")) {
      const C = await week();
      console.log("6 abroad again with no Monday at home", JSON.stringify({ awN: C.awN, conPaid: C.conPaid, l: linesOf(C, R0)[0] }));
      ok(C.awN === 8 && C.conPaid === PAID && linesOf(C, R0)[0].long === 1, "6 a call home between two Mondays does not start the count again: the next Monday abroad still pays nothing (count 8)");
    }
  }

  // 7: a Monday settled at home
  errors.length = 0;
  if (await fresh(back, "nordkinn")) {
    await sleep(1200);
    // the driver's week at home, as pdrRun books it: four stretches, $350
    const w = await J(`(() => { const s = TLX.state("plow"), id = ${JSON.stringify(made.roads[0])}; const q = s.pdr[id] || (s.pdr[id] = { st: "home", p: 0, w: 0, n: 0, cash: 0, wkN: 0, wkCash: 0, who: TLX.staff.at("plow:" + id).id, truck: null, f0: 0, told: "", why: "", rc: false, hold: false });
      q.wkN = 4; q.wkCash = 350; s.con[id].wk = 350; s.con[id].wkM = 1600; const sys = TLX.systems.find(d => d.id === "plow"); sys.monday({ label: "home week" });
      const l = s.conLast.find(v => v.road === ${JSON.stringify(R0)}); return { awN: s.awN, l: { d: l.d, pay: l.pay, dc: l.dc, away: l.away || 0, long: l.long || 0 } }; })()`);
    console.log("7", JSON.stringify(w));
    ok(w.awN === 0 && w.l.d === "home week" && w.l.pay === 350 && !w.l.away && !w.l.long, "7 a Monday settled at home starts the count again (0) and writes a plain line ($350, the driver's week)");
    await sleep(1800);
    await ev(`(() => { SLOT.lock = false; save(); return true; })()`); await sleep(300);
    const out = JSON.parse(await stored()); out.x.region = "proving";
    if (await fresh(out, "proving")) {
      const p0 = (await J(BOOKS)).conPaid, D = await week(), l = linesOf(D, R0)[0];
      console.log("7 abroad again", JSON.stringify({ awN: D.awN, paid: D.conPaid - p0, l }));
      ok(D.awN === 1 && D.conPaid - p0 === 350 && l.away === 1 && l.pay === 350 && !l.long, "7 the next trip: the record pays again, and it is the week worked at home ($350): the weeks the road waited are not in its mean");
      ok(errors.length === 0, "7 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
    }
  }
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
