// 3.4a fix (tlx-traffic v12): somebody on foot who ends up INSIDE a stopped car or lorry (set down there, or the car
// pulled up over them) is put outside it within a frame or two, wherever in it they stood. Before: on the car's own
// line between two circles they were handed from one circle to the next and back for ever (0.14 m from a centre).
//  A. a car stopped behind your sled: the walker set at 13 places in it (on the line, a hair off it, off to each
//     side): clear of every circle 0.4 game s later, moved no further than a circle's reach, out on the side they
//     were nearer (the verge side when dead on the line), the car still standing, no tick error
//  B. the same along a lorry (tractor and trailer circles)
//  C. a walker beside the car, outside it, is not moved at all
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
  window.__put = (i, u, e) => { const c = TLXT.cars[i], fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); crashCancel(); FOOT.on = true; FOOT.x = c.x + fx * u - fz * e; FOOT.z = c.z + fz * u + fx * e; FOOT.y = surf(FOOT.x, FOOT.z); window.__w0 = [FOOT.x, FOOT.z]; return 1; };
  window.__read = i => { const c = TLXT.cars[i], fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); let m = 1e9, reach = 0; for (const [x, z, r] of window.__circ(c)) { m = Math.min(m, Math.hypot(FOOT.x - x, FOOT.z - z) - r - 0.36); reach = Math.max(reach, r + 0.36); }
    return { m, reach, moved: Math.hypot(FOOT.x - window.__w0[0], FOOT.z - window.__w0[1]), side: (FOOT.x - c.x) * -fz + (FOOT.z - c.z) * fx, fin: isFinite(FOOT.x + FOOT.z), v: c.v, err: TLXT.err || TLXT.tickErr || null }; };
  return 1; })()`);
const rid = await J(`TLXT.routes.slice().sort((a, b) => b.len - a.len)[0].id`);
const s0 = await J(`(() => { const r = TLXT.routes.find(q => q.id === "${rid}"); return r.s0 + Math.min(900, r.len * 0.3); })()`);

async function stopped(i, type) {
  // the car placed, your sled standing in its lane 60 m on: it drives up and stops behind it
  await ev(`(() => { crashCancel(); FOOT.on = false; const c = TLXT.place("${rid}", ${s0}, 1, ${i}${type ? `, "${type}"` : ""}); const p = TLXT.lanePt("${rid}", ${s0} + 60, 1); P.x = p.x; P.z = p.z; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = 0; P.yaw = p.yaw; recenter(P.x, P.z, true); return 1; })()`);
  const t0 = await clock(); let q = null, seen = false;
  while ((await clock()) - t0 < 40) { q = await J(`({ v: TLXT.cars[${i}].v, why: TLXT.cars[${i}].why, on: TLXT.cars[${i}].on })`); if (q.v > 2) seen = true; if (seen && q.v < 0.05) break; await sleep(150); }
  await waitGame(0.5);
  return q;
}
async function spots(i, tag, list) {
  let worst = 1e9, far = 0, bad = [];
  for (const [u, e] of list) {
    await ev(`window.__put(${i}, ${u}, ${e})`);
    await waitGame(0.4);
    const r = await J(`window.__read(${i})`);
    worst = Math.min(worst, r.m); far = Math.max(far, r.moved - r.reach);
    // out through the nose or the tail (the plain push, circle to circle) is as good as out through the side
    const sideOk = Math.abs(r.side) < 0.3 || (e < -0.0001 ? r.side < 0 : r.side > 0);
    if (!(r.fin && r.m > -0.005 && r.moved <= r.reach + 0.6 && sideOk && r.v < 0.3 && !r.err)) bad.push(`u ${u} e ${e}: ${JSON.stringify(r)}`);
  }
  for (const b of bad) console.log("  " + tag + " " + b);
  ok(!bad.length, `${tag}: set down at ${list.length} places inside it, the walker is clear of every circle each time (deepest ${worst.toFixed(3)} m, furthest move ${(far).toFixed(2)} m past a circle's reach, ${bad.length} bad)`);
}

// ---- A: a car
const car = await J(`TLXT.cars.findIndex(c => !c.semi && !c.plow)`);
const qa = await stopped(car);
ok(qa.on && qa.v < 0.05 && qa.why === "you", `A: a car stands behind your sled (v ${qa.v.toFixed(2)}, ${qa.why})`);
await spots(car, "A", [[1.0, 0], [0.725, 0], [-0.725, 0], [-1.0, 0], [0, 0], [1.45, 0], [-1.45, 0], [2.2, 0.05], [1.0, 0.0005], [1.0, -0.0005], [0.725, 0.4], [0.725, -0.4], [-0.3, -0.7]]);

// ---- C: outside it, nothing moves
await ev(`window.__put(${car}, 0.7, 1.6)`); await waitGame(0.4);
const C1 = await J(`window.__read(${car})`);
ok(C1.moved < 0.02 && C1.m > 0, `C: a walker standing beside the car is left where they stand (moved ${C1.moved.toFixed(3)} m, ${C1.m.toFixed(2)} m clear)`);
await ev(`window.__put(${car}, 0, 1.2)`); await waitGame(0.4);   // against the side: the plain push, as before
const C2 = await J(`window.__read(${car})`);
ok(C2.m > -0.005 && C2.moved < 0.2 && C2.side > 0, `C: a walker leaning into its side is pushed a hand's width (${C2.moved.toFixed(2)} m)`);

// ---- B: a lorry
const semi = await J(`TLXT.cars.findIndex(c => c.semi)`);
if (semi < 0) ok(false, "B: no lorry among the drivers");
else {
  await ev(`(() => { for (const o of TLXT.cars) o.on = false; return 1; })()`);
  const qb = await stopped(semi);
  const n = await J(`(TLXT.cars[${semi}].circ || []).length`);
  ok(qb.on && qb.v < 0.05 && n >= 3, `B: a lorry stands behind your sled (v ${qb.v.toFixed(2)}, ${qb.why}, ${n} circles)`);
  // along its circles: on each centre, and halfway to the next
  const at = await J(`(() => { const c = TLXT.cars[${semi}], fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), o = []; const C = c.circ; for (let k = 0; k < C.length; k++) { const a = [C[k][0], C[k][1]], b = C[k + 1] ? [(C[k][0] + C[k + 1][0]) / 2, (C[k][1] + C[k + 1][1]) / 2] : null; for (const p of b ? [a, b] : [a]) o.push([(p[0] - c.x) * fx + (p[1] - c.z) * fz, (p[0] - c.x) * -fz + (p[1] - c.z) * fx]); } return o; })()`);
  await spots(semi, "B", at.map(([u, e]) => [+u.toFixed(4), Math.abs(e) < 0.002 ? 0 : +e.toFixed(4)]));
}
ok(!(await J(`TLXT.err || TLXT.tickErr || null`)), "no traffic error");
await done(fails);
