// Expansion slice 5.4c1: a plow driver gets stuck, the ping, PAY A TOW (tlx-plow.js v29, tlx-staff.js v9).
// Asserts, exit 1 on a failure.
//   A the risk: none on a stretch the blade copes with (the plow truck's 1.15 m blade at 0.5 / 0.6), some on one drifted
//     deeper, more for the pickup's low blade, more for a slow driver, more on a grade while it snows; PDR.bog.km 0 = never.
//   B their own truck, you far off: with the risk at 0 they open a deep stretch as before; with it certain they bog INSIDE
//     the stretch: st "stuck", the stretch not opened, a notification, a Jobs row to the truck, the Map pin STUCK, the
//     cards say so, the road's clock runs on, an hour stuck is a mood hit.
//   C PAY A TOW: the button on the Staff card with its price ($120 + $20 a km from the garage); not enough cash: refused;
//     paid: cash down, TOW ON ITS WAY, still stuck half an hour later, moving again after the hour, the stretch opened and
//     paid, no second bog in that stretch, home.
//   D left alone: after 6 h they walk home (gone, mood down 30, a word is at the garage again, nobody to hail), the truck
//     stays; a night's sleep changes nothing; a tow then brings it in: home, ready to go out again.
//   E a truck of YOURS: stuck it stays out (not on its spot), burns nothing, no RECALL; towed with the driver in: plowing
//     on; abandoned and towed: back on its own spot, still assigned.
//   F beside it: the truck stands still off its lane toward the windrow, driver at the wheel, beacon lit; a hail gets
//     "Bogged"; abandoned: nobody at the wheel, lamps off, no hail. A reload keeps all of it.
// Stills (OUT): the bogged truck with its driver, the abandoned truck.
import { boot, ev, sleep, done, reload, shot, park } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS;
const section = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };

const SETUP = `TLXPL.PDR.wayMax = 0; tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } true`;
const KIT = `(() => {
  window.__rt = id => TLXR.routes.find(r => r.id === id);
  window.__q = (h, st) => { st = st || 0.5; for (let t = 0; t < h - 1e-6; t += st) { GS.hour += Math.min(st, h - t); TLX.state("roads").h = GS.hour; TLXPL.con.step(); } return true; };
  window.__pdr = id => { const q = TLX.state("plow").pdr[id]; return q ? JSON.parse(JSON.stringify(q)) : null; };
  window.__drv = (id, work, xp, hap) => { const m = TLX.staff.at("plow:" + id); m.tr.work = work; m.tr.temper = 0; m.xpReal = xp; m.hap = hap; m.mood = 0; m.wage = TLX.staff.fair(m); m.paidTo = GS.hour; return TLXPL.pdr.skill(m, id); };
  window.__clean = id => { TLXR.setSnow(id, 0); const c = TLX.state("plow").con[id]; c.strikes = 0; c.cover = false; c.due = {}; c.clean = true; TLXPL.con.step(); return true; };
  window.__tk = uid => { const r = TLXV.state().owned.find(q => q.uid === uid), R = TLXV.runtimeOf(uid); return r ? { out: r.out || null, fuel: r.fuel, x: r.x, z: r.z, vis: !!(R && R.grp.visible) } : null; };
  window.__me = (x, z) => { crashCancel(); FOOT.on = false; if (VEH.cur) TLXV.swapTo(null); P.x = x; P.z = z; P.y = surf(x, z) + 0.2; P.vx = P.vz = P.vy = 0; P.yaw = 0; recenter(x, z, true); return true; };
  window.__z = id => { const Z = TLXPL.pdr.seen.get(id); if (!Z || !Number.isFinite(Z.x)) return null; const n = TLXR.near(Z.x, Z.z), r = __rt(id), p = TLXPL.pdr.pt(r, n.s); let dy = Z.yaw - Math.atan2(p.tx, p.tz); while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    return { x: Z.x, z: Z.z, v: Z.v, off: Z.off, roadD: n.d, dyaw: dy, drv: Z.R.drvBody.visible, lit: !!Z.lit, bc: Z.bc.userData.mat.color.r, vis: Z.R.grp.visible, hail: Z.hail || 0, gh: Z.gh }; };
  if (!window.__rh) window.__rh = setInterval(() => { try { TLX.state("roads").h = GS.hour; } catch (e) { } }, 30);
  if (!window.__camHk) { window.__camHk = true; const rr = renderer.render.bind(renderer); renderer.render = (sc, cam) => { const o = window.__cam; if (o && sc === scene) { cam.position.set(o.x, o.y, o.z); cam.lookAt(o.tx, o.ty, o.tz); cam.updateMatrixWorld(); } rr(sc, cam); }; }
  window.__look = (id, dist, h, side) => { const Z = TLXPL.pdr.seen.get(id); if (!Z || !Number.isFinite(Z.x)) { window.__cam = null; return false; } const fx = Math.sin(Z.yaw), fz = Math.cos(Z.yaw); const cx = Z.x + fx * dist * 0.75 + fz * side, cz = Z.z + fz * dist * 0.75 - fx * side; window.__cam = { x: cx, z: cz, y: Math.max(surf(cx, cz), surf(Z.x, Z.z)) + h, tx: Z.x, ty: surf(Z.x, Z.z) + 1.4, tz: Z.z }; return true; };
  return true; })()`;
