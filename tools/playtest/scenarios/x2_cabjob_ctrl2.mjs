// Report 0119 control 2: S from rest in the truck on a plowed lane vs open snow, tablet closed/open; W control.
// Report 0578 #1: "open snow" used to be a fixed 60 m off the longest town lane. Since the street grid that spot lies under
// 60 cm of powder, where the pickup is meant to sit, say so and bog, so the old assert failed for the right game behaviour.
// The spots are now picked by the snow on them: SHALLOW open snow (10-26 cm, off every plowed yard) must drive both ways,
// DEEP open snow (50 cm+) must hold the truck, say why within 2.5 s and bog it with the "Stuck to the axles" line.
import { boot, ev, tap, sleep, done, park, down, up } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(150); }
async function waitUntil(expr, m = 12) { const t0 = await clock(); while ((await clock()) - t0 < m) { if (await ev(expr)) return true; await sleep(150); } return false; }
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; true`); await sleep(600);
await park(); await sleep(400);
await ev(`GS.cash = 9000; GS.delivered = 12; garageTab = "trucks"; openGarage(); true`); await sleep(500);
await ev(`document.querySelector("#garageBody .row").click(); closeGarage(); true`); await sleep(400);
await ev(`(() => { const s = TLX.state("vehicles"), r = s.owned[0]; const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw); crashCancel(); FOOT.on = true; FOOT.x = r.x + fz * 3.2; FOOT.z = r.z - fx * 3.2; FOOT.yaw = r.yaw - 1.4; FOOT.y = surf(FOOT.x, FOOT.z); recenter(FOOT.x, FOOT.z, true); return 1; })()`); await sleep(1200);
await tap("KeyQ"); ok(await waitUntil("!MNT.on && !FOOT.on && !!VEH.cur", 14), "in the truck");
// every toast shown since the last place(): a toast lives 4.2 s of wall time, so record them as they appear
await ev(`window.__tsaw = []; setInterval(() => { for (const c of $("toasts").children) if (!__tsaw.includes(c.textContent)) __tsaw.push(c.textContent); }, 80); true`);
const toasts = () => J(`__tsaw.concat(TOASTQ.map(t => t.msg))`);
const lane = await J(`(() => { let best = null; for (const Y of YARDS) { if (Y.x2 === undefined || Y.r > 5) continue; const L = Math.hypot(Y.x2 - Y.x, Y.z2 - Y.z); if (!best || L > best.L) best = { x: Y.x, z: Y.z, x2: Y.x2, z2: Y.z2, L }; } return best; })()`);
const lu = { x: (lane.x2 - lane.x) / lane.L, z: (lane.z2 - lane.z) / lane.L };
const spots = { lane: { x: lane.x + lu.x * 12, z: lane.z + lu.z * 12, yaw: Math.atan2(lu.x, lu.z) } };
/* open snow by its depth: a 28 m line (14 m either way along the heading) off every yard, clear of trees, rocks, houses and
   water, near level, every sample's snow inside [lo, hi] */
const find = (lo, hi, r0 = 40) => J(`(() => { const dep = (x, z) => depthAt(Math.round((x + HALF) / CELL), Math.round((z + HALF) / CELL));
  for (let r = ${r0}; r <= 900; r += 12) for (let a = 0; a < 6.28; a += 12 / r) { const x = ${lane.x} + Math.sin(a) * r, z = ${lane.z} + Math.cos(a) * r;
    for (const yaw of [0, 1.57, 0.78, 2.36]) { const fx = Math.sin(yaw), fz = Math.cos(yaw); let good = true, mn = 9, mx = 0;
      for (let s = -14; s <= 14 && good; s += 2) for (const o of [-1.2, 1.2]) { const px = x + fx * s + fz * o, pz = z + fz * s - fx * o, d = dep(px, pz);
        if (!(d >= ${lo} && d <= ${hi}) || yardAt(px, pz) > 0.02 || isSea(px, pz) || isWater(px, pz)) { good = false; break; } mn = Math.min(mn, d); mx = Math.max(mx, d); }
      if (good && !obNear(x, z, 20) && slopeAt(x, z, 8) < 0.03) return { x, z, yaw, mn: +mn.toFixed(2), mx: +mx.toFixed(2) }; } }
  return null; })()`);
spots.deep = await find(0.50, 1.5); spots.snow = await find(0.10, 0.26);
/* a new game has no shallow open snow near town (every open line within 900 m lies 50 cm+ deep), so one is made: a second
   deep strip, 44 m by 9 m, set to 22 cm of loose powder (fresh = depth: unpacked) */
const THIN = S => `(() => { const S = ${JSON.stringify(S)}, fx = Math.sin(S.yaw), fz = Math.cos(S.yaw); let n = 0;
    for (let s = -22; s <= 22; s += CELL / 2) for (let o = -4.5; o <= 4.5; o += CELL / 2) { const ix = Math.round((S.x + fx * s + fz * o + HALF) / CELL), iz = Math.round((S.z + fz * s - fx * o + HALF) / CELL);
      const c = getChunk(ix >> 5, iz >> 5), k = (iz & 31) * CH + (ix & 31), d0 = c.d[k]; if (Math.abs(d0 - 0.22) < 1e-4 && Math.abs(c.f[k] - 0.22) < 1e-4) continue; c.d[k] = c.f[k] = 0.22; writeCell(ix, iz, d0, c.d[k], c.f[k]); n++; }
    return n; })()`;
if (!spots.snow) {
  spots.snow = await find(0.50, 1.5, 160);
  if (spots.snow) { spots.snow.thin = true; spots.snow.mn = spots.snow.mx = 0.22; }   /* thinned in place(): chunks far from the rider are dropped and made again */
}
console.log("spots", JSON.stringify(spots));
ok(!!spots.snow, "shallow open snow (22 cm of loose powder) off the plowed ground");
ok(!!spots.deep, "found deep open snow (50 cm+)");
const place = async (where) => { const S = spots[where];
  await ev(`(() => { const S = ${JSON.stringify(S)}; P.x = S.x; P.z = S.z; P.yaw = S.yaw; P.vx = P.vy = P.vz = 0; BOG.on = false; recenter(P.x, P.z, true); return 1; })()`);
  if (S.thin) { await sleep(300); console.log("  thinned", await ev(THIN(S)), "cells to 22 cm"); }
  return ev(`(() => { P.y = surf(P.x, P.z); P.vx = P.vy = P.vz = 0; BOG.on = false; BOG.acc = 0; BOG.warned = false; BOG.immune = 0; camState.init = false;
  __tsaw.length = 0; TOASTQ.length = 0; $("toasts").textContent = ""; return 1; })()`); };
const run = async (label, where, code, tablet, secs = 2.5) => {
  await place(where); await waitGame(1.2);
  if (tablet) { await tap("Tab"); await waitGame(0.6); }
  const p0 = await J(`({ x: P.x, z: P.z, yaw: P.yaw })`);
  await down(code); await waitGame(secs);
  const g = await J(`({ gear: GB.gear, sp: +Math.hypot(P.vx, P.vz).toFixed(2), bog: BOG.on, x: P.x, z: P.z, foot: FOOT.on, thr: input.thr, brk: input.brk, dep: +depthAt(Math.round((P.x + HALF) / CELL), Math.round((P.z + HALF) / CELL)).toFixed(2), fresh: +freshAt(Math.round((P.x + HALF) / CELL), Math.round((P.z + HALF) / CELL)).toFixed(2), tel: (() => { const R = TLXV.runtimeOf(TLX.state("vehicles").cur) || {}; return { fe: Math.round(R.fe), t0: Math.round(R.t0), fsnow: Math.round(R.fsnow), drag: Math.round(R.drag), sink: (R.sink || []).map(v => +v.toFixed(2)), why: R.why || "" }; })() })`);
  const d = (g.x - p0.x) * Math.sin(p0.yaw) + (g.z - p0.z) * Math.cos(p0.yaw);
  console.log(label, "along-heading", d.toFixed(2), "m", JSON.stringify(g));
  if (tablet) { await ev(`TABLET.close(true); true`); await waitGame(0.4); }
  return { d, g, up: () => up(code) };
};
const w = await run("lane W", "lane", "KeyW", false); await w.up();
const sL = await run("lane S closed", "lane", "KeyS", false); await sL.up();
const sT = await run("lane S tablet-open", "lane", "KeyS", true); await sT.up();
ok(w.d > 3, `W moves the truck on the lane (${w.d.toFixed(1)} m)`);
ok(sL.d < -1, `S from rest reverses on the lane, tablet closed (${sL.d.toFixed(1)} m)`);
ok(sT.d < -1, `S from rest reverses on the lane, tablet open (${sT.d.toFixed(1)} m)`);
if (spots.snow) {
  const wO = await run("snow W", "snow", "KeyW", false); await wO.up();
  const sO = await run("snow S closed", "snow", "KeyS", false); await sO.up();
  ok(wO.g.thr === 1 && !wO.g.foot, `the pedal reaches the truck on open snow (thr ${wO.g.thr})`);
  ok(wO.d > 1, `W pulls away on shallow open snow, ${spots.snow.mn}-${spots.snow.mx} m deep (${wO.d.toFixed(1)} m)`);
  ok(sO.d < -1, `S from rest reverses on shallow open snow (${sO.d.toFixed(1)} m)`);
}
if (spots.deep) {
  /* 0578 #1: in powder too deep for it the truck never just sits silent: it says the wheels are digging in, then bogs */
  const wD = await run("deep W", "deep", "KeyW", false);
  let t = await toasts();
  ok(wD.g.thr === 1 && !wD.g.foot, `the pedal reaches the truck in deep snow (thr ${wD.g.thr})`);
  ok(Math.abs(wD.d) < 1.5, `W in ${spots.deep.mn} m+ of powder: the truck sits (${wD.d.toFixed(2)} m)`);
  ok(t.some(m => /digging in/i.test(m)), `and says why within 2.5 s (${JSON.stringify(t)})`);
  const bog = await waitUntil("BOG.on", 6); t = await toasts(); await wD.up();
  ok(bog && t.some(m => /Stuck to the axles/.test(m)), `held on, it bogs with the stuck line (bog ${bog}; ${JSON.stringify(t)})`);
  const sD = await run("deep S", "deep", "KeyS", false, 3.2); t = await toasts(); await sD.up();
  ok(Math.abs(sD.d) < 1.5 && t.some(m => /spin in reverse|digging in/i.test(m)), `S in deep powder: sits and says the wheels spin (${sD.d.toFixed(2)} m; ${JSON.stringify(t)})`);
}
await done(fails ? 1 : 0);
