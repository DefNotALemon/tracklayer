// Beta fix 0435 #3 (G4, 3.5c): a lowered convoy boom lifts only for one who comes up to it from the INSIDE.
// Asserts, exit 1 on a failure. You are moved along the Lebesby road by a puppet (as in x3_convoyline).
//  A. the road waits for its convoy hour, both booms down. A rider 4 m outside the Kjøllefjord boom, facing in,
//     rolls back down the road away from it at 2 m/s (what an idling sled does on that grade): the boom stays down.
//     On main it rose to full.
//  B. the same rider turned round and riding away from the boom at 3 m/s: down.
//  C. standing still 8 m outside, then riding IN toward it: down.
//  D. from 35 m inside, riding out at 5 m/s: the boom is up before the line, still up 8 m past it, and comes down
//     once the rider is clear; rolling on away after that does not lift it again.
//  E. the Lebesby boom, mirrored: rolling away outside leaves it down, riding out from the inside lifts it.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const RID = "lebesby";
const info = () => J(`TLXCV.info("${RID}")`);

await boot();
await ev(`GS.hour = 30.05; tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; TLXCV.CV.plow = 0; TLXT.hold = true; for (const c of TLXT.cars) c.on = false; true`); await sleep(1000);

await ev(`(() => { window.__pup = null; window.__pupI = setInterval(() => { const u = window.__pup; if (!u) return; try {
  const now = gameClock, dt = Math.max(0, Math.min(0.2, now - (u.tP ?? now))); u.tP = now;
  u.s += u.dir * (u.v || 0) * dt; if (u.stop != null && (u.s - u.stop) * u.dir * Math.sign(u.v || 1) >= 0) { u.s = u.stop; u.v = 0; }
  const p = TLXT.lanePt("${RID}", u.s, u.dir), v = u.v || 0;
  P.x = p.x; P.z = p.z; P.y = surf(P.x, P.z) + 0.3; P.yaw = p.yaw; P.vx = Math.sin(p.yaw) * v; P.vz = Math.cos(p.yaw) * v;
  CRASH.cool = 1; if (CRASH.on) crashCancel(); FOOT.on = false; GS.hour = 30.05; GS.warmth = 100;
} catch (e) { window.__pupErr = String(e); } }, 16); return true; })()`);
const pup = async o => { await ev(`(() => { window.__pup = ${JSON.stringify(o)}; return true; })()`); await sleep(150); await ev(`recenter(P.x, P.z, true); true`); await sleep(350); };
// run the puppet until it stands at its stop (or for at most `max` wall seconds), sampling the boom
async function run(side, max = 40) {
  let hi = 0, lo = 1, n = 0, st = "", live = true; const t0 = Date.now(), at = [];
  for (;;) {
    const a = await info(), u = await J(`({ s: window.__pup.s, v: window.__pup.v })`);
    hi = Math.max(hi, a.gates[side].up); lo = Math.min(lo, a.gates[side].up); st = a.st; live = live && !!(a.you && a.you.live); n++;
    at.push([+u.s.toFixed(1), +a.gates[side].up.toFixed(2)]);
    if (!u.v || Date.now() - t0 > max * 1000) break;
    await sleep(100);
  }
  return { hi, lo, n, st, live, at };
}
const upAt = (r, f) => { const q = r.at.filter(e => f(e[0])); return q.length ? q.map(e => e[1]) : null; };
const settle = async (side, want, s = 6) => { const t0 = Date.now(); let a; do { await sleep(150); a = await info(); } while (Math.abs(a.gates[side].up - want) > 0.01 && Date.now() - t0 < s * 1000); return a.gates[side].up; };

