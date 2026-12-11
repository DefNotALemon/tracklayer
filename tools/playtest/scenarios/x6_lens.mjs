// Slice 6.3c1 (G4): the lens (tlx-lights.js v11, option `lenspolish`). A burning lamp soots its lens; past 40% Kystverket
// docks the stipend for the dim hours; you polish it at the foot of the stair / ladder, or a keeper does on the rounds.
// Asserts, exit 1 on a failure.
//  A. the option is listed and on; a light just bought has a clear lens, the card says so, the ladder offers nothing.
//  B. soot is 0.5 a lamp hour and only while the lamp burns (none in a dark lamp's hours); nothing is docked under
//     40%; one jump of the clock soots the same as small steps.
//  C. past 40%: one note, the card's chip and words, and the docked hours are the line's own area (to 2%).
//  D. Monday pays the hours less the dock, the statement and the app say what was docked, the week's count starts over,
//     the soot stays.
//  E. by hand, keyboard: POLISH at the ladder with the lamp lit; use again comes down with nothing gained; walking off
//     stops it; 8 game seconds clears the lens with a toast; a lamp that is OUT is lit first (LIGHT before POLISH).
//  F. the same on a pad (L3) and on touch (the use button reads POLISH, then STOP).
//  G. the lantern's glow is dimmer and smaller with a black lens, and back after a polish (two stills).
//  H. a keeper wipes a lens at 30% or over on a round and leaves a cleaner one; six days with a keeper: never docked,
//     no note; owed wages: no wiping, the note comes.
//  I. the option off: no soot, no dock (hours already docked are paid in full), no POLISH, no lens words, full glow,
//     a polish under way stops; on again and it is all back.
//  J. a long absence tells the lens in its one note; soot and the week's dock survive a reload; a save from before
//     this slice loads with a clear lens.
import { boot, reload, ev, tap, sleep, shot, sideCam, camOff, done, padSet, padOff, park } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function until(expr, secs) { const t0 = await clock(); while ((await clock()) - t0 < secs) { if (await ev(expr)) return true; await sleep(80); } return !!(await ev(expr)); }
const L = "finnkirka";
const Lr = () => J(`Object.assign({}, TLX.lights.rec("${L}"), { paid: TLX.lights.paidH("${L}") })`);
// the clock on by `hours` in quarter hours; pin = a statement run before each step
const pass = (hours, pin = "") => ev(`(() => { for (let t = 0; t < ${hours} - 1e-9; t += 0.25) { GS.hour += 0.25; ${pin}; TLX.lights.step(); } return true; })()`);
const full = `TLX.lights.rec("${L}").oil = 80`;
const set = o => ev(`(() => { Object.assign(TLX.lights.rec("${L}"), ${JSON.stringify(o)}); TLX.state("lights").hT = GS.hour; return true; })()`);
const page = () => ev(`$("tabV").textContent`);
const app = async () => { await ev(`TABLET.toggle(false); TABLET.toggle(true, "lights"); TABLET.render(); true`); await sleep(400); return page(); };
const goAway = () => ev(`(() => { if (INT.on) intGoOut(); crashCancel(); FOOT.on = true; FOOT.x = depot.x + 600; FOOT.z = depot.z + 700; FOOT.y = surf(FOOT.x, FOOT.z); INT.cd = 0; return true; })()`);
const notesOn = () => ev(`(() => { window.__n = []; if (!window.__no) { window.__no = TABLET.notify.bind(TABLET); TABLET.notify = n => { window.__n.push(n.title + " | " + n.body); return window.__no(n); }; } return true; })()`);
const notes = () => J(`window.__n`);
const warm = () => ev(`window.__warm = window.__warm || setInterval(() => { GS.warmth = 100; }, 300); true`);
// toasts as they appear (a toast lives 4.2 s of wall time: read them from a recorder, not the DOM afterwards)
const toastsOn = () => ev(`(() => { window.__tsaw = []; if (!window.__tiv) window.__tiv = setInterval(() => { const a = [...document.querySelectorAll("#toasts > *")].map(e => e.textContent).concat(typeof TOASTQ !== "undefined" ? TOASTQ.map(t => t.msg || "") : []); for (const t of a) if (t && !window.__tsaw.includes(t)) window.__tsaw.push(t); }, 80); return true; })()`);
const toasts = () => J(`window.__tsaw`);
const U = () => J(`(() => { const u = footUse(); return { use: u, hint: $("wnHint").textContent, tE: $("tcUse").hidden ? null : $("tcUse").textContent, pol: TLX.lights.POL.on, t: TLX.lights.POL.t, slow: INT.slow }; })()`);
const LADDER = [1.3, 1.1], MID = [0, -0.6];
const at = (x, z) => ev(`(() => { INT.px = ${x}; INT.pz = ${z}; FOOT.sp = FOOT.fwd = 0; return true; })()`);
async function stepIn() {
  await ev(`(() => { if (INT.on) intGoOut(); const b = INT.beacons.find(q => q.cab.id === "${L}:hut"); crashCancel(); FOOT.on = true; FOOT.x = b.x; FOOT.z = b.z; FOOT.y = surf(b.x, b.z); FOOT.sp = FOOT.fwd = 0; INT.cd = 0; INT.ph = ""; camState.init = false; return true; })()`);
  const inside = await until(`INT.on && INT.cab.id === "${L}:hut"`, 8); await sleep(600); return inside;
}
const near = (a, b, e) => Math.abs(a - b) <= e;

