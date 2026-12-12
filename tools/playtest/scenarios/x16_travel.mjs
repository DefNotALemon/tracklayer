// Expansion 16.2a: the crossing. travel(id, how) takes the game from one land to another: the fare, the crossing's
// hours on the clock (a midnight on the way settles before the save), the other land's name in the save, the slot
// lock, a note for the next boot, the card, the reload; the next boot goes straight into the ride with an arrival
// line. The only door is the mod menu's Travel page, where a row is pressed twice.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_travel.mjs  (NOSTILLS=1: no stills)
//  1 the save to cross with (two caretakers on the payroll, Sunday 21:00: the crossing passes a Monday midnight)
//  2 the control: the same six hours sat out at home pay that Monday's wages once
//  3 the Travel page lists the other land only; every refusal says its line and changes nothing
//  4 one press arms and does not leave; an armed row goes stale; the second press crosses: the save, the lock, the
//    note, the card, one reload asked for, the Monday settled before leaving
//  5 out: the proving ground, in play with no title press, the arrival line, the rider's things equal, the clock on
//    by the hours, the Monday not paid twice, every Nordkinn system's state as it left
//  6 a plain reload there shows the title menu again and is still the proving ground
//  7 back, by the game's own reload: the Nordkinn's fingerprint, everything equal, every system on
import { boot, reload, ev, raw, send, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const WANT = { hg: "33b5a760", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4053 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
// quiet weather, and a count of the Mondays that settle on this page
const SETUP = `(() => { tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100;
  window.__mon = []; const m0 = TLX.monday; TLX.monday = w => { window.__mon.push({ d: w && w.label, h: GS.hour }); return m0.call(TLX, w); }; return true; })()`;
// what the rider carries from land to land
const RIDER = `({ cash: GS.cash, delivered: GS.delivered, rank: rankOf(GS.delivered).name, lic: JSON.stringify(GS.lic), apps: JSON.stringify(GS.apps), gear: JSON.stringify(GS.own.gear), sled: GS.own.sled, sleds: GS.own.sleds.length,
  opt: [TLX.on("police"), TLX.on("traffic")], h: GS.hour, day: CAL.now().label, wages: TLX.state("staff").last.map(q => q.wages), owedW: TLX.state("staff").owed, crew: TLX.state("staff").crew.length, fine: TLX.state("police").owed })`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|undefined/i;
// the page a crossing loads: nobody presses anything. In play (started, the lock gone) on a NEW page, or false.
async function arrive(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) { await ev(REC); return true; }
  }
  return false;
}

await boot();
await ev("tutSkip(); true"); await sleep(1500);

// 1: the save
const made = await J(`(() => { TUT.stage = 99; GS.cash = 60000; GS.delivered = 12; GS.apps.realestate = true; GS.apps.freight = 1; GS.signed.freight = true; GS.lic.freight = true; TLX.setOn("police", false); TLX.setOn("traffic", false);
  GS.hour = 21; reBuy("fjellbu"); TLX.prop.buy("slettnes"); TLX.staff.tick();
  const mk = (pid, wage) => { const a = TLX.staff.post({ id: pid, role: "caretaker" }); Object.assign(a, { xp: 8, xpReal: 8, wage }); a.tr = { honest: true, temper: 0, work: 1.2 }; return TLX.staff.hire(a.id); };
  const h1 = mk("re:fjellbu", 60), h2 = mk("pr:slettnes", 70);
  TLX.state("police").owed = 100; GS.cash = 20000; save();
  return { h1, h2, crew: TLX.state("staff").crew.length, day: CAL.now().label, dow: CAL.now().dow, h: GS.hour, n: TLX.systems.length, ids: TLX.systems.map(s => s.id) }; })()`);
const gone = async () => { const now = await J("TLX.systems.map(s => s.id)"); const m = made.ids.filter(i => !now.includes(i)); return m.length ? "; MISSING: " + m.join(", ") + " (a script did not load and the page's own two tries did not get it: see x16_loadretry)" : ""; };   // beta 0442 #3: name what is missing
console.log("1", JSON.stringify({ ...made, ids: made.ids.length }));
ok(made.h1 && made.h2 && made.crew === 2 && made.dow === 0 && made.h === 21, "1 the save: two caretakers on the payroll, a fine owed, " + made.day + " 21:00 (six hours on pass Monday's midnight)");
const home = JSON.parse(await stored());
ok(home.x.region === "nordkinn" && home.hour === 21, "1 it is a Nordkinn save");

