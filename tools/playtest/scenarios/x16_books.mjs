// Expansion 16.1b2b1: the books that 16.1b2a left standing still abroad. The rented flat's days go by in another land
// (rent on Mondays); a road contract with a working driver earns by the road's record, one without a driver waits;
// the lamp's stipend and a held ski trail wait for the return home, where their own clocks catch up.
// One save is played through three Mondays at home, and through two abroad and the third at home again.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_books.mjs
//  1 the save: a flat rented, two roads held (one with a driver and a record, one bare with a warning), a lamp, a trail
//  2 at home: three Mondays
//  3 abroad: which systems settle here; two Mondays: the rent, the driver's road by its record, the bare road waits
//  4 abroad: the cash moved as at home but for the road's record and the lamp's stipend
//  5 home again: nothing settles twice, the lamp's hours are caught up and paid on the next Monday, the trail and the
//    roads are still held, the fingerprint
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const WANT = { hg: "8dd61b31", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4025 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id };
})()`;
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; Math.random = () => 0.5;
  window.__mon = []; const m0 = TLX.monday; TLX.monday = w => { window.__mon.push({ d: w && w.label, h: GS.hour }); return m0.call(TLX, w); }; return true; })()`;
const BOOKS = `(() => { const st = TLX.state("staff"), ho = TLX.state("housing"), pl = TLX.state("plow"), li = TLX.state("lights"), tr = TLX.state("trails"), t = ho.ten;
  return { cash: Math.round(GS.cash), h: GS.hour, mon: window.__mon, wages: st.last.map(q => q.wages), owedW: st.owed, crew: st.crew.length,
    flat: t ? { unit: t.unit, paidWk: t.paidWk, arrears: t.arrears, missed: t.missed, rent: t.rent, defects: t.defects.length } : null, hwk: ho.wk, hdT: ho.dT, debt: ho.debt,
    con: Object.keys(pl.con).map(id => ({ id, strikes: pl.con[id].strikes, wk: pl.con[id].wk, aw: pl.con[id].aw })), lines: pl.conLast.map(q => ({ d: q.d, road: q.road, pay: q.pay, dn: q.dn, dc: q.dc, away: q.away || 0, lapsed: !!q.lapsed })), conPaid: pl.conPaid,
    lamp: li && Array.isArray(li.last) ? li.last.map(q => q.pay) : [], lit: li && li.lamps && li.lamps.slettnes ? +li.lamps.slettnes.lit.toFixed(1) : -1, oil: li && li.lamps && li.lamps.slettnes ? +li.lamps.slettnes.oil.toFixed(1) : -1, lhT: li ? li.hT : null,
    trail: tr && tr.tr && tr.tr.lys ? { taken: tr.tr.lys.taken, last: (tr.tr.lys.last || []).length, net: (tr.tr.lys.last || []).reduce((a, q) => a + (+q.pay || 0) - (+q.lc || 0), 0) } : null, pend: (() => { const pr = TLX.state("prop"); return Object.keys(pr.own).reduce((a, k) => a + (+pr.own[k].acc || 0), 0); })(), trh: tr ? tr.h : null,
    notes: TABLET.log.map(n => n.title + " :: " + n.body), herr: window.TLXH && TLXH.err }; })()`;
async function mondays(n) {
  for (let i = 0; i < 520; i++) {
    await ev(`(() => { if (TLX.here("prop")) TLX.prop.step(); GS.hour += 1.5; GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 10); CRASH.cool = 1; return true; })()`);
    await sleep(110);
    if (i % 8 === 7 && (await J("window.__mon.length")) >= n) break;
  }
  for (let i = 0; i < 3; i++) { await ev(`(() => { if (TLX.here("prop")) TLX.prop.step(); GS.hour += 1.5; GS.warmth = 100; return true; })()`); await sleep(150); }
  await sleep(7500);
  return J(BOOKS);
}
const sum = a => a.reduce((t, v) => t + v, 0);

await boot();
await ev("tutSkip(); true"); await sleep(1500);

