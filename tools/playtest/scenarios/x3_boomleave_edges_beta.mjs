// Beta 0440: convoy boom lift edge cases after fix 0435 #3 (v318).
import { boot, ev, sleep, shot, done } from "../lib.mjs";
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

let r;

// ---- beta breaks (0440)
// F: ride out from inside, STOP 10 m past the line, idle 4 s: boom state; then roll back in toward the line.
await pup({ s: GA + 35, v: 5, dir: -1, stop: GA - 10 });
r = await run(0);
await sleep(100);
const idleUp = []; for (let i = 0; i < 8; i++) { idleUp.push((await info()).gates[0].up); await sleep(500); }
console.log("F idle 10 m past line up:", JSON.stringify(idleUp));
ok(true, "F: info only, idle 10 m outside after riding out: " + Math.min(...idleUp).toFixed(2) + ".." + Math.max(...idleUp).toFixed(2));
// roll back in toward the boom at 2 m/s from outside
await pup({ s: GA - 10, v: 2, dir: 1, stop: GA + 8 });
r = await run(0);
console.log("F2 rolling back in", JSON.stringify(r.at.filter((e, i) => i % 5 === 0)));
const inLine = upAt(r, s => s > GA - 2 && s < GA + 2);
ok(true, "F2: info: boom while riding back IN across the line: " + (inLine ? Math.max(...inLine).toFixed(2) : "n/a"));
// G: a FREE-FLOATING idle on the inside side: stop at the line from inside (v 0 at GA+3) for 3 s -> boom must stay down (no leaving) unless admits
await pup({ s: GA + 3, v: 0, dir: -1 }); await sleep(2500);
const gUp = (await info()).gates[0].up;
ok(gUp === 0, "G: standing 3 m inside the line, not moving: boom down (" + gUp + ")");
// H: ride out from inside slowly 1.5 m/s (just above the v>1 gate), then 0.8 m/s (below)
await pup({ s: GA + 6, v: 0.8, dir: -1, stop: GA - 8 });
r = await run(0, 45);
const slowAt = upAt(r, s => s < GA && s > GA - 4);
console.log("H slow 0.8 m/s out: up at line", slowAt && Math.max(...slowAt).toFixed(2), "max", r.hi.toFixed(2));
ok(r.hi > 0.9, "H: creeping out from inside at 0.8 m/s still lifts the boom (hi " + r.hi.toFixed(2) + ")");
// I: reload with rider 6 m past line; boom must settle sanely, no error
await pup({ s: GA - 6, v: 0, dir: -1 });
await sleep(1500);
const errs = await J(`({ e: TLXCV.err, t: TLXCV.tickErr || null, pup: window.__pupErr || null })`);
ok(!errs.e && !errs.t && !errs.pup, "no error: " + JSON.stringify(errs));
await shot("boom_end");
console.log(fails ? `FAILED ${fails}` : "all passed");
await done(fails ? 1 : 0);
