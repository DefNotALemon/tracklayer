// 4.2b1 driveways (beta, tester 1): the one-week lock after two misses: wording by days, edge at the end, and a damaged drvOff table.
import { boot, ev, sleep, done, reload } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const section = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };
const SETUP = `tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } true`;
const KIT = `(() => {
  window.__st = k => { const s = TLX.state("plow").drv[k]; return s ? JSON.parse(JSON.stringify(s)) : null; };
  window.__hrs = h => { for (let t = 0; t < h - 1e-6; t += 1.5) { GS.hour += Math.min(1.5, h - t); TLX.state("roads").h = GS.hour; TLXPL.drv.step(); } return true; };
  window.__storm = h => { const w = WX.at; WX.at = () => 1; __hrs(h); WX.at = w; return true; };
  window.__tsaw = []; if (!window.__tsawI) window.__tsawI = setInterval(() => { for (const m of (TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))) if (!window.__tsaw.includes(m)) window.__tsaw.push(m); }, 80);
  return true; })()`;
const take = async k => { await ev(`TOASTQ.length = 0; $("toasts").textContent = ""; window.__tsaw = []; true`); const r = await ev(`TLXPL.drv.take(${JSON.stringify(k)})`); await sleep(250); return { r, t: await J(`window.__tsaw`) }; };

await boot(); await ev(SETUP); await sleep(600); await ev(KIT);
await ev(`GS.hour = 34; TLX.state("roads").h = 34; GS.cash = 60000; TLXV.buy("pickup"); true`); await sleep(500);
const uid = await ev(`TLXV.state().owned.find(r => r.id === "pickup").uid`);
await ev(`TLX.state("plow").blades[${JSON.stringify(uid)}] = { id: "b23", cond: 100, throw: "r" }; TLXPL.tidy(); TLXV.swapTo(${JSON.stringify(uid)}); FOOT.on = false; true`); await sleep(600);
const K = await J(`TLXPL.drv.list().map(c => c.key)`);
console.log("drives", K.length);

await section("A two misses -> lock; wording by days; edge at the end", async () => {
  const k = K[0];
  await ev(`TLXPL.drv.take(${JSON.stringify(k)}); __storm(3); __hrs(13); __storm(3); __hrs(13); true`);
  const off = await ev(`TLX.state("plow").drvOff[${JSON.stringify(k)}]`), h = await ev(`GS.hour`);
  ok(off > h && !(await J(`__st(${JSON.stringify(k)})`)), `lost, ${(off - h).toFixed(1)} h of lock`);
  let x = await take(k); ok(x.r === false && x.t.some(m => /Ask again in 7 days|Try again in 7 days/.test(m)), "7 days wording: " + JSON.stringify(x.t));
  await ev(`__hrs(${off - (await ev(`GS.hour`)) - 50})`);
  x = await take(k); ok(x.r === false && x.t.some(m => /in 3 days/.test(m)), "<=72 h left says 3 days (or fewer): " + JSON.stringify(x.t));
  await ev(`__hrs(${(await ev(`TLX.state("plow").drvOff[${JSON.stringify(k)}] - GS.hour`)) - 0.8})`);
  x = await take(k); ok(x.r === false && x.t.some(m => /in 1 day\b/.test(m)), "0.8 h left says 1 day: " + JSON.stringify(x.t));
  await ev(`__hrs(1.5)`);
  x = await take(k); ok(x.r === true, "after the week it is taken: " + JSON.stringify(x.t));
  const s = await J(`({ st: __st(${JSON.stringify(k)}), off: TLX.state("plow").drvOff[${JSON.stringify(k)}] })`);
  ok(s.st && s.st.miss === 0 && s.off === undefined, "clean: miss 0, no lock entry " + JSON.stringify(s.off));
});
await section("B damaged drvOff values do not throw or lock for ever", async () => {
  const k = K[1], k2 = K[2];
  await ev(`(() => { const s = TLX.state("plow"); s.drvOff[${JSON.stringify(k)}] = "abc"; s.drvOff[${JSON.stringify(k2)}] = -50; s.drvOff.ghost = 1e9; s.drvOff.nul = null; return true; })()`);
  await ev(`save(); true`); await reload(); await ev(SETUP); await sleep(600); await ev(KIT);
  const o = await J(`TLX.state("plow").drvOff`); console.log("  after reload", JSON.stringify(o));
  ok(!("nul" in o) && typeof o[K[1]] === "undefined", "junk entries dropped on load");
  const x = await take(k); ok(x.r === true, "string-lock drive can be taken: " + JSON.stringify(x.t));
  const x2 = await take(k2); ok(x2.r === true, "negative-lock drive can be taken: " + JSON.stringify(x2.t));
  const pe = await ev(`(window.__tlerr || []).length`).catch(() => 0); console.log("  page errors seen:", pe);
});
await done(fails ? 1 : 0);
