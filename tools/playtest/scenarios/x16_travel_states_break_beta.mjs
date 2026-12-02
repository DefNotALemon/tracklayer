// Beta break test for 16.2a travelWhy: does the crossing refuse (or survive) odd moments?
// States: crashed/flying, inside a room, mid-mount, garage open, settings open, a job's fail clock, ferry riding, cash 0 with fare.
// Prints one line per state: the refusal or "ALLOWED" (a crossing that would start). Never presses cross.
import { boot, ev, sleep, done, errors } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e} ?? null)`));
await boot();
await sleep(1500);
await ev(`(() => { tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.cash = 5000; })()`);
await sleep(800);
const W = e => J(`(() => { ${e}; return travelWhy("proving"); })()`);
const out = [];
const t = async (name, setup, undo) => {
  let r; try { r = await W(setup); } catch (x) { r = "THROW " + String(x).slice(0, 120); }
  out.push([name, r]);
  console.log(String(r === "" ? "ALLOWED" : r).padEnd(60), "<-", name);
  if (undo) await ev(`(() => { ${undo} })()`);
  await sleep(200);
};
await t("baseline riding", "");
await t("on foot", "FOOT.on = true", "FOOT.on = false");
await t("crash flying", "crashEject('test', 0, 1, 25, null)", "crashCancel(); FOOT.on = false");
await t("settings open", "toggleSettings(true, 'game')", "toggleSettings(false)");
await t("garage open", "GS.garageOpen = true", "GS.garageOpen = false");
await t("god menu open", "toggleGod(true)", "toggleGod(false)");
await t("tablet open", "TABLET.toggle(true, 'map')", "TABLET.close(true)");
await t("inside a room", "INT.on = true", "INT.on = false");
await t("mounting", "FOOT.on = true; mount()", "crashCancel(); FOOT.on = false; MNT.on = false");
await t("dead", "GS.dead = true", "GS.dead = false");
await t("cash below fare", "GS.cash = -5", "GS.cash = 5000");
await t("cash NaN", "GS.cash = NaN", "GS.cash = 5000");
await t("tutorial stage 2", "TUT.stage = 2", "TUT.stage = 99");
await t("towed (tow state)", "if (typeof TOW !== 'undefined') TOW.on = true", "if (typeof TOW !== 'undefined') TOW.on = false");
await t("ferry aboard", "if (typeof TLX !== 'undefined' && TLX.state('ferry')) TLX.state('ferry').aboard = true", "if (TLX.state('ferry')) TLX.state('ferry').aboard = false");
const bad = out.filter(([n, r]) => r === "" && !/baseline|tablet|god|settings|garage|cash NaN/.test(n));
console.log("ALLOWED where a refusal was expected:", bad.map(b => b[0]).join(", ") || "none");
console.log(errors.length ? "page errors: " + errors.slice(0, 3).join(" | ") : "page errors: none");
await done();
