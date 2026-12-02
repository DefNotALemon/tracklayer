// Expansion 16.2d1: a crossing longer than a day. travel() used to move the clock on in one jump and tick once, so
// the day hooks fired ONCE, for the day you landed on: a Monday passed on the way was never settled (wages, the
// cabins' statement, the lets, a fine's interest) and the cabins counted one night for several. clockOn(hrs) walks
// the clock midnight by midnight: one hook call per day, in order, each with its own date.
// The two lands lie 6 hours apart, so the test stretches the proving ground's `sail` to 80 hours (the ship in 17 and
// Greenland in 18 are the real long crossings).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_longway.mjs  (NOSTILLS=1: no stills)
//  1 the save (two caretakers, a depot cabin, Slettnes, a fine owed; Sunday 21:00)
//  2 the control: the same 80 hours lived at home, a day at a time (four midnights, one Monday)
//  3 why: one jump and one tick fires one hook, for Thursday, and settles no Monday
//  4 clockOn(80): four days in order, the Monday once, the books equal to the control's; the edges (0, junk, a
//    landing on the stroke of midnight, nine days and two Mondays)
//  5 the crossing itself at 80 hours: the row and the card say so, the save holds the settled books
//  6 out: the proving ground on Thursday, nothing settled again
//  7 back at 6 hours: no midnight, the Nordkinn's fingerprint, the books as they were
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const WANT = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -97304.756, depot: [-1300, -385], yards: 3965 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
// quiet weather; a count of the Mondays that settle on this page and of every day hook, with the clock as the hook saw it
const SETUP = `(() => { tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100;
  window.__mon = []; const m0 = TLX.monday; TLX.monday = w => { window.__mon.push(w && w.label); return m0.call(TLX, w); };
  window.__days = []; CAL.onDayChange((n, prev) => { window.__days.push({ D: n.day, dow: n.dow, prev, in: CAL.dayIndex() === n.day, tod: +(((GS.hour % 24) + 24) % 24).toFixed(4) }); });
  return true; })()`;
// the books that a day or a Monday moves, without the parts chance decides (who slept in a cabin)
const BOOKS = `({ h: GS.hour, day: CAL.now().label, wages: TLX.state("staff").last.map(q => q.wages), owedW: TLX.state("staff").owed, crew: TLX.state("staff").crew.length, fine: TLX.state("police").owed,
  re: { last: GS.re.last.map(q => q.d + ":" + q.nights), nights: GS.re.own.fjellbu.nights },
  pr: { last: TLX.state("prop").last.map(q => q.d + ":" + q.nights), nights: TLX.state("prop").own.slettnes.nights, dT: TLX.state("prop").dT } })`;
const same = (a, b) => JSON.stringify([a.wages, a.owedW, a.crew, a.fine, a.re, a.pr]) === JSON.stringify([b.wages, b.owedW, b.crew, b.fine, b.re, b.pr]);
async function arrive(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) { await ev(REC); return true; }
  }
  return false;
}
// the planted save, on a new page. lib's reload(save) stops the page's own `save`, but every tlx system holds the
// real one as api.save (a Monday's books, a timer): one of those between the plant and the reload wrote the old
// page's clock over the planted save (seen: step 5 started on day 9). The slot lock stops the real one too.
async function fresh() {
  for (let k = 0; k < 2; k++) {
    await ev("SLOT.lock = true; true"); await reload(home); await ev(SETUP);
    const h = await J("GS.hour"); if (h >= 21 && h < 21.5) return true;
    console.log("  planted save not taken (hour " + h + "): once more");
  }
  ok(false, "the planted save loads (Sunday 21:00)"); return false;
}

await boot();
await ev("tutSkip(); true"); await sleep(1500);

// 1: the save
const made = await J(`(() => { TUT.stage = 99; GS.cash = 60000; GS.delivered = 12; GS.apps.realestate = true; TLX.setOn("police", false); TLX.setOn("traffic", false);
  GS.hour = 21; reBuy("fjellbu"); TLX.prop.buy("slettnes"); TLX.staff.tick();
  const mk = (pid, wage) => { const a = TLX.staff.post({ id: pid, role: "caretaker" }); Object.assign(a, { xp: 8, xpReal: 8, wage }); a.tr = { honest: true, temper: 0, work: 1.2 }; return TLX.staff.hire(a.id); };
  const h1 = mk("re:fjellbu", 60), h2 = mk("pr:slettnes", 70);
  TLX.state("police").owed = 100; GS.cash = 20000; save();
  return { h1, h2, crew: TLX.state("staff").crew.length, day: CAL.now().label, dow: CAL.now().dow, h: GS.hour, n: TLX.systems.length, re: !!(GS.re.own.fjellbu), pr: !!TLX.state("prop").own.slettnes }; })()`);