const SEG = 400;
const still = async (name, rid, dist = 11, h = 3.4, side = -7) => { if (NOSTILLS) return; if (!(await ev(`__look(${rid}, ${dist}, ${h}, ${side})`))) return; await sleep(400); await shot(name); await ev(`window.__cam = null; true`); };
const clearToasts = () => ev(`(() => { TOASTQ.length = 0; $("toasts").textContent = ""; window.__tsaw = [];
  if (!window.__tsawI) window.__tsawI = setInterval(() => { const a = window.__tsaw || (window.__tsaw = []); for (const m of (TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))) if (!a.includes(m)) a.push(m); }, 80); return true; })()`);
const toasts = async () => { await sleep(300); return J(`window.__tsaw || []`); };
const clearNotes = () => ev(`TABLET.log.length = 0; true`);
const notes = () => J(`TABLET.log.map(n => n.title + " | " + n.body)`);
const btns = () => J(`[...$("tabS").querySelectorAll("[data-act^='stx:']")].map(b => ({ act: b.dataset.act, t: b.textContent, off: b.disabled }))`);

await boot();
await ev(SETUP); await sleep(600); await ev(KIT);
await ev(`GS.hour = 34; TLX.state("roads").h = 34; GS.cash = 90000; GS.lic = GS.lic || {}; GS.lic.freight = true; true`);
const RID = "dyfjord", rid = JSON.stringify(RID);
const pdr = () => J(`__pdr(${rid})`);
const z = () => J(`__z(${rid})`);
const snow = (i, v) => ev(`TLXR.setSnow(${rid}, ${v}, ${i}); TLXPL.con.step(); true`);
const km = v => ev(`TLXPL.PDR.bog.km = ${v}; true`);
const mood = () => ev(`TLX.staff.at("plow:" + ${rid}).mood`);
let I = 1, UID = "", uid = "";
const hire = async kit => {
  await ev(`TLXPL.PDR.mine = ${kit === "mine" ? 1 : 0}; (() => { const m = TLX.staff.at("plow:" + ${rid}); if (m) TLX.staff.letGo(m.id); TLXPL.con.step(); return true; })()`); await sleep(200);
  const id = await ev(`(() => { const S = TLX.state("staff"); S.apps = S.apps.filter(a => a.place !== "plow:" + ${rid}); const a = TLX.staff.post({ id: "plow:" + ${rid}, role: "plowdriver" }); a.tr.honest = true; a.xp = a.xpReal = 10; a.exp = GS.hour + 400; return a.id; })()`);
  const h = await ev(`TLX.staff.hire(${JSON.stringify(id)})`);
  await ev(`__drv(${rid}, 1, 10, 70); TLXPL.con.step(); true`); await sleep(400);
  return h === true;
};
const far = async () => { await ev(`crashCancel(); FOOT.on = false; true`); await park("P.x + 2600", "P.z + 2600"); await sleep(300); };
// snow on stretch I, the driver sets out; then run the clock until they are stuck or home again (the clock's pace: 0.02 h steps)
const setOut = async v => { await snow(I, v); await ev(`__q(0.74, 0.37)`); let q = await pdr(); for (let n = 0; n < 8 && q.st === "home"; n++) { await ev(`__q(0.1, 0.1)`); q = await pdr(); } return q; };
const until = async (pred, hrs = 1.2) => { let q = await pdr(); for (let t = 0; t < hrs && !pred(q); t += 0.04) { await ev(`__q(0.04, 0.02)`); q = await pdr(); } return q; };
const bogNow = async () => { await ev(`__clean(${rid})`); await ev(`__q(1.6, 0.1)`); await km(1e9); const q0 = await setOut(0.9); return q0.st === "stuck" ? q0 : until(q => q.st === "stuck" || q.st === "home"); };


