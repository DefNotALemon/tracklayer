// 4.2a road contract: the one-week ban after three warnings really ends (beta, tester 1). Holds to day 6, lifts after 7, signs clean; ban survives a reload.
import { boot, ev, sleep, done, reload, shot } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS;
const still = async name => { if (!NOSTILLS) await shot(name); };
const section = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };
const toasts = () => J(`[...new Set((window.__tsaw || []).concat((TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))))]`);
const clearToasts = () => ev(`(() => { TOASTQ.length = 0; $("toasts").textContent = ""; window.__tsaw = [];
  if (!window.__tsawI) window.__tsawI = setInterval(() => { const a = window.__tsaw || (window.__tsaw = []); for (const m of (TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))) if (!a.includes(m)) a.push(m); }, 80); return true; })()`);

const SETUP = `tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } true`;
const KIT = `(() => {
  window.__rt = id => TLXR.routes.find(r => r.id === id);
  window.__lane = (id, s, dir, off) => { const r = __rt(id), c = r.cum, p = r.pts; s = Math.max(0, Math.min(r.len - 0.01, s)); let i = 1; while (i < c.length - 1 && c[i] < s) i++;
    const a = p[i - 1], b = p[i], L = c[i] - c[i - 1] || 1, t = (s - c[i - 1]) / L, tx = (b[0] - a[0]) / L * dir, tz = (b[1] - a[1]) / L * dir;
    return { x: a[0] + (b[0] - a[0]) * t - tz * off, z: a[1] + (b[1] - a[1]) * t + tx * off, yaw: Math.atan2(tx, tz) }; };
  window.__put = (id, s, dir, off) => { const q = __lane(id, s, dir, off); BOG.on = false; BOG.acc = 0; BOG.warned = false; BOG.immune = 0; crashCancel(); FOOT.on = false; P.x = q.x; P.z = q.z; P.yaw = q.yaw; P.vx = P.vy = P.vz = 0; P.y = surf(q.x, q.z); recenter(q.x, q.z, true); camState.init = false; const B = TLXPL.rt(TLXV.state().cur); B.last = null; B.carry = 0; B.full = false; return true; };
  window.__foot = () => { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); for (let k = -5; k <= 7; k += 0.15) bladeSnow(P.x + fx * k + fz * 2.6, P.z + fz * k - fx * 2.6, P.x + fx * k - fz * 2.6, P.z + fz * k + fx * 2.6, 0.15); P.y = surf(P.x, P.z); return true; };
  window.__pup = (id, sA, sB, off) => { const dir = sB >= sA ? 1 : -1; let s = sA; window.__pupOn = true; __put(id, sA, dir, off); __foot();
    const step = () => { s += dir * 2; if ((s - sB) * dir >= 0) { P.vx = P.vz = 0; window.__pupOn = false; return; } const q = __lane(id, s, dir, off); P.x = q.x; P.z = q.z; P.yaw = q.yaw; P.y = surf(q.x, q.z); P.vx = Math.sin(q.yaw) * 6; P.vz = Math.cos(q.yaw) * 6; P.vy = 0; BOG.on = false; BOG.acc = 0; requestAnimationFrame(step); };
    requestAnimationFrame(step); return true; };
  // the contract's clock moved on h hours with the roads left out of it (no fill, no council plow): 1.5 h at a time
  window.__quiet = h => { for (let t = 0; t < h - 1e-6; t += 1.5) { GS.hour += Math.min(1.5, h - t); TLX.state("roads").h = GS.hour; TLXPL.con.step(); } return true; };
  window.__con = id => { const c = TLX.state("plow").con[id]; return c ? JSON.parse(JSON.stringify(c)) : null; };
  return true; })()`;
