// Expansion 16.2d3b2: the ski trails' clock over a long absence. The trails are the Nordkinn's: abroad their clock
// stands, and the first frame at home catches up. It stepped the last 72 hours only (TR.hours), so after a month away
// the track stood as it was three days after you left, 27 days of skiers, wear and lamp power never happened, and no
// Monday of the trip was settled. Now the whole trip is walked (120 days at most, TR.away): the hours before the last
// 72 without a word and each by its own date, the Mondays in it settled as at home, the last 72 hours told as ever,
// and ONE note for the stretch.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_awaytrails.mjs
//  1 the save: Lysløypa (lit) and Mehamn familieløype taken on and freshly set, ski rescue calls off
//  2 30 days lived at home, hour by hour, each Monday's hook with it: the control
//  3 30 days in one jump with the old 72-hour catch-up: the measurement of before
//  4 30 days in one jump, the build: the control to the dollar and the segment; one note; the next Monday
//  5 Mondays: a return ON a Monday is settled once; a night over Sunday midnight is the hook's; a Monday slept past
//  6 400 days count as 120 and are quick; each walked hour is open or closed by its own date; a damaged clock
//  7 ski rescue calls on: no call is raised for a walked hour
//  8 a real trip: the save booted in the proving ground, 30 days there, home again
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS, QUICK = !!process.env.QUICK;   // QUICK=1: the save, the control and the build only
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const SETUP = rescue => `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; GS.storm = 0; GS.warmth = 100; TLX.setOn("skirescue", ${rescue ? "true" : "false"}); TLX.setOn("police", false); TLX.setOn("traffic", false);
  window.__posts = []; const p0 = TLXN.post; TLXN.post = function (o) { try { window.__posts.push(String(o && o.kind) + ":" + String(o && o.data && o.data.what || "")); } catch (e) { } return p0.apply(TLXN, arguments); };
  window.__notes = []; const n0 = TABLET.notify; TABLET.notify = function (n) { try { window.__notes.push(String(n && n.app) + " | " + String(n && n.title) + " :: " + String(n && n.body)); } catch (e) { } return n0.apply(TABLET, arguments); }; return true; })()`;
const TRL = `(() => { const s = TLX.state("trails"), o = { rg: RG.id, h: GS.hour, sh: s.h, mD: s.mD, mW: s.mW, rs: s.rs, cash: Math.round(GS.cash), day: CAL.now().label, tr: {}, v: 0, km: 0, pay: 0 };
  for (const t of TLXSK.list) if (t.st.taken) { const q = TLXSK.stat(t); o.tr[t.id] = { v: t.st.tot.v, km: +t.st.tot.km.toFixed(1), pay: t.st.tot.pay, word: q.word, q: +q.q.toFixed(3), wk: t.st.wk, lampH: t.st.lampH, last: t.st.last, seg: t.st.seg.map(g => g.slice(0, 4).concat(g[5])) }; o.v += t.st.tot.v; o.km += t.st.tot.km; o.pay += t.st.tot.pay; }
  o.km = +o.km.toFixed(1); o.posts = (window.__posts || []).length; o.notes = (window.__notes || []).filter(n => /^loyper \\|/.test(n)); o.long = TLXSK.long(); o.resc = s.rescue ? s.rescue.t0 : null; return o; })()`;
const DAYS = 30, HRS = DAYS * 24, CASH = 30000;
let H0 = 0;
async function fresh(save, rg, rescue) {
  for (let k = 0; k < 2; k++) {
    await ev("SLOT.lock = true; true"); await reload(save); await ev(SETUP(rescue)); await sleep(1000);
    const b = await J(`({ rg: RG.id, h: GS.hour })`); if (b.rg === rg && Math.abs(b.h - save.hour) < 0.6) return true;
    console.log("  planted save not taken (" + JSON.stringify(b) + "): once more");
  }
  ok(false, "the planted save loads in " + rg); return false;
}
// every run starts from the same point inside the same hour, so the same hours are stepped whatever the wall clock did
const START = `TLXSK.hold = true; GS.hour = ${"__H0__"} + 0.3; TLXSK.catchUp(); window.__notes.length = 0; window.__posts.length = 0;`;
const start = () => START.replace("__H0__", String(H0));
// lived at home: an hour at a time, the Monday hook when the day turns to Monday
const lived = (hrs) => J(`(() => { ${start()} const mons = [];
  for (let i = 0; i < ${hrs}; i++) { GS.hour += 1; TLXSK.catchUp(); const c = CAL.now(); if (c.dow === 1 && Math.floor(c.h) === 0) { const c0 = GS.cash; TLXSK.monday(c); mons.push([c.label, Math.round(GS.cash - c0)]); } }
  TOASTQ.length = 0; const o = ${TRL}; o.mons = mons; return o; })()`);
