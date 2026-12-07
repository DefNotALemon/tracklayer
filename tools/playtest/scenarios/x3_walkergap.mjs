// Beta fix 0501 #1 / 0549 #1: a driver and somebody on foot standing in the lane. A car and each of the three lorries
// drive at a walker 110 m ahead (the car once more from 150 m at full speed); an in-page recorder samples every 100 ms:
// game t, speed, why, lane offset, pass state, clearance (walker to the nearest body circle, m), distance.
// Asserts, per vehicle:
//   seen early: the walker is the reason from 40 m off or more (the route bends there: it was 14 m), and the stop
//     never needs more than 4.5 m/s^2 over any second (it took 5.9);
//   stands back: 7.4 m clear for a car, 12 m for a lorry (5.1 / 5.35 before), without touching or moving the walker;
//   goes round wide: never nearer than 2.4 m (car) / 1.6 m (lorry: 1.75-1.8 measured, the trailer cuts the bend there) while passing (2.25 / 1.25-1.33 before);
//   and drives on in its own lane afterwards.
// A sled parked in the lane is still stood behind at the old 5.1 m (the longer gap is for people only).
// ONLY=<regex on label> runs some; ROWS=1 prints the series.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.warmth = 100; true`); await sleep(1000);
const SI = await J(`TLXT.cars.findIndex(c => c.semi)`);
ok(SI >= 0, "a lorry is on the roads (index " + SI + ")");
const rid = await J(`TLXT.routes.slice().sort((a, b) => b.len - a.len)[0].id`);
const s0 = await J(`TLXT.routes.find(q => q.id === "${rid}").s0 + 400`);
const away = `crashCancel(); FOOT.on = false; { const p = TLXT.lanePt("${rid}", ${s0} - 400, 1); P.x = p.cx + 90; P.z = p.cz + 90; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0; recenter(P.x, P.z, true); }`;
const rec = (idx, tx, tz) => `window.__wg = []; { const c = TLXT.cars[${idx}], t0 = gameClock; if (window.__wgI) clearInterval(window.__wgI);
    window.__wgI = setInterval(() => { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), X = ${tx}, Z = ${tz};
      const circ = c.circ && (c.semi || c.plow) ? c.circ : [-1.45, 0, 1.45].map(u => [c.x + fx * u, c.z + fz * u, 0.95]);
      let m = 1e9; for (const k of circ) m = Math.min(m, Math.hypot(X - k[0], Z - k[1]) - k[2]);
      window.__wg.push([+(gameClock - t0).toFixed(2), +c.v.toFixed(2), c.why, +(c.lane || 0).toFixed(2), c.pass ? c.pass.st : "-", +m.toFixed(2), +Math.hypot(X - c.x, Z - c.z).toFixed(1)]); }, 100); }`;
async function series(dur, stop) {
  let t = 0, q = null;
  while (t < dur) { await sleep(500); q = await J(`(() => { const w = window.__wg, r = w[w.length - 1] || [0]; return { t: r[0], r }; })()`); t = q.t; if (stop && stop(q.r)) break; }
  return J(`(() => { clearInterval(window.__wgI); return window.__wg; })()`);
}
const show = rows => { if (!process.env.ROWS) return; let last = -9, prev = ""; for (const r of rows) { const key = r[2] + r[4]; if (r[0] - last >= 1.5 || key !== prev) { console.log("  ", JSON.stringify(r)); last = r[0]; prev = key; } } };

