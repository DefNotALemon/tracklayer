// Expansion 16.2d3b1: the lamp's clock over a long absence. The lights are the Nordkinn's: abroad their clock stands,
// and the first frame at home walks the hours of the trip. It walked 14 days at most (LIGHTS.skipH), so a month away
// burned and paid a fortnight; it took the sun of the day you came home for every day of the trip; and it told every
// dry tank, drum and round of the trip at once. Now it walks the whole trip (120 days at most) by each day's own sun,
// tells it in ONE note, and the Monday statement that covers the trip says how many days it is for.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_awaylamp.mjs
//  1 the saves: Slettnes with a full tank, bare (nobody hired) and kept (a keeper and an oil driver on the standing order)
//  2 kept, 30 days lived at home (the lamp's clock stepped six hours at a time): the control
//  3 kept, 30 days in one jump with the old 14-day cap: the measurement of before
//  4 kept, 30 days in one jump, the build: the control's numbers, one note, the statement says 30 days
//  5 bare: the tank's worth burned, dark now, the note says so
//  6 a 400-day jump counts 120 days and is quick; a damaged clock
//  7 a real trip: the save booted in the proving ground, 30 days there, home again
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS;
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; Math.random = () => 0.5;
  window.__mon = []; const m0 = TLX.monday; TLX.monday = w => { window.__mon.push({ d: w && w.label, h: GS.hour }); return m0.call(TLX, w); };
  window.__notes = []; const n0 = TABLET.notify; TABLET.notify = function (n) { try { window.__notes.push(String(n && n.app) + " | " + String(n && n.title) + " :: " + String(n && n.body)); } catch (e) { } return n0.apply(TABLET, arguments); }; return true; })()`;
const LAMP = `(() => { const li = TLX.state("lights"), r = li.lamps.slettnes, d = li.drv || {};
  return { rg: RG.id, h: GS.hour, hT: li.hT, cash: Math.round(GS.cash), lit: +r.lit.toFixed(1), need: +r.need.toFixed(1), oil: +r.oil.toFixed(1), store: Math.round(r.store), q: r.q, on: !!r.on, drv: d.st || "",
    notes: (window.__notes || []).filter(n => /^lights \\|/.test(n)), long: TLX.lights.long(), last: li.last, log: TABLET.log.map(n => n.title + " :: " + n.body) }; })()`;
const DAYS = 30, HRS = DAYS * 24, DRUM = 45, STIP = 12;
async function fresh(save, rg) {
  for (let k = 0; k < 2; k++) {
    await ev("SLOT.lock = true; true"); await reload(save); await ev(SETUP); await sleep(1200);
    const b = await J(`({ rg: RG.id, h: GS.hour })`); if (b.rg === rg && Math.abs(b.h - save.hour) < 0.6) return true;
    console.log("  planted save not taken (" + JSON.stringify(b) + "): once more");
  }
  ok(false, "the planted save loads in " + rg); return false;
}
// the lamp's clock moved on: in strides (lived at home) or in one jump (the return from a trip)
const lived = (hrs, stride) => J(`(() => { window.__notes.length = 0; for (let t = 0; t < ${hrs}; t += ${stride}) { GS.hour += ${stride}; TLX.lights.step(); } return ${LAMP}; })()`);
const jump = (hrs, cap) => J(`(() => { ${cap ? `TLX.lights.LIGHTS.skipH = ${cap};` : ""} window.__notes.length = 0; const t0 = performance.now(); GS.hour += ${hrs}; TLX.lights.step(); const ms = performance.now() - t0; const o = ${LAMP}; o.ms = Math.round(ms); return o; })()`);
const near = (a, b, rel, abs) => Math.abs(a - b) <= Math.max(abs || 0, Math.abs(b) * rel);
const bad = s => /NaN|undefined|Infinity|\[object/.test(s);

await boot();
await ev("tutSkip(); true"); await sleep(1500);

// 1: the saves
const made = await J(`(() => { TUT.stage = 99; GS.cash = 90000; GS.apps.realestate = true; TLX.setOn("police", false); TLX.setOn("traffic", false); TLX.setOn("shiplog", false); /* 6.3c2a: the stipend alone is counted here */ WX.at = () => 0; GS.storm = 0;
  const b = TLX.prop.buy("slettnes"); TLX.lights.step(); GS.hour += 0.05; TLX.lights.step(); const lr = TLX.lights.rec("slettnes"); lr.oil = 180; lr.on = true; lr.low = false; lr.store = 0;
  TLX.lights.monday({ label: "plant" }); lr.lit = 0; lr.need = 0;   /* the lamp's last Monday at home is today */
  TLX.state("lights").last = []; GS.cash = 30000; save();
  return { own: TLX.prop.owns("slettnes"), cap: TLX.lights.LIGHTS.skipH, quiet: TLX.lights.LIGHTS.quietH, day: CAL.now().label, h: GS.hour, mT: TLX.state("lights").mT, noon0: +TLX.lights.sunAt(Math.floor(GS.hour / 24) * 24 + 12).toFixed(1), noon30: +TLX.lights.sunAt(Math.floor(GS.hour / 24) * 24 + 12 + ${HRS}).toFixed(1), now: +sunEl(12).toFixed(1) }; })()`);
console.log("1", JSON.stringify(made));
const bare = JSON.parse(await stored());
const hired = await J(`(() => { TLX.staff.tick(); const mk = (place, role, wage) => { const a = TLX.staff.post({ id: place, role }); Object.assign(a, { xp: 8, xpReal: 8, wage }); a.tr = Object.assign(a.tr || {}, { honest: true, temper: 0, work: 1 }); return TLX.staff.hire(a.id); };
  const k = mk("lt:slettnes", "keeper", 70), d = mk("oil:quay", "oildriver", 90); GS.cash = 30000; save();
  return { k: !!k, d: !!d, kw: TLX.lights.keeperWork("slettnes"), dw: TLX.lights.driverWork(), so: TLX.lights.drv().so, crew: TLX.state("staff").crew.length }; })()`);
console.log("1 hired", JSON.stringify(hired));
const kept = JSON.parse(await stored());
ok(made.own && made.cap === 24 * 120 && made.quiet === 36 && hired.k && hired.d && hired.kw > 0 && hired.dw > 0 && hired.so && hired.crew === 2, "1 the saves: Slettnes with a full tank on " + made.day + ", bare and kept (a keeper and an oil driver, the standing order on); the clock's cap is 120 days, a catch-up over 36 hours is told once");
ok(Math.abs(made.noon0 - made.now) < 0.3 && made.noon30 < made.noon0 - 3, "1 the lamp's sun is the game's at today's noon (" + made.noon0 + " against " + made.now + " degrees) and is the date's own a month on (" + made.noon30 + ")");

// 2: the control
let H = null, OLD = null, B = null;
errors.length = 0;
if (await fresh(kept, "nordkinn")) {
  H = await lived(HRS, 6);
  console.log("2 lived at home", JSON.stringify({ lit: H.lit, need: H.need, oil: H.oil, store: H.store, q: H.q, on: H.on, drums: (30000 - H.cash) / DRUM, notes: H.notes.length }));
  ok(H.lit > 400 && H.on && H.need < HRS - 10 && H.need > HRS * 0.6, "2 the control, " + DAYS + " days lived at home six hours at a time: the kept lamp burned " + H.lit + " of " + H.need + " dark hours (the sun still clears the fell at the start of the month), " + (30000 - H.cash) / DRUM + " drums ordered on the account, " + H.notes.length + " notes told along the way");
}
// 3: before
if (await fresh(kept, "nordkinn")) {
  OLD = await jump(HRS, 24 * 14);
  console.log("3 old cap", JSON.stringify({ lit: OLD.lit, need: OLD.need, drums: (30000 - OLD.cash) / DRUM, long: OLD.long }));
  ok(H && OLD.need < H.need * 0.6 && OLD.lit < H.lit * 0.6, "3 before (the 14-day cap put back): the same month in one jump burned " + OLD.lit + " of " + OLD.need + " dark hours: $" + Math.round(OLD.lit * STIP) + " of stipend against $" + Math.round(H.lit * STIP) + " for staying at home");
}
// 4: the build
if (await fresh(kept, "nordkinn")) {
  B = await jump(HRS);
  console.log("4 build", JSON.stringify({ lit: B.lit, need: B.need, oil: B.oil, store: B.store, q: B.q, on: B.on, drums: (30000 - B.cash) / DRUM, ms: B.ms, long: B.long, notes: B.notes }));
  ok(H && near(B.need, H.need, 0.005, 1) && near(B.lit, H.lit, 0.01, 2), "4 the build: the month in one jump is the month lived: " + B.lit + " of " + B.need + " dark hours (at home " + H.lit + " of " + H.need + ")");
  ok(H && Math.abs((30000 - B.cash) - (30000 - H.cash)) <= DRUM && B.on === H.on && near(B.oil + B.store + B.q * 60, H.oil + H.store + H.q * 60, 0, 61), "4 the same oil bought and burned: " + (30000 - B.cash) / DRUM + " drums on the account (" + (30000 - H.cash) / DRUM + " at home), " + Math.round(B.oil + B.store + B.q * 60) + " L in hand (" + Math.round(H.oil + H.store + H.q * 60) + ")");
  ok(Math.abs(B.hT - B.h) < 0.01, "4 the lamp's clock is at the hour");
  const n = B.notes[0] || "";
  ok(B.notes.length === 1 && /Kystverket · the last 30 days ::/.test(n) && /Slettnes[^.]* burned \d+ of \d+ dark hours/.test(n) && /ordered \d+ drums on your account \(\$[\d,]+\) and hauled \d+ drums out/.test(n) && /Stipend waiting for Monday: \$[\d,]+\./.test(n) && !bad(n), "4 it is told in one note: " + (n || "(none)") + (B.notes.length !== 1 ? " [" + B.notes.length + " notes]" : ""));
  ok(B.long && B.long.days === DAYS && B.long.notes >= 5 && H && H.notes.length >= 5 && Math.abs(B.long.due - B.lit * STIP) <= 2 /* lit is read to a tenth of an hour */ && B.long.ord === (30000 - B.cash) / DRUM, "4 the " + (B.long && B.long.notes) + " notes of the month are not told one by one (at home they came over the month: " + (H && H.notes.length) + "); the note's sums are the books' ($" + (B.long && B.long.due) + " waiting, " + (B.long && B.long.ord) + " drums)");
  // the Monday that pays the trip
  const M = await J(`(() => { const li = TLX.state("lights"), c0 = GS.cash; TLX.lights.monday({ label: "Mon home" }); const a = Object.assign({}, li.last[0]), pay = Math.round(GS.cash - c0); TLX.lights.monday({ label: "Mon again" }); return { pay, a, b: Object.assign({}, li.last[0]), lit: TLX.lights.rec("slettnes").lit }; })()`);
  console.log("4 monday", JSON.stringify(M));
  ok(Math.abs(M.pay - B.lit * STIP) <= 2 && M.a.days === DAYS && M.a.pay === M.pay && M.lit === 0, "4 the first Monday home pays the whole trip, $" + M.pay + ", and its statement is for " + M.a.days + " days");
  ok(M.b.pay === 0 && M.b.days === undefined, "4 a statement for a week or less carries no day count");
  await ev(`(() => { FOOT.on = true; TABLET.toggle(true, "lights"); return true; })()`); await sleep(700);
  const txt = await ev(`$("tabS").textContent.replace(/\\s+/g, " ")`);
  ok(/Mon home\s*Stipend \+\$[\d,]+ · \d+ of \d+ dark hours lit · 30 days/.test(txt) && !bad(txt), "4 the Lights app's statement row says so: " + ((txt.match(/Mon home.{0,70}/) || [""])[0]));
  if (!NOSTILLS) { await ev(`(() => { document.getElementById("toasts").style.visibility = "hidden"; const l = [...$("tabS").querySelectorAll(".tsml2")].pop(); if (l) l.scrollIntoView({ block: "center" }); return true; })()`); await sleep(400); await shot("01_statement_30_days"); }
  await ev(`(() => { TABLET.toggle(false); FOOT.on = false; return true; })()`);
  ok(errors.length === 0, "2-4 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}

// 5: nobody hired
errors.length = 0;
if (await fresh(bare, "nordkinn")) {
  const C = await lived(HRS, 6);
  if (await fresh(bare, "nordkinn")) {
    const D = await jump(HRS), n = D.notes[0] || "";
    console.log("5 bare", JSON.stringify({ home: { lit: C.lit, need: C.need, on: C.on, notes: C.notes.length }, jump: { lit: D.lit, need: D.need, on: D.on, cash: D.cash, long: D.long, notes: D.notes } }));
    ok(near(D.lit, C.lit, 0.01, 1) && near(D.need, C.need, 0.005, 1) && near(D.lit, 72, 0, 1.5) && !D.on && !C.on && D.cash === 30000, "5 a lamp nobody keeps: the tank's 72 hours burned and no more, at home and in one jump (" + D.lit + " of " + D.need + " dark hours), nothing bought");
    ok(D.notes.length === 1 && /Slettnes[^.]* burned 72 of \d+ dark hours, ran dry once and is dark now\./.test(n) && !/ordered|hauled/.test(n) && !bad(n), "5 the one note says it ran dry and is dark: " + (n || "(none)"));
  }
}

// 6: the cap, the cost, a damaged clock
if (await fresh(kept, "nordkinn")) {
  const E = await jump(400 * 24);
  console.log("6 400 days", JSON.stringify({ ms: E.ms, long: E.long, need: E.need, lit: E.lit, cash: E.cash }));
  ok(E.long && E.long.days === 120 && E.need <= 120 * 24 + 1 && E.need > 0 && Math.abs(E.hT - E.h) < 0.01, "6 a jump of 400 days counts as 120 (" + E.need + " dark hours of 2880 at most)");
  ok(E.ms < 1500, "6 and is walked in " + E.ms + " ms (11,520 quarter hours, the keeper and the driver with them)");
  const junk = await J(`(() => { const li = TLX.state("lights"), out = []; for (const v of [NaN, "x", null, undefined, 1e12, -1e12]) { li.hT = v; let e = ""; try { TLX.lights.step(); } catch (x) { e = String(x); } out.push([String(v), e, isFinite(li.hT) && Math.abs(li.hT - GS.hour) < 0.01]); }
    li.mT = "x"; TLX.lights.monday({ label: "junk" }); const a = li.last[0].days; li.mT = 1e12; TLX.lights.monday({ label: "junk2" }); return { out, a, b: li.last[0].days, mT: li.mT === GS.hour }; })()`);
  console.log("6 junk", JSON.stringify(junk));
  ok(junk.out.every(q => !q[1] && q[2]) && junk.a === undefined && junk.b === undefined && junk.mT, "6 a damaged clock (NaN, text, null, nothing, 1e12, -1e12) never throws and ends at the hour; a damaged Monday mark writes a plain statement");
  ok(errors.length === 0, "5-6 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}

// 7: a real trip
errors.length = 0;
const away = JSON.parse(JSON.stringify(kept)); away.x.region = "proving";
if (await fresh(away, "proving")) {
  const s0 = await ev(`JSON.stringify(TLX.dump().sys.lights)`);
  const A = await J(`(() => { const d = clockOn(${HRS}); GS.warmth = 100; return { d, mon: window.__mon.length, h: GS.hour, same: JSON.stringify(TLX.dump().sys.lights) === ${JSON.stringify(s0)}, on: TLX.here("lights"), notes: window.__notes.filter(n => /^lights/.test(n)).length, cash: Math.round(GS.cash) }; })()`);
  console.log("7 abroad", JSON.stringify(A));
  ok(A.d === DAYS && A.mon >= 4 && A.same && !A.on && A.notes === 0 && errors.length === 0, "7 " + DAYS + " days in the proving ground (" + A.mon + " Mondays): the lamp's state does not move there and nothing is told of it");
  await sleep(2200);
  await ev("SLOT.lock = false; save(); true"); await sleep(300);
  const back = JSON.parse(await stored()); back.x.region = "nordkinn";
  const cashOut = back.cash;
  if (await fresh(back, "nordkinn")) {
    await ev("GS.hour += 0.03; true"); await sleep(3000);
    const R = await J(LAMP), n = R.log.find(q => /the last \d+ days ::/.test(q)) || "";
    console.log("7 home", JSON.stringify({ lit: R.lit, need: R.need, oil: R.oil, store: R.store, q: R.q, on: R.on, spent: cashOut - R.cash, long: R.long, note: n }));
    ok(R.rg === "nordkinn" && R.long && R.long.days === DAYS && Math.abs(R.hT - R.h) < 0.2 && errors.length === 0, "7 home again: the lamp's clock walked the " + DAYS + " days on the first frames, no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
    ok(B && near(R.need, B.need, 0.01, 2) && R.lit >= B.lit * 0.85 && R.lit <= R.need + 0.5, "7 the trip's dark hours are the month's (" + R.need + " against " + B.need + "), and the kept lamp burned " + R.lit + " of them (" + B.lit + " in still weather: this run had the save's own weather if the clock ran before the test stilled it)");
    ok(/Kystverket · the last 30 days :: Slettnes/.test(n) && !bad(n) && R.log.filter(q => /is dark ::|ordered paraffin ::|reached /.test(q)).length === 0, "7 told once on the tablet, with none of the month's notes beside it: " + (n || "(none)"));
    ok(R.long.ord * DRUM === cashOut - R.cash, "7 the oil of the trip is paid on the return: " + R.long.ord + " drums, $" + (cashOut - R.cash) + " off the account");
  }
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
