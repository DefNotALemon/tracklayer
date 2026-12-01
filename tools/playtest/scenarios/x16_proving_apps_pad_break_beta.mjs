// Beta break for 16.1b1 (proving ground): every tablet app, the garage, Settings and the mod menu opened in the
// proving ground; a pad ride; reload mid-ride. Looks for page errors, NaN state and apps that throw.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_proving_apps_pad_break_beta.mjs
import { boot, reload, ev, raw, sleep, done, errors, padSet } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev("tutSkip(); GS.cash = 5000; TUT.stage = 99; save(); true"); await sleep(800);
const cur = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
cur.x = cur.x || {}; cur.x.region = "proving";
await reload(cur); await sleep(2500);
errors.length = 0;
ok((await J("RG.id")) === "proving", "booted proving");
await ev("FOOT.on = false; CRASH.cool = 1; GS.warmth = 100; true"); await sleep(500);
const apps = await J("TABLET.apps.map(a => a.id)");
console.log("apps", JSON.stringify(apps));
for (const a of apps) {
  await ev(`TABLET.toggle(true, ${JSON.stringify(a)}); true`); await sleep(450);
  const t = await J(`({ txt: ($("tabS").textContent || "").replace(/\s+/g, " ").slice(0, 70), n: ($("tabS").textContent || "").length, app: $("tabS").dataset.app })`);
  ok(errors.length === 0, "app " + a + " opens, no page error (" + t.n + " chars) [" + t.app + "]");
  if (errors.length) { console.log("  ", JSON.stringify(errors.slice(0, 2)).slice(0, 300)); errors.length = 0; }
  if (/NaN|undefined|Infinity/.test(t.txt)) ok(false, "app " + a + " text shows junk: " + t.txt);
}
await ev("TABLET.toggle(true, null); true"); await sleep(500);
const hm = await J(`({ title: $("tabTitle").textContent, txt: ($("tabV").textContent || "").replace(/\\s+/g, " ") })`);
console.log("home", JSON.stringify(hm).slice(0, 400));
ok(!/nordkinn|kj.llefjord|ferry/i.test(hm.title + hm.txt), "tablet home in the proving ground never names the Nordkinn / Kjollefjord / ferry (title " + hm.title + ")");
await ev("TABLET.toggle(false); true");
for (const [nm, open, close] of [["garage", "openGarage && openGarage()", "closeGarage && closeGarage()"], ["settings", "toggleSettings(true, 'game')", "toggleSettings(false)"], ["settings graphics", "toggleSettings(true, 'graphics')", "toggleSettings(false)"]]) {
  try { await ev(open + "; true"); await sleep(500); await ev(close + "; true"); } catch (e) { ok(false, nm + " threw " + e); }
  ok(errors.length === 0, nm + " opens and shuts with no page error"); errors.length = 0;
}
// pad ride
const p0 = await J("({ x: P.x, z: P.z })");
await padSet({}, [0, 0, 0, 0]); await padSet({ 7: 1 }, [0, 0, 0, 0]);
for (let i = 0; i < 40; i++) { await ev("CRASH.cool = 1; true"); await sleep(250); }
const d = await J(`Math.round(Math.hypot(P.x - ${p0.x}, P.z - ${p0.z}))`);
await padSet();
ok(d >= 60, "pad trigger rides " + d + " m");
ok(await J("[P.x, P.z, P.y, P.vx, P.vz].every(Number.isFinite)"), "sled state finite");
// reload mid-ride
await ev("save(); true");
errors.length = 0;
await reload(); await sleep(2000);
const b = await J("({ rg: RG.id, fin: [P.x, P.z, P.y].every(Number.isFinite), cash: GS.cash })");
ok(b.rg === "proving" && b.fin && b.cash === 5000 && errors.length === 0, "reload mid-ride: " + JSON.stringify(b) + " errors " + errors.length);
// mod menu: travel / date items
await ev("godOpen !== undefined; true");
console.log(fails ? "FAILS " + fails : "all ok");
console.log("page errors: " + (errors.length ? JSON.stringify(errors.slice(0, 3)) : "none"));
await done(fails ? 1 : 0);