// 1: the save
const made = await J(`(() => { TUT.stage = 99; GS.cash = 90000; GS.apps.realestate = true; TLX.setOn("police", false); TLX.setOn("traffic", false); TLX.setOn("shiplog", false); /* 6.3c2a: the stipend alone is counted here */ TLXPL.PDR.mine = 0; WX.at = () => 0; GS.storm = 0;
  const flat = TLXH.sign("strand3");
  const b = TLX.prop.buy("slettnes"); TLX.lights.step(); GS.hour += 0.05; TLX.lights.step(); { const lr = TLX.lights.rec("slettnes"); lr.oil = 180; lr.on = true; lr.low = false; }   /* the lamp's clock has started (the keys' first day is behind it) and the tank is full: nights of burning ahead */
  GS.delivered = Math.max(GS.delivered, 60); GS.own.parts.hitch = "groomer"; const trail = TLXSK.take("lys");
  const rs = TLXPL.con.routes(), pl = TLX.state("plow"), mk = (r, strikes) => { pl.con[r.id] = { name: r.name, since: GS.hour, strikes, due: {}, cover: false, told: false, warned: false, clean: true, wk: 0, wkM: 0 }; };
  mk(rs[0], 0); mk(rs[1], 1);
  pl.conLast = [{ d: "plant 2", road: rs[0].name, pay: 520, m: 2400, w: 0, lapsed: false, dn: 5, dc: 500 }, { d: "plant 1", road: rs[0].name, pay: 300, m: 1200, w: 0, lapsed: false, dn: 3, dc: 300 }];
  TLX.staff.tick();
  const a = TLX.staff.post({ id: "plow:" + rs[0].id, role: "plowdriver" }); Object.assign(a, { xp: 8, xpReal: 8, wage: 200, kit: "own" }); a.tr = { honest: true, temper: 0, work: 1.2 }; const hired = TLX.staff.hire(a.id);
  GS.lic = GS.lic || {}; GS.lic.freight = true; TLXV.buy("plowtruck");
  GS.cash = 30000; save();
  const st = TLX.state("staff"), ho = TLX.state("housing");
  return { flat, rent: ho.ten && ho.ten.rent, listing: b && TLX.prop.owns("slettnes"), trail, roads: [rs[0].id, rs[1].id], names: [rs[0].name, rs[1].name], hired, crew: st.crew.map(m => [m.place, m.wage, m.kit]), skill: TLXPL.pdr.skill(TLX.staff.at("plow:" + rs[0].id), rs[0].id), day: CAL.now().label, h: GS.hour }; })()`);
console.log("1", JSON.stringify(made));
ok(made.flat && made.rent === 62 && made.listing && made.trail && made.hired && made.crew.length === 1 && made.skill > 0, "1 the save: Strandgata 3 rented ($62 a week), Slettnes station and its lamp, the lysløype held, the " + made.names[0] + " with a working driver and a two-week record ($300, $500), the " + made.names[1] + " bare with a warning on file (" + made.day + ")");
const R0 = made.names[0], R1 = made.names[1];
const home = JSON.parse(await stored());
const away = JSON.parse(JSON.stringify(home)); away.x.region = "proving";

