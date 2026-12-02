// Beta break: a bladed pickup with the blade down, a drive taken on and a road contract signed, carried into the
// proving ground (region "proving") and back. Looks for page errors, NaN, plow state lost, Plow app text junk.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x4_blade_abroad_beta.mjs
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 30000; TUT.stage = 99; WX.at = () => 0; GS.storm = 0; true`); await sleep(600);
await ev(`TLXV.buy("pickup"); true`); await sleep(300);
const uid = await ev(`TLXV.state().owned[0].uid`), QU = JSON.stringify(uid);
await ev(`TLXPL.fit(${QU}, "b23"); true`); await sleep(300);
await ev(`TLXV.swapTo(${QU}); FOOT.on = false; true`); await sleep(600);
const sign = await J(`(() => { try { const r = TLXPL.con.sign(Object.keys(TLXPL.con).find(k => typeof TLXPL.con[k] === "object") || "dyfjord"); return String(r); } catch (e) { return "threw " + e.message; } })()`);
console.log("sign:", sign);
await ev(`(() => { const b = TLXPL.rt(${QU}); b.down = true; TLX.state("plow").blades[${QU}].throw = "l"; save(); return true; })()`); await sleep(500);
const before = await J(`({ bl: TLX.state("plow").blades[${QU}], con: Object.keys(TLX.state("plow").con || {}) })`);
console.log("before", JSON.stringify(before));
const cur = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
const away = JSON.parse(JSON.stringify(cur)); away.x = away.x || {}; away.x.region = "proving";
await reload(away); await sleep(2500); errors.length = 0;
ok((await J("RG.id")) === "proving", "booted proving");
await ev("FOOT.on = false; CRASH.cool = 1; GS.warmth = 100; true"); await sleep(3000);
ok(errors.length === 0, "3 s in the proving ground with a plow state, no page error " + JSON.stringify(errors.slice(0, 2)).slice(0, 300));
const st = await J(`({ bl: TLX.state("plow") && TLX.state("plow").blades, here: !!(window.TLX && TLX.here && TLX.here("plow")), hint: (()=>{ try { return TLXPL.hint(); } catch (e) { return "threw " + e.message; } })() })`);
console.log("abroad", JSON.stringify(st).slice(0, 400));
ok(!/threw|NaN|undefined/.test(JSON.stringify(st.hint)), "plow hint abroad is clean: " + JSON.stringify(st.hint));
ok(JSON.stringify(st.bl || {}).includes(uid.toString()) || st.bl && Object.keys(st.bl).length > 0, "blade record survives in the save abroad");
for (const app of ["plow", "garage", "staff"]) {
  await ev(`TABLET.toggle(true, ${JSON.stringify(app)}); true`); await sleep(500);
  const t = await J(`({ n: ($("tabS").textContent || "").length, app: $("tabS").dataset.app, txt: ($("tabS").textContent || "").replace(/\\s+/g, " ").slice(0, 160) })`);
  console.log(app, JSON.stringify(t));
  ok(!/NaN|undefined|Infinity/.test(t.txt) && !/nordkinn|kj.llefjord/i.test(t.txt), `app ${app} abroad: no junk, no Nordkinn words`);
  ok(errors.length === 0, `app ${app} opens with no page error`); errors.length = 0;
}
await ev("TABLET.toggle(false); true");
await ev("save(); true"); await sleep(400);
const cur2 = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
ok(cur2.x && cur2.x.region === "proving", "saved region proving");
const home = JSON.parse(JSON.stringify(cur2)); home.x.region = "nordkinn";
await reload(home); await sleep(2500); errors.length = 0;
ok((await J("RG.id")) === "nordkinn", "back at the Nordkinn");
const after = await J(`({ bl: TLX.state("plow").blades[${QU}], con: Object.keys(TLX.state("plow").con || {}), owned: TLXV.state().owned.length })`);
console.log("after", JSON.stringify(after));
ok(JSON.stringify(after.bl) === JSON.stringify(before.bl), "blade record identical after the round trip");
ok(after.owned === 1, "truck still owned");
ok(JSON.stringify(after.con) === JSON.stringify(before.con), "contracts kept");
await sleep(2500);
ok(errors.length === 0, "no page error after return " + JSON.stringify(errors.slice(0, 2)).slice(0, 300));
await done(fails ? 1 : 0);