// 2: the control at home
errors.length = 0;
await reload(home); await ev(SETUP); await sleep(1000);
// (16.2d1: lived as play lives them, the frame after midnight settling the Monday at midnight; one jump of six hours
// settled it at 03:00 and paid three more hours of wages on that statement than the crossing's walk does)
{ const h2 = await J("GS.hour"); await ev("GS.hour = 24.002; true"); for (let t = 0; t < 40 && (await J("window.__mon.length")) < 1; t++) await sleep(150); await ev(`GS.hour = ${h2} + 6; true`); await sleep(2200); }
const ctl = await J(`({ mon: window.__mon.length, r: ${RIDER} })`);
console.log("2 control", JSON.stringify(ctl));
ok(ctl.mon === 1 && ctl.r.wages.length === 1 && ctl.r.wages[0] > 0, "2 at home the six hours pass one Monday and it pays the wages once ($" + ctl.r.wages[0] + ")");

// 3: the page and the refusals
await reload(home); await ev(SETUP); await ev(REC); await sleep(1000);
await raw("window.__noReload = true; window.__reloadAsked = 0; true");
const pg = await J(`({ root: modRoot().rows.map(r => r.label), rows: modTravelPage().rows.map(r => ({ l: r.label, head: !!r.head, sub: r.sub || "", val: r.val || "" })), flat: modFlat().filter(r => r.path === "Travel").map(r => r.label), ids: Object.keys(REGIONS) })`);
console.log("3", JSON.stringify(pg));
ok(pg.root.includes("Travel") && pg.flat.length === pg.ids.length - 1 && pg.flat[0] === "The proving ground", "3 the mod menu has a Travel page, and it lists the other land only (" + pg.flat.join(", ") + ")");
ok(pg.rows[0].head && /Kjøllefjord/.test(pg.rows[0].l) && /6 hours on the clock/.test(pg.rows[1].sub) && /no fare/.test(pg.rows[1].sub) && pg.rows[1].val === "CROSS", "3 its head says where you are and the row what the crossing costs (" + pg.rows[1].sub + ")");
const before = await stored();
const why = await J(`(() => { const o = {}; o.none = travelWhy("nosuch"); o.proto = travelWhy("constructor"); o.here = travelWhy("nordkinn"); o.num = travelWhy(7);
  SCHOOL.on = true; o.school = travelWhy("proving"); SCHOOL.on = false;
  GS.dead = true; o.dead = travelWhy("proving"); GS.dead = false;
  const v = VEH.cur; VEH.cur = {}; o.veh = travelWhy("proving"); VEH.cur = v;
  CRASH.on = true; o.crash = travelWhy("proving"); CRASH.on = false;
  INT.on = true; o.indoors = travelWhy("proving"); INT.on = false;
  MNT.on = true; o.swing = travelWhy("proving"); MNT.on = false;
  SLOT.lock = true; o.lock = travelWhy("proving"); SLOT.lock = false;
  o.ok = travelWhy("proving"); o.t1 = travel("nosuch"); o.t2 = travel("nordkinn"); o.t3 = TLX.travel("constructor");
  VEH.cur = {}; o.t4 = travel("proving"); modCross("proving"); o.armedInCab = !!MOD.cross; VEH.cur = v;
  o.region = TLX.regionSaved(); o.busy = CROSS.busy; o.lockNow = SLOT.lock; o.dead = o.dead; o.h = GS.hour; o.asked = window.__reloadAsked; o.black = !$("black").hidden; return o; })()`);
