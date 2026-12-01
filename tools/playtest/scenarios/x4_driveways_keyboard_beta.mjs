// 4.2 driveways + lots by KEYBOARD (beta v310). was: PAD (d-pad walk + A), then snow in + reload (beta, v310).
import { boot, ev, sleep, done, reload, tap as ktap } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const section = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };
const tap = async c => { await ktap(c, 90); await sleep(300); };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); if (window.TLXT) TLXT.hold = true; GS.warmth = 100; true`);
await sleep(600);
await ev(`GS.hour = 46; TLX.state("roads").h = 46; GS.cash = 40000; TLXV.buy("pickup"); true`); await sleep(500);
const uid = await ev(`TLXV.state().owned.find(r => r.id === "pickup").uid`);
await ev(`TLX.state("plow").blades[${JSON.stringify(uid)}] = { id: "b23", cond: 100, throw: "r" }; TLXPL.tidy(); TLXV.swapTo(${JSON.stringify(uid)}); FOOT.on = false; true`); await sleep(600);
console.log("hour of day", await ev(`GS.hour % 24`));
let keys=[];
const walk = async (re, max) => { let hit = null; for (let i = 0; i < max && !hit; i++) { await tap("ArrowDown"); const f = String(await ev("TABLET.focus")); console.log("   focus", f); if (re.test(f)) hit = f; } return hit; };
await section("A keyboard: drive TAKE ON with Enter at night", async () => {
  await ev(`TABLET.toggle(true, "plow"); true`); await sleep(500);
  const n0 = await J(`Object.keys(TLX.state("plow").drv || {}).length`);
  const hit = await walk(/^pld:/, 14);
  ok(!!hit, "ArrowDown reaches a drive button");
  await tap("Enter");
  const n1 = await J(`Object.keys(TLX.state("plow").drv || {}).length`);
  ok(n1 === n0 + 1, `Enter takes the drive on (${n0} -> ${n1})`);
  const txt = await ev(`$("tabS").textContent`);
  ok(/YOURS/.test(txt) && !/NaN|undefined/.test(txt), "card reads YOURS");
});
await section("B keyboard: lot button with Enter", async () => {
  await ev(`TABLET.toggle(true, "plow"); true`); await sleep(500);
  const hit = await walk(/^pll:/, 30);
  ok(!!hit, "ArrowDown reaches a lot button (" + hit + ")");
  const l0 = await J(`JSON.stringify(TLX.state("plow").lots || null).length`);
  await tap("Enter");
  const l1 = await J(`JSON.stringify(TLX.state("plow").lots || null).length`);
  console.log("  lots state len", l0, "->", l1, (await ev(`$("tabS").textContent`)).slice(0, 200));
});
await section("C Escape/Backspace back out", async () => {
  await tap("Escape");
  console.log("  open after Esc:", await ev("TABLET.open"), "app", await ev("TABLET.app"));
  await tap("Backspace");
  console.log("  open after Bksp:", await ev("TABLET.open"));
  const st = await J(`({ hint: ($("wnHint")||{}).textContent || "", foot: FOOT.on })`);
  console.log("  ", JSON.stringify(st));
});
await done(fails ? 1 : 0);