await boot(); await warm();
await ev(`tutSkip(); TLX.setOn("shiplog", false); /* 6.3c2a: this file counts the stipend to the dollar; the ships have x6_ships */ crashCancel(); WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.cash = 30000; GS.apps.realestate = 1; TLX.state("staff").apps = []; TLX.state("staff").next = 1e9; true`);
await sleep(1200); await park(); await goAway();

// ---- A: the option, and a light just bought
const a0 = await J(`({ opt: TLX.options.find(o => o.id === "lenspolish") || null, on: TLX.on("lenspolish"), L: TLX.lights.LENS })`);
ok(a0.opt && a0.opt.name === "Lens polishing" && /Off = lenses never soot/.test(a0.opt.hint) && a0.on === true, "A: Settings > Options lists \"Lens polishing\", on by default");
await ev(`TLX.prop.buy("${L}"); TLX.lights.step(); true`); await sleep(600);
let r = await Lr();
let txt = await app();
ok(r.soot === 0 && r.dim === 0 && /lens clear/.test(txt) && !/LENS SOOTED/.test(txt) && /A burning lamp soots its lens/.test(txt), "A: the light just bought has a clear lens and the card says so");
await ev(`TABLET.toggle(false); true`);
ok(await stepIn(), "A: into the lantern hut");
await ev(`(() => { const q = TLX.prop.rec("${L}:hut"); q.grit = 0; q.dust = 0; return true; })()`);
await at(...LADDER); await sleep(300); let s = await U();
ok(s.use !== "POLISH" && !/polish/.test(s.hint), "A: lit and clear: the ladder offers no polish (use " + s.use + ")");
await goAway(); await sleep(300);

