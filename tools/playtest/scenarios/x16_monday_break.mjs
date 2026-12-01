// Beta break test for 16.1b2a (Mondays abroad): reload abroad right after a Monday settled (no double settle),
// then switch the same save between lands mid-week, and read what the Real Estate / Properties pages say abroad.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_monday_break.mjs
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; Math.random = () => 0.01;
  window.__mon = []; const m0 = TLX.monday; TLX.monday = w => { window.__mon.push(w && w.label); return m0.call(TLX, w); }; return true; })()`;
const BOOKS = `(() => { const st = TLX.state("staff"), po = TLX.state("police"), pr = TLX.state("prop");
  return { cash: GS.cash, h: +GS.hour.toFixed(1), mon: window.__mon, wages: st.last.map(q => q.wages), fine: po.owed, lets: pr.last.length, notes: TABLET.log.map(n => n.title).length }; })()`;
async function toMonday(max = 340) {
  for (let i = 0; i < max; i++) {
    await ev(`(() => { if (TLX.here("prop")) TLX.prop.step(); GS.hour += 1.5; GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 10); CRASH.cool = 1; return true; })()`);
    await sleep(110);
    if (i % 8 === 7 && (await J("window.__mon.length")) >= 1) break;
  }
  await sleep(6000);
}
await boot(); await ev("tutSkip(); true"); await sleep(1500);
const made = await J(`(() => { TUT.stage = 99; GS.cash = 60000; GS.apps.realestate = true; TLX.setOn("police", false); TLX.setOn("traffic", false);
  reBuy("fjellbu"); TLX.prop.buy("slettnes"); TLX.staff.tick();
  const a = TLX.staff.post({ id: "pr:slettnes", role: "caretaker" }); Object.assign(a, { xp: 8, xpReal: 8, wage: 70 }); a.tr = { honest: true, temper: 0, work: 1.2 }; TLX.staff.hire(a.id);
  TLX.state("police").owed = 100; GS.cash = 20000; save(); return true; })()`);
const home = JSON.parse(await stored()); const away = JSON.parse(JSON.stringify(home)); away.x.region = "proving";

errors.length = 0;
await reload(away); await ev(SETUP); await sleep(1500);
await toMonday();
const A1 = await J(BOOKS); console.log("A1", JSON.stringify(A1));
ok(A1.mon.length >= 1 && A1.wages.length >= 1, "1 a Monday settled abroad");
// reload at once (the page saves on the way out), same clock: nothing may settle twice
const s1 = JSON.parse(await stored()); await reload(s1); await ev(SETUP); await sleep(3000);
const A2 = await J(BOOKS); console.log("A2", JSON.stringify(A2));
ok(A2.fine === A1.fine && Math.abs(A2.cash - A1.cash) < 1 && A2.wages.length === A1.wages.length, `2 reload after the Monday: fine ${A1.fine}->${A2.fine}, cash ${A1.cash}->${A2.cash}, wage rows ${A1.wages.length}->${A2.wages.length}`);
// same save carried home mid-week: books keep and the clock does not settle the Monday again
const s2 = JSON.parse(await stored()); s2.x.region = "nordkinn"; delete s2.x.region;
await reload(s2); await ev(SETUP); await sleep(3000);
const H1 = await J(BOOKS); console.log("H1", JSON.stringify(H1));
ok(H1.fine === A1.fine && H1.wages.length === A1.wages.length && H1.mon.length === 0, `3 carried home: fine ${H1.fine}, wage rows ${H1.wages.length}, Mondays fired on arrival ${H1.mon.length}`);
// abroad again with a save that has no region key at all (an old save) must play at home
const old = JSON.parse(JSON.stringify(s2)); delete old.x.region; await reload(old); await sleep(1500);
ok((await J("TLX.region()")) === "nordkinn" || (await J("RG.id")) === "nordkinn", "4 a save with no region plays on the Nordkinn");
// Real Estate abroad
await reload(away); await ev(SETUP); await sleep(1500);
const txt = await J(`(() => { const o = []; for (const id of ["realestate", "properties", "staff"]) { try { TABLET.toggle(true, id); } catch (e) { o.push(id + " THROW " + e.message); } } return o; })()`);
await sleep(600);
const re = await ev(`(() => { TABLET.toggle(true, "realestate"); return 1; })()`); await sleep(600);
const t = await ev(`$("tabS").textContent`);
console.log("RE abroad:", String(t).slice(0, 400));
ok(!/NaN/.test(String(t)), "5 Real Estate abroad has no NaN");
ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
console.log(fails ? "FAILED " + fails : "all passed");
await done(fails ? 1 : 0);