// the road shut by a drift, then cleared: it waits for its convoy hour with both booms down
const q0 = await info(), GA = q0.gates[0].s, GB = q0.gates[1].s;
await pup({ s: GA - 60, v: 0, dir: 1 });
await ev(`TLXR.setSnow("${RID}", 1, Math.floor((${GA} + 500) / TLXR.ROADS.seg)); true`); await sleep(1500);
await ev(`TLXR.setSnow("${RID}", 0); true`); await sleep(2500);
let a = await info();
console.log("gates", GA, GB, "state", a.st, "at", a.at);
ok(a.st === "wait", "the road waits for its convoy: " + a.st);
ok((await settle(0, 0)) === 0 && (await settle(1, 0)) === 0, "both booms down");

// ---- A: outside, facing in, rolling back away from the boom
await pup({ s: GA - 4, v: -2, dir: 1, stop: GA - 24 });
let r = await run(0);
console.log("A", JSON.stringify(r.at.filter((e, i) => i % 6 === 0)));
ok(r.st === "wait" && r.live, `A: still waiting, you are seen on the road (${r.st}, ${r.live})`);
ok(r.n > 15 && r.hi === 0, `A: rolling back from 4 m to 24 m outside the boom, it stays down (highest ${r.hi.toFixed(2)} over ${r.n} reads)`);

// ---- B: outside, turned round, riding away
await pup({ s: GA - 3, v: 3, dir: -1, stop: GA - 30 });
r = await run(0);
ok(r.n > 10 && r.hi === 0, `B: riding away from 3 m outside at 3 m/s, it stays down (highest ${r.hi.toFixed(2)} over ${r.n} reads)`);

// ---- C: standing outside, then riding in toward it
await pup({ s: GA - 8, v: 0, dir: 1 }); await sleep(1500);
ok((await info()).gates[0].up === 0, "C: standing 8 m outside: down");
await pup({ s: GA - 30, v: 3, dir: 1, stop: GA - 3 });
r = await run(0);
ok(r.n > 10 && r.hi === 0, `C: riding in to 3 m from it: down (highest ${r.hi.toFixed(2)})`);

// ---- D: from the inside, riding out
await pup({ s: GA + 35, v: 5, dir: -1, stop: GA - 40 });
r = await run(0);
console.log("D", JSON.stringify(r.at.filter((e, i) => i % 6 === 0)));
const atLine = upAt(r, s => s < GA + 3 && s > GA - 3), past = upAt(r, s => s < GA - 6 && s > GA - 12);
ok(atLine && Math.min(...atLine) > 0.9, `D: riding out from 35 m inside, the boom is up at the line (${atLine && Math.min(...atLine).toFixed(2)})`);
ok(past && Math.min(...past) > 0.9, `D: still up 6-12 m past it (${past && Math.min(...past).toFixed(2)})`);
ok((await settle(0, 0)) === 0, "D: down again once you are clear");
await pup({ s: GA - 8, v: -2, dir: 1, stop: GA - 22 });
r = await run(0);
ok(r.hi === 0, `D: back at 8 m outside and rolling away: it stays down (highest ${r.hi.toFixed(2)})`);

// ---- E: the far boom, mirrored
await pup({ s: GB + 4, v: -2, dir: -1, stop: GB + 24 });
r = await run(1);
ok(r.st === "wait" && r.live && r.n > 15 && r.hi === 0, `E: rolling back from the Lebesby boom outside it: down (highest ${r.hi.toFixed(2)} over ${r.n} reads, ${r.st})`);
await pup({ s: GB - 35, v: 5, dir: 1, stop: GB + 40 });
r = await run(1);
const atB = upAt(r, s => s > GB - 3 && s < GB + 3);
ok(atB && Math.min(...atB) > 0.9, `E: riding out from the inside lifts it (${atB && Math.min(...atB).toFixed(2)})`);
ok((await settle(1, 0)) === 0, "E: and it comes down behind you");

const errs = await J(`({ e: TLXCV.err, t: TLXCV.tickErr || null, pup: window.__pupErr || null })`);
ok(!errs.e && !errs.t && !errs.pup, "no error in the convoy system or the puppet: " + JSON.stringify(errs));
console.log(fails ? `FAILED ${fails}` : "all passed");
await done(fails ? 1 : 0);