for (const [label, idx, ty, back, v0] of [["car", 0, null, 110, 9], ["car fast", 0, null, 150, 12.5], ["tanker", SI, "tank", 110, 9], ["long-haul", SI, "haul", 110, 9], ["box lorry", SI, "dist", 110, 9]]) {
  if (ONLY && !ONLY.test(label)) continue;
  const semi = !!ty;
  await ev(`(() => { ${away} TLXT.cars.forEach((c, i) => { if (i !== ${idx}) c.on = false; }); const c = TLXT.place("${rid}", ${s0}, 1, ${idx}${ty ? `, "${ty}"` : ""}); c.v = ${v0}; return true; })()`);
  const F0 = await J(`(() => { const c = TLXT.cars[${idx}], p = TLXT.lanePt("${rid}", c.s + ${back}, 1); FOOT.on = true; FOOT.x = p.x; FOOT.z = p.z; FOOT.y = surf(p.x, p.z); FOOT.sp = FOOT.fwd = FOOT.turn = 0; window.__h0 = TLXT.hits; ${rec(idx, "FOOT.x", "FOOT.z")} return { x: FOOT.x, z: FOOT.z }; })()`);
  let passed = false;
  const rows = await series(60, r => { if (r[4] !== "-") passed = true; return passed && r[4] === "-" && r[1] > 3; });
  const E = await J(`(() => { const c = TLXT.cars[${idx}]; return { v: c.v, lane: c.lane, pass: !!c.pass, hits: TLXT.hits - window.__h0, moved: Math.hypot(FOOT.x - ${F0.x}, FOOT.z - ${F0.z}), foot: FOOT.on, crash: CRASH.on, err: TLXT.err }; })()`);
  let stand = null, minPass = 1e9, minAll = 1e9, seen = null, dec = 0, lanMin = 9;
  rows.forEach((r, i) => {
    minAll = Math.min(minAll, r[5]); lanMin = Math.min(lanMin, r[3]);
    if (seen == null && r[2] === "walker") seen = r[6];
    if (r[4] === "-" && r[1] < 0.05 && r[2] === "walker") stand = r[5];
    if (r[4] !== "-") minPass = Math.min(minPass, r[5]);
    const j = rows.findIndex((q, n) => n > i && q[0] - r[0] >= 1); if (j > 0 && stand == null) dec = Math.max(dec, (r[1] - rows[j][1]) / (rows[j][0] - r[0]));
  });
  console.log(label, JSON.stringify({ seen, stand, minPass, minAll, dec: +dec.toFixed(2), lanMin, end: E })); show(rows);
  ok(seen != null && seen >= 40, `${label}: sees the walker from ${seen} m (>= 40)`);
  ok(dec <= 4.5, `${label}: a calm stop (hardest second ${dec.toFixed(2)} m/s^2, <= 4.5)`);
  ok(stand != null && stand >= (semi ? 12 : 7.4), `${label}: stands ${stand} m clear of the walker (>= ${semi ? 12 : 7.4})`);
  ok(minPass < 1e9 && minPass >= (semi ? 1.6 : 2.4), `${label}: goes round no nearer than ${minPass} m (>= ${semi ? 1.6 : 2.4})`);
  ok(lanMin <= -1.85 && lanMin >= -1.95, `${label}: moves ${(-lanMin).toFixed(2)} m over the crown to pass (1.9)`);
  ok(E.hits === 0 && E.moved < 0.05 && E.foot && !E.crash && !E.err, `${label}: the walker is not touched (bumps ${E.hits}, moved ${E.moved.toFixed(2)} m)`);
  ok(!E.pass && E.v > 3 && Math.abs(E.lane - 1.6) < 0.1, `${label}: back in its lane and driving on (${E.v.toFixed(1)} m/s, lane ${E.lane.toFixed(2)})`);
}

// a parked sled: the old gap, the old line
if (!ONLY || ONLY.test("sled")) {
  const S = await J(`(() => { ${away} TLXT.cars.forEach((c, i) => { if (i) c.on = false; }); const c = TLXT.place("${rid}", ${s0}, 1, 0); c.v = 9; const p = TLXT.lanePt("${rid}", c.s + 110, 1); P.x = p.x; P.z = p.z; P.y = surf(P.x, P.z) + 0.2; P.yaw = p.yaw; P.vx = P.vz = 0; ${rec(0, "P.x", "P.z")} return true; })()`);
  let passed = false;
  const rows = await series(60, r => { if (r[4] !== "-") passed = true; return passed && r[4] === "-" && r[1] > 3; });
  let stand = null, lanMin = 9, seen = null;
  for (const r of rows) { lanMin = Math.min(lanMin, r[3]); if (seen == null && r[2] === "you") seen = r[6]; if (r[4] === "-" && r[1] < 0.05 && r[2] === "you") stand = r[5]; }
  console.log("sled", JSON.stringify({ seen, stand, lanMin })); show(rows);
  ok(stand != null && stand > 4.8 && stand < 5.5, `sled: a car stands ${stand} m behind a parked sled (5.1, as before)`);
  ok(seen != null && seen >= 40, `sled: seen from ${seen} m (>= 40)`);
  ok(lanMin <= -1.55 && lanMin >= -1.65, `sled: passed in the middle of the other lane (${lanMin})`);
}
console.log(fails ? `FAILS: ${fails}` : "all ok");
await done(fails ? 1 : 0);
