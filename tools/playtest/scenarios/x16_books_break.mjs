// Beta break test for 16.1b2b1 (books abroad): the plow settle with odd records: no history, driver with no record,
// stale truck uid, NaN fuel, huge history, driver let go, rent with no flat. Calls the plow/housing Monday abroad directly.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_books_break.mjs
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
await boot(); await ev("tutSkip(); true"); await sleep(1500);
await ev(`(() => { TUT.stage = 99; GS.cash = 50000; GS.apps.realestate = true; TLX.setOn("police", false); TLX.setOn("traffic", false);
  GS.lic = GS.lic || {}; GS.lic.freight = true; TLXV.buy("plowtruck");
  const rs = TLXPL.con.routes(), pl = TLX.state("plow");
  for (const r of rs.slice(0, 3)) pl.con[r.id] = { name: r.name, since: GS.hour, strikes: 0, due: {}, cover: false, told: false, warned: false, clean: true, wk: 0, wkM: 0 };
  TLX.staff.tick(); const a = TLX.staff.post({ id: "plow:" + rs[0].id, role: "plowdriver" }); Object.assign(a, { xp: 8, xpReal: 8, wage: 200, kit: "own" }); a.tr = { honest: true, temper: 0, work: 1.2 }; TLX.staff.hire(a.id);
  save(); return true; })()`);
const home = JSON.parse(await stored()); const away = JSON.parse(JSON.stringify(home)); away.x.region = "proving";
errors.length = 0;
await reload(away); await ev("tutSkip(); TUT.stage = 99; WX.at = () => 0; GS.storm = 0; true"); await sleep(2000);
const run = async (label, setup) => {
  const r = await J(`(() => { try { const s = TLX.state("plow"); ${setup}; const c0 = GS.cash; const sys = TLX.systems.find(d => d.id === "plow"); sys.monday({ label: "${label}" });
    return { dc: Math.round(GS.cash - c0), nan: Number.isNaN(GS.cash), lines: s.conLast.slice(0, 4).map(q => [q.road, q.pay, q.away]) }; } catch (e) { return { throw: e.message }; } })()`);
  console.log(label, JSON.stringify(r));
  ok(!r.throw && !r.nan && Number.isFinite(r.dc), label + ": no throw, cash finite (" + (r.throw || r.dc) + ")");
  return r;
};
await run("empty history", `s.conLast = []`);
await run("history of nonsense", `s.conLast = [{d:"x",road:"?",pay:NaN},{d:"y",road:"?",pay:-500},{pay:1e12,road:"?"}]`);
await run("driver no record", `s.pdr = {}`);
await run("stale truck uid", `for (const id in s.pdr) { s.pdr[id].truck = "gone"; } for (const m of TLX.state("staff").crew) m.kit = "mine"`);
await run("NaN fuel", `const T = TLXV.state().owned.find(r => r.id === "plowtruck"); T.fuel = NaN; for (const id in s.pdr) s.pdr[id].truck = T.uid`);
await run("no contracts", `s.con = {}`);
await run("housing no flat", `TLX.state("housing").ten = null`);
await ev("TLX.systems.find(d => d.id === 'housing').monday({label:'h'}); true");
ok(Number.isFinite(await J("GS.cash")), "housing monday with no flat finite");
ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
await ev("save(); true");
const s2 = JSON.parse(await stored()); await reload(s2); await sleep(2000);
ok(errors.length === 0, "reload after odd books no page errors");
console.log(fails ? "FAILED " + fails : "all passed");
await done(fails ? 1 : 0);
