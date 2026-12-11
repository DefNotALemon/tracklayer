// Slice 6.3c2a (G4): passing ships (tlx-lights.js v12, option `shiplog`). Ships pass each headland on a timetable of
// their own; one that passes a light of yours in the dark logs it as she finds it: lit (a little on Monday), dim
// behind a sooted lens (nothing), dark (a complaint and money withheld); thick weather doubles both.
// Asserts, exit 1 on a failure.
//  A. the option is listed and on; the timetable is the same every time it is asked, 0-4 ships a day inside the day
//     and in order, about perDay on average at each light; a light just bought: no ship yet, the card names the next.
//  B. a lit lamp: every ship that passed in the dark over two days is logged lit, none that passed by daylight, $5
//     each at Finnkirka; the log is newest first and six long; one jump of the clock logs the same as small steps;
//     a light that is not yours logs nothing.
//  C. a dark lamp: the first ship brings ONE note (her name, the hour, the money), the second none; relit and out
//     again, a new note; the card's chip, words and log rows. A still.
//  D. a sooted lens: logged dim, nothing earned; with lens polishing off the same lens is logged lit.
//  E. thick weather: a lit pass and a dark pass both count double, and the log and the note say so.
//  F. Monday: the week's ships are paid with the stipend, on the statement and in the app; the count starts over; a
//     week of complaints never takes the statement under zero.
//  G. a long absence: the ships are in the one note, none of their own; the waiting stipend counts them.
//  H. the option off: nothing logged, nothing said, Monday pays the stipend alone; on again and they are back.
//  I. the week's count and the log survive a reload; a save from before this slice, and one with a broken log, load.
import { boot, reload, ev, sleep, shot, done, park } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const L = "finnkirka";
const Lr = () => J(`TLX.lights.rec("${L}")`);
const full = `TLX.lights.rec("${L}").oil = 80; TLX.lights.rec("${L}").soot = 0`;   // a full tank and a clear lens
const kit = () => ev(`(() => {
  window.__exp = (id, a, b) => { const o = []; for (let D = Math.floor(a / 24); D <= Math.floor(b / 24); D++) for (const p of TLX.lights.passes(id, D)) if (p.h > a && p.h <= b) o.push({ h: p.h, name: p.name, kind: p.kind, dark: TLX.lights.dark(p.h) }); return o; };
  window.__run = (hours, pin) => { const s = TLX.state("lights"); TLX.lights.step(); const a = s.hT; for (let t = 0; t < hours - 1e-9; t += 0.25) { GS.hour += 0.25; if (pin) pin(); TLX.lights.step(); } return { a, b: s.hT, exp: window.__exp("${L}", a, s.hT) }; };
  window.__n = []; if (!window.__no) { window.__no = TABLET.notify.bind(TABLET); TABLET.notify = n => { window.__n.push(n.title + " | " + n.body); return window.__no(n); }; }
  window.__warm = window.__warm || setInterval(() => { GS.warmth = 100; }, 300);
  if (!window.__mon) { window.__mon = TLX.monday; TLX.monday = () => { }; }   /* the clock crosses Mondays: the books are run by hand here */
  return true; })()`);