// ---- B: soot by the lamp hour
await set({ oil: 80, lit: 0, need: 0, dim: 0, soot: 0, on: true, low: false });
await pass(30, full); r = await Lr();
ok(r.lit > 8 && near(r.soot, r.lit * 0.5, 0.01) && r.dim === 0 && near(r.paid, r.lit, 1e-9), `B: ${r.lit.toFixed(2)} lamp hours in 30 h of clock: soot ${r.soot.toFixed(2)}% (0.5 a lamp hour), nothing docked`);
const stepLit = r.lit, stepSoot = r.soot;
await set({ oil: 80, lit: 0, need: 0, dim: 0, soot: 0, on: true });
const jumpDark = await ev(`(() => { let n = 0; for (let t = 0.125; t < 30; t += 0.25) if (TLX.lights.dark(GS.hour + t)) n += 0.25; return n; })()`);
await ev(`GS.hour += 30; TLX.lights.step(); true`); r = await Lr();
ok(near(r.lit, jumpDark, 0.3) && r.lit > 8 && near(r.soot, r.lit * 0.5, 0.01), `B: one 30 h jump soots the same way (${r.soot.toFixed(2)}% for ${r.lit.toFixed(2)} h of ${jumpDark} dark; in steps ${stepSoot.toFixed(2)}% for ${stepLit.toFixed(2)})`);
await set({ oil: 0, on: false, lit: 0, need: 0, dim: 0, soot: 12 });
await pass(24); r = await Lr();
ok(r.need > 6 && r.lit === 0 && r.soot === 12, `B: a dark lamp does not soot (${r.need.toFixed(1)} dark hours, soot still ${r.soot}%)`);

// ---- C: past 40%
await set({ oil: 80, on: true, lit: 0, need: 0, dim: 0, soot: 39, low: false }); await notesOn();
await pass(60, full); r = await Lr();
let nn = await notes();
const want = 0.005 * Math.pow(r.soot - 40, 2);                 // the area under the dock line from 40% to here, in lamp hours
ok(r.lit > 20 && near(r.soot, 39 + r.lit * 0.5, 0.01) && r.soot > 48, `C: ${r.lit.toFixed(1)} lamp hours on from 39%: the lens is ${r.soot.toFixed(1)}% sooted`);
ok(r.dim > 0.2 && Math.abs(r.dim - want) < 0.02 * want + 0.005 && near(r.paid, r.lit - r.dim, 1e-9), `C: docked ${r.dim.toFixed(3)} lamp hours' worth (the line's own area ${want.toFixed(3)}): paid for ${r.paid.toFixed(2)} of ${r.lit.toFixed(2)}`);
const sootNotes = nn.filter(q => /the lens is sooted/.test(q));
ok(sootNotes.length === 1 && /Finnkirka lykt: the lens is sooted/.test(sootNotes[0]) && /up to 30%/.test(sootNotes[0]) && /Climb the ladder in the lantern hut and polish it/.test(sootNotes[0]), "C: one note as it passes 40%: " + sootNotes.join(" || "));
txt = await app();
const pct = Math.round(r.soot), dk = Math.max(1, Math.round((1 - (1 - 0.3 * (r.soot - 40) / 60)) * 100)), dol = Math.round(r.dim * 6);
ok(/LENS SOOTED/.test(txt) && txt.includes(`lens sooted (${pct}%), stipend docked ${dk}%`) && (dol < 1 || txt.includes(`($${dol} docked for the lens)`)) && txt.includes(`stipend so far $${Math.round(r.paid * 6)}`), `C: the card: LENS SOOTED, "lens sooted (${pct}%), stipend docked ${dk}%", stipend so far $${Math.round(r.paid * 6)} ($${dol} docked)`);
await sleep(300); await shot("x6n_c_card");

// ---- D: Monday
await set({ lit: 100, need: 100, dim: 20, soot: 70 });
const pay = await J(`(() => { TLX.state("lights").last = []; const c = GS.cash; TLX.lights.monday({ label: "Mon 8 Dec" }); const q = TLX.lights.rec("${L}"); return { got: GS.cash - c, lit: q.lit, dim: q.dim, soot: q.soot, last: TLX.state("lights").last[0] }; })()`);
ok(pay.got === 480 && pay.last.pay === 480 && pay.last.dock === 120 && pay.last.lit === 100 && pay.lit === 0 && pay.dim === 0 && pay.soot === 70, `D: Monday pays 80 of 100 lamp hours at $6: $${pay.got}, $${pay.last.dock} docked on the statement; the week starts over, the soot stays (${pay.soot}%)`);
txt = await app();
ok(/Mon 8 Dec/.test(txt) && /Stipend \+\$480 · 100 of 100 dark hours lit · \$120 docked for the lens/.test(txt), "D: the statement in the app says what was docked");
await set({ lit: 50, need: 50, dim: 0, soot: 20 });
const pay2 = await J(`(() => { const c = GS.cash; TLX.lights.monday({ label: "Mon 15 Dec" }); return { got: GS.cash - c, last: TLX.state("lights").last[0] }; })()`);
ok(pay2.got === 300 && pay2.last.dock === undefined, "D: a week with a clean lens pays in full and its statement has no dock line");
await ev(`TABLET.toggle(false); true`); await sleep(300);