console.log("3 why", JSON.stringify(why));
ok(why.none === "No such land." && why.proto === "No such land." && why.num === "No such land." && why.here === "You are there.", "3 no such land, and the land you are in, are refused by name");
ok(why.school && why.dead && why.crash && why.indoors && why.swing && why.lock && /Get out first/.test(why.veh), "3 a course, a blackout, a crash, a room, a swing on or off, a change of game and a truck's wheel each have their line (" + [why.school, why.dead, why.crash, why.indoors, why.swing, why.lock, why.veh].join(" | ") + ")");
ok(why.ok === "" && why.t1 === false && why.t2 === false && why.t3 === false && why.t4 === false && !why.armedInCab, "3 a refused crossing answers false, and a refused row does not arm");
await ev("save(); true");
const after = JSON.parse(await stored());
ok(why.region === "nordkinn" && !why.busy && !why.lockNow && why.h >= 21 && why.h < 21.2 && why.asked === 0 && !why.black && after.x.region === "nordkinn" && after.hour >= 21 && after.hour < 21.2 && after.cash === JSON.parse(before).cash, "3 and nothing changed: the land, the clock, the cash, no card, no reload asked");
await sleep(600);
const said3 = await J("window.__tsaw.concat((TOASTQ || []).map(t => t.msg), Array.from($(\"toasts\").children).map(c => c.textContent))");   // shown, or waiting its turn: four toasts show at once, and after a reload the first slots can be taken for 3.4 s. The box itself is read too: a toast that left the queue in the last 80 ms is on screen and not yet in the recorder (failed twice under a loaded Mac, 16.2d1)
ok(said3.some(t => /No such land/.test(t)) && said3.some(t => /Get out first/.test(t)), "3 the refusals are said (" + said3.filter(t => /land|Get out|there/.test(t)).join(" | ") + ")" + (said3.some(t => /Get out first/.test(t)) ? "" : " ALL: " + said3.join(" | ")));

// 4: arm, stale, cross
errors.length = 0;
await ev("toggleGod(true); true"); await sleep(300);
await ev(`(() => { const i = modRoot().rows.findIndex(r => r.label === "Travel"); MOD.sel = i; modGo(); MOD.sel = 1; modGo(); return true; })()`); await sleep(300);
const arm = await J(`({ open: godOpen, title: $("godTitle").textContent, text: $("godList").innerText.replace(/\\s+/g, " "), cross: MOD.cross && MOD.cross.id, asked: window.__reloadAsked, region: TLX.regionSaved(), lock: SLOT.lock, black: !$("black").hidden })`);
console.log("4 armed", JSON.stringify(arm));
ok(arm.open && /PRESS AGAIN/.test(arm.text) && arm.cross === "proving" && arm.asked === 0 && arm.region === "nordkinn" && !arm.lock && !arm.black, "4 one press arms the row (it reads PRESS AGAIN) and does not leave");
if (STILLS) await shot("01_travel_page_armed");
const stale = await J(`(() => { MOD.cross.t -= 9000; const v = modTravelPage().rows[1].val; modGo(); return { v, cross: !!MOD.cross, asked: window.__reloadAsked, region: TLX.regionSaved(), lock: SLOT.lock }; })()`);
ok(stale.v === "CROSS" && stale.cross && stale.asked === 0 && stale.region === "nordkinn" && !stale.lock, "4 an armed row goes stale after 8 s: the next press arms it again and does not leave");
await raw("window.__old = true; true");
const go = await J(`(() => { const c0 = GS.cash, h0 = GS.hour; modGo(); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")), note = JSON.parse(localStorage.getItem("tracklayer.cross.v1") || "null");
  const o = { region: sv.x.region, hour: sv.hour, svCash: sv.cash, note, lock: SLOT.lock, busy: CROSS.busy, dead: GS.dead, god: godOpen, black: !$("black").hidden, card: $("blackMsg").textContent, mon: window.__mon.length, wages: TLX.state("staff").last.map(q => q.wages), c0, h0, sys: Object.keys(sv.x.sys).length };
  GS.cash += 999; save(); o.after = JSON.parse(localStorage.getItem("tracklayer.save.v2")).cash; o.again = travel("proving"); o.asked0 = window.__reloadAsked; return o; })()`);