// 2: at home, three Mondays
errors.length = 0;
await reload(home); await ev(SETUP); await sleep(1200);
const fpH = await J(FP);
const H2 = await mondays(2);
const H3 = await mondays(3);
console.log("2 home after two", JSON.stringify(H2));
console.log("2 home after three", JSON.stringify(H3));
ok(H3.mon.length === 3 && errors.length === 0, "2 at home three Mondays settle with no page error (" + H3.mon.map(m => m.d).join(", ") + ")" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
ok(H2.flat && H2.flat.arrears === 0 && H2.flat.paidWk === H2.hwk && H2.hwk > 0, "2 the flat's rent is taken on the Mondays at home (paid for Monday " + H2.flat.paidWk + ", no arrears)");
const linesOf = (B, road) => B.lines.filter(q => q.road === road && !/^plant/.test(q.d));
ok(linesOf(H2, R0).length === 2 && linesOf(H2, R0).every(q => q.pay === 0 && !q.away) && typeof linesOf(H2, R0)[0].dc === "number", "2 at home with no snow the driver's road earns nothing in two weeks, and its statement lines carry the driver's sum (dc " + linesOf(H2, R0)[0].dc + ")");
ok(H2.con.find(c => c.id === made.roads[1]).strikes === 0, "2 at home a clean week strikes the bare road's warning off");

// 3: abroad
errors.length = 0;
await reload(away); await ev(SETUP); await sleep(1500);
const a3 = await J(`({ rg: RG.id, marked: TLX.systems.filter(d => d.mondayAway).map(d => d.id).sort(), on: TLX.systems.filter(d => d.mondayAway).map(d => d.on), apps: ["homes", "plow", "lights", "loyper", "staff"].filter(id => TABLET.byId[id]), cash: Math.round(GS.cash), ten: !!TLX.state("housing").ten })`);
console.log("3", JSON.stringify(a3));
ok(a3.rg === "proving" && errors.length === 0 && a3.cash === 30000 && a3.ten, "3 the save boots in the proving ground with no page error, the lease and $30,000 along");
ok(JSON.stringify(a3.marked) === JSON.stringify(["housing", "plow", "police", "prop", "staff"]) && a3.on.every(v => v === false) && a3.apps.length === 0, "3 five systems are off here and settle their books all the same (" + a3.marked.join(", ") + "); none of their apps is on the tablet");
const before = JSON.parse(await ev("JSON.stringify(TLX.dump().sys)"));
const A2 = await mondays(2);
console.log("3 away after two", JSON.stringify(A2));
ok(errors.length === 0 && !A2.herr, "3 two weeks abroad with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : "") + (A2.herr ? " housing: " + A2.herr : ""));
ok(A2.mon.length === 2 && A2.mon[0].d === H2.mon[0].d && A2.mon[1].d === H2.mon[1].d, "3 the same two Mondays (" + A2.mon.map(m => m.d).join(", ") + ")");
ok(A2.flat && A2.flat.paidWk === H2.flat.paidWk && A2.hwk === H2.hwk && A2.flat.arrears === 0 && A2.hdT === H2.hdT, "3 the flat: rent taken on the same Mondays abroad (Monday " + A2.flat.paidWk + "), no arrears, the day count where it is at home (" + A2.hdT + ")");
ok(A2.flat.defects === H2.flat.defects, "3 the flat's days went by the same (faults on file: " + A2.flat.defects + " abroad, " + H2.flat.defects + " at home)");
{
  const l0 = linesOf(A2, R0), l1 = linesOf(A2, R1);
  console.log("3 lines", JSON.stringify(l0), JSON.stringify(l1));
  ok(l0.length === 2 && l0.every(q => q.away === 1 && q.pay === 400 && q.dc === 400), "3 the driver's road earns its record each Monday abroad: $" + l0.map(q => q.pay).join(" then $") + " (the mean of $300 and $500, and then of those and the first week away), marked as paid by the record");
  ok(l1.length === 2 && l1.every(q => q.away === 2 && q.pay === 0 && !q.lapsed) && A2.con.find(c => c.id === made.roads[1]).strikes === 1, "3 the road with no driver waits: nothing earned, its warning neither struck off nor added to");
  ok(A2.con.every(c => c.aw === undefined && c.wk === 0), "3 no working field is left on the contracts");
  ok(A2.wages.length === 2 && Math.abs(A2.wages[0] - H2.wages[0]) <= 3 && Math.abs(A2.wages[1] - H2.wages[1]) <= 3 && Math.abs(sum(A2.wages) - sum(H2.wages)) <= 1 && A2.owedW === 0, "3 the driver is paid the same wages abroad ($" + A2.wages[1] + " then $" + A2.wages[0] + "; at home $" + H2.wages[1] + " then $" + H2.wages[0] + ")");
  ok(A2.notes.some(n => /^Kommunen · week to/.test(n) && /while you are away: \$400/.test(n)), "3 the kommune's statement is told abroad: " + (A2.notes.find(n => /^Kommunen/.test(n)) || "(none)"));
  ok(!A2.notes.some(n => /Kjøllefjord|quay|ferry|NaN|undefined/i.test(n)), "3 no note abroad names Kjøllefjord, the quay or a ferry, or shows NaN");
}

// 4: the money
{
  const lampH = sum(H2.lamp), trailH = H2.trail.net, dH = H2.cash + H2.pend - 30000 - lampH - trailH, dA = A2.cash + A2.pend - 30000 - 800;
  console.log("4 the ski trail at home in two weeks: $" + trailH + " (its pay less the lamps' power); abroad: $" + A2.trail.net);
  console.log("4 cash: home " + H2.cash + " (lamp stipend " + lampH + "), away " + A2.cash + " (roads by the record 800)");
  ok(Math.abs(dA - dH) <= 4, "4 the rest of the two weeks moved the cash the same: " + dA + " abroad without the road's $800, " + dH + " at home without the lamp's $" + lampH + " (rent, wages, lets)");
  ok(A2.lamp.length === 0 && A2.lhT === before.lights.s.hT && A2.trh === before.trails.s.h, "4 the lamp and the ski trail did not move abroad (their clocks stand where they were: lamp hour " + A2.lhT + ", trail hour " + A2.trh + ")");
  const now = JSON.parse(await ev("JSON.stringify(TLX.dump().sys)")), ids = await J("TLX.systems.filter(d => d.on === false && !d.mondayAway).map(d => d.id)"), diff = [];
  for (const id of ids) if (JSON.stringify(now[id]) !== JSON.stringify(before[id])) diff.push(id);
  ok(ids.length >= 15 && diff.length === 0, "4 the other " + ids.length + " Nordkinn systems' saved state is untouched after two weeks abroad" + (diff.length ? " (changed: " + diff.join(", ") + ")" : ""));
}

// 5: home again
await ev("save(); true");
const back = JSON.parse(await stored()); back.x.region = "nordkinn";
// 4b (on a copy of the books: none of this goes home): the same road with a driver in a truck of YOURS
{
  const m3 = await J(`(() => { const s = TLX.state("plow"), id = ${JSON.stringify(made.roads[0])}, m = TLX.staff.at("plow:" + id), q = s.pdr[id], T = ((TLXV.state().lands || {}).nordkinn || { owned: [] }).owned.find(r => r.id === "plowtruck") /* since 16.2b1 the truck stands in the Nordkinn's set while you are abroad; since 16.2b2b2a the driver's truck is read from there */;
    if (!m || !q || !T) return { err: "no driver, record or truck: " + !!m + !!q + !!T };
    m.kit = "mine"; q.truck = T.uid; if (!s.blades[T.uid]) s.blades[T.uid] = { id: "b35", cond: 100, throw: "r" };
    const sys = TLX.systems.find(d => d.id === "plow"), run = (fuel, cond, lab) => { s.awN = 0; /* 16.2d3a: each of these is a first week away */ T.fuel = fuel; s.blades[T.uid].cond = cond; const c0 = GS.cash; sys.monday({ label: lab }); const l = s.conLast.find(v => v.road === ${JSON.stringify(R0)}); return { pay: Math.round(GS.cash - c0), line: l.pay, away: l.away || 0, fuel: +T.fuel.toFixed(2), cond: +s.blades[T.uid].cond.toFixed(2) }; };
    const full = run(60, 100, "t full"), dry = run(2, 100, "t dry"), rag = run(60, 5, "t ragged"); q.truck = null; const none = run(60, 100, "t none");
    return { full, dry, rag, none, strikes: s.con[id].strikes }; })()`);
  console.log("4b", JSON.stringify(m3));
  ok(!m3.err && m3.full.pay > 300 && m3.full.away === 1 && m3.full.fuel < 60 && m3.full.fuel > 40 && m3.full.cond < 100 && m3.full.cond > 60, "4b a driver in your truck earns the record too, on your diesel and your cutting edge: $" + (m3.full && m3.full.pay) + ", " + (m3.full && (60 - m3.full.fuel).toFixed(1)) + " L, the edge 100 -> " + (m3.full && m3.full.cond));
  ok(!m3.err && m3.dry.pay === 0 && m3.dry.fuel === 2 && m3.dry.away === 2 && m3.rag.pay === 0 && m3.rag.cond === 5 && m3.none.pay === 0, "4b a dry tank, a ragged edge or no truck assigned: nothing earned, nothing burned");
}
errors.length = 0;
await reload(back); await ev(SETUP); await sleep(2500);
const fp = await J(FP);
ok(fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && fp.yards === fpH.yards && fpH.hg === WANT.hg && fpH.yards >= WANT.yards && fp.rg === "nordkinn", "5 home again: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.yards + " yards)");
await ev(`(() => { GS.hour += 0.05; return true; })()`); await sleep(2500);
const B0 = await J(BOOKS);
console.log("5 back", JSON.stringify(B0));
ok(errors.length === 0 && !B0.herr, "5 the first seconds at home with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
const trailBack = B0.trail && A2.trail ? B0.trail.net - A2.trail.net : 0;
ok(B0.flat && B0.flat.paidWk === A2.flat.paidWk && B0.flat.arrears === 0 && Math.abs(B0.cash - A2.cash - trailBack) <= 1, "5 nothing settles twice on the return: the rent paid for Monday " + B0.flat.paidWk + " once, the cash as the trip left it but for the ski trail's Mondays of the trip, settled in the walk home (16.2d3b2: $" + trailBack + "; cash $" + B0.cash + ")");
ok(B0.con.length === 2 && B0.con.find(c => c.id === made.roads[1]).strikes === 1 && linesOf(B0, R0).length === 2, "5 both roads still held, the bare road's warning still one (nothing lay shut on it when you left)");
ok(B0.lit > A2.lit + 10 && Math.abs(B0.lhT - B0.h) < 0.2, "5 the lamp's own clock caught up the trip: " + B0.lit + " lamp hours waiting for Monday (" + A2.lit + " when you left), " + B0.oil + " L left");
ok(B0.trail && B0.trail.taken === 1 && Math.abs(B0.trh - Math.floor(B0.h)) <= 1 && B0.trail.last > A2.trail.last, "5 the ski trail is still yours, its clock is at the hour and the trip's Mondays are on its statements (the whole trip walked, 16.2d3b2: " + B0.trail.last + " lines, " + A2.trail.last + " when you left)");
const B3 = await mondays(1);
console.log("5 home after the third", JSON.stringify(B3));
{
  const lh = sum(H3.lamp), lb = sum(B3.lamp);
  ok(B3.mon.length === 1 && B3.mon[0].d === H3.mon[2].d && errors.length === 0, "5 the third Monday settles at home (" + B3.mon[0].d + ")" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
  ok(lb > 0 && Math.abs(lb - lh) <= Math.max(12, lh * 0.04), "5 the lamp's stipend for the whole trip is paid on that Monday: $" + lb + ", against $" + lh + " over the same three Mondays at home");
  ok(B3.flat && B3.flat.paidWk === H3.flat.paidWk && B3.flat.arrears === 0, "5 the flat's third rent is taken at home as usual (Monday " + B3.flat.paidWk + ")");
  const l0 = linesOf(B3, R0);
  ok(l0.length === 3 && !l0[0].away && (l0[0].dn > 0 ? l0[0].pay > 0 : l0[0].pay === 0), "5 the driver's road is on the snow's clock again, not the record: $" + l0[0].pay + " for the " + l0[0].dn + " stretches the driver opened (16.2d3b3: the snow of the trip's last three days lies on the roads on the return, by this game's own weather: the first frames at home run before the test stills it; a quiet return is $0)");
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