// ---- beta fix 0482 #1/#2 (tlx-plow.js v45): a bogged driver's damaged place (p) or stretch (bogI) is mended.
//   1 live damage: p NaN / null / text / -50 -> the truck is back inside the stretch it bogged in, the card has no NaN,
//     the tow has a price, is paid, and gets them out; bogI 999 / null / -5 / "3" / a wrong stretch -> read from p, and a
//     paid tow with the bog risk certain does NOT bog them again in the same drift: the stretch is opened.
//   2 both lost: the truck is at the road's start, a tow still works.
//   3 the same damage in a SAVE (NaN is saved as null), loaded: mended on the first step, the tow works.
//   4 driving out with a lost p: no throw, a number again, they come home.
await ev(`TLXV.buy("plowtruck"); true`); await sleep(600);
await ev(`TLXPL.PDR.mine = 0; TLXPL.con.sign(${rid}); TLX.staff.tick(); true`); await sleep(300);
I = await ev(`(() => { const r = __rt(${rid}); for (let i = 1; i < r.seg.length - 1; i++) if (r.seg[i].legs.length && (i + 1) * 400 + 40 <= r.len) return i; return -1; })()`);
ok(I >= 1, "a stretch to bog in (" + I + ")");
ok(await hire("own"), "hired"); await far();
const words = () => ev(`(() => { try { const p = TLXPL.pdr.pins(), w = TLXPL.pdr.where(${rid}), j = jobsList().map(x => x.title + x.meta + (x.pay || "")).join("|"); return w + " || " + j + " || " + JSON.stringify(p); } catch (e) { return "THREW " + e.message; } })()`);
const inI = q => Number.isFinite(q.p) && q.p >= I * SEG - 1e-6 && q.p <= (I + 1) * SEG + 1e-6;
const dmg = mut => ev(`(() => { const q = TLX.state("plow").pdr[${rid}]; ${mut}; return true; })()`);
const towOut = async name => {
  await ev(`GS.cash = 5000; true`);
  const cost = await ev(`TLXPL.pdr.towCost(${rid})`), paid = await ev(`TLXPL.pdr.tow(${rid})`), c1 = await ev(`GS.cash`);
  ok(Number.isFinite(cost) && cost >= 120 && cost < 600, `${name}: the tow has a price ($${cost})`);
  ok(paid === true && Math.abs(5000 - cost - c1) < 1e-6, `${name}: paid (${paid}, cash ${c1})`);
  const n0 = (await pdr()).n;
  const q1 = await until(q => q.st !== "stuck", 1.4);
  ok(q1.st !== "stuck", `${name}: the tow gets them out (${q1.st})`);
  const q2 = await until(q => q.st === "home" || q.st === "stuck", 3);
  const open = await ev(`__rt(${rid}).st.s[${I}]`);
  ok(q2.st === "home" && open < 0.2, `${name}: no second bog in that drift, the stretch is opened, home (${q2.st}, snow ${open}, n ${n0} -> ${q2.n})`);
};
const rebog = async name => { await ev(`__clean(${rid}); __drv(${rid}, 1, 10, 70); true`); const q = await bogNow(); ok(q.st === "stuck" && q.bogI === I && inI(q), `${name}: bogged in stretch ${I} (${q.st}, bogI ${q.bogI}, p ${q.p})`); return q; };