// the clock on by `hours` in quarter hours; pin = a statement run before each step. Returns what should have passed.
const run = (hours, pin = "") => J(`window.__run(${hours}, () => { ${pin} })`);
// the clock set (nothing stepped over) to just before the next ship that passes in the dark; returns her
const before = () => J(`(() => { const s = TLX.state("lights"); TLX.lights.step(); const p = TLX.lights.nextShip("${L}", s.hT + 0.5); GS.hour = p.h - 0.3; s.hT = GS.hour; return { h: p.h, name: p.name, kind: p.kind, at: fmtTime(p.h) }; })()`);
const set = o => ev(`(() => { Object.assign(TLX.lights.rec("${L}"), ${JSON.stringify(o)}); TLX.state("lights").hT = GS.hour; return true; })()`);
const zero = { sOk: 0, sDim: 0, sDark: 0, sPay: 0, sTold: false, lit: 0, need: 0, dim: 0 };
const notesOff = () => ev(`window.__n = []; true`);
const notes = () => J(`window.__n`);
const page = () => ev(`$("tabV").textContent`);
const app = async () => { await ev(`TABLET.toggle(false); TABLET.toggle(true, "lights"); TABLET.render(); true`); await sleep(400); return page(); };
const goAway = () => ev(`(() => { if (INT.on) intGoOut(); crashCancel(); FOOT.on = true; FOOT.x = depot.x + 600; FOOT.z = depot.z + 700; FOOT.y = surf(FOOT.x, FOOT.z); INT.cd = 0; return true; })()`);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

await boot();
await ev(`tutSkip(); crashCancel(); WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.cash = 30000; GS.apps.realestate = 1; TLX.state("staff").apps = []; TLX.state("staff").next = 1e9; true`);
await sleep(1200); await park(); await goAway(); await kit();

