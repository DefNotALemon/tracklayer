// 2.5/2.6c beta: a hard hit of the sled trailer with the sled STRAPPED on it: cargoHit path (fragile parcel counts, big load bounces), unstrapped does nothing. Asserting.
import { boot, ev, tap, sleep, done, down, up, shot, sideCam, camOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(120); }
const toasts = () => J(`[...new Set((window.__tsaw || []).concat((TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))))]`);
const clearToasts = () => ev(`(() => { TOASTQ.length = 0; $("toasts").textContent = ""; window.__tsaw = [];
  if (!window.__tsawI) window.__tsawI = setInterval(() => { const a = window.__tsaw || (window.__tsaw = []); for (const m of (TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))) if (!a.includes(m)) a.push(m); }, 80);
  return 1; })()`);

await boot(); await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 12; true`);
await ev(`GS.cash = 9000; garageTab = "trucks"; openGarage(); true`); await sleep(500);
await ev(`document.querySelector("#garageBody .row").click(); true`); await sleep(400);
await ev(`[...document.querySelectorAll("#garageBody .row")].find(e => /Fjordhenger/.test(e.textContent)).click(); closeGarage(); true`); await sleep(400);
ok(!!(await ev(`TLXV.haul() ? 1 : 0`)), "bought truck + trailer");
const spot = await J(`(() => { for (let r = 0; r < 3000; r += 25) for (let a = 0; a < 6.28; a += 0.4) {
  const x = 900 + Math.cos(a) * r, z = -600 + Math.sin(a) * r;
  if (isSea(x, z) || isWater(x, z) || obNear(x, z, 60) || nearSite(x, z, 80) || slopeAt(x, z, 8) > 0.03 || slopeAt(x, z + 40, 8) > 0.03 || slopeAt(x, z - 40, 8) > 0.03) continue;
  return { x, z }; } return null; })()`);
ok(!!spot, "flat open spot"); if (!spot) await done(1);
await ev(`(() => { const S = ${JSON.stringify(spot)}, r = TLX.state("vehicles").owned[0], h = TLXV.haul();
  r.x = S.x; r.z = S.z; r.yaw = 0; crashCancel(); FOOT.on = false;
  const bz = r.z - 3.1 - 0.9; h.on = null; h.x = r.x; h.z = bz - TLXV.HAUL.L; h.yaw = 0; h.ramp = 0; recenter(r.x, r.z, true); return 1; })()`);
await sleep(500);
await ev(`(() => { const h = TLXV.haul(), c = TLXV.haulCoupler(h), lx = Math.cos(h.yaw), lz = -Math.sin(h.yaw); FOOT.on = true; FOOT.x = c[0] + lx * 1.6; FOOT.z = c[1] + lz * 1.6; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.sp = 0; FOOT.yaw = h.yaw - Math.PI / 2; recenter(FOOT.x, FOOT.z, true); return 1; })()`);
await waitGame(0.8); await tap("KeyE"); await waitGame(0.6);
ok((await ev(`TLXV.haul().on`)) === "v1", "trailer hitched");
await ev(`(() => { const r = TLX.state("vehicles").owned[0]; const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw); FOOT.on = true; FOOT.x = r.x + fz * 3.2; FOOT.z = r.z - fx * 3.2; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.yaw = r.yaw - 1.4; FOOT.sp = 0; recenter(FOOT.x, FOOT.z, true); return 1; })()`);
await sleep(1200); await tap("KeyQ");
for (let i = 0; i < 80 && !(await ev("!MNT.on && !FOOT.on && !!VEH.cur")); i++) await sleep(200);
await waitGame(0.5);
ok(!!(await ev("VEH.cur ? 1 : 0")), "driving the truck");

// the in-page kit: place the outfit, plant and clear rocks (in the trailer's own frame), and a per-frame clearance meter
await ev(`(() => {
  window.__rocks = [];
  window.__place = (x, z) => { const h = TLXV.haul(); crashCancel(); FOOT.on = false; P.x = x; P.z = z; P.yaw = 0; P.vx = P.vz = 0; P.y = surf(x, z); h.x = x; h.z = z - 9; h.yaw = 0; h.ramp = 0; recenter(x, z, true); window.__clr = 9; return 1; };
  window.__rock = (back, side, r) => { const h = TLXV.haul(), fx = Math.sin(h.yaw), fz = Math.cos(h.yaw);
    const o = { x: h.x - fx * back + fz * side, z: h.z - fz * back - fx * side, r, top: surf(h.x, h.z) + 1.8, rock: true }; addOb(o); window.__rocks.push(o); window.__clr = 9; return { x: o.x, z: o.z, r }; };
  window.__clear = () => { for (const o of window.__rocks) { o.down = true; o.top = -Infinity; dropOb(o); } window.__rocks = []; window.__trees = null; return 1; };
  window.__clr = 9;
  const HULL = [[-0.9, 1.08], [0.2, 1.08], [1.4, 0.95]];
  const loop = () => { const h = TLXV.haul(); if (h) { const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), list = window.__rocks.concat(window.__trees || []);
      for (const C of (h.ramp > 0.5 ? HULL.concat([[-2.3, 0.8]]) : HULL)) for (const o of list) { const c = Math.hypot(h.x + fx * C[0] - o.x, h.z + fz * C[0] - o.z) - C[1] - o.r; if (c < window.__clr) window.__clr = c; } }
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop); return 1; })()`);
const T = () => J(`(() => { const h = TLXV.haul(), R = TLXV.rt(), o = window.__rocks[0] || (window.__trees || [])[0]; return { px: P.x, pz: P.z, hx: h.x, hz: h.z, sp: Math.hypot(P.vx, P.vz), rel: Math.atan2(Math.sin(h.yaw - P.yaw), Math.cos(h.yaw - P.yaw)), cond: h.cond, clr: window.__clr,
  axle: o ? Math.hypot(h.x - o.x, h.z - o.z) : null, why: R && R.why, haulTouch: !!(R && R.touchHaul), fin: [P.x, P.z, P.vx, P.vz, h.x, h.z, h.yaw].every(Number.isFinite) }; })()`);
const r2 = v => v == null ? v : +v.toFixed(2);
const brief = t => JSON.stringify({ sp: r2(t.sp), rel: r2(t.rel), cond: r2(t.cond), clr: r2(t.clr), axle: r2(t.axle), why: t.why });
const settle = async () => { await ev(`__place(${spot.x}, ${spot.z})`); await waitGame(0.6); };
async function drive(keys, secs) { for (const k of keys) await down(k); await waitGame(secs); const t = await T(); for (const k of keys) await up(k); return t; }

const strapOn = on => ev(`(() => { const h = TLXV.haul(); h.strap = ${on} ? { x: 0, z: -2.2, yaw: 0 } : null; return 1; })()`);
const addLoad = kind => ev(`(() => { GS.load = []; ${kind === "frag" ? `GS.load.push({ dest: SITES[1], cargo: "Test glass", fragile: true, pay: 100, hits: 0 })` : `GS.load.push({ big: true, kg: 40, bays: 1, cond: 100, hits: 0, bond: 0, pay: 0, cargo: "test load", need: "", dest: SITES[1], from: SITES[0] })`}; return 1; })()`);
const snap = () => J(`({ hits: GS.load[0] && GS.load[0].hits, cond: GS.load[0] && GS.load[0].cond, cc: TLXV.haul().cond, fin: [P.x,P.z,TLXV.haul().x,TLXV.haul().z].every(Number.isFinite) })`);
// run backwards at speed v into a rock 5.5 m behind the hull, from run-up distance
async function slam(v) { await ev("__clear()"); await settle(); await ev("__rock(9, 0, 1.3)"); await clearToasts();
  await ev(`P.vz = -${v}; P.vx = 0; true`); await down("KeyS"); await waitGame(2.5); await up("KeyS"); return snap(); }
for (const [name, strapped, load, v, expectHit] of [["strapped fragile, 9 m/s", true, "frag", 9, true], ["strapped fragile, 3 m/s", true, "frag", 3, false], ["unstrapped fragile, 9 m/s", false, "frag", 9, false], ["strapped big load, 9 m/s", true, "big", 9, true]]) {
  await addLoad(load); await strapOn(strapped);
  const s = await slam(v), ts = await toasts();
  console.log(name, JSON.stringify(s), JSON.stringify(ts));
  ok(s.fin, name + ": finite");
  if (load === "frag") { ok(expectHit ? s.hits >= 1 : s.hits === 0, `${name}: parcel hits ${s.hits}`); ok(expectHit === ts.some(m => /Cargo rattled/.test(m)), `${name}: rattled toast ${expectHit ? "shown" : "absent"}`); }
  else ok(expectHit ? s.cond < 100 : s.cond === 100, `${name}: load cond ${s.cond}`);
  ok(expectHit ? s.cc < 100 : true, `${name}: trailer cond ${r2(s.cc)}`);
}
// reload with strap on: strap & load survive
await addLoad("frag"); await strapOn(true); await ev("save(); true");
console.log("done");
await done(fails ? 1 : 0);
