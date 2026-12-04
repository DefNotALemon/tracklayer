// 4.2c1 lots: yards plowed by the square metre (tlx-plow.js, the block comment at LOT).
//   A fresh game: the place's lots (the sled park, the helsesenter's forecourt), none taken, each on ground plowed as
//     today; TAKE ON without a blade refused.
//   B with a blade: the app lists them, TAKE ON pressed on the touch layout.
//   C a storm: the lot snows in for real, the other lot and the street stay, a line, a Jobs row, a Map pin; the clock
//     stands still in the storm and runs once it eases.
//   D one pass marks about a blade's width; half the lot is not a clearing (the hint and the app count); a reload in
//     the middle keeps what was cut; the rest clears it: paid at once, in full, by its area.
//   E a late clearing pays between half and full.
//   F left 12 h: dug out by hand, no pay, a miss; the second time it goes to someone else, TAKE ON refused.
//   G slept through: one line for both, a miss each. A paid clearing takes a miss off.
//   H Monday's statement line. I reload keeps lot, snow and clock; junk in the save does not throw.
//   J DROP pressed on the touch layout: cleared by its owner again.
import { boot, ev, sleep, done, reload, shot, sideCam } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS;
const still = async name => { if (!NOSTILLS) await shot(name); };
const section = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };
const toasts = () => J(`[...new Set((window.__tsaw || []).concat((TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))))]`);
const clearToasts = () => ev(`(() => { TOASTQ.length = 0; $("toasts").textContent = ""; window.__tsaw = [];
  if (!window.__tsawI) window.__tsawI = setInterval(() => { const a = window.__tsaw || (window.__tsaw = []); for (const m of (TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))) if (!a.includes(m)) a.push(m); }, 80); return true; })()`);

// end up is x4_lotheap.mjs's business (4.2c2a): the option plowheaps is off here, so a lot is paid at the cut.
const SETUP = `tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); TLX.setOn("plowheaps", false); if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } true`;
const KIT = `(() => {
  window.__lt = id => TLXPL.lot.list().find(c => c.id === id);
  window.__st = id => { const s = TLX.state("plow").lot[id]; return s ? JSON.parse(JSON.stringify(s)) : null; };
  window.__cnt = id => { const s = TLX.state("plow").lot[id]; return s && s.mk ? s.mk.split("1").length - 1 : 0; };
  // a free square of the lot near its middle: [x, z]
  window.__sq = id => { const c = __lt(id); let best = null, bd = 1e9; for (const [k] of c.idx) { const i = Math.floor(k / 1024) - 512, j = k % 1024 - 512, d = Math.abs(Math.hypot(i, j) - c.r * 0.45); if (d < bd) { bd = d; best = [c.x + i, c.z + j]; } } return best; };
  window.__at = (x, z) => { const ix = Math.round((x + HALF) / CELL), iz = Math.round((z + HALF) / CELL); return { y: yardAt(x, z), r: restCell(ix, iz), d: depthAt(ix, iz) }; };
  window.__mid = id => { const p = __sq(id); return __at(p[0], p[1]); };
  window.__lput = (id, u, v) => { const c = __lt(id), d = TLXPL.bladeOf(TLXV.state().cur), x = c.x + u, z = c.z + v - d.z;
    BOG.on = false; BOG.acc = 0; BOG.warned = false; BOG.immune = 0; crashCancel(); FOOT.on = false; P.x = x; P.z = z; P.yaw = 0; P.vx = P.vy = P.vz = 0; P.y = surf(x, z); return true; };
  window.__foot = () => { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); for (let k = -5; k <= 3; k += 0.15) bladeSnow(P.x + fx * k + fz * 1.6, P.z + fz * k - fx * 1.6, P.x + fx * k - fz * 1.6, P.z + fz * k + fx * 1.6, 0.15); P.y = surf(P.x, P.z); return true; };
  // a puppet: one pass across the lot, the blade's middle u metres east of its centre, carried from v0 to v1 (nose always north-to-south axis +z; v1 < v0 = backing)
  window.__lpup = (id, u, v0, v1) => { const dir = v1 >= v0 ? 1 : -1; let v = v0; window.__pupOn = true; window.__seen = []; __lput(id, u, v0); __foot();
    const step = () => { v += dir * 0.12; if ((v - v1) * dir >= 0) { P.vx = P.vz = 0; window.__pupOn = false; return; } const c = __lt(id), d = TLXPL.bladeOf(TLXV.state().cur);
      P.x = c.x + u; P.z = c.z + v - d.z; P.yaw = 0; P.y = surf(P.x, P.z); P.vx = 0; P.vz = 2.5 * dir; if (P.gnd === false) window.__air = (window.__air || 0) + 1;
      const B = TLXPL.rt(TLXV.state().cur); if (B.lot) window.__seen.push(Math.round(B.lot.k * 100)); requestAnimationFrame(step); };
    requestAnimationFrame(step); return true; };
  // every free square of the lot marked by hand (a zero-length edge on each)
  window.__all = (id, share) => { const c = __lt(id); let n = 0; for (const [k] of c.idx) { if (n++ >= c.n * share) break; const i = Math.floor(k / 1024) - 512, j = k % 1024 - 512; if (!TLXPL.lot.mark([c.x + i, c.z + j, c.x + i, c.z + j], true)) break; } return true; };
  window.__hrs = h => { for (let t = 0; t < h - 1e-6; t += 1.5) { GS.hour += Math.min(1.5, h - t); TLX.state("roads").h = GS.hour; TLXPL.lot.step(); } return true; };
  window.__storm = h => { const w = WX.at; WX.at = () => 1; __hrs(h); WX.at = w; return true; };
  window.__cam = id => { const c = __lt(id); window.camOv = cam => { cam.position.set(c.x + c.r * 1.5, surf(c.x, c.z) + c.r * 1.7, c.z - c.r * 1.3); cam.lookAt(c.x, surf(c.x, c.z), c.z); }; return true; };
  return true; })()`;
