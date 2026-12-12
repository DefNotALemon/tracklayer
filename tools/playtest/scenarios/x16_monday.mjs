// Expansion 16.1b2a: Mondays abroad. A system that is switched off in the land you are in (16.1b1) still settles its
// weekly books if it says mondayAway: staff wages, the lets of your listings, an unpaid fine's interest; and the base
// game's depot cabins let while you are in another land. The same save is played through two Mondays at home and in
// the proving ground, on the same clock, and the books must come out the same.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_monday.mjs
//  1 the save: a depot cabin, a listing, a caretaker at each, a fine owed
//  2 at home: two Mondays settle (wages out, lets in, depot rent in and the fuel cache out, the fine grows)
//  3 abroad: the three systems are off but marked, their app is not there, every tablet app opens with no page error
//  4 abroad: the same two Mondays move the same money (wages, lets, depot statement, the fine), told in three notes
//  5 abroad: every other Nordkinn system's saved state is still untouched
//  6 home again: the fingerprint, every system running, the books as the trip left them
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const WANT = { hg: "33b5a760", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4053 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
// quiet weather, every night lets (the dice are the only thing the two runs would not share), a count of the Mondays
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; Math.random = () => 0.01;
  window.__mon = []; const m0 = TLX.monday; TLX.monday = w => { window.__mon.push({ d: w && w.label, h: GS.hour }); return m0.call(TLX, w); }; return true; })()`;
const BOOKS = `(() => { const st = TLX.state("staff"), pr = TLX.state("prop"), po = TLX.state("police"), li = TLX.state("lights");
  return { cash: GS.cash, h: GS.hour, mon: window.__mon, wages: st.last.map(q => q.wages), owedW: st.owed, crew: st.crew.length, paidTo: st.crew.map(m => +(GS.hour - m.paidTo).toFixed(1)),
    lets: pr.last.map(q => ({ rent: q.rent, n: q.nights, let: q.rented })), pend: Object.keys(pr.own).map(k => pr.own[k]).reduce((a, o) => ({ acc: a.acc + o.acc, n: a.n + o.nights }), { acc: 0, n: 0 }),
    depot: GS.re.last.map(q => ({ rent: q.rent, bill: q.bill, n: q.nights, let: q.rented, arr: q.arrears })), dpend: Object.keys(GS.re.own).map(k => GS.re.own[k]).reduce((a, o) => ({ acc: a.acc + o.acc, n: a.n + o.nights }), { acc: 0, n: 0 }),
    fine: po.owed, lamp: li && Array.isArray(li.last) ? li.last.map(q => q.pay) : [], notes: TABLET.log.map(n => n.title) }; })()`;
// the clock, a step at a time (1.5 h: a bigger jump is a sleep to the roads), until two Mondays have settled
async function twoMondays() {
  for (let i = 0; i < 340; i++) {
    await ev(`(() => { if (TLX.here("prop")) TLX.prop.step(); GS.hour += 1.5; GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 10); CRASH.cool = 1; return true; })()`);
    await sleep(110);
    if (i % 8 === 7 && (await J("window.__mon.length")) >= 2) break;
  }
  for (let i = 0; i < 3; i++) { await ev(`(() => { if (TLX.here("prop")) TLX.prop.step(); GS.hour += 1.5; GS.warmth = 100; return true; })()`); await sleep(150); }
  await sleep(7500);                                       // the statements' notes come a few seconds after the Monday
  return J(BOOKS);
}
const sum = a => a.reduce((t, v) => t + v, 0);

await boot();
await ev("tutSkip(); true"); await sleep(1500);

// 1: the save to play twice
const made = await J(`(() => { TUT.stage = 99; GS.cash = 60000; GS.apps.realestate = true; TLX.setOn("police", false); TLX.setOn("traffic", false); TLX.setOn("shiplog", false); /* 6.3c2a: the stipend alone is counted here */
  reBuy("fjellbu"); const b = TLX.prop.buy("slettnes"); TLX.staff.tick();
  const mk = (pid, wage) => { const a = TLX.staff.post({ id: pid, role: "caretaker" }); Object.assign(a, { xp: 8, xpReal: 8, wage }); a.tr = { honest: true, temper: 0, work: 1.2 }; return TLX.staff.hire(a.id); };
  const h1 = mk("re:fjellbu", 60), h2 = mk("pr:slettnes", 70);
  TLX.state("police").owed = 100; GS.cash = 20000; save();
  const st = TLX.state("staff"); return { cabin: !!GS.re.own.fjellbu, listing: b && TLX.prop.owns("slettnes"), h1, h2, crew: st.crew.map(m => [m.place, m.wage]), fine: TLX.state("police").owed, day: CAL.now().label, dow: CAL.now().dow, h: GS.hour }; })()`);
console.log("1", JSON.stringify(made));
ok(made.cabin && made.listing && made.h1 && made.h2 && made.crew.length === 2 && made.fine === 100, "1 the save: Fjellbu and Slettnes station owned, a caretaker at each ($60 and $70 a week), a $100 fine owed (" + made.day + ")");
const home = JSON.parse(await stored());
const away = JSON.parse(JSON.stringify(home)); away.x.region = "proving";

// 2: at home
errors.length = 0;
await reload(home); await ev(SETUP); await sleep(1200);
const fpH = await J(FP);
ok(fpH.hg === WANT.hg && fpH.hf === WANT.hf && fpH.hbio === WANT.hbio && fpH.sites === WANT.sites && fpH.yards === WANT.yards, "2 at home: the Nordkinn's fingerprint (ground " + fpH.hg + ", fresh " + fpH.hf + ", bio " + fpH.hbio + ", " + fpH.yards + " yards)");
const H = await twoMondays();
console.log("2 home", JSON.stringify(H));
ok(H.mon.length === 2 && H.wages.length === 2 && H.lets.length === 2 && H.depot.length === 2, "2 at home two Mondays settle (" + H.mon.map(m => m.d).join(", ") + ")");
ok(H.wages[0] === 130 && H.owedW === 0, "2 the last week's wages are the two caretakers' in full ($" + H.wages[0] + "; the first, part week: $" + H.wages[1] + ")");
ok(H.lets[0].n >= 7 && H.lets[0].n <= 8 && H.depot[0].n === 7 && H.lets[0].rent > 0 && H.depot[0].rent > 0, "2 a full week of nights at the listing and the cabin (" + H.lets[0].let + " of " + H.lets[0].n + " and " + H.depot[0].let + " of 7 let: $" + H.lets[0].rent + " and $" + H.depot[0].rent + ", fuel cache -$" + H.depot[0].bill + "; the listing's Sunday night lands on either side of the statement)");
ok(H.fine === 121, "2 the fine has grown twice (100 -> " + H.fine + ")");
ok(errors.length === 0, "2 no page error at home" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));

// 3: abroad
errors.length = 0;
await reload(away); await ev(SETUP); await sleep(1500);
const a3 = await J(`({ rg: RG.id, marked: TLX.systems.filter(d => d.mondayAway).map(d => d.id).sort(), on: TLX.systems.filter(d => d.mondayAway).map(d => d.on), apps: ["staff", "politi", "lights", "loyper"].filter(id => TABLET.byId[id]),
  cash: GS.cash, crew: TLX.state("staff").crew.length, own: Object.keys(TLX.state("prop").own), re: Object.keys(GS.re.own), reX: RE_CABINS.filter(c => c.x !== undefined).length, layer: 0 })`);
console.log("3", JSON.stringify(a3));
ok(a3.rg === "proving" && errors.length === 0, "3 the same save boots in the proving ground with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
ok(JSON.stringify(a3.marked) === JSON.stringify(["housing", "plow", "police", "prop", "staff"]) && a3.on.every(v => v === false), "3 the systems that are off here and marked to settle their Monday (three since 16.1b2a, housing and plow since 16.1b2b1): " + a3.marked.join(", "));
ok(a3.apps.length === 0 && a3.reX === 0, "3 none of their apps is on the tablet and no cabin stands here");
ok(a3.cash === 20000 && a3.crew === 2 && a3.own.join() === "slettnes" && a3.re.join() === "fjellbu", "3 the books came along: $20,000, two on the payroll, the listing, the cabin");
{
  const before = JSON.parse(await ev("JSON.stringify(TLX.dump().sys)")); globalThis.__before = before;
  await ev("FOOT.on = true; FOOT.x = P.x + 3; FOOT.z = P.z; FOOT.y = surf(FOOT.x, FOOT.z); true"); await sleep(400);
  const apps = await J("TABLET.apps.map(a => a.id)");
  for (const id of apps) { try { await ev(`TABLET.toggle(true, ${JSON.stringify(id)}); true`); await sleep(350); } catch (e) { errors.push("EXC app " + id + " " + String(e).slice(0, 200)); } }
  const re = (await ev(`TABLET.toggle(true, "realestate"); true`), await sleep(500), await ev(`($("tabS") ? $("tabS").innerText : "").replace(/\\s+/g, " ").slice(0, 300)`));
  console.log("3 real estate here:", re);
  await ev("TABLET.toggle(false); FOOT.on = false; true"); await sleep(400);
  ok(errors.length === 0, "3 every tablet app (" + apps.length + ") opens with a cabin and a listing owned elsewhere, no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
}

// 4: the same two Mondays
errors.length = 0;
const A = await twoMondays();
console.log("4 away", JSON.stringify(A));
ok(errors.length === 0, "4 two weeks of clock abroad with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
ok(A.mon.length === 2 && A.mon[0].d === H.mon[0].d && A.mon[1].d === H.mon[1].d, "4 the same two Mondays (" + A.mon.map(m => m.d).join(", ") + ")");
ok(A.wages.length === 2 && Math.abs(A.wages[0] - H.wages[0]) <= 2 && Math.abs(A.wages[1] - H.wages[1]) <= 2 && Math.abs(sum(A.wages) - sum(H.wages)) <= 1 && A.owedW === 0, "4 wages: $" + A.wages[1] + " then $" + A.wages[0] + " abroad, $" + H.wages[1] + " then $" + H.wages[0] + " at home (paid by the hour: the first Monday falls inside one 1.5 h step of the test's clock, so a dollar may land in either week; the two weeks' sum is the same)");
{
  // the listing's nights: a night counted just before or just after the Monday's statement lands in this week or the next, so the weeks are compared as a whole
  const tA = sum(A.lets.map(q => q.rent)) + A.pend.acc, tH = sum(H.lets.map(q => q.rent)) + H.pend.acc, nA = sum(A.lets.map(q => q.n)) + A.pend.n, nH = sum(H.lets.map(q => q.n)) + H.pend.n;
  ok(A.lets.length === 2 && nA === nH && tA === tH && tA > 0, "4 the listing's lets: " + nA + " nights and $" + tA + " abroad, " + nH + " nights and $" + tH + " at home (banked plus pending)");
  ok(A.lets[0].n >= 6 && A.lets[0].rent > 0, "4 and a week's lets are banked on the Monday abroad (" + A.lets[0].let + " of " + A.lets[0].n + " nights, $" + A.lets[0].rent + ")");
}
ok(JSON.stringify(A.depot) === JSON.stringify(H.depot) && A.dpend.acc === H.dpend.acc, "4 the depot cabin's statements are the same (abroad: " + JSON.stringify(A.depot[0]) + ")");
ok(A.fine === H.fine, "4 the fine grew the same (" + A.fine + ")");
{
  const lampH = sum(H.lamp), dH = H.cash + H.pend.acc - 20000 - lampH, dA = A.cash + A.pend.acc - 20000;
  console.log("4 cash: home " + H.cash + " (lamp stipend " + lampH + ", pending lets " + H.pend.acc + "), away " + A.cash + " (pending lets " + A.pend.acc + ")");
  ok(Math.abs(dA - dH) <= 3, "4 the two weeks moved the cash by the same amount: " + dA + " abroad, " + dH + " at home (lets pending counted; the lamp's stipend, $" + lampH + " at home, is not paid abroad yet: 16.1b2b)");
}
ok(["Wages · week to", "Properties · week to", "Depots · week to"].every(t => A.notes.some(n => String(n).indexOf(t) === 0)), "4 each statement is told abroad (" + A.notes.slice(0, 6).join(" | ") + ")");
ok(!A.notes.some(n => /Kjøllefjord|quay|ferry/i.test(String(n))), "4 and none of them names Kjøllefjord, the quay or a ferry");

// 5: the others
{
  const now = JSON.parse(await ev("JSON.stringify(TLX.dump().sys)")), ids = await J("TLX.systems.filter(d => d.on === false && !d.mondayAway).map(d => d.id)"), diff = [];
  for (const id of ids) if (JSON.stringify(now[id]) !== JSON.stringify(globalThis.__before[id])) diff.push(id);
  ok(ids.length >= 17 && diff.length === 0, "5 the other " + ids.length + " Nordkinn systems' saved state is untouched after two weeks abroad" + (diff.length ? " (changed: " + diff.join(", ") + ")" : ""));
}

// 6: home again
await ev("save(); true");
const back = JSON.parse(await stored()); back.x.region = "nordkinn";
errors.length = 0;
await reload(back); await sleep(1800);
const fp = await J(FP);
ok(fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards && fp.rg === "nordkinn",
  "6 home again: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
const s6 = await J(`({ on: TLX.systems.filter(d => d.on).length, n: TLX.systems.length, cash: GS.cash, crew: TLX.state("staff").crew.length, wages: TLX.state("staff").last.length, lets: TLX.state("prop").last.length, fine: TLX.state("police").owed, app: !!TABLET.byId.staff })`);
ok(s6.on === s6.n && s6.crew === 2 && s6.wages === 2 && s6.lets === 2 && s6.fine === A.fine && s6.app && Math.abs(s6.cash - A.cash) < 1 && errors.length === 0,
  "6 every system runs again (" + s6.on + " of " + s6.n + "), both caretakers still on the books, the two statements kept, the cash as the trip left it ($" + Math.round(s6.cash) + ")" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