// ---- A: the option, the timetable, a light just bought
const a0 = await J(`({ opt: TLX.options.find(o => o.id === "shiplog") || null, on: TLX.on("shiplog"), S: TLX.lights.SHIPS })`);
ok(a0.opt && a0.opt.name === "Passing ships" && /Off = no ships' logs/.test(a0.opt.hint) && a0.on === true, "A: Settings > Options lists \"Passing ships\", on by default");
const tt = await J(`(() => { const o = {}; for (const id of ["slettnes", "finnkirka", "kinnarodden"]) { let n = 0, bad = 0, max = 0, min = 9, same = true; const names = new Set();
  for (let D = 0; D < 300; D++) { const a = TLX.lights.passes(id, D), b = TLX.lights.passes(id, D); if (a !== b && JSON.stringify(a) !== JSON.stringify(b)) same = false; n += a.length; max = Math.max(max, a.length); min = Math.min(min, a.length);
    a.forEach((p, i) => { names.add(p.name); if (!(p.h >= D * 24 && p.h < D * 24 + 24) || (i && p.h < a[i - 1].h) || !TLX.lights.SHIPS.fleet.some(f => f[0] === p.name && f[1] === p.kind)) bad++; }); }
  o[id] = { mean: n / 300, bad, max, min, same, names: names.size }; } return o; })()`);
for (const id of ["slettnes", "finnkirka", "kinnarodden"]) { const q = tt[id], want = a0.S.perDay[id];
  ok(q.same && q.bad === 0 && q.min >= 0 && q.max <= 4 && Math.abs(q.mean - want) < 0.25 && q.names >= 10, `A: ${id}: ${q.mean.toFixed(2)} ships a day over 300 days (wanted about ${want}), ${q.min}-${q.max} in a day, in order, ${q.names} of the fleet's names`); }
ok(tt.slettnes.mean > tt.kinnarodden.mean && tt.kinnarodden.mean > tt.finnkirka.mean, "A: Slettnes sees the most ships, Finnkirka the fewest");
const diff = await J(`JSON.stringify(TLX.lights.passes("slettnes", 3)) !== JSON.stringify(TLX.lights.passes("kinnarodden", 3)) || JSON.stringify(TLX.lights.passes("slettnes", 4)) !== JSON.stringify(TLX.lights.passes("kinnarodden", 4))`);
ok(diff, "A: each light has its own timetable");
await ev(`TLX.prop.buy("${L}"); TLX.lights.step(); true`); await sleep(600); await set(zero);
let r = await Lr();
const nx0 = await J(`(() => { const p = TLX.lights.nextShip("${L}"); return p && { name: p.name, at: fmtTime(p.h), dark: TLX.lights.dark(p.h), ahead: p.h - GS.hour }; })()`);
let txt = await app();
ok(r.sOk === 0 && r.sDark === 0 && r.sPay === 0 && /Ships this week: none has passed in the dark yet\./.test(txt) && !/Ships' logs/.test(txt), "A: the light just bought: no ship has logged it yet, and the card says so");
ok(nx0 && nx0.dark && nx0.ahead > 0 && new RegExp(`Next: ${esc(nx0.name)}, about ${nx0.at}`).test(txt), `A: the card names the next ship due in the dark: ${nx0 && nx0.name}, about ${nx0 && nx0.at}`);
ok(/Ships pass each headland on their own timetable/.test(txt) && /Lit: \$5 at Finnkirka on Monday's statement; dim behind a sooted lens: nothing; dark: a complaint to Kystverket and \$12 at Finnkirka withheld\./.test(txt) && /both count double/.test(txt), "A: the app says how it works, with this light's own money ($5 lit, $12 dark)");
const w = await J(`[TLX.lights.shipWorth("slettnes", "lit"), TLX.lights.shipWorth("slettnes", "dark"), TLX.lights.shipWorth("slettnes", "dim"), TLX.lights.shipWorth("slettnes", "lit", true), TLX.lights.shipWorth("kinnarodden", "dark", true)]`);
ok(w[0] === 9 && w[1] === -24 && w[2] === 0 && w[3] === 18 && w[4] === -28, `A: at Slettnes a lit pass is $${w[0]}, a dark one $${w[1]}, a dim one $${w[2]}; thick weather doubles (${w[3]}, Kinnarodden dark ${w[4]})`);
await ev(`TABLET.toggle(false); true`);

// ---- B: a lit lamp (the sun held at the equinox for the first part: half of every day is daylight)
await set(Object.assign({ oil: 80, on: true, soot: 0, low: false }, zero)); await ev(`TLX.state("lights").ships = []; window.__dec = CAL.dec; CAL.dec = () => 0; true`); await notesOff();
let q = await run(240, full); r = await Lr();
let dk = q.exp.filter(p => p.dark), day = q.exp.filter(p => !p.dark);
ok(dk.length >= 2 && r.sOk === dk.length && r.sDim === 0 && r.sDark === 0, `B: ten days lit at the equinox: ${q.exp.length} ships passed, ${dk.length} in the dark, ${day.length} by daylight; ${r.sOk} logged the light lit`);
ok(day.length >= 2, `B: (${day.length} ships passed by daylight in the window: they are what the count leaves out)`);
await ev(`CAL.dec = () => 0.4; true`); await set(Object.assign({ oil: 80, on: true }, zero));
const mid = await run(96, full); const rm = await Lr(); const nxm = await J(`TLX.lights.nextShip("${L}")`);
ok(mid.exp.length >= 2 && mid.exp.every(p => !p.dark) && rm.sOk === 0 && rm.sPay === 0 && rm.lit === 0 && nxm === null, `B: under the midnight sun ${mid.exp.length} ships pass in four days and none logs the light; no next ship is named`);
await ev(`CAL.dec = window.__dec; true`); await set(Object.assign({ oil: 80, on: true, soot: 0, sOk: r.sOk, sPay: r.sPay }, { lit: 0, need: 0, dim: 0 })); r = await Lr();
ok(r.sPay === dk.length * 5, `B: $5 each at Finnkirka: $${r.sPay} on the week so far`);
let log = await J(`TLX.state("lights").ships`);
const last = dk.slice(-6).reverse();
ok(log.length === Math.min(6, dk.length) && log.every((e, i) => e.n === last[i].name && e.k === last[i].kind && Math.abs(e.h - last[i].h) < 0.011 && e.st === "lit" && e.pay === 5 && e.w === 0 && e.l === L), `B: the log holds the last ${log.length}, newest first: ${log.map(e => e.n).join(", ")}`);
ok(!(await notes()).some(n => /ship/i.test(n)), "B: a lit light: no note about ships");
txt = await app();
ok(new RegExp(`Ships this week: ${dk.length} logged it lit \\(\\+\\$${dk.length * 5} on Monday\\)\\.`).test(txt) && /Ships' logs/.test(txt) && new RegExp(`${esc(log[0].n)} \\(${log[0].k}\\) passed Finnkirka · logged the light lit · \\+\\$5`).test(txt) && !/SHIPS COMPLAINED/.test(txt), `B: the card: "${dk.length} logged it lit (+$${dk.length * 5} on Monday)", and the log's rows`);
await sleep(300); await shot("x6s_b_card");
await ev(`TABLET.toggle(false); true`);
await set(Object.assign({ oil: 80, on: true }, zero));
const jump = await J(`(() => { const s = TLX.state("lights"); TLX.lights.rec("${L}").oil = 80; const a = s.hT; GS.hour += 30; TLX.lights.step(); return { exp: window.__exp("${L}", a, s.hT).filter(p => p.dark).length, got: TLX.lights.rec("${L}").sOk, pay: TLX.lights.rec("${L}").sPay }; })()`);
ok(jump.got === jump.exp && jump.pay === jump.exp * 5, `B: one 30 hour jump of the clock logs ship by ship too (${jump.got} of ${jump.exp})`);
const others = await J(`({ lamps: Object.keys(TLX.state("lights").lamps), l: TLX.state("lights").ships.map(e => e.l) })`);
ok(others.lamps.length === 1 && others.l.every(e => e === L), "B: lights that are not yours log nothing");

// ---- C: a dark lamp
await set(Object.assign({ oil: 0, on: false }, zero)); await notesOff();
let p1 = await before(); q = await run(0.75); r = await Lr(); let nn = (await notes()).filter(n => /a ship found the light dark/.test(n));
ok(r.sDark === 1 && r.sOk === 0 && r.sPay === -12, `C: ${p1.name} passes the dark light at ${p1.at}: one complaint, -$12`);
ok(nn.length === 1 && nn[0].includes(`Finnkirka lykt: a ship found the light dark | ${p1.name}, a ${p1.kind}, passed Finnkirka at ${p1.at} and found the light dark.`) && /\$12 comes off Monday's statement/.test(nn[0]) && /until the lamp burns again/.test(nn[0]), "C: one note: " + nn.join(" || "));
let p2 = await before(); await run(0.75); r = await Lr(); nn = (await notes()).filter(n => /a ship found the light dark/.test(n));
ok(r.sDark === 2 && r.sPay === -24 && nn.length === 1, `C: ${p2.name} finds it dark too: -$24 now, and no second note in the same dark spell`);
txt = await app();
ok(/SHIPS COMPLAINED/.test(txt) && /Ships this week: 2 found it dark \(-\$24 on Monday\)\./.test(txt) && new RegExp(`${esc(p2.name)} \\(${p2.kind}\\) passed Finnkirka · found it dark and complained · -\\$12`).test(txt), "C: the card: SHIPS COMPLAINED, \"2 found it dark (-$24 on Monday)\", the log's row");
await sleep(300); await shot("x6s_c_dark");
await ev(`TABLET.toggle(false); true`);
await set({ oil: 80, on: true }); let p3 = await before(); await run(0.75, full); r = await Lr();
ok(r.sOk === 1 && r.sDark === 2 && r.sPay === -19 && r.sTold === false, `C: relit: ${p3.name} logs it lit (+$5: -$19 on the week)`);
await set({ oil: 0, on: false }); let p4 = await before(); await run(0.75); nn = (await notes()).filter(n => /a ship found the light dark/.test(n));
ok(nn.length === 2 && nn[1].includes(p4.name), "C: out again: the next ship's complaint is a new note");

// ---- D: a sooted lens
await set(Object.assign({ oil: 80, on: true, soot: 60 }, zero)); await notesOff();
await before(); await run(0.75, full + `; TLX.lights.rec("${L}").soot = 60`); r = await Lr(); log = await J(`TLX.state("lights").ships`);
ok(r.sDim === 1 && r.sOk === 0 && r.sDark === 0 && r.sPay === 0 && log[0].st === "dim" && log[0].pay === 0, "D: a lens 60% sooted: the ship logs the light dim, and it earns nothing");
txt = await app();
ok(/Ships this week: 1 logged it dim \(\+\$0 on Monday\)\./.test(txt) && /logged it dim: a sooted lens/.test(txt) && !(await notes()).some(n => /ship found/.test(n)), "D: the card and the log say dim; no complaint");
await ev(`TABLET.toggle(false); TLX.setOn("lenspolish", false); true`);
await before(); await run(0.75, full); r = await Lr();
ok(r.sOk === 1 && r.sDim === 1 && r.sPay === 5, "D: with lens polishing off the same lens is logged lit");
await ev(`TLX.setOn("lenspolish", true); true`);

// ---- E: thick weather
await set(Object.assign({ oil: 80, on: true, soot: 0 }, zero)); await notesOff();
await ev(`WX.at = () => 0.8; true`);
let p5 = await before(); await run(0.75, full); r = await Lr(); log = await J(`TLX.state("lights").ships`);
ok(r.sOk === 1 && r.sPay === 10 && log[0].w === 1 && log[0].pay === 10, `E: thick weather: ${p5.name} logs it lit and it counts double (+$10)`);
await set({ oil: 0, on: false }); let p6 = await before(); await run(0.75); r = await Lr(); nn = (await notes()).filter(n => /a ship found the light dark/.test(n));
ok(r.sDark === 1 && r.sPay === 10 - 24 && nn.length === 1 && nn[0].includes(`passed Finnkirka at ${p6.at} in thick weather and found the light dark`) && /\$24 comes off/.test(nn[0]), "E: dark in thick weather: -$24, and the note says so");
txt = await app();
ok(new RegExp(`${esc(p6.name)} \\(${p6.kind}\\) passed Finnkirka in thick weather · found it dark and complained · -\\$24`).test(txt), "E: the log's row says thick weather");
await ev(`WX.at = () => 0; TABLET.toggle(false); true`);

// ---- F: Monday
await set({ oil: 80, on: true, soot: 0, lit: 100, need: 100, dim: 0, sOk: 7, sDim: 1, sDark: 2, sPay: 11 });
const pay = await J(`(() => { TLX.state("lights").last = []; TLX.state("lights").mT = GS.hour; const c = GS.cash; TLX.lights.monday({ label: "Mon 8 Dec" }); const q = TLX.lights.rec("${L}"); return { got: GS.cash - c, q: [q.sOk, q.sDim, q.sDark, q.sPay, q.lit], last: TLX.state("lights").last[0], log: TLX.state("lights").ships.length }; })()`);
ok(pay.got === 611 && pay.last.pay === 600 && pay.last.ships === 11 && JSON.stringify(pay.last.sn) === "[7,1,2]", `F: Monday pays the stipend and the ships' logs: $${pay.got} ($600 + $11), both on the statement`);
ok(pay.q.every(v => v === 0) && pay.log > 0, "F: the week's count starts over; the log's rows stay");
txt = await app();
ok(/Mon 8 Dec/.test(txt) && /Stipend \+\$600 · 100 of 100 dark hours lit · ships' logs \+\$11/.test(txt), "F: the statement in the app carries the ships' logs");
await set({ lit: 1, need: 1, dim: 0, sOk: 0, sDim: 0, sDark: 4, sPay: -48 });
const pay2 = await J(`(() => { const c = GS.cash; TLX.lights.monday({ label: "Mon 15 Dec" }); return { got: GS.cash - c, last: TLX.state("lights").last[0] }; })()`);
ok(pay2.got === 0 && pay2.last.pay === 6 && pay2.last.ships === -6, `F: four complaints against one lamp hour: the statement comes to $${pay2.got}, never under zero`);
await set(Object.assign({}, zero, { lit: 50, need: 50 }));
const pay3 = await J(`(() => { const c = GS.cash; TLX.lights.monday({ label: "Mon 22 Dec" }); return { got: GS.cash - c, last: TLX.state("lights").last[0] }; })()`);
ok(pay3.got === 300 && pay3.last.ships === undefined && pay3.last.sn === undefined, "F: a week no ship passed in: the stipend alone, no ships on the statement: " + JSON.stringify(pay3));
await sleep(8200); nn = await notes();
ok(nn.some(n => /Kystverket · week to Mon 8 Dec/.test(n) && /ships' logs \+\$11 \(7 logged it lit, 1 logged it dim, 2 found it dark\)/.test(n)), "F: Monday's note tells the ships: " + (nn.find(n => /Mon 8 Dec/.test(n)) || ""));
await ev(`TABLET.toggle(false); true`);

// ---- G: a long absence
await set(Object.assign({ oil: 80, on: true, soot: 0, low: false }, zero)); await notesOff();
const lg = await J(`(() => { const s = TLX.state("lights"); const a = s.hT; GS.hour += 60; TLX.lights.step(); const q = TLX.lights.rec("${L}"); return { exp: window.__exp("${L}", a, s.hT).filter(p => p.dark).length, ok: q.sOk, pay: q.sPay, paid: TLX.lights.paidH("${L}"), long: TLX.lights.long() }; })()`);
nn = await notes(); const ln = nn.filter(n => /Kystverket · the last/.test(n));
ok(lg.exp >= 1 && lg.ok === lg.exp && ln.length === 1 && new RegExp(`Ships that passed: ${lg.exp} logged it lit\\.`).test(ln[0]) && !nn.some(n => /ship found/.test(n)), `G: 60 hours away in one jump: ${lg.ok} ships logged, told in the one note: ` + ln.join(""));
ok(lg.long && lg.long.sh[L].lit === lg.exp && lg.long.due === Math.round(lg.paid * 6 + lg.pay) && new RegExp(`Stipend waiting for Monday: \\$${lg.long.due}\\.`).test(ln[0]), `G: the stipend waiting counts the ships' logs ($${lg.long && lg.long.due})`);

// ---- H: the option off
await set(Object.assign({ oil: 80, on: true }, zero)); await ev(`TLX.setOn("shiplog", false); true`); await notesOff();
q = await run(48, full); r = await Lr();
ok(q.exp.filter(p => p.dark).length >= 1 && r.sOk === 0 && r.sPay === 0 && r.lit > 10, `H: off: ${q.exp.filter(p => p.dark).length} ships pass in the dark and nothing is logged`);
await set({ oil: 0, on: false }); await before(); await run(0.75); r = await Lr();
ok(r.sDark === 0 && !(await notes()).some(n => /ship/i.test(n)), "H: off: a dark light brings no complaint");
txt = await app();
ok(!/ship/i.test(txt) && /stipend so far/.test(txt), "H: off: the Lights app does not speak of ships");
await ev(`TABLET.toggle(false); true`);
await set({ oil: 80, on: true, lit: 100, need: 100, dim: 0, sOk: 9, sPay: 45 });
const offPay = await J(`(() => { const c = GS.cash; TLX.lights.monday({ label: "Mon 29 Dec" }); return { got: GS.cash - c, last: TLX.state("lights").last[0], pay: TLX.lights.rec("${L}").sPay }; })()`);
ok(offPay.got === 600 && offPay.last.ships === undefined && offPay.pay === 0, "H: off: Monday pays the stipend alone, and a log from before is dropped unpaid");
await ev(`TLX.setOn("shiplog", true); true`);
await set(Object.assign({ oil: 80, on: true }, zero)); await before(); await run(0.75, full); r = await Lr();
ok(r.sOk === 1 && r.sPay === 5, "H: on again: the next ship logs the light");

// ---- I: a reload, an older save, a broken log
await set({ oil: 60, on: true, soot: 0, sOk: 3, sDim: 0, sDark: 1, sPay: 3, lit: 10, need: 10 });
log = await J(`TLX.state("lights").ships`);
await ev(`save(); true`);
const sv = await J(`JSON.parse(localStorage.getItem("tracklayer.save.v2"))`);
await ev(`SLOT.lock = true; true`); await reload(sv); await sleep(1200); await kit();
const rl = await J(`({ q: TLX.lights.rec("${L}"), log: TLX.state("lights").ships, on: TLX.on("shiplog") })`);
ok(rl.on && rl.q.sOk >= 3 && rl.q.sOk <= 4 && rl.q.sDark === 1 && rl.q.sPay >= 3 && log.length >= 1 && log.slice(0, 5).every(e => rl.log.some(x => x.n === e.n && x.h === e.h && x.st === e.st)), "I: after a reload the week's count and the log are as they were: " + JSON.stringify([rl.q.sOk, rl.q.sDim, rl.q.sDark, rl.q.sPay]));
const old = JSON.parse(JSON.stringify(sv));
for (const k of ["sOk", "sDim", "sDark", "sPay", "sTold"]) delete old.x.sys.lights.s.lamps[L][k]; delete old.x.sys.lights.s.ships; if (old.x.opt) delete old.x.opt.shiplog;
await ev(`SLOT.lock = true; true`); await reload(old); await sleep(1500); await kit();
const ol = await J(`(() => { const q = TLX.lights.rec("${L}"); let err = ""; try { TABLET.toggle(true, "lights"); TABLET.render(); } catch (e) { err = String(e); } return { own: TLX.lights.owns("${L}"), on: TLX.on("shiplog"), q: [q.sOk, q.sDim, q.sDark, q.sPay], log: TLX.state("lights").ships, err, txt: $("tabV").textContent }; })()`);
ok(ol.own && ol.on && ol.q[0] <= 1 && ol.q[1] === 0 && ol.q[2] === 0 && Array.isArray(ol.log) && ol.log.length <= 1 && !ol.err && /Ships this week:/.test(ol.txt), "I: a save from before this slice loads with an empty log and the option on: " + JSON.stringify(ol.q));
const bad = JSON.parse(JSON.stringify(sv));
bad.x.sys.lights.s.ships = [null, 5, { h: "x", l: L, n: "MS A", k: "coaster", st: "lit" }, { h: 40, l: "nowhere", n: "MS B", k: "coaster", st: "lit" }, { h: 41, l: L, n: "MS C", k: "coaster", st: "sunk" }, { h: 42, l: L, n: "MS Vargøy", k: "coaster", st: "dark", w: 0, pay: -12 }];
Object.assign(bad.x.sys.lights.s.lamps[L], { sOk: "many", sDim: -4, sDark: 2.7, sPay: "NaN" });
await ev(`SLOT.lock = true; true`); await reload(bad); await sleep(1500); await kit();
const bl = await J(`(() => { const q = TLX.lights.rec("${L}"); let err = ""; try { TABLET.toggle(true, "lights"); TABLET.render(); } catch (e) { err = String(e); } return { q: [q.sOk, q.sDim, q.sDark, q.sPay], log: TLX.state("lights").ships.filter(e => e.n === "MS Vargøy" && e.h === 42).length, names: TLX.state("lights").ships.map(e => e.n), err, txt: $("tabV").textContent }; })()`);
ok(!bl.err && bl.q[0] <= 1 && bl.q[1] === 0 && bl.q[2] === 2 && isFinite(bl.q[3]) && bl.log === 1 && !bl.names.some(n => /MS [ABC]$/.test(n)) && /found it dark and complained/.test(bl.txt), "I: a broken log loads: the bad rows are dropped, the good one kept, the counts made whole: " + JSON.stringify(bl.q));
await sleep(300); await shot("x6s_i_reload");
await done(fails ? 1 : 0);
