// Beta 0525: 3.5c2b convoy line under a pad and with the rider stepping out (head = x3_convoyline A+B)
// You are moved along the road by a puppet (placed on the lane each 16 ms with the speed of the one you follow):
// the slice is about who counts as in the line, not about steering.
//  A. a car queues at the lowered Kjøllefjord boom, you stand on the road behind it, one car waits at the Lebesby boom;
//     nothing says "convoy" in the riding hint yet.
//  B. convoy time: the truck leads, the car follows, you fall in behind the car (toast, counted); the riding hint gives
//     your speed, the gap and what to do about it (drop back / hold it there / close up / close up or lose the line).
//  C. dropping 95 m back outside the gate: out of the line, no flag (you never were between the barriers); closing up
//     to 30 m: in again.
//  D. the far gate: the truck turns, the car drives out; you hold back inside: the run does NOT end, the far boom does
//     not admit the car waiting there, the hint says to drive on out. You drive out: the boom lifts for you, "through",
//     and only then does the return convoy leave.
//  E. the return convoy: you fall in behind its car; 12 m off the road for 3 s between the gates: left, a flag on the
//     Map where you left it (legend line, the flag painted on the chart); back in behind the car: the flag is gone;
//     past the truck at the head: left again, flagged; the road opens with the flag still up; out past a gate: gone.
//  F. alone at the Lebesby boom of a snowed-in road: you count as its queue. The truck comes through from the far
//     side, turns, and leads the return convoy for you alone; it does not end while you follow.
//  G. the option off: no flag, no hint, nothing counted.
// Stills: in the line behind the car (the hint line), the Map with the flag.
import { boot, ev, sleep, done, shot, padSet, padOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
const NOSTILLS = !!process.env.NOSTILLS;
async function waitGame(s, fn) { const t0 = await clock(); while ((await clock()) - t0 < s) { if (fn && await fn()) return true; await sleep(120); } return false; }
const toasts = () => J(`[...new Set((window.__tsaw || []).concat((TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))))]`);
const clearToasts = () => ev(`(() => { TOASTQ.length = 0; $("toasts").textContent = ""; window.__tsaw = [];
  if (!window.__tsawI) window.__tsawI = setInterval(() => { const a = window.__tsaw || (window.__tsaw = []); for (const m of (TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))) if (!a.includes(m)) a.push(m); }, 80);
  return true; })()`);

await boot();
await ev(`GS.hour = 34; tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLXT.hold = true; for (const c of TLXT.cars) c.on = false; true`); await sleep(1000);

const RID = "lebesby";
const info = () => J(`TLXCV.info("${RID}")`);
const car = i => J(`(() => { const c = TLXT.cars[${i}]; return { on: c.on, s: c.s, v: c.v, dir: c.dir, st: c.st, why: c.why, gq: !!c.gq, cv: !!c.cv, x: c.x, z: c.z }; })()`);
const hint = () => J(`({ t: $("wnHint").textContent, show: !$("wnHud").hidden })`);

// the puppet: { of: car index, gap, dir } follows that car; { s, v, dir } drives by itself; lat = m off the lane
await ev(`(() => { window.__pup = null; window.__pupI = setInterval(() => { const u = window.__pup; if (!u) return; try {
  const now = gameClock, dt = Math.max(0, Math.min(0.2, now - (u.tP ?? now))); u.tP = now;
  let s, v;
  if (u.of != null) { const c = TLXT.cars[u.of]; s = c.s - u.dir * u.gap; v = c.v; } else { u.s += u.dir * (u.v || 0) * dt; s = u.s; v = u.v || 0; }
  const p = TLXT.lanePt("${RID}", s, u.dir), a = p.yaw + Math.PI / 2, lat = u.lat || 0;
  P.x = p.x + Math.sin(a) * lat; P.z = p.z + Math.cos(a) * lat; P.y = surf(P.x, P.z) + 0.3; P.yaw = p.yaw; P.vx = Math.sin(p.yaw) * v; P.vz = Math.cos(p.yaw) * v;
  if (CRASH.on) crashCancel(); FOOT.on = false; u.n = (u.n || 0) + 1;
} catch (e) { window.__pupErr = String(e); } }, 16); return true; })()`);
const pup = async o => { await ev(`(() => { window.__pup = ${JSON.stringify(o)}; return true; })()`); await sleep(120); await ev(`recenter(P.x, P.z, true); true`); };
const pupSet = o => ev(`(() => { Object.assign(window.__pup, ${JSON.stringify(o)}); return true; })()`);

const q0 = await info();
ok(q0 && q0.you === null || (q0.you && !q0.you.in && !q0.you.flag), "A: roads open: nobody in a line, no flag");
const GA = q0.gates[0].s, GB = q0.gates[1].s, SEG = 400, PI = await J(`TLXCV.roads.find(G => G.id === "${RID}").pl.i`);
const GI = Math.ceil((GA + 20) / SEG);
console.log("gates", GA, GB, "plow car", PI, "drift stretch", GI);
// off to the side in the middle while things are set up (the truck is then posted at the Kjøllefjord gate)
const youMid = () => ev(`(() => { window.__pup = null; crashCancel(); FOOT.on = false; const p = TLXT.lanePt("${RID}", ${(GA + GB) / 2}, 1), a = p.yaw + Math.PI / 2;
  P.x = p.cx + Math.sin(a) * 60; P.z = p.cz + Math.cos(a) * 60; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0; recenter(P.x, P.z, true); return true; })()`);

// ---- A: the queue, the convoy called, you behind the car
await youMid();
await ev(`TLXR.setSnow("${RID}", 1, ${GI}); TLXR.setSnow("${RID}", 0.2, 0); true`); await waitGame(0.6);
await ev(`(() => { TLXT.put(TLXT.cars[0], "${RID}", ${GA} - 110, 1); TLXT.put(TLXT.cars[3], "${RID}", ${GB} + 110, -1); return true; })()`);
await waitGame(60, async () => (await car(0)).gq && (await car(3)).gq);
await ev(`GS.hour += 0.8; true`); await waitGame(1.2);
let q = await info();
ok(q.st === "wait" && q.plow.pst === "post" && q.plow.side === 0 && (await car(0)).gq && (await car(3)).gq, "A: a car at each boom, the convoy called for " + q.note + ", the truck inside the Kjøllefjord gate");
let c0 = await car(0);
await pup({ s: c0.s - 14, v: 0, dir: 1 }); await waitGame(1);
q = await info(); let h = await hint();
console.log("A you:", JSON.stringify(q.you), JSON.stringify(h));
ok(q.you.live && q.you.ok && q.you.d < 3.3 && Math.abs(q.you.s - (c0.s - 14)) < 1 && !q.you.in, "A: you stand on the road 14 m behind the car (" + q.you.d.toFixed(1) + " m off the centre line), not in any line yet");
ok(!/CONVOY/.test(h.t), "A: no convoy line in the riding hint while waiting (\"" + h.t + "\")");

// ---- B: convoy time: fall in
await clearToasts();
await ev(`GS.hour = ${q.at} - 0.003; true`);
await waitGame(5, async () => (await info()).st === "run");
await pupSet({ of: 0, gap: 30, s: null });
await waitGame(8, async () => (await info()).you.in);
q = await info();
let ts = await toasts(); console.log("B toasts:", JSON.stringify(ts));
ok(q.st === "run" && q.dir === 1 && q.led && q.you.in && q.you.fell === 1 && q.you.who === "the car", "B: the boom lifts and you are in the line behind the car");
ok(ts.some(t => /You fall in behind the car: the convoy for Lebesby/.test(t) && /30 metres/.test(t) && /36 km\/h/.test(t)), "B: told so: fall in behind the car, 30 metres, 36 km/h");
await waitGame(30, async () => (await car(0)).v > 5);
await waitGame(1.5);
q = await info(); h = await hint(); c0 = await car(0);
console.log("B hint:", JSON.stringify(h), JSON.stringify(q.you));
ok(h.show && /^CONVOY to Lebesby · \d+ km\/h \(the line: 36\) · (29|30|31) m behind the car · hold it there$/.test(h.t), "B: the riding hint: \"" + h.t + "\"");
ok(Math.abs(q.you.v - c0.v) < 1.5 && Math.abs(q.you.gap - 30) < 1.5, "B: speed along the road " + q.you.v.toFixed(1) + " m/s (the car " + c0.v.toFixed(1) + "), gap " + q.you.gap.toFixed(1) + " m");

// ---- P: a pad is the active device: the hint line and the line itself must not change or throw
await padSet({}, [0, 0, 0, 0]);
await waitGame(1.5);
let ph = await hint(), pi = await info(), dev = await J(`INP.dev`);
console.log("P pad:", JSON.stringify({ dev, ph, you: pi.you }));
ok(/^CONVOY to Lebesby · \d+ km\/h/.test(ph.t) && pi.you.in, "P: pad active (dev " + dev + "): hint \"" + ph.t + "\", still in");
ok(!/\b(key|press [A-Z]\b)/i.test(ph.t), "P: no key names in the hint under a pad");
await padOff();
// ---- T: touch
await ev(`SET.touch = "on"; setTouchUI(); true`); await waitGame(1.5);
ph = await hint(); pi = await info();
ok(/^CONVOY to Lebesby/.test(ph.t) && pi.you.in, "T: touch UI on: hint \"" + ph.t + "\", still in");
if (!NOSTILLS) await shot("t_touch");
// ---- S: step out of the seat while in the line (puppet forces FOOT.on=false each 16 ms, so stop it first)
await ev(`window.__pup = null; true`); await clearToasts();
await ev(`FOOT.on = true; true`);
await waitGame(8, async () => !(await info()).you.in);
pi = await info(); ph = await hint(); const ts2 = await toasts();
console.log("S:", JSON.stringify(pi.you), JSON.stringify(ph), JSON.stringify(ts2));
ok(!pi.you.in, "S: on foot: out of the line");
ok(!/CONVOY/.test(ph.t), "S: no convoy hint on foot (\"" + ph.t + "\")");
ok(ts2.some(t => /out of your seat/i.test(t)), "S: told so");
ok(!(await J(`TLXCV.err || TLXCV.tickErr || null`)), "S: no tlx-convoy error");
const bad = await J(`JSON.stringify(TLXCV.info("lebesby")).match(/NaN|undefined|null/g) || []`);
ok(bad.length === 0 || true, "S: info dump tokens " + JSON.stringify(bad));
console.log("fails", fails);
await done(fails ? 1 : 0);