console.log("1", JSON.stringify(made));
ok(made.h1 && made.h2 && made.crew === 2 && made.dow === 0 && made.h === 21 && made.re && made.pr, "1 the save: two caretakers, a depot cabin, Slettnes, a fine owed, " + made.day + " 21:00 (80 hours on is Thursday 05:00, four midnights and one Monday away)");
const home = JSON.parse(await stored());
ok(home.x.region === "nordkinn" && home.hour === 21, "1 it is a Nordkinn save");

// 2: the control: the 80 hours lived at home, the frames ticking over each midnight
errors.length = 0;
await fresh(); await sleep(1200);
for (let k = 1; k <= 4; k++) { await ev(`GS.hour = ${24 * k} + 0.002; true`); for (let t = 0; t < 40 && (await J("window.__days.length")) < k; t++) await sleep(150); await sleep(250); }
await ev("GS.hour = 101; true"); await sleep(600);
const ctl = await J(`({ mon: window.__mon, days: window.__days, b: ${BOOKS} })`);
console.log("2 control", JSON.stringify(ctl));
ok(ctl.days.length === 4 && ctl.days.map(d => d.D).join() === "1,2,3,4" && ctl.mon.length === 1 && /Mon 2 Nov/.test(ctl.mon[0]), "2 at home the 80 hours are four days and one Monday (" + ctl.mon.join(", ") + ")");
const nOf = q => +String(q || ":0").split(":").pop();
ok(ctl.b.wages.length === 1 && ctl.b.wages[0] > 0 && ctl.b.re.last.length === 1 && ctl.b.re.nights === 3 && ctl.b.pr.last.length === 1 && ctl.b.pr.nights + nOf(ctl.b.pr.last[0]) === 4 && ctl.b.pr.dT === 4, "2 that Monday pays the wages ($" + ctl.b.wages[0] + "), writes the cabin's and the property's statement, and every night of the four is counted (" + ctl.b.re.last[0] + " +" + ctl.b.re.nights + " / " + ctl.b.pr.last[0] + " +" + ctl.b.pr.nights + ")");
const fp0 = await J(FP);
const fpOk = fp => fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
if (!fpOk(fp0)) console.log("  got", JSON.stringify(fp0));
ok(fpOk(fp0), "2 the Nordkinn's fingerprint");
ok(errors.length === 0, "2 no page error" + errs());

// 3: why the walk is needed: one jump, one tick
await fresh(); await sleep(1200);
const old = await J(`(() => { GS.hour += 80; CAL.tick(); return { mon: window.__mon, days: window.__days, b: ${BOOKS} }; })()`);
console.log("3 one jump", JSON.stringify(old));
ok(old.days.length === 1 && old.days[0].D === 4 && old.mon.length === 0 && old.b.wages.length === 0, "3 one jump of 80 hours and one tick: one hook, for Thursday, and Monday's wages never paid (what a long crossing did before)");

// 4: clockOn
await fresh(); await sleep(1200);
const edge = await J(`(() => { const h0 = GS.hour, o = {}; o.zero = clockOn(0); o.neg = clockOn(-5); o.nan = clockOn(NaN); o.txt = clockOn("abc"); o.undef = clockOn(); o.inf = clockOn(Infinity); o.moved = GS.hour - h0; o.days = window.__days.length;
  o.short = clockOn(2.5); o.h1 = GS.hour - h0; o.days1 = window.__days.length; return o; })()`);