const jump = (hrs, cap) => J(`(() => { ${start()} ${cap ? `TLXSK.TR.away = ${cap};` : ""} GS.hour += ${hrs}; const t0 = performance.now(); TLXSK.catchUp(); const ms = performance.now() - t0; TOASTQ.length = 0; const o = ${TRL}; o.ms = Math.round(ms); return o; })()`);
const bad = s => /NaN|undefined|Infinity|\[object/.test(s);
const brief = o => JSON.stringify({ day: o.day, cash: o.cash - CASH, v: o.v, km: o.km, pay: o.pay, posts: o.posts, notes: o.notes.length, tr: Object.fromEntries(Object.entries(o.tr).map(([k, t]) => [k, { v: t.v, km: t.km, pay: t.pay, word: t.word, q: t.q, wk: t.wk, lampH: t.lampH, last: t.last.map(l => [l.d, l.pay, l.v, l.lh, l.lc].join("/")) }])), mons: o.mons, ms: o.ms, long: o.long });

await boot();
await ev("tutSkip(); true"); await sleep(1500);

// 1: the save
const made = await J(`(() => { TUT.stage = 99; GS.cash = ${CASH}; GS.delivered = 400; GS.own.parts.hitch = "groomer"; TLX.setOn("skirescue", false); GS.hour = Math.floor(GS.hour) + 0.2;
  TLXSK.catchUp(); const a = TLXSK.take("lys"), b = TLXSK.take("meh");
  for (const t of TLXSK.list) if (t.st.taken) { for (let i = 0; i < t.nseg; i++) TLXSK.setSeg(t, i, 3); t.st.gp.n = 0; }
  GS.cash = ${CASH}; save();
  return { a, b, h: GS.hour, day: CAL.now().label, open: TLXSK.isOpen(), hours: TLXSK.TR.hours, away: TLXSK.TR.away, words: TLXSK.list.filter(t => t.st.taken).map(t => t.name + ": " + TLXSK.stat(t).word), lit: TLXSK.list.find(t => t.id === "lys").lit, mD: TLX.state("trails").mD }; })()`);
console.log("1", JSON.stringify(made));
const kept = JSON.parse(await stored()); H0 = Math.floor(kept.hour);
ok(made.a && made.b && made.open && made.lit && made.hours === 72 && made.away === 24 * 120 && made.words.every(w => /freshly set/.test(w)), "1 the save: " + made.words.join(", ") + " on " + made.day + "; the last 72 hours of a catch-up are told, 120 days at most are walked");

// 2: the control
let C = null, OLD = null, B = null;
errors.length = 0;
if (await fresh(kept, "nordkinn")) {
  C = await lived(HRS);
  console.log("2 lived at home", brief(C));
  ok(C.v > 10 && C.mons.length >= 4 && C.posts > 10, "2 the control, " + DAYS + " days lived at home with nobody grooming: " + C.v + " visits, " + C.km + " skier-km, " + C.mons.length + " Mondays (" + C.mons.map(m => "$" + m[1]).join(", ") + "), the money in the end $" + (C.cash - CASH) + ", " + C.posts + " posts on the news bus; now " + Object.values(C.tr).map(t => t.word).join(" / "));
}
// 3: before
if (!QUICK && await fresh(kept, "nordkinn")) {
  OLD = await jump(HRS, 72);
  console.log("3 old catch-up", brief(OLD));
  ok(C && OLD.long === null && OLD.notes.length === 0 && OLD.v > 0 && OLD.cash !== C.cash && Object.values(OLD.tr).every(t => t.last.length <= 1), "3 before (the 72-hour catch-up put back; a Monday in those 72 hours is settled, which the old code left to the next hook): the same month in one jump gave " + OLD.v + " visits and " + OLD.km + " skier-km (at home " + C.v + " and " + C.km + "), $" + (OLD.cash - CASH) + " moved (at home $" + (C.cash - CASH) + "), the track " + Object.values(OLD.tr).map(t => t.word).join(" / ") + " (at home " + Object.values(C.tr).map(t => t.word).join(" / ") + "): three days of a freshly set track, three weeks after it was set");
}
// 4: the build
if (await fresh(kept, "nordkinn")) {
  B = await jump(HRS);
  console.log("4 build", brief(B));
  // the track is compared to 0.01: at home each Monday's save rounds the segments to three places, the walk saves once at the end
  const segGap = (a, b) => { let m = a.length === b.length ? 0 : 9; for (let i = 0; i < Math.min(a.length, b.length); i++) for (let k = 0; k < 5; k++) m = Math.max(m, Math.abs(a[i][k] - b[i][k])); return m; };
  const diff = []; if (C) for (const k of Object.keys(C.tr)) { const a = B.tr[k], c = C.tr[k]; if (!a) { diff.push(k + " missing"); continue; } const g = segGap(a.seg, c.seg); if (g > 0.01) diff.push(k + " track off by " + g.toFixed(4)); for (const f of ["v", "km", "pay", "lampH", "word"]) if (a[f] !== c[f]) diff.push(k + "." + f); if (JSON.stringify(a.wk) !== JSON.stringify(c.wk)) diff.push(k + ".wk"); if (JSON.stringify(a.last) !== JSON.stringify(c.last)) diff.push(k + ".last"); }
  if (C && B.rs !== C.rs) diff.push("dice " + B.rs + " / " + C.rs);
  const same = C && !diff.length;
  ok(same && B.cash === C.cash, "4 the build: the month in one jump is the month lived, to the dollar, the visit, the statement line, the dice and the track: " + B.v + " visits, " + B.km + " skier-km, $" + (B.cash - CASH) + (same ? "" : " [differs: " + diff.join(", ") + "]"));
  ok(B.sh === Math.floor(B.h), "4 the trails' clock is at the hour");
  const n = B.notes[0] || "", L = B.long || {};
  ok(B.notes.length === 1 && /Løypelaget · the last 30 days ::/.test(n) && /\d+ visits, \d+ skier-km on your 2 trails\./.test(n) && /Paid on the \d Mondays in it: \$[\d,]+, power for the lamps −\$[\d,]+\./.test(n) && /Now .*Lysløypa.*: \w/.test(n) && !bad(n), "4 it is told in one note: " + (n || "(none)") + (B.notes.length !== 1 ? " [" + B.notes.length + " notes]" : ""));
  ok(L.days === DAYS && L.v === B.v - 0 && L.weeks >= 4 && C && L.quiet > 5 && B.posts < C.posts && B.posts + L.quiet === C.posts, "4 the news bus hears the last 72 hours only: " + B.posts + " posts, " + L.quiet + " of the walked days not posted (at home " + (C && C.posts) + " over the month)");
  const tailMon = C ? C.mons.length - L.weeks : 0;
  ok(C && (tailMon === 0 || tailMon === 1) && L.pay - L.power === C.mons.slice(0, L.weeks).reduce((a, m) => a + m[1], 0), "4 the note's sums are the books': " + L.weeks + " Mondays settled in the walk, $" + L.pay + " paid, $" + L.power + " of power (the control's first " + L.weeks + " Mondays: $" + (C ? C.mons.slice(0, L.weeks).reduce((a, m) => a + m[1], 0) : "?") + ")");
  ok(B.ms < 4000, "4 walked in " + B.ms + " ms (" + (L.ms) + " ms of it the silent stretch)");
  // the next Monday at home: one statement, the days since the last one
  const M = await J(`(() => { const s = TLX.state("trails"), t = TLXSK.list.find(q => q.id === "lys"), n0 = t.st.last[0] && t.st.last[0].d, mD0 = s.mD; let g = 0, lab = "", pay = 0;
    while (g < 200) { g++; GS.hour += 1; TLXSK.catchUp(); const c = CAL.now(); if (c.dow === 1 && Math.floor(c.h) === 0) { const c0 = GS.cash; lab = c.label; TLXSK.monday(c); pay = Math.round(GS.cash - c0); break; } }
    return { g, lab, pay, n0, d: t.st.last[0] && t.st.last[0].d, days: t.st.last[0] && t.st.last[0].days, mD0, mD: s.mD, mW: s.mW, today: CAL.dayIndex() }; })()`);
  console.log("4 next monday", JSON.stringify(M));
  ok(M.mD === M.today && M.mW === 0 && M.mD - M.mD0 === 7 && (M.d === M.lab ? M.days <= 7 : true), "4 the next Monday at home (" + M.lab + ") is the hook's and a week after the last one walked");
  if (!NOSTILLS) {
    await ev(`(() => { FOOT.on = true; TABLET.toggle(true, "loyper"); return true; })()`); await sleep(700);
    await ev(`(() => { const b = document.querySelector("[data-act='lyo:lys']"); if (b) b.click(); return !!b; })()`); await sleep(600);
    const txt = await ev(`$("tabS").textContent.replace(/\\s+/g, " ")`);
    ok(/Statements/.test(txt) && /lamps\s*\d+ h lit · −\$\d+/.test(txt) && !bad(txt), "4 the Løyper app's page of Lysløypa lists the Mondays of the trip with the lamps' power: " + ((txt.match(/Statements.{0,160}/) || [""])[0]));
    await ev(`(() => { document.getElementById("toasts").style.visibility = "hidden"; const l = [...$("tabS").querySelectorAll(".tsml2")].pop(); if (l) l.scrollIntoView({ block: "center" }); return true; })()`); await sleep(400); await shot("01_lysloypa_after_30_days");
    await ev(`(() => { TABLET.toggle(false); FOOT.on = false; return true; })()`);
  }
  ok(errors.length === 0, "2-4 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}

// 5: Mondays
errors.length = 0;
if (!QUICK && await fresh(kept, "nordkinn")) {
  const R = await J(`(() => { ${start()} const s = TLX.state("trails"), t = TLXSK.list.find(q => q.id === "lys"); let n = 20 * 24;
    while (!(CAL.now(GS.hour + n).dow === 1 && Math.floor(CAL.now(GS.hour + n).h) === 10)) n++;
    GS.hour += n; TLXSK.catchUp(); const lab = CAL.now().label, d0 = t.st.last[0] && t.st.last[0].d, len0 = t.st.last.length, c0 = GS.cash, mW = s.mW, mD = s.mD;
    const r = TLXSK.monday({ label: "the hook" }); TOASTQ.length = 0;
    return { n, lab, d0, len0, mW, mD, today: CAL.dayIndex(), r, d1: t.st.last[0] && t.st.last[0].d, moved: Math.round(GS.cash - c0), wk: t.st.wk.days, long: TLXSK.long() }; })()`);
  console.log("5 return on a Monday", JSON.stringify(R));
  ok(R.d0 === R.lab && R.mW === 1 && R.mD === R.today && R.r === 0 && R.d1 === R.lab && R.moved === 0 && R.wk === 0, "5 a return ON a Monday (" + R.lab + ", " + Math.round(R.n / 24) + " days out): its week is settled in the walk home, and the day's own hook settles nothing a second time");
}
if (!QUICK && await fresh(kept, "nordkinn")) {
  const R = await J(`(() => { ${start()} const s = TLX.state("trails"), t = TLXSK.list.find(q => q.id === "lys"); let g = 0;
    while (g < 200 && !(CAL.now().dow === 0 && Math.floor(CAL.now().h) === 22)) { g++; GS.hour += 1; TLXSK.catchUp(); }
    const lenA = t.st.last.length; GS.hour += 4; TLXSK.catchUp(); const lenB = t.st.last.length, mdB = s.mD; TLXSK.monday({ label: "the hook" }); const dC = t.st.last[0] && t.st.last[0].d, mW = s.mW;
    TOASTQ.length = 0; return { g, lenA, lenB, mdB, dC, mW, day: CAL.now().label }; })()`);
  console.log("5 a night over Sunday midnight", JSON.stringify(R));
  ok(R.lenA === 0 && R.lenB === 0 && R.dC === "the hook" && R.mW === 0, "5 a night over Sunday midnight (now " + R.day + "): the catch-up leaves the Monday to its hook, which writes the one statement");
}
if (!QUICK && await fresh(kept, "nordkinn")) {
  const R = await J(`(() => { ${start()} const s = TLX.state("trails"), t = TLXSK.list.find(q => q.id === "lys"); let g = 0, mon = "";
    while (g < 200 && !(CAL.now().dow === 0 && Math.floor(CAL.now().h) === 22)) { g++; GS.hour += 1; TLXSK.catchUp(); }
    mon = CAL.now(GS.hour + 4).label; GS.hour += 31; TLXSK.catchUp(); const d = t.st.last[0] && t.st.last[0].d, n = t.st.last.length, long = TLXSK.long();
    TLXSK.monday({ label: "late hook" }); TOASTQ.length = 0; return { mon, d, n, n2: t.st.last.length, long, day: CAL.now().label }; })()`);
  await sleep(2200);
  const notes = await J(`window.__notes.filter(n => /^loyper/.test(n))`);
  console.log("5 a Monday slept past", JSON.stringify(R), JSON.stringify(notes));
  ok(R.d === R.mon && R.n === 1 && R.n2 === 1 && R.long === null && notes.length === 1 && /week to Mon/.test(notes[0]), "5 a Monday slept past (31 hours, now " + R.day + "; no hook fires for it): settled in the catch-up under its own date (" + R.d + "), told as a week's statement, and a late hook adds nothing");
  ok(errors.length === 0, "5 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}

// 6: the cap, the dates, a damaged clock
errors.length = 0;
if (!QUICK && await fresh(kept, "nordkinn")) {
  const dates = await J(`(() => { const out = []; for (let d = 0; d < 400; d += 3) { const H = GS.hour + d * 24, c = CAL.now(H); out.push([c.m, c.d, TLXSK.openAt(H) ? 1 : 0]); } return out; })()`);
  const wrong = dates.filter(([m, d, o]) => o !== ((m >= 5 && m <= 9) || (m === 4 && d >= 25) ? 0 : 1));
  ok(dates.some(q => q[2] === 0) && dates.some(q => q[2] === 1) && wrong.length === 0, "6 a walked hour is open or closed by its own date: closed from 25 April to the end of September, open the rest (" + dates.filter(q => !q[2]).length + " of " + dates.length + " sampled days closed)" + (wrong.length ? " wrong: " + JSON.stringify(wrong.slice(0, 5)) : ""));
  const E = await jump(400 * 24);
  console.log("6 400 days", brief(E));
  ok(E.long && E.long.days === 120 && E.sh === Math.floor(E.h) && E.notes.length === 1, "6 a jump of 400 days counts as 120 and is told once (now " + E.day + ": " + (E.long && E.long.body) + ")");
  ok(E.ms < 6000, "6 and is walked in " + E.ms + " ms");
  const junk = await J(`(() => { const s = TLX.state("trails"), out = []; for (const v of [NaN, "x", null, undefined, 1e12, -1e12]) { s.h = v; let e = ""; try { TLXSK.catchUp(); } catch (x) { e = String(x); } out.push(["h " + String(v), e, s.h === Math.floor(GS.hour)]); }
    for (const v of [NaN, "x", null, undefined, 1e12, -1e12]) { s.h = Math.floor(GS.hour) - 200; s.mD = v; let e = ""; try { TLXSK.catchUp(); TLXSK.monday({ label: "junk" }); } catch (x) { e = String(x); } out.push(["mD " + String(v), e, s.h === Math.floor(GS.hour) && Number.isFinite(s.mD) && s.mD <= CAL.dayIndex()]); }
    TOASTQ.length = 0; return out; })()`);
  console.log("6 junk", JSON.stringify(junk));
  ok(junk.every(q => !q[1] && q[2]), "6 a damaged clock or Monday mark (NaN, text, null, nothing, 1e12, -1e12) never throws; the clock ends at the hour and the mark at a day no later than today");
  ok(errors.length === 0, "6 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}

// 7: rescue calls on
errors.length = 0;
if (!QUICK && await fresh(kept, "nordkinn", true)) {
  const R = await J(`(() => { TLXSK.rcMul = 400; ${start()} GS.hour += ${HRS}; TLXSK.catchUp(); TOASTQ.length = 0; const s = TLX.state("trails"); return { on: TLX.on("skirescue"), resc: s.rescue ? s.rescue.t0 : null, rcH: s.rcH, h: GS.hour, posts: window.__posts.filter(p => /^rescue/.test(p)), v: TLXSK.long() && TLXSK.long().v }; })()`);
  console.log("7 rescue", JSON.stringify(R));
  ok(R.on && R.v > 10 && (R.rcH === -99 || R.rcH > R.h - 73), "7 ski rescue calls on and 400 times as likely: " + R.v + " visits walked, and no call was raised for an hour before the last 72 (the last call's hour: " + (R.rcH === -99 ? "none" : (R.h - R.rcH).toFixed(0) + " h ago") + ")");
  ok(errors.length === 0, "7 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}

// 8: a real trip
errors.length = 0;
const away = JSON.parse(JSON.stringify(kept)); away.x.region = "proving";
if (!QUICK && await fresh(away, "proving")) {
  const s0 = await ev(`JSON.stringify(TLX.dump().sys.trails)`);
  const A = await J(`(() => { const d = clockOn(${HRS}); GS.warmth = 100; return { d, h: GS.hour, same: JSON.stringify(TLX.dump().sys.trails) === ${JSON.stringify(s0)}, on: TLX.here("trails"), notes: window.__notes.filter(n => /^loyper/.test(n)).length, cash: Math.round(GS.cash) }; })()`);
  console.log("8 abroad", JSON.stringify(A));
  ok(A.d === DAYS && A.same && !A.on && A.notes === 0 && errors.length === 0, "8 " + DAYS + " days in the proving ground: the trails' state does not move there and nothing is told of it");
  await sleep(2200);
  await ev("SLOT.lock = false; save(); true"); await sleep(300);
  const back = JSON.parse(await stored()); back.x.region = "nordkinn";
  const cashOut = Math.round(back.cash);
  if (await fresh(back, "nordkinn")) {
    await ev("GS.hour += 0.03; true"); await sleep(3000);
    const R = await J(`(() => { const o = ${TRL}; o.log = TABLET.log.map(n => n.title + " :: " + n.body); return o; })()`), n = R.log.find(q => /Løypelaget · the last \d+ days ::/.test(q)) || "";
    console.log("8 home", brief(R), JSON.stringify({ spent: R.cash - cashOut, note: n }));
    ok(R.rg === "nordkinn" && R.long && R.long.days === DAYS && Math.abs(R.sh - R.h) < 1.01 && errors.length === 0, "8 home again: the trails' clock walked the " + DAYS + " days on the first frames, no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
    ok(R.long.weeks >= 4 && R.v > 10 && R.cash - cashOut === R.long.cash && /Løypelaget · the last 30 days :: \d+ visits/.test(n) && !bad(n), "8 the Mondays of the trip are paid on the return ($" + (R.cash - cashOut) + " in all for " + R.v + " visits) and it is told once on the tablet: " + (n || "(none)"));
    ok(B && Object.keys(B.tr).every(k => R.tr[k] && R.tr[k].word === B.tr[k].word), "8 the tracks stand as after the month at home: " + Object.values(R.tr).map(t => t.word).join(" / "));
  }
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
