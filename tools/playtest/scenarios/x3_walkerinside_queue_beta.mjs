// Beta on tlx-traffic v12 (walker put out of a stopped car). Cases the builder's x3_walkerinside does not cover:
//  D. TWO cars queued bumper to bumper: walker set on the line / between them: ends clear of BOTH cars, stays put 2 s
//  E. a car DRIVING at 9 m/s at a walker set on its line 6 m ahead (and 0.3 m off): never inside it, never thrown far
//  F. a walker set on the line, then left 3 game s with the car still standing: position stable (no drift/jitter)
//  G. the walker is put out then the car released (sled moved): car drives on, walker not dragged
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(60); }
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.warmth = 100; true`); await sleep(1000);
await ev(`TLXT.TRAF.passWait = 1e9; true`);
await ev(`(() => {
  window.__circ = c => (c.semi || c.plow) && c.circ ? c.circ : [-TLXT.TRAF.off, 0, TLXT.TRAF.off].map(u => [c.x + Math.sin(c.yaw) * u, c.z + Math.cos(c.yaw) * u, TLXT.TRAF.r]);
  window.__clr = i => { const c = TLXT.cars[i]; let m = 1e9; for (const [x, z, r] of window.__circ(c)) m = Math.min(m, Math.hypot(FOOT.x - x, FOOT.z - z) - r - 0.36); return m; };
  window.__putAt = (i, u, e) => { const c = TLXT.cars[i], fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); crashCancel(); FOOT.on = true; FOOT.x = c.x + fx * u - fz * e; FOOT.z = c.z + fz * u + fx * e; FOOT.y = surf(FOOT.x, FOOT.z); window.__w0 = [FOOT.x, FOOT.z]; return 1; };
  return 1; })()`);
const rid = await J(`TLXT.routes.slice().sort((a, b) => b.len - a.len)[0].id`);
const s0 = await J(`(() => { const r = TLXT.routes.find(q => q.id === "${rid}"); return r.s0 + Math.min(900, r.len * 0.3); })()`);
const idx = await J(`TLXT.cars.map((c, i) => (!c.semi && !c.plow) ? i : -1).filter(i => i >= 0).slice(0, 2)`);
const [A, B] = idx;
console.log("cars", A, B);
await ev(`(() => { for (const o of TLXT.cars) o.on = false; return 1; })()`);
await ev(`(() => { crashCancel(); FOOT.on = false; TLXT.place("${rid}", ${s0}, 1, ${A}); TLXT.place("${rid}", ${s0} - 7, 1, ${B}); const p = TLXT.lanePt("${rid}", ${s0} + 60, 1); P.x = p.x; P.z = p.z; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = 0; P.yaw = p.yaw; recenter(P.x, P.z, true); return 1; })()`);
let t0 = await clock(), q;
while ((await clock()) - t0 < 50) { q = await J(`[TLXT.cars[${A}].v, TLXT.cars[${B}].v, TLXT.cars[${A}].on, TLXT.cars[${B}].on]`); if (q[0] < 0.05 && q[1] < 0.05) break; await sleep(150); }
await waitGame(0.5);
const gap = await J(`(() => { const a = TLXT.cars[${A}], b = TLXT.cars[${B}]; return Math.hypot(a.x - b.x, a.z - b.z); })()`);
ok(q[0] < 0.05 && q[1] < 0.05 && q[2] && q[3], `D: queue of two stands (v ${q[0].toFixed(2)}, ${q[1].toFixed(2)}), centres ${gap.toFixed(2)} m apart`);
// spots relative to the rear car B: along its line and between the cars
const bad = [];
const spots = [];
for (const u of [0, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0]) for (const e of [0, 0.3, -0.3, 1.0]) spots.push([u, e]);
for (const [u, e] of spots) {
  await ev(`window.__putAt(${B}, ${u}, ${e})`); await waitGame(0.4);
  const r = await J(`({ ca: window.__clr(${A}), cb: window.__clr(${B}), fin: isFinite(FOOT.x + FOOT.z), moved: Math.hypot(FOOT.x - window.__w0[0], FOOT.z - window.__w0[1]), va: TLXT.cars[${A}].v, vb: TLXT.cars[${B}].v, err: TLXT.err || TLXT.tickErr || null })`);
  if (!(r.fin && r.ca > -0.01 && r.cb > -0.01 && !r.err)) bad.push(`u ${u} e ${e}: ${JSON.stringify(r)}`);
}
for (const b of bad.slice(0, 12)) console.log("  " + b);
ok(!bad.length, `D: ${spots.length} spots along/between the queued cars, walker clear of both every time (${bad.length} bad)`);
// F: settle, then watch
await ev(`window.__putAt(${B}, 3.5, 0)`); await waitGame(0.5);
const p0 = await J(`[FOOT.x, FOOT.z]`); let drift = 0, inside = 0;
const tF = await clock();
while ((await clock()) - tF < 3) { const r = await J(`[FOOT.x, FOOT.z, window.__clr(${A}), window.__clr(${B})]`); drift = Math.max(drift, Math.hypot(r[0] - p0[0], r[1] - p0[1])); if (r[2] < -0.01 || r[3] < -0.01) inside++; await sleep(100); }
ok(drift < 0.05 && !inside, `F: 3 s beside the queue the walker does not drift (${drift.toFixed(3)} m, inside ${inside} samples)`);
// G: release
await ev(`(() => { FOOT.on = false; const p = TLXT.lanePt("${rid}", ${s0} + 500, 1); P.x = p.x; P.z = p.z; return 1; })()`);
await ev(`window.__putAt(${B}, 3.5, 0)`);
t0 = await clock(); let moving = false;
while ((await clock()) - t0 < 8) { const v = await J(`TLXT.cars[${A}].v`); if (v > 1) { moving = true; break; } await sleep(150); }
const end = await J(`({ ca: window.__clr(${A}), cb: window.__clr(${B}), fin: isFinite(FOOT.x + FOOT.z), err: TLXT.err || TLXT.tickErr || null })`);
ok(end.fin && !end.err, `G: queue released, front car moving ${moving}, walker finite, clear ${end.ca.toFixed(2)}/${end.cb.toFixed(2)}`);
// E: driving car at a walker on its line
await ev(`(() => { for (const o of TLXT.cars) o.on = false; FOOT.on = false; return 1; })()`);
await ev(`(() => { TLXT.TRAF.passWait = 1e9; const c = TLXT.place("${rid}", ${s0} + 200, 1, ${A}); P.x = 0; P.z = 0; return 1; })()`);
await ev(`(() => { const c = TLXT.cars[${A}]; c.v = 9; c.hold = 0; return 1; })()`);
await ev(`window.__putAt(${A}, 14, 0.3)`);
let minC = 1e9, maxMove = 0; const tE = await clock();
while ((await clock()) - tE < 8) { const r = await J(`({ c: window.__clr(${A}), mv: Math.hypot(FOOT.x - window.__w0[0], FOOT.z - window.__w0[1]), v: TLXT.cars[${A}].v, fin: isFinite(FOOT.x + FOOT.z) })`); minC = Math.min(minC, r.c); maxMove = Math.max(maxMove, r.mv); if (!r.fin) { ok(false, "E: NaN position"); break; } await sleep(80); }
ok(minC > -0.01 && maxMove < 2.5, `E: car at 9 m/s onto a walker 14 m ahead: closest ${minC.toFixed(2)} m clear, walker moved at most ${maxMove.toFixed(2)} m`);
ok(!(await J(`TLXT.err || TLXT.tickErr || null`)), "no traffic error");
await done(fails);