console.log("4 crossing", JSON.stringify(go));
ok(go.region === "proving" && go.hour - go.h0 > 5.999 && go.hour - go.h0 < 6.01, "4 the second press crosses: the save names the proving ground and its clock is six hours on (" + go.hour + ")");
ok(go.lock && go.busy && go.dead && !go.god && go.after === go.svCash && go.again === false, "4 the save is locked (a later save writes nothing), the menu is shut, the controls are dead, a second crossing is refused");
ok(go.note && go.note.from === "nordkinn" && go.note.to === "proving" && go.note.hrs === 6 && go.note.fare === 0 && go.note.how === "mod", "4 the note for the next boot says from where, to where, how and how long");
ok(go.black && /THE CROSSING/.test(go.card) && /To the proving ground/.test(go.card) && /6 hours on the clock/.test(go.card) && /no fare/.test(go.card) && /Mon 2 Nov, 03:0\d\./.test(go.card) && !/NaN|undefined/.test(go.card), "4 the card: " + go.card);
ok(go.mon === 1 && go.wages.length === 1 && go.wages[0] === ctl.r.wages[0], "4 the Monday passed on the way settled before leaving, the same wages as at home ($" + go.wages[0] + " against $" + ctl.r.wages[0] + ")");
if (STILLS) { await sleep(1300); await shot("02_the_card"); }
await sleep(STILLS ? 2700 : 3900);
const asked = await raw("window.__reloadAsked");
ok(go.asked0 === 0 && asked === 1, "4 the reload is asked for once, after the card has been up (" + asked + ")");
ok(errors.length === 0, "4 no page error" + errs());
const dep = JSON.parse(await stored());

// 5: out
errors.length = 0;
await send("Page.reload");
const in5 = await arrive();
ok(in5, "5 the next page goes into play by itself: no title menu, nobody pressed anything");
await sleep(3200);
const a5 = await J(`({ rg: RG.id, region: TLX.region(), mode: TT.mode, titleHidden: $("title").hidden || $("title").classList.contains("gone"), arr: CROSS.arr, note: localStorage.getItem("tracklayer.cross.v1"), lock: SLOT.lock, dead: GS.dead, busy: CROSS.busy, foot: FOOT.on,
  d: Math.round(Math.hypot(P.x - depot.x, P.z - depot.z)), jobs: GS.jobs.length, load: GS.load.length, n: TLX.systems.length, on: TLX.systems.filter(d => d.on).length, said: window.__tsaw, r: ${RIDER},
  fin: [P.x, P.y, P.z, camera.position.x, camera.quaternion.x].every(v => typeof v === "number" && isFinite(v)), black: !$("black").hidden })`);