const natural = async h => { for (let t = 0; t < h - 1e-6; t += 1.5) { await ev(`GS.hour += ${Math.min(1.5, h - t)}; true`); await sleep(260); await ev(`TLXPL.con.step(); true`); } };
await boot();
await ev(SETUP); await sleep(600); await ev(KIT);
await ev(`GS.hour = 34; TLX.state("roads").h = 34; GS.cash = 60000; GS.lic = GS.lic || {}; GS.lic.freight = true; TLXV.buy("plowtruck"); true`); await sleep(600);
const rid = JSON.stringify(await ev(`(TLXPL.con.routes().find(r => r.id === "dyfjord") || TLXPL.con.routes()[0]).id`));
const I = await ev(`(() => { const r = __rt(${rid}); for (let i = 1; i < r.seg.length - 1; i++) if (r.seg[i].legs.length) return i; return -1; })()`);
await section("A three warnings ban it", async () => {
  await clearToasts(); ok(await ev(`TLXPL.con.sign(${rid})`), "signed");
  for (let k = 0; k < 3; k++) { await ev(`TLXR.setSnow(${rid}, 0.5, ${I}); TLXPL.con.step(); __quiet(9); true`); await sleep(300); console.log('  strikes', JSON.stringify(await J(`__con(${rid})`)).slice(0,120)); await ev(`TLXR.setSnow(${rid}, 0); true`); await natural(3); }
  const a = await J(`({ c: __con(${rid}), ban: TLX.state("plow").conBan[${rid}] - GS.hour })`);
  ok(a.c === null && a.ban > 150 && a.ban <= 168, "banned, hours left " + a.ban);
});
await section("B ban holds to day 6, lifts after 7", async () => {
  const left = await ev(`TLX.state("plow").conBan[${rid}] - GS.hour`);
  await ev(`TLXR.setSnow(${rid}, 0); __quiet(${Math.max(0, left - 30)}); true`);
  await clearToasts(); let r = await ev(`TLXPL.con.sign(${rid})`), t = await toasts();
  ok(r === false && t.some(m => /tenders it again in [12] day/.test(m)), "30 h before: refused, days: " + JSON.stringify(t));
  await ev(`__quiet(29); true`); await clearToasts(); r = await ev(`TLXPL.con.sign(${rid})`);
  ok(r === false, "1 h before: refused");
  await ev(`TABLET.toggle(true, "plow"); true`); await sleep(400);
  const txt = await ev(`$("tabS").textContent.replace(/\\s+/g, " ")`); await ev(`TABLET.toggle(false); true`);
  ok(/TAKEN BACK/.test(txt) && !/Out to tender again in 0/.test(txt), "app 1 h before: " + (txt.match(/Out to tender again in [^.]*/) || ["?"])[0]);
  await ev(`__quiet(1.5); true`); await sleep(200); await ev(`TABLET.toggle(true, "plow"); true`); await sleep(400);
  const txt2 = await ev(`$("tabS").textContent.replace(/\\s+/g, " ")`); await ev(`TABLET.toggle(false); true`);
  ok(!/TAKEN BACK/.test(txt2), "app after the week no longer says TAKEN BACK");
  await clearToasts(); r = await ev(`TLXPL.con.sign(${rid})`);
  const c = await J(`__con(${rid})`);
  ok(r !== false && c && c.strikes === 0, "signs again, strikes " + (c && c.strikes));
  ok(!(await ev(`TLX.state("plow").conBan[${rid}]`)), "conBan entry cleared");
  console.log("  rec", JSON.stringify(await J(`TLX.state("plow").conRec`)));
});
await section("C ban survives a reload", async () => {
  await ev(`TLXPL.con.quit && TLXPL.con.quit(${rid}); delete TLX.state("plow").con[${rid}]; TLX.state("plow").conBan[${rid}] = GS.hour + 50; true`);
  await ev(`SLOT.lock = false; true`); await reload();
  const left = await ev(`TLX.state("plow").conBan[${rid}] - GS.hour`);
  ok(left > 48 && left < 51, "ban (50 h) kept through reload: " + left);
  await clearToasts(); ok((await ev(`TLXPL.con.sign(${rid})`)) === false, "still refused");
});
await done(fails ? 1 : 0);
