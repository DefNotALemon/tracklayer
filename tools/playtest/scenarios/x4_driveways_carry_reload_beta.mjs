// 4.2b1 driveways beta (tester 1): hand-back carry-over: two drives (one dropped, one kept) summed on Monday; carry survives reload; a second Monday adds nothing; drive paid then lost (2 misses) still counted.
import { boot, ev, sleep, done, reload } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const section = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };
const SETUP = `tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } true`;
const KIT = `(() => {
  window.__dv = k => TLXPL.drv.list().find(c => c.key === k);
  window.__st = k => { const s = TLX.state("plow").drv[k]; return s ? JSON.parse(JSON.stringify(s)) : null; };
  window.__dput = (k, t) => { const c = __dv(k), d = TLXPL.bladeOf(TLXV.state().cur), yaw = Math.atan2(c.ux, c.uz), x = c.a[0] + c.ux * (t - d.z), z = c.a[1] + c.uz * (t - d.z);
    BOG.on = false; BOG.acc = 0; BOG.warned = false; BOG.immune = 0; crashCancel(); P.x = x; P.z = z; P.yaw = yaw; P.vx = P.vy = P.vz = 0; P.y = surf(x, z); return true; };
  window.__foot = () => { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); for (let k = -5; k <= 3; k += 0.15) bladeSnow(P.x + fx * k + fz * 1.6, P.z + fz * k - fx * 1.6, P.x + fx * k - fz * 1.6, P.z + fz * k + fx * 1.6, 0.15); P.y = surf(P.x, P.z); return true; };
  window.__dpup = (k, t0, t1) => { const dir = t1 >= t0 ? 1 : -1; let t = t0; window.__pupOn = true; __dput(k, t0); __foot();
    const step = () => { t += dir * 0.07; if ((t - t1) * dir >= 0) { P.vx = P.vz = 0; window.__pupOn = false; return; } const c = __dv(k), d = TLXPL.bladeOf(TLXV.state().cur) || { z: 3.25 }, yaw = Math.atan2(c.ux, c.uz);
      P.x = c.a[0] + c.ux * (t - d.z); P.z = c.a[1] + c.uz * (t - d.z); P.yaw = yaw; P.y = surf(P.x, P.z); P.vx = c.ux * 2.5 * dir; P.vz = c.uz * 2.5 * dir;
      requestAnimationFrame(step); };
    requestAnimationFrame(step); return true; };
  window.__hrs = h => { for (let t = 0; t < h - 1e-6; t += 1.5) { GS.hour += Math.min(1.5, h - t); TLX.state("roads").h = GS.hour; TLXPL.drv.step(); } return true; };
  window.__storm = h => { const w = WX.at; WX.at = () => 1; __hrs(h); WX.at = w; return true; };
  return true; })()`;
const pup = async (k, t0, t1) => { await ev(`__dpup(${JSON.stringify(k)}, ${t0}, ${t1})`); for (let i = 0; i < 400 && (await ev("window.__pupOn")); i++) await sleep(100); await sleep(250); };
const blade = dn => ev(`TLXPL.rt(TLXV.state().cur).down = ${dn}; TLXPL.rt(TLXV.state().cur).k = ${dn ? 1 : 0}; TLXPL.rt(TLXV.state().cur).last = null; true`);

await boot(); await ev(SETUP); await sleep(600); await ev(KIT);
await ev(`GS.hour = 34; TLX.state("roads").h = 34; GS.cash = 60000; TLXV.buy("pickup"); true`); await sleep(500);
const uid = await ev(`TLXV.state().owned.find(r => r.id === "pickup").uid`);
await ev(`TLX.state("plow").blades[${JSON.stringify(uid)}] = { id: "b23", cond: 100, throw: "r" }; TLXPL.tidy(); TLXV.swapTo(${JSON.stringify(uid)}); FOOT.on = false; true`); await sleep(600);
const L = await J(`TLXPL.drv.list().map(c => ({ key: c.key, L: c.L, name: c.name }))`);
const K = L.map(c => c.key); console.log("drives", L.length);
const plowOne = async i => { await ev(`TLXPL.drv.take(${JSON.stringify(K[i])}); __storm(3); __hrs(1); true`); await blade(true); const c0 = await ev("GS.cash"); await pup(K[i], -0.4, L[i].L + 0.3); await blade(false); return (await ev("GS.cash")) - c0; };

let p0 = 0, p1 = 0, p2 = 0;
await section("A two drives paid, one dropped, one kept, reload, Monday", async () => {
  p0 = await plowOne(0); p1 = await plowOne(1);
  ok(p0 > 0 && p1 > 0, `paid ${p0} + ${p1}`);
  await ev(`TLXPL.drv.drop(${JSON.stringify(K[0])}); save(); true`); await reload(); await ev(SETUP); await sleep(600); await ev(KIT);
  await ev(`TLXPL.drv.monday({ label: "w1" }); true`);
  const rows = await J(`TLX.state("plow").conLast.filter(r => r.road === "Driveways")`);
  console.log("  rows", JSON.stringify(rows));
  ok(rows.length === 1 && rows[0].pay === p0 + p1 && rows[0].n === 2, `one row, pay ${p0 + p1}, n 2 after reload`);
  await ev(`TLXPL.drv.monday({ label: "w2" }); true`);
  const r2 = await J(`TLX.state("plow").conLast.filter(r => r.road === "Driveways").length`);
  ok(r2 === 1, `second Monday adds no row (rows ${r2})`);
});
await section("B paid, then lost to two misses, still on the statement", async () => {
  p2 = await plowOne(2);
  await ev(`__storm(3); __hrs(13); __storm(3); __hrs(13); true`);
  const st = await J(`__st(${JSON.stringify(K[2])})`);
  console.log("  state", JSON.stringify(st));
  await ev(`TLXPL.drv.monday({ label: "w3" }); true`);
  const rows = await J(`TLX.state("plow").conLast.filter(r => r.road === "Driveways" && r.d === "w3")`);
  console.log("  rows", JSON.stringify(rows));
  ok(rows.length === 1 && rows[0].pay === p2, `lost drive's $${p2} on the statement (${JSON.stringify(rows)})`);
});
console.log(fails ? `FAILED: ${fails}` : "all ok");
await done(fails ? 1 : 0);