// ---- E: by hand, keyboard
await toastsOn();
ok(await stepIn(), "E: into the lantern hut");
await ev(`(() => { const q = TLX.prop.rec("${L}:hut"); q.grit = 0; q.dust = 0; return true; })()`);
await set({ oil: 60, on: true, soot: 62, low: false });
await at(...MID); await sleep(300); s = await U();
ok(s.use !== "POLISH", "E: mid-room: no polish (use " + s.use + ")");
await at(...LADDER); await sleep(300); s = await U();
ok(s.use === "POLISH" && /E: climb up and polish the lens · lens sooted \(62%\), stipend docked 11%/.test(s.hint), "E: at the ladder with the lamp lit: POLISH (" + s.hint + ")");
await tap("KeyE"); await sleep(450); s = await U();
ok(s.pol && s.slow === 0 && s.use === "STOP" && /Polishing the lens \d+% · E: come down/.test(s.hint), "E: the use key sends you up; you stay at the ladder (" + s.hint + ")");
await sideCam("[INT.room.g.position.x + INT.px, (INT.py || 0) + 1.0, INT.room.g.position.z + INT.pz]", 1.9, 0.5, -1.88); await shot("x6n_e_polish"); await sleep(250); await shot("x6n_e_polish2"); await camOff();
await tap("KeyE"); await sleep(450); s = await U(); r = await Lr();
ok(!s.pol && s.slow === 1 && r.soot === 62 && s.use === "POLISH" && (await toasts()).some(t => /Came down with the lens half done/.test(t)), "E: use again comes down: nothing gained, the lens is still 62%");
await tap("KeyE"); await sleep(400); await at(...MID); await sleep(400); s = await U(); r = await Lr();
ok(!s.pol && s.slow === 1 && r.soot === 62, "E: walking off the ladder stops it too");
await at(...LADDER); await sleep(300); await tap("KeyE"); await sleep(300);
const g0 = await clock(); const fin = await until(`!TLX.lights.POL.on`, 16); const took = (await clock()) - g0; await sleep(400);
r = await Lr(); s = await U(); let ts = await toasts();
ok(fin && r.soot === 0 && took > 6 && took < 10.5 && s.slow === 1, `E: ${took.toFixed(1)} game seconds up at the lantern and the lens is clear`);
ok(ts.some(t => /Up the ladder with a rag/.test(t) && /it was 62% sooted/.test(t) && /Finnkirka lykt shines at full strength/.test(t)), "E: the toast says so: " + (ts.find(t => /rag/.test(t)) || ts.join(" | ")));
ok(s.use !== "POLISH", "E: a clear lens: the ladder has nothing more to offer (use " + s.use + ")");
await set({ oil: 30, on: false, soot: 55 }); await sleep(300); s = await U();
ok(s.use === "LIGHT", "E: a lamp that is out is lit first (use " + s.use + ")");
await tap("KeyE"); await sleep(450); s = await U(); r = await Lr();
ok(r.on && s.use === "POLISH", "E: lit, and the ladder now offers the polish");