console.log("5", JSON.stringify(a5));
ok(a5.n === made.n, "5 every script loaded (" + a5.n + " systems of " + made.n + ")" + await gone());
ok(a5.rg === "proving" && a5.region === "proving" && a5.titleHidden && !a5.lock && !a5.dead && !a5.busy && !a5.black && a5.fin, "5 it is the proving ground, in play, the title gone, the save unlocked");
ok(a5.arr && a5.arr.from === "nordkinn" && a5.note === null, "5 the note was read and taken away");
ok(a5.d < 30 && a5.load === 0, "5 the sled stands at the landing (" + a5.d + " m), no job rolled onto it");
const line = a5.said.find(t => /on the crossing/.test(t)) || "";
ok(/^The landing: Mon 2 Nov, 03:0\d\. 6 hours on the crossing\.$/.test(line), "5 the arrival line: " + (line || "(none; said: " + a5.said.join(" | ") + ")"));
ok(!a5.said.some(t => /Welcome to/.test(t)) && !a5.said.some(t => BAD.test(t)), "5 no welcome on top of it, and nothing said names Kjøllefjord, the Nordkinn, a quay or a ferry");
ok(a5.r.cash === dep.cash && a5.r.delivered === 12 && a5.r.rank === ctl.r.rank && a5.r.lic === ctl.r.lic && a5.r.apps === ctl.r.apps && a5.r.gear === ctl.r.gear && a5.r.sled === ctl.r.sled && a5.r.sleds === ctl.r.sleds, "5 cash ($" + a5.r.cash + "), deliveries, rank, licences, apps, gear and sleds came across as they left");
ok(a5.r.opt[0] === false && a5.r.opt[1] === false, "5 the options came across (the two switched off are off)");
ok(a5.r.h >= dep.hour && a5.r.h < dep.hour + 0.1 && a5.r.day === "Mon 2 Nov", "5 the clock is six hours on (" + a5.r.h.toFixed(3) + ", " + a5.r.day + ")");
ok(a5.r.wages.length === 1 && a5.r.wages[0] === ctl.r.wages[0] && a5.r.owedW === 0 && a5.r.crew === 2 && a5.r.fine === ctl.r.fine, "5 the Monday is not paid again on arrival (one statement, $" + a5.r.wages[0] + "; the fine " + a5.r.fine + " as at home " + ctl.r.fine + ")");
{
  const now = await J("(() => { const d = TLX.dump(); const o = {}; for (const s of TLX.systems) if (s.on === false && !s.mondayAway) o[s.id] = d.sys[s.id]; return o; })()");
  const diff = Object.keys(now).filter(id => JSON.stringify(now[id]) !== JSON.stringify(dep.x.sys[id]));
  ok(Object.keys(now).length >= 15 && diff.length === 0, "5 the Nordkinn's systems' state rides as it left (" + Object.keys(now).length + " systems" + (diff.length ? "; changed: " + diff.join(", ") : "") + ")");
}
ok(errors.length === 0, "5 no page error on arrival" + errs());
if (STILLS) { await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + 12; true`); await sleep(1500); await shot("03_landed"); await ev(`GS.hour = ${a5.r.h} + 0.01; true`); await sleep(300); }
const pg5 = await J(`({ flat: modFlat().filter(r => r.path === "Travel").map(r => r.label), head: modTravelPage().rows[0].label })`);
ok(pg5.flat.length === 1 && pg5.flat[0] === "The Nordkinn" && /the proving ground/.test(pg5.head), "5 the Travel page there offers the way back (" + pg5.flat.join(", ") + ")");

// 6: a plain reload there (the harness's reload waits for the title menu and presses Ride)
await ev("GS.cash = 4444; save(); true");
errors.length = 0;
await reload(); await ev(SETUP); await ev(REC); await sleep(2500);
const a6 = await J(`({ rg: RG.id, arr: CROSS.arr, cash: GS.cash, said: window.__tsaw, h: GS.hour })`);
ok(a6.rg === "proving" && a6.arr === null && a6.cash === 4444, "6 a plain reload there shows the title menu as always and is still the proving ground");
ok(errors.length === 0, "6 no page error" + errs());

// 7: back, by the game's own reload
errors.length = 0;
await raw("window.__old = true; true");
const h7 = await J("GS.hour");
const back = await J(`(() => { modCross("nordkinn"); const armed = !!MOD.cross; modCross("nordkinn"); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")); return { armed, region: sv.x.region, hour: sv.hour, card: $("blackMsg").textContent, lock: SLOT.lock, mon: window.__mon.length }; })()`);
console.log("7", JSON.stringify(back));
ok(back.armed && back.region === "nordkinn" && Math.abs(back.hour - h7 - 6) < 0.05 && back.lock && /To Kjøllefjord/.test(back.card) && back.mon === 0, "7 the way back: two presses, the save names the Nordkinn, six hours on, no Monday on the way (" + back.card + ")");
const in7 = await arrive();
ok(in7, "7 the game loads the page again by itself and goes into play");
await sleep(3200);
const fp = await J(FP);
const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
if (!good) console.log("  got", JSON.stringify(fp));
ok(good && fp.rg === "nordkinn" && fp.region === "nordkinn", "7 home: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
const a7 = await J(`({ n: TLX.systems.length, on: TLX.systems.filter(d => d.on).length, arr: CROSS.arr, said: window.__tsaw, ferry: !!ferryInfo().c, r: ${RIDER}, d: Math.round(Math.hypot(P.x - SPAWN.x, P.z - SPAWN.z)) })`);
console.log("7 home", JSON.stringify(a7));
ok(a7.n === made.n && a7.on === a7.n && a7.ferry, "7 every system runs again (" + a7.on + " of " + a7.n + ", " + made.n + " at the start) and the ferry is on her timetable" + await gone());
const line7 = a7.said.find(t => /on the crossing/.test(t)) || "";
ok(/^Kjøllefjord quay: .*6 hours on the crossing\.$/.test(line7) && a7.d < 30, "7 the arrival line at home: " + (line7 || "(none; said: " + a7.said.join(" | ") + ")"));
ok(a7.r.cash === 4444 && a7.r.delivered === 12 && a7.r.lic === ctl.r.lic && a7.r.gear === ctl.r.gear && a7.r.opt[0] === false && a7.r.crew === 2 && a7.r.wages.length === 1 && a7.r.fine === ctl.r.fine, "7 cash, deliveries, licences, gear, options, the crew and the books came home as they were");
ok(a7.r.h >= h7 + 6 && a7.r.h < h7 + 6.2, "7 the clock is another six hours on (" + a7.r.h.toFixed(2) + ")");
ok(errors.length === 0, "7 no page error" + errs());

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
