// 4.2b1 driveways at NIGHT, TAKE ON / DROP by PAD (d-pad walk + A), then snow in + reload (beta, v310).
import { boot, ev, sleep, done, reload, padSet, padOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const section = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };
const tap = async b => { await padSet({ [b]: 1 }); await sleep(160); await padSet(); await sleep(300); };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); if (window.TLXT) TLXT.hold = true; GS.warmth = 100; true`);
await sleep(600);
await ev(`GS.hour = 46; TLX.state("roads").h = 46; GS.cash = 40000; TLXV.buy("pickup"); true`); await sleep(500);
const uid = await ev(`TLXV.state().owned.find(r => r.id === "pickup").uid`);
await ev(`TLX.state("plow").blades[${JSON.stringify(uid)}] = { id: "b23", cond: 100, throw: "r" }; TLXPL.tidy(); TLXV.swapTo(${JSON.stringify(uid)}); FOOT.on = false; true`); await sleep(600);
console.log("hour of day", await ev(`GS.hour % 24`));
let keys = [];
await section("A pad walk to a TAKE ON button at night", async () => {
  keys = await J(`TLXPL.drv.list().map(c => c.key)`);
  await ev(`TABLET.toggle(true, "plow"); true`); await sleep(500);
  const n0 = await J(`Object.keys(TLX.state("plow").drv || {}).length`);
  let hit = null;
  for (let i = 0; i < 14 && !hit; i++) {
    await tap(13);
    { const f = await ev("TABLET.focus"); console.log("   focus", f); hit = /^pld:/.test(String(f)) ? f : null; }
  }
  console.log("  focus on", hit);
  ok(!!hit, "d-pad down reaches a drive's TAKE ON button");
  await tap(0);
  const n1 = await J(`Object.keys(TLX.state("plow").drv || {}).length`);
  ok(n1 === n0 + 1, `pad A takes the drive on (${n0} -> ${n1})`);
  const txt = await ev(`$("tabS").textContent`);
  ok(/YOURS/.test(txt) && true && !/NaN|undefined/.test(txt), "card reads YOURS, no NaN/undefined");
});
await section("B snow in at night, reload keeps it", async () => {
  const k = (await J(`Object.keys(TLX.state("plow").drv || {})`))[0];
  if (!k) { ok(false, "no taken drive"); return; }
  await ev(`(() => { const w = WX.at; WX.at = () => 1; for (let t = 0; t < 4; t += 1.5) { GS.hour += 1.5; TLX.state("roads").h = GS.hour; TLXPL.drv.step(); } WX.at = w; return true; })()`);
  const a = await J(`TLX.state("plow").drv[${JSON.stringify(k)}]`);
  console.log("  after storm", JSON.stringify(a));
  ok(a && a.s > 0, "drive is snowed in after a 4 h storm at night");
  await ev(`api_save = 0; typeof save === "function" ? save() : 0; true`).catch(() => { });
  const jobsBefore = await J(`jobsList().filter(r => r.kind === "plowdrv").length`);
  ok(jobsBefore === 1, "one Jobs row (" + jobsBefore + ")");
  await reload();
  await sleep(1200);
  const b = await J(`TLX.state("plow").drv[${JSON.stringify(k)}]`);
  ok(b && b.s > 0 && b.s === a.s, `reload keeps the snow (${a && a.s} -> ${b && b.s})`);
  console.log("  hour after reload", await ev(`GS.hour % 24`));
});
await section("C pad DROP", async () => {
  await ev(`TABLET.toggle(true, "plow"); true`); await sleep(500);
  const k = (await J(`Object.keys(TLX.state("plow").drv || {})`))[0];
  let hit = null;
  for (let i = 0; i < 20 && !hit; i++) {
    await tap(13);
    { const f = await ev("TABLET.focus"); console.log("   focus", f); hit = /^pld:/.test(String(f)) ? f : null; }
  }
  console.log("  focus on", hit);
  ok(!!hit, "d-pad reaches a button on the taken drive's card");
  const before = await J(`TLX.state("plow").drv[${JSON.stringify(k)}]`);
  await tap(0);
  const after = await J(`TLX.state("plow").drv[${JSON.stringify(k)}] || null`);
  console.log("  drop: before", JSON.stringify(before), "after", JSON.stringify(after), "toasts", JSON.stringify(await J(`(window.__tsaw||[]).slice(-3)`)));
  ok(!after, "pad A on a taken, snowed-in drive hands it back");
  console.log("  off list", JSON.stringify(await J(`TLX.state("plow").drvOff || null`)));
});
await padOff();
await done(fails ? 1 : 0);