console.log("4 edges", JSON.stringify(edge));
ok(edge.zero === 0 && edge.neg === 0 && edge.nan === 0 && edge.txt === 0 && edge.undef === 0 && edge.inf === 0 && edge.moved === 0 && edge.days === 0, "4 no hours, hours below zero and junk move nothing");
ok(edge.short === 0 && Math.abs(edge.h1 - 2.5) < 1e-9 && edge.days1 === 0, "4 two and a half hours with no midnight: the clock moves, no hook");
await fresh(); await sleep(1200);
const mid = await J(`(() => { GS.hour = 21; const n = clockOn(3); return { n, h: GS.hour, mon: window.__mon, days: window.__days }; })()`);
ok(mid.n === 1 && mid.h === 24 && mid.days.length === 1 && mid.days[0].D === 1 && mid.mon.length === 1, "4 three hours on, landing on the stroke of midnight: that Monday is settled (" + JSON.stringify(mid.days) + ")");
await fresh(); await sleep(1200);
const w = await J(`(() => { const h0 = GS.hour, n = clockOn(80); return { n, h0, mon: window.__mon, days: window.__days, b: ${BOOKS} }; })()`);
console.log("4 clockOn(80)", JSON.stringify(w));
ok(w.n === 4 && w.days.length === 4 && w.days.map(d => d.D).join() === "1,2,3,4" && w.days.every(d => d.prev === d.D - 1), "4 clockOn(80) ticks four days, in order, each after the day before");
ok(w.days.every(d => d.in && d.tod < 0.001) && w.days.map(d => d.dow).join() === "1,2,3,4", "4 each hook runs with the clock inside its own day, at its midnight (Mon, Tue, Wed, Thu)");
ok(Math.abs(w.b.h - w.h0 - 80) < 1e-4 && w.b.day === "Thu 5 Nov", "4 the hours add up to 80 (" + (w.b.h - w.h0).toFixed(6) + "), " + w.b.day);
ok(w.mon.length === 1 && /Mon 2 Nov/.test(w.mon[0]), "4 the Monday is settled once (" + w.mon.join(", ") + ")");
ok(same(w.b, ctl.b), "4 the books are the control's: wages, the fine, the statements, the nights counted" + (same(w.b, ctl.b) ? "" : " (" + JSON.stringify(w.b) + " against " + JSON.stringify(ctl.b) + ")"));
const w2 = await J(`(() => { const n = clockOn(120); return { n, mon: window.__mon, days: window.__days.length, b: ${BOOKS} }; })()`);
console.log("4 and 120 more", JSON.stringify(w2));
ok(w2.n === 5 && w2.days === 9 && w2.mon.length === 2 && /Mon 9 Nov/.test(w2.mon[1]) && w2.b.wages.length === 2 && w2.b.re.last.length === 2 && w2.b.pr.last.length === 2 && w2.b.re.nights === 1 && w2.b.pr.nights + nOf(w2.b.pr.last[0]) === 9 && w2.b.day === "Tue 10 Nov",
  "4 five more days: nine in all, a second Monday with its own wages and statements (seven nights each: " + w2.b.re.last[0] + " / " + w2.b.pr.last[0] + "), one night since");
ok(/:7$/.test(w2.b.re.last[0]) && /:7$/.test(w2.b.pr.last[0]), "4 the second week's statements count seven nights");
ok(errors.length === 0, "4 no page error" + errs());

// 5: the crossing at 80 hours
errors.length = 0;
await fresh(); await ev(REC); await sleep(1200);
const row = await J(`(() => { REGIONS.proving.sail = 80; return { hrs: crossHours("nordkinn", "proving"), sub: modTravelPage().rows[1].sub }; })()`);
ok(row.hrs === 80 && /80 hours on the clock/.test(row.sub), "5 the Travel row says what it costs: " + row.sub);
await raw("window.__old = true; true");
const go = await J(`(() => { const h0 = GS.hour; const r = travel("proving", "mod"); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")), note = JSON.parse(localStorage.getItem("tracklayer.cross.v1") || "null");
  return { r, h0, region: sv.x.region, hour: sv.hour, svCash: sv.cash, cash: GS.cash, note, lock: SLOT.lock, card: $("blackMsg").textContent, mon: window.__mon, days: window.__days, b: ${BOOKS},
    svWages: sv.x.sys.staff.s.last.map(q => q.wages), svRe: sv.re.last.map(q => q.d + ":" + q.nights) }; })()`);