// ---- F: pad and touch
await set({ soot: 50 });
await padSet({}); await sleep(300); const ph = (await U()).hint;
await padSet({ 10: 1 }); await sleep(300); await padSet({}); await sleep(450); s = await U();
ok(/climb up and polish the lens/.test(ph) && s.pol && s.use === "STOP" && !/E: come down/.test(s.hint), `F: pad: "${ph}"; L3 starts it ("${s.hint}")`);
await padSet({ 10: 1 }); await sleep(300); await padSet({}); await sleep(450); s = await U(); r = await Lr();
ok(!s.pol && r.soot === 50, "F: pad: L3 again comes down");
await padOff(); await sleep(200);
await ev(`SET.touch = "on"; setTouchUI(); INP.dev = "touch"; true`); await sleep(500);
await at(...LADDER); await sleep(350); s = await U();
ok(s.tE === "POLISH" && /tap POLISH/.test(s.hint), "F: touch: the use button reads POLISH (" + s.hint + ")");
const tapUse = () => ev(`(() => { const b = $("tcUse"); b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, pointerType: "touch" })); b.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7, pointerType: "touch" })); return true; })()`);
await tapUse(); await sleep(500); s = await U();
ok(s.pol && s.tE === "STOP", "F: touch: tapping it starts the polish; the button reads STOP");
const finT = await until(`!TLX.lights.POL.on`, 16); await sleep(300); r = await Lr();
ok(finT && r.soot === 0, "F: touch: left alone it finishes and the lens is clear");
await ev(`SET.touch = "off"; setTouchUI(); INP.dev = "kbm"; true`); await sleep(200);

// ---- G: the glow (the lamp held on for the look; night)
await ev(`(() => { if (INT.on) intGoOut(); const m = TLX.lights.small("${L}"); window.__fl = m.flash; m.flash = [8, [0, 8]]; crashCancel(); FOOT.on = true; FOOT.x = m.drop.x + 14 * Math.sin(m.at.ry); FOOT.z = m.drop.z + 14 * Math.cos(m.at.ry); FOOT.y = surf(FOOT.x, FOOT.z); FOOT.yaw = m.at.ry + Math.PI; camState.init = false; return true; })()`);
await sleep(900);
const glow = () => J(`(() => { const v = TLX.lights.small("${L}").vis; return { k: v.k, vis: v.glow.visible, op: v.glow.material.opacity, sc: v.glow.scale.x, night: 1 - TLX.api.dayFactor() }; })()`);
await set({ soot: 0, on: true, oil: 60 }); await sleep(500); const gA = await glow();
await sideCam(`[TLX.lights.small("${L}").at.x, TLX.lights.small("${L}").at.y + 4.2, TLX.lights.small("${L}").at.z]`, 13, 1.5, 3.1416); await shot("x6n_g_clear");
await set({ soot: 100 }); await sleep(500); const gB = await glow(); await shot("x6n_g_black");
await set({ soot: 0 }); await sleep(400); const gC = await glow(); await camOff();
ok(gA.k === 1 && near(gB.k, 0.45, 1e-6) && gC.k === 1, `G: the lantern's strength: clear ${gA.k}, black ${gB.k.toFixed(2)}, polished ${gC.k}`);
ok(gA.night < 0.06 || (gA.vis && gB.vis && near(gB.op / gA.op, 0.45, 0.02) && near(gA.sc, 5, 1e-6) && near(gB.sc, 5 * (0.55 + 0.45 * 0.45), 1e-3)), `G: at night the halo is ${(gB.op / gA.op * 100).toFixed(0)}% as bright and ${gB.sc.toFixed(2)} m across against ${gA.sc} (night ${gA.night.toFixed(2)})`);
await ev(`TLX.lights.small("${L}").flash = window.__fl; true`);
await goAway(); await sleep(300);

