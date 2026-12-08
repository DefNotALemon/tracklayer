// Beta (tlx-traffic v11, walker room): the cases x3_walkergap does not run.
//  A) a walker standing in the lane AT THE APEX of a real bend (heading turns >= 25 deg over 40 m)
//  B) a walker on the verge 3.5 m right of the car's lane line: must NOT hold the car (laneW 2.3)
//  C) a walker in the oncoming lane: must NOT hold the car
// Records every 100 ms: game t, speed, why, pass state, clearance walker->nearest body circle.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const LO = +(process.env.LO || 0), HI = +(process.env.HI || 9);
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.warmth = 100; true`); await sleep(1000);
// find a bend: best heading change over 40 m, start >= 150 m in from route start
const bend = await J(`(() => { let best = null; for (const r of TLXT.routes) { for (let s = r.s0 + 200; s < r.s0 + r.len - 250; s += 10) {
  const a = TLXT.lanePt(r.id, s, 1), b = TLXT.lanePt(r.id, s + 40, 1); if (!a || !b) continue;
  let d = Math.abs(b.yaw - a.yaw); d = Math.min(d, 2 * Math.PI - d); if (d >= ${LO} && d <= ${HI} && (!best || d > best.d)) best = { id: r.id, s: s + 20, d }; } } return best; })()`);
console.log("bend", JSON.stringify(bend));
ok(bend, `a bend of ${bend && (bend.d * 57.3).toFixed(0)} deg over 40 m exists`);
const away = `crashCancel(); FOOT.on = false; { const p = TLXT.lanePt("${bend.id}", ${bend.s} - 300, 1); P.x = p.cx + 90; P.z = p.cz + 90; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0; recenter(P.x, P.z, true); }`;
const rec = `window.__wg = []; { const c = TLXT.cars[0], t0 = gameClock; if (window.__wgI) clearInterval(window.__wgI);
  window.__wgI = setInterval(() => { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), X = FOOT.x, Z = FOOT.z;
    let m = 1e9; for (const u of [-1.45, 0, 1.45]) m = Math.min(m, Math.hypot(X - (c.x + fx * u), Z - (c.z + fz * u)) - 0.95);
    window.__wg.push([+(gameClock - t0).toFixed(2), +c.v.toFixed(2), c.why, c.pass ? c.pass.st : "-", +m.toFixed(2), +Math.hypot(X - c.x, Z - c.z).toFixed(1)]); }, 100); }`;
async function run(label, side, lat, dur) {
  await ev(`(() => { ${away} TLXT.cars.forEach((c, i) => { if (i) c.on = false; }); const c = TLXT.place("${bend.id}", ${bend.s} - 110, 1, 0); c.v = 9; return true; })()`);
  await ev(`(() => { const c = TLXT.cars[0], p = TLXT.lanePt("${bend.id}", ${bend.s}, ${side}), q = TLXT.lanePt("${bend.id}", ${bend.s} + 1, ${side});
    let nx = q.x - p.x, nz = q.z - p.z; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;   // forward along that lane; right of it = (-nz, nx)
    const f = ${side} < 0 ? -1 : 1, rx = -nz * f, rz = nx * f;
    FOOT.on = true; FOOT.x = p.x + rx * ${lat}; FOOT.z = p.z + rz * ${lat}; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.sp = FOOT.fwd = FOOT.turn = 0; window.__h0 = TLXT.hits; ${rec} return true; })()`);
  let t = 0, minV = 99, sawWalker = false, stand = null, minClear = 1e9, rows = [];
  while (t < dur) { await sleep(500); rows = await J(`window.__wg`); t = rows.length ? rows[rows.length - 1][0] : 0; if (t > 8 && rows[rows.length - 1][5] > 400) break; }
  await ev(`clearInterval(window.__wgI); true`);
  for (const r of rows) { minV = Math.min(minV, r[1]); if (r[2] === "walker") sawWalker = true; if (r[3] === "-" && r[1] < 0.05 && r[2] === "walker") stand = r[4]; minClear = Math.min(minClear, r[4]); }
  const E = await J(`({ hits: TLXT.hits - window.__h0, foot: FOOT.on, crash: CRASH.on, err: TLXT.err })`);
  console.log(label, JSON.stringify({ minV, sawWalker, stand, minClear, E, n: rows.length }));
  return { minV, sawWalker, stand, minClear, E };
}
const A = await run("A apex in lane", 1, 0, 60);
ok(A.sawWalker && A.stand != null && A.stand >= 7.4, `A: stops for the walker at the apex, ${A.stand} m clear (>= 7.4)`);
ok(A.minClear >= 1.5 && A.E.hits === 0 && !A.E.crash && !A.E.err, `A: never nearer than ${A.minClear} m, bumps ${A.E.hits}`);
const B = await run("B verge 3.5 m", 1, 3.5, 25);
ok(!B.sawWalker && B.minV > 4, `B: a walker on the verge does not hold the car (min speed ${B.minV}, walker seen ${B.sawWalker})`);
ok(B.E.hits === 0 && !B.E.err, `B: no bump (${B.E.hits})`);
const C = await run("C oncoming lane", -1, 0, 25);
ok(!C.sawWalker && C.minV > 4, `C: a walker in the other lane does not hold the car (min speed ${C.minV}, seen ${C.sawWalker})`);
ok(C.E.hits === 0 && !C.E.err, `C: no bump (${C.E.hits})`);
console.log(fails ? `FAILS: ${fails}` : "all ok");
await done(fails ? 1 : 0);