const pass = async (id, u, v0, v1) => { await ev(`__lpup(${JSON.stringify(id)}, ${u}, ${v0}, ${v1})`); for (let i = 0; i < 600 && (await ev("window.__pupOn")); i++) await sleep(100); await sleep(150); };
const blade = dn => ev(`TLXPL.rt(TLXV.state().cur).down = ${dn}; TLXPL.rt(TLXV.state().cur).k = ${dn ? 1 : 0}; TLXPL.rt(TLXV.state().cur).last = null; true`);
const cashNow = () => ev("GS.cash");
const jobs = () => J(`jobsList().filter(r => r.kind === "plowlot").map(r => ({ title: r.title, x: r.tgt.x, z: r.tgt.z, meta: r.meta, pay: r.pay, auto: r.auto }))`);
const truck = async () => { const uid = await ev(`TLXV.state().owned.find(r => r.id === "pickup").uid`); await ev(`TLXV.swapTo(${JSON.stringify(uid)}); FOOT.on = false; true`); await sleep(500); return uid; };

// 4.2c1 lots: the one-week lock after two misses really ends (beta, tester 1). Lock holds at 6 d, lifts after 7 d, retake clean; also after a reload mid-lock.
await boot();
await ev(SETUP); await sleep(600); await ev(KIT);
await ev(`GS.hour = 34; TLX.state("roads").h = 34; GS.cash = 40000; TLXV.buy("pickup"); true`); await sleep(500);
const uid = await ev(`TLXV.state().owned.find(r => r.id === "pickup").uid`);
await ev(`TLX.state("plow").blades[${JSON.stringify(uid)}] = { id: "b23", cond: 100, throw: "r" }; TLXPL.tidy(); true`); await truck();
const A = `"hosp"`;
await section("A two misses lock it", async () => {
  ok(await ev(`TLXPL.lot.take(${A})`), "taken on");
  await ev(`__storm(3)`); await ev(`__hrs(13)`);
  let s = await J(`__st(${A})`); ok(s && s.miss === 1, "first miss after 16 h snowed in: miss=" + (s && s.miss));
  await ev(`__storm(3)`); await ev(`__hrs(13)`);
  s = await J(`__st(${A})`); const off = await J(`TLX.state("plow").lotOff`);
  ok(!s && off.hosp > 0, "second miss: lot gone, lotOff set " + JSON.stringify(off));
  await clearToasts(); const r = await ev(`TLXPL.lot.take(${A})`), t = await toasts();
  ok(r === false && t.some(m => /Ask again in/.test(m)), "refused while locked: " + JSON.stringify(t));
});
await section("B lock holds to day 6, lifts after 7", async () => {
  const off = await ev(`TLX.state("plow").lotOff.hosp`), h = await ev(`GS.hour`);
  console.log("  lock hours left", (off - h).toFixed(1));
  await ev(`__hrs(${Math.max(0, off - h - 30)})`);
  await clearToasts(); let r = await ev(`TLXPL.lot.take(${A})`), t = await toasts();
  ok(r === false && t.some(m => /Ask again in 2 day|Ask again in 1 day/.test(m)), "30 h before the end: still refused, says days: " + JSON.stringify(t));
  await ev(`__hrs(29)`); await clearToasts(); r = await ev(`TLXPL.lot.take(${A})`);
  ok(r === false, "1 h before the end: still refused");
  await ev(`__hrs(1.5)`); await clearToasts(); r = await ev(`TLXPL.lot.take(${A})`); t = await toasts();
  const s = await J(`__st(${A})`);
  ok(r !== false && s && s.miss === 0, "after the week: retaken, miss=" + (s && s.miss) + " " + JSON.stringify(t));
  const lo = await J(`TLX.state("plow").lotOff`); ok(!lo.hosp, "lotOff entry cleared: " + JSON.stringify(lo));
});
await section("C lock survives a reload", async () => {
  await ev(`TLXPL.lot.drop && TLXPL.lot.drop(${A}); true`);
  await ev(`(() => { const s = TLX.state("plow"); delete s.lot.hosp; s.lotOff.hosp = GS.hour + 50; return true; })()`);
  const save = await ev(`JSON.stringify(window.__tl ? 0 : 0)`);
  await ev(`SLOT.lock = false; true`);
  await reload();
  const lo = await J(`TLX.state("plow").lotOff`); const h = await ev("GS.hour");
  console.log("  after reload", JSON.stringify(lo), h);
  ok(lo.hosp && Math.abs(lo.hosp - h - 50) < 1, "the lock (50 h left) is kept through a reload: " + JSON.stringify(lo));
  await clearToasts(); ok((await ev(`TLXPL.lot.take(${A})`)) === false, "and still refuses after the reload");
});
await done(fails ? 1 : 0);