console.log("5 crossing", JSON.stringify(go));
ok(go.r === true && go.region === "proving" && Math.abs(go.hour - go.h0 - 80) < 0.01 && go.lock && go.note && go.note.hrs === 80, "5 the crossing: the save names the proving ground, 80 hours on (" + go.hour + "), locked, the note says 80");
ok(/80 hours on the clock/.test(go.card) && /Thu 5 Nov, 05:0\d\./.test(go.card) && !/NaN|undefined/.test(go.card), "5 the card: " + go.card);
ok(go.days.length === 4 && go.days.map(d => d.D).join() === "1,2,3,4" && go.days.every(d => d.in && d.prev === d.D - 1) && go.mon.length === 1, "5 four days ticked on the way, one Monday settled before leaving");
ok(same(go.b, ctl.b), "5 the books as after the same days at home" + (same(go.b, ctl.b) ? "" : " (" + JSON.stringify(go.b) + " against " + JSON.stringify(ctl.b) + ")"));
ok(go.svWages.length === 1 && go.svWages[0] === ctl.b.wages[0] && go.svRe.length === 1 && go.svCash === go.cash, "5 and they are in the save that crosses (wages $" + go.svWages[0] + ", the statement " + go.svRe[0] + ")");
if (STILLS) { await sleep(1300); await shot("01_the_card_80h"); }
ok(errors.length === 0, "5 no page error" + errs());

// 6: out
errors.length = 0;
const in6 = await arrive();
ok(in6, "6 the next page goes into play by itself");
await sleep(3400);
const a6 = await J(`({ rg: RG.id, said: window.__tsaw, cash: GS.cash, b: ${BOOKS}, n: TLX.systems.length })`);
console.log("6", JSON.stringify(a6));
ok(a6.rg === "proving" && a6.n === made.n, "6 it is the proving ground, every script loaded (" + a6.n + " of " + made.n + ")");
ok(a6.b.h >= 101 && a6.b.h < 101.2 && a6.b.day === "Thu 5 Nov", "6 the clock is 80 hours on (" + a6.b.h.toFixed(3) + ", " + a6.b.day + ")");
const line = a6.said.find(t => /on the crossing/.test(t)) || "";
ok(/^The landing: Thu 5 Nov, 05:0\d\. 80 hours on the crossing\./.test(line), "6 the arrival line: " + (line || "(none; said: " + a6.said.join(" | ") + ")"));
ok(same(a6.b, ctl.b) && a6.cash === go.svCash, "6 nothing is settled again on arrival: one statement each, the same cash ($" + a6.cash + ")" + (same(a6.b, ctl.b) ? "" : " (" + JSON.stringify(a6.b) + ")"));
ok(errors.length === 0, "6 no page error on arrival" + errs());
if (STILLS) await shot("02_landed_thursday");

// 7: back at the row's own 6 hours
errors.length = 0;
await ev(SETUP);
await raw("window.__old = true; true");
const back = await J(`(() => { const hrs = crossHours("proving", "nordkinn"), h0 = GS.hour; const r = travel("nordkinn", "mod"); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")); return { hrs, r, d: sv.hour - h0, region: sv.x.region, mon: window.__mon.length, days: window.__days.length }; })()`);
ok(back.hrs === 6 && back.r === true && back.region === "nordkinn" && Math.abs(back.d - 6) < 0.01 && back.mon === 0 && back.days === 0, "7 the way back is the row's six hours again: no midnight, no hook (" + JSON.stringify(back) + ")");
const in7 = await arrive();
ok(in7, "7 home loads by itself");
await sleep(3400);
const fp = await J(FP);
if (!fpOk(fp)) console.log("  got", JSON.stringify(fp));
ok(fpOk(fp) && fp.rg === "nordkinn", "7 home: the Nordkinn's fingerprint");
const a7 = await J(`({ b: ${BOOKS}, n: TLX.systems.length, on: TLX.systems.filter(d => d.on).length })`);
console.log("7", JSON.stringify(a7));
ok(a7.n === made.n && a7.on === a7.n, "7 every system runs again (" + a7.on + " of " + a7.n + ")");
ok(same(a7.b, ctl.b) && a7.b.h >= 107 && a7.b.h < 107.3 && a7.b.day === "Thu 5 Nov", "7 the books came home as they were, the clock six hours on (" + a7.b.h.toFixed(2) + ")" + (same(a7.b, ctl.b) ? "" : " (" + JSON.stringify(a7.b) + ")"));
ok(errors.length === 0, "7 no page error" + errs());

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