// ---- H: the keeper
const kp = await J(`(() => { const a = TLX.staff.post({ id: "lt:${L}", role: "keeper" }); Object.assign(a, { name: "Aslak Sara", xp: 9, xpReal: 9, wage: 78 }); a.tr = Object.assign(a.tr, { honest: true, temper: 0.2, work: 1.2 }); TLX.staff.hire(a.id); return a.id; })()`);
const hap = `(TLX.state("staff").crew.find(q => q.id === ${kp}) || {}).hap = 70; TLX.state("staff").hT = GS.hour`;
await ev(hap + "; true");
await set({ oil: 70, on: true, soot: 29, kT: 1e3, lit: 0, need: 0, dim: 0, low: false });
await pass(0.25, hap); r = await Lr();
ok(r.kT < 0.3 && r.soot >= 29 && !/polish/.test(r.kDid || ""), `H: a round with the lens at 29%: left alone (did "${r.kDid}")`);
await set({ soot: 45, kT: 1e3 });
await pass(0.25, hap); r = await Lr();
ok(r.soot < 1 && /polish/.test(r.kDid), `H: a round with the lens at 45%: wiped (did "${r.kDid}", ${r.soot.toFixed(2)}%)`);
txt = await app();
ok(/Keeper Aslak Sara: a round about every 5 hours, pumps a drum in when the tank runs low and relights the lamp, and keeps the lens polished\./.test(txt), "H: the Lights card says the keeper keeps the lens polished");
await ev(`TABLET.toggle(false); true`);
await set({ oil: 80, on: true, soot: 0, kT: 0, lit: 0, need: 0, dim: 0, low: false }); await notesOn();
let top = 0; for (let i = 0; i < 36; i++) { await pass(4, full + "; " + hap); top = Math.max(top, (await Lr()).soot); }
r = await Lr(); nn = await notes();
ok(r.lit > 60 && r.dim === 0 && top < 40 && top > 20 && !nn.some(q => /lens is sooted/.test(q)), `H: six days with a keeper (${r.lit.toFixed(0)} lamp hours): the lens never over ${top.toFixed(1)}%, nothing docked, no note`);
await ev(`TLX.state("staff").owed = 55; TLX.state("staff").owedT = 0; true`);
await set({ oil: 80, on: true, soot: 36, lit: 0, need: 0, dim: 0 }); await notesOn();
await pass(30, full + `; TLX.state("staff").hT = GS.hour`); r = await Lr(); nn = await notes();
ok(r.soot > 40 && r.dim > 0 && nn.filter(q => /lens is sooted/.test(q)).length === 1, `H: wages owed: nobody wipes it (${r.soot.toFixed(1)}%), and the note comes`);
await ev(`TLX.state("staff").owed = 0; true`);

// ---- I: the option off
ok(await stepIn(), "I: into the lantern hut");
await ev(`(() => { const q = TLX.prop.rec("${L}:hut"); q.grit = 0; q.dust = 0; return true; })()`);
await set({ oil: 60, on: true, soot: 80, lit: 40, need: 40, dim: 8, kT: 0 });
await at(...LADDER); await sleep(300); await tap("KeyE"); await sleep(400);
const i0 = await U();
await ev(`TLX.state("lights").last = []; TLX.setOn("lenspolish", false); true`); await sleep(500);   // (a statement already filed keeps its dock line: that week happened)
s = await U(); r = await Lr();
ok(i0.pol && !s.pol && s.slow === 1 && s.use !== "POLISH" && !/polish/i.test(s.hint) && r.soot === 80, "I: switched off mid-polish: you are let go, the ladder offers nothing (use " + s.use + ")");
ok(near(r.paid, r.lit, 1e-9) && near(r.lit, 40, 0.3), `I: off: the week's hours are paid in full (${r.paid.toFixed(2)} of ${r.lit.toFixed(2)}, with 8 docked before)`);
txt = await app();
ok(!/lens/i.test(txt) && !/soot/i.test(txt) && /stipend so far \$240/.test(txt), "I: off: the Lights app does not speak of a lens");
await ev(`TABLET.toggle(false); true`);
await goAway(); await sleep(200);
await set({ oil: 80, soot: 80, lit: 0, need: 0, dim: 0, kT: 1e3 }); await notesOn();
await pass(30, full + "; " + hap); r = await Lr(); nn = await notes();
ok(r.lit > 8 && r.soot === 80 && r.dim === 0 && !/polish/.test(r.kDid || "") && !nn.some(q => /lens/.test(q)), `I: off: ${r.lit.toFixed(1)} lamp hours and the soot stands at ${r.soot}%, nothing docked, the keeper leaves it, no note`);
const offPay = await J(`(() => { Object.assign(TLX.lights.rec("${L}"), { lit: 100, need: 100, dim: 20 }); const c = GS.cash; TLX.lights.monday({ label: "Mon 22 Dec" }); return { got: GS.cash - c, last: TLX.state("lights").last[0] }; })()`);
await sleep(300); const gOff = await glow();
ok(offPay.got === 600 && offPay.last.dock === undefined && gOff.k === 1, `I: off: Monday pays all 100 hours ($${offPay.got}), the lantern at full strength`);
await ev(`TLX.setOn("lenspolish", true); true`); await sleep(400);
await set({ oil: 80, soot: 80, lit: 0, need: 0, dim: 0, kT: 0 }); await ev(`TLX.state("staff").owed = 55; TLX.state("staff").owedT = 0; true`);
await pass(8, full + `; TLX.state("staff").hT = GS.hour`); r = await Lr(); await sleep(500); const gOn = await glow();
ok(r.soot > 80 && r.dim > 0 && near(gOn.k, 1 - 0.55 * r.soot / 100, 0.01), `I: on again: it soots (${r.soot.toFixed(1)}%), docks and dims (${gOn.k.toFixed(2)})`);