await section("1 live damage", async () => {
  const cases = { "p NaN": `q.p = NaN`, "p null": `q.p = null`, "p text": `q.p = "far"`, "p -50": `q.p = -50`, "bogI 999": `q.bogI = 999`, "bogI null": `q.bogI = null`, "bogI -5": `q.bogI = -5`, "bogI text": `q.bogI = "3"`, "bogI wrong stretch": `q.bogI = 0`, "p 1e9": `q.p = 1e9`, "p past the end": `q.p = __rt(${rid}).len + 60`, "p 1e300": `q.p = 1e300`, "p len+0.5": `q.p = __rt(${rid}).len + 0.5`, "p len+0.001": `q.p = __rt(${rid}).len + 0.001` };   /* beta 0572 #3: no metre of slack past the end */   /* beta 0538: a place past the road's end is damage: back into the stretch, not the road's last one */
  for (const [name, mut] of Object.entries(cases)) {
    const q0 = await rebog(name);
    await dmg(mut); await ev(`__q(0.2, 0.1)`);
    const q = await pdr(), w = await words();
    ok(q.st === "stuck" && inI(q) && q.bogI === I, `${name}: mended on the next step (p ${q0.p} -> ${q.p}, bogI ${q.bogI})`);
    ok(!/THREW|NaN|undefined|\[object/.test(w), `${name}: no NaN in the words (${w.slice(0, 90)})`);
    await towOut(name);
  }
});
await section("1b the tow asked for before any step", async () => {
  await rebog("no step"); await ev(`GS.cash = 5000; true`);
  const r = await J(`(() => { const q = TLX.state("plow").pdr[${rid}]; q.p = NaN; q.bogI = 999; const cost = TLXPL.pdr.towCost(${rid}); const paid = TLXPL.pdr.tow(${rid}); return { cost: Number.isFinite(cost) ? cost : String(cost), paid, cash: GS.cash, p: q.p, bogI: q.bogI }; })()`);
  ok(r.paid === true && r.cash < 5000 && r.cash > 4400 && r.p === 0 && r.bogI === 0, "both lost, the tow asked for in the same instant: priced, paid, the truck at the road's start (" + JSON.stringify(r) + ")");
  const q1 = await until(q => q.st !== "stuck", 1.4); ok(q1.st !== "stuck", "and it gets them out (" + q1.st + ")");
  await km(0); await until(q => q.st === "home", 4);
});
await section("1c past the end with no stretch to go by", async () => {
  await rebog("past, no stretch"); await dmg(`q.p = 1e9; q.bogI = 999`); await ev(`__q(0.2, 0.1)`);
  const q = await pdr(), w = await words(), L = await J(`{ len: __rt(${rid}).len, n: __rt(${rid}).seg.length }`), cost = await ev(`TLXPL.pdr.towCost(${rid})`);
  ok(q.st === "stuck" && Math.abs(q.p - L.len) < 1e-6 && q.bogI === L.n - 1, `p 1e9 + bogI 999: at the road's end, in its last stretch (p ${q.p} of ${L.len}, bogI ${q.bogI} of ${L.n})`);
  ok(!/THREW|NaN|undefined|\[object/.test(w) && Number.isFinite(cost) && cost >= 120 && cost < 900, `p 1e9 + bogI 999: words and a tow price ($${cost})`);
  await ev(`GS.cash = 5000; true`); ok((await ev(`TLXPL.pdr.tow(${rid})`)) === true, "p 1e9 + bogI 999: the tow is paid"); const q1b = await until(v => v.st !== "stuck", 1.4); ok(q1b.st !== "stuck", "p 1e9 + bogI 999: out (" + q1b.st + ")"); await km(0); await until(v => v.st === "home", 4);
});
await section("3 a damaged save, loaded", async () => {
  for (const [name, mut, want] of [["save: p null", q => { q.p = null; }, "I"], ["save: p 1e9", q => { q.p = 1e9; }, "I"], ["save: p text", q => { q.p = "far"; }, "I"], ["save: bogI 999", q => { q.bogI = 999; }, "I"], ["save: bogI null", q => { q.bogI = null; }, "I"], ["save: both", q => { q.p = null; q.bogI = null; }, "0"]]) {
    await rebog(name);
    const sv = JSON.parse(await ev(`(() => { save(); SLOT.lock = true; return localStorage.getItem("tracklayer.save.v2"); })()`));
    const sq = sv.x.sys.plow.s.pdr[RID]; mut(sq); console.log("   saved:", JSON.stringify({ st: sq.st, p: sq.p, bogI: sq.bogI }));   // the save itself is damaged (a live NaN is mended before it is written, and JSON has no NaN: null)
    await reload(sv); await ev(SETUP); await sleep(600); await ev(KIT); await km(1e9); await ev(`TLXPL.PDR.mine = 0; true`);
    await ev(`__q(0.2, 0.1)`);
    const q = await pdr(), w = await words();
    if (want === "I") ok(q.st === "stuck" && inI(q) && q.bogI === I, `${name}: loaded, still bogged in stretch ${I} (${q.st}, p ${q.p}, bogI ${q.bogI})`);
    else ok(q.st === "stuck" && q.p === 0 && q.bogI === 0, `${name}: loaded, bogged at the road's start (${q.st}, p ${q.p}, bogI ${q.bogI})`);
    ok(!/THREW|NaN|undefined|\[object/.test(w), `${name}: no NaN in the words (${w.slice(0, 90)})`);
    if (want === "I") await towOut(name);
    else { await ev(`GS.cash = 5000; true`); ok((await ev(`TLXPL.pdr.tow(${rid})`)) === true, `${name}: the tow is paid`); const q1 = await until(q => q.st !== "stuck", 1.4); ok(q1.st !== "stuck", `${name}: out (${q1.st})`); await km(0); await until(q => q.st === "home", 4); }
  }
});
await section("4 driving with a lost place", async () => {
  await ev(`__clean(${rid}); __drv(${rid}, 1, 10, 70); true`); await ev(`__q(1.6, 0.1)`); await km(0);
  let q = await setOut(0.5); ok(q.st === "out", "set out (" + q.st + ")");
  await dmg(`q.p = NaN`); await ev(`__q(0.1, 0.05)`); q = await pdr();
  ok(Number.isFinite(q.p) && q.p >= 0, "out with p NaN: a number again (" + q.p + ", " + q.st + ")");
  q = await until(v => v.st === "back" || v.st === "home", 3); await dmg(`if (q.st === "back") q.p = "x"`); await ev(`__q(0.1, 0.05)`);
  q = await until(v => v.st === "home", 4); ok(q.st === "home" && q.p === 0, "home (" + q.st + ", p " + q.p + ")");
  const w = await words(); ok(!/THREW|NaN|undefined/.test(w), "no NaN in the words");
});
console.log(fails ? "FAILS " + fails : "ALL OK"); await done(fails ? 1 : 0);
