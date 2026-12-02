// BETA 5.4c2a x 16.2: a SEND helper mid-errand while you cross to proving and back. Exit 1 on failure.
import { boot, ev, raw, sleep, done, reload, shot, park } from "../lib.mjs";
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


const ids = await J(`TLXPL.con.routes().map(r => r.id)`);
const HID = ids.find(i => i !== RID), hid = JSON.stringify(HID);
const pdr2 = id => J(`__pdr(${JSON.stringify(id)})`);
const hireRoad = async road => { const r = JSON.stringify(road);
  await ev(`TLXPL.PDR.mine = 0; (() => { const m = TLX.staff.at("plow:" + ${r}); if (m) TLX.staff.letGo(m.id); TLXPL.con.step(); return true; })()`); await sleep(200);
  const id = await ev(`(() => { const S = TLX.state("staff"); S.apps = S.apps.filter(a => a.place !== "plow:" + ${r}); const a = TLX.staff.post({ id: "plow:" + ${r}, role: "plowdriver" }); a.tr.honest = true; a.xp = a.xpReal = 10; a.exp = GS.hour + 400; return a.id; })()`);
  const h = await ev(`TLX.staff.hire(${JSON.stringify(id)})`);
  await ev(`__drv(${r}, 1, 10, 70); TLXPL.con.step(); true`); await sleep(300); return h === true; };
await ev(`TLXV.buy("plowtruck"); true`); await sleep(600);
await ev(`TLXPL.con.sign(${rid}); TLXPL.con.sign(${hid}); TLX.staff.tick(); true`); await sleep(300);
I = await ev(`(() => { const r = __rt(${rid}); for (let i = 1; i < r.seg.length - 1; i++) if (r.seg[i].legs.length && (i + 1) * 400 + 40 <= r.len) return i; return -1; })()`);
const dump = () => J(`(() => { const o = {}; for (const k of [${rid}, ${hid}]) { const q = TLX.state("plow").pdr[k]; o[k] = q ? { st: q.st, help: q.help, aid: q.aid, aidT: q.aidT, aidB: q.aidB, aidL: q.aidL, sk: q.sk, gone: q.gone, p: q.p } : null; } return o; })()`);
const errs = () => J(`window.__errs || []`);
await ev(`window.__errs = []; window.addEventListener("error", e => window.__errs.push(String(e.message))); true`);
async function arrive(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) return true;
  }
  return false;
}
const resetup = async () => { await ev(`TUT.stage = 99; true`); await ev(SETUP); await sleep(600); await ev(KIT); await ev(`window.__errs = []; window.addEventListener("error", e => window.__errs.push(String(e.message))); true`); };
const cross = async id => { await raw("window.__old = true; true"); const g = await J(`(() => { let e = null, did = null; try { did = travel(${JSON.stringify(id)}); } catch (x) { e = String(x); } return { did, e }; })()`); if (!g.did) return g; const a = await arrive(); await sleep(3500); await resetup(); return { did: true, arrived: a }; };

await section("1 helper on the way, cross and back", async () => {
  ok((await hireRoad(RID)) && (await hireRoad(HID)), "two drivers with own trucks");
  await ev(`__clean(${rid}); __clean(${hid}); __drv(${rid},1,10,70); __q(1.6,0.1); true`); await far();
  let q = await bogNow(); ok(q.st === "stuck", "bogged: " + q.st);
  ok((await ev(`TLXPL.pdr.send(${rid}, ${hid})`)) === true, "helper sent");
  let d = await dump(); console.log("  sent", JSON.stringify(d));
  ok(d[RID].help === HID && d[HID].aid === RID, "help/aid linked");
  const why = await ev(`travelWhy("proving")`); console.log("  travelWhy", JSON.stringify(why));
  const c = await cross("proving"); ok(c.did && c.arrived, "crossed " + JSON.stringify(c));
  d = await dump(); console.log("  abroad", JSON.stringify(d));
  ok(d[RID] && d[HID] && Number.isFinite(d[HID].aidT), "records sane abroad");
  console.log("  rows", JSON.stringify(await J(`jobsList().map(q => q.kind)`)), "pins", await J(`TLXPL.pdr.pins().length`));
  await ev(`__q(7,0.25); true`); d = await dump(); console.log("  +7h", JSON.stringify(d));
  ok(!(await ev(`document.body.innerText.match(/NaN|undefined/g)||[]`)).length, "no NaN/undefined abroad");
  const b = await cross("nordkinn"); ok(b.did && b.arrived, "home " + JSON.stringify(b));
  d = await dump(); console.log("  home", JSON.stringify(d));
  ok(d[RID] && d[HID], "records present home");
  for (let n = 0; n < 40; n++) { await ev(`__q(0.25,0.125); true`); }
  d = await dump(); console.log("  +10h home", JSON.stringify(d));
  ok(d[RID].st !== "stuck" || d[RID].gone, "bogged driver freed or walked home: " + d[RID].st + " gone=" + d[RID].gone);
  ok(!d[HID].aid || d[HID].st === "home", "helper not stuck in errand: aid=" + d[HID].aid + " st=" + d[HID].st);
  console.log("  tow rows", JSON.stringify(await J(`jobsList().map(q => q.kind)`)), "truck", JSON.stringify(await J(`TLXV.state().owned.filter(r=>r.id==="plowtruck").map(r=>({out:r.out||null,x:r.x,z:r.z}))`)));
  ok(!(await ev(`document.body.innerText.match(/NaN|undefined/g)||[]`)).length, "no NaN/undefined home");
});
const E = await errs(); ok(E.length === 0, "page errors: " + JSON.stringify(E).slice(0, 200));
console.log(fails ? `FAILS: ${fails}` : "ALL OK");
await done(fails ? 1 : 0);