// ---- J: a long absence, a reload, an older save
await set({ oil: 80, on: true, soot: 39, lit: 0, need: 0, dim: 0, low: false }); await notesOn();
await ev(`GS.hour += 60; TLX.state("staff").hT = GS.hour; TLX.lights.step(); true`); r = await Lr(); nn = await notes();
const lg = nn.filter(q => /Kystverket · the last/.test(q));
ok(r.soot > 45 && lg.length === 1 && /Its lens is sooted \(\d+%\), stipend docked \d+%\./.test(lg[0]) && !nn.some(q => /the lens is sooted \|/.test(q)), "J: 60 hours away in one jump: the one note tells the lens, no note of its own: " + lg.join(""));
await ev(`TLX.state("staff").owed = 0; true`);
await set({ oil: 44, on: true, soot: 23.5, lit: 10, need: 10, dim: 2 }); await ev(`save(); true`);   // (under the 30% a keeper's round wipes: the keeper is at work again after the reload)
const sv = await J(`JSON.parse(localStorage.getItem("tracklayer.save.v2"))`);
await reload(); await warm(); await sleep(1200);
r = await Lr();
ok(near(r.soot, 23.5, 0.3) && near(r.dim, 2, 0.05) && r.lit >= 10 && r.lit < 10.6, "J: after a reload the soot and the week's dock are as they were: " + JSON.stringify({ soot: r.soot, dim: r.dim, lit: r.lit }));
const old = JSON.parse(JSON.stringify(sv));
delete old.x.sys.lights.s.lamps[L].soot; delete old.x.sys.lights.s.lamps[L].dim; if (old.x.opt) delete old.x.opt.lenspolish;
await reload(old); await warm(); await sleep(1500);
const ol = await J(`(() => { const q = TLX.lights.rec("${L}"); let err = ""; try { TABLET.toggle(true, "lights"); TABLET.render(); } catch (e) { err = String(e); } return { own: TLX.lights.owns("${L}"), on: TLX.on("lenspolish"), soot: q.soot, dim: q.dim, oil: q.oil, lit: q.lit, err, txt: $("tabV").textContent }; })()`);
ok(ol.own && ol.on && ol.soot < 0.4 && ol.dim === 0 && near(ol.oil, 44, 1.5) && !ol.err && /lens clear/.test(ol.txt), "J: a save from before this slice loads with a clear lens and the option on: " + JSON.stringify({ soot: ol.soot, dim: ol.dim, oil: ol.oil }));
await sleep(300); await shot("x6n_j_reload");
await done(fails ? 1 : 0);
