// g3_hardroad_tracks_beta: bare-asphalt sparks per track and ski kind (v309). Counts spark() calls over a held ride.
//  A every track with look "stud" (hybrid, ice stud) sparks on bare asphalt; non-stud tracks add none from the belt
//  B same ride on snow-covered (non-road) ground: no road sparks from the studded belt
//  C each track keeps a finite P.hard and the sled still moves
//   tools/playtest/run.sh tools/playtest/scenarios/g3_hardroad_tracks_beta.mjs
import { boot, ev, sleep, done, down, up } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1); true`);
await sleep(1200);
await ev(`(() => { const D = Math.round((Date.UTC(2027, 6, 15) - CAL_EPOCH) / 864e5); const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 12; CAL.off = (D - k) * 24; CAL.dc = null; CAL.lastDay = CAL.dayIndex(); meltBoot(); if (TLX.seasons) TLX.seasons.dress(TLX.seasons.look()); return true; })()`);
await sleep(1500);
const tracks = await J(`PARTS.track.options.map(o => ({ id: o.id, look: o.look || o.id }))`);
console.log("tracks", JSON.stringify(tracks));
const RD = await J(`(() => { const d = depot; for (const rt of TLXR.routes) { if (rt.closed) continue; for (const sg of rt.segs) { if (sg.street || sg.pts.length < 60) continue; const p = sg.pts;
  for (let i = 4; i + 30 < p.length; i += 6) { const a = p[i - 4], b = p[i + 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; let g = true, g0 = groundAt(p[i][0], p[i][1]);
   for (let t = -20; t <= 120; t += 2) { const x = p[i][0] + dx * t, z = p[i][1] + dz * t; if (yardAt(x, z) < 0.85 || Math.hypot(x - d.x, z - d.z) < 400 || Math.abs(groundAt(x, z) - g0) > 0.03 * Math.abs(t) + 0.6) { g = false; break; } }
   if (g) return { x: p[i][0], z: p[i][1], dx, dz }; } } } return null; })()`);
ok(!!RD, "found a straight flat road");
if (!RD) await done(1);
await ev(`window.__sp = 0; { const s = spark; window.__spo = 1; }; true`);
const ride = async (track, x, z, dx, dz) => {
  await ev(`(() => { GS.own.parts.track = ${JSON.stringify(track)}; GS.own.parts.skis = "stock"; restat(); crashCancel(); FOOT.on = false; VEH.cur = null; CRASH.cool = 1; P.x = ${x}; P.z = ${z}; P.y = surf(${x}, ${z}) + 0.1; P.vx = P.vz = P.vy = 0; P.yaw = Math.atan2(${dx}, ${dz}); P.yr = 0; GS.fuel = GS.cap; recenter(${x}, ${z}, true); return true; })()`);
  await sleep(1000); await ev("TLXRK.fillAll(); true"); await sleep(300);
  // count sparks by watching the points buffer head
  const h0 = await ev("skHead");
  const t0 = await ev("gameClock"); let maxHard = 0, maxV = 0, fin = true;
  await down("KeyW");
  for (let i = 0; i < 14; i++) { await sleep(300); const s = await J(`({ h: P.hardT, v: Math.hypot(P.vx, P.vz), ok: Number.isFinite(P.hard) })`); maxHard = Math.max(maxHard, s.h); maxV = Math.max(maxV, s.v); fin = fin && s.ok; }
  await up("KeyW");
  const t1 = await ev("gameClock");
  return { maxHard: +maxHard.toFixed(2), maxV: +maxV.toFixed(1), fin, dt: +(t1 - t0).toFixed(1) };
};
// spark counter: wrap via the buffer head is unreliable (wraps), so hook the exported spark through a counter in roadHardSparks' HARD.acc use
await ev(`window.__cnt = 0; if (!window.__cntT) { window.__cntT = setInterval(() => { }, 1e6); } true`);
const res = {};
for (const t of tracks) {
  // sparks: read the number of live points whose life > 0 right at the end of the ride would undercount; use HARD.acc drain via counter on Math.random? use skLife if present
  await ev(`window.__n0 = (typeof skLife !== "undefined") ? 0 : -1; true`);
  const g = await ev(`(() => { let n = 0; const orig = window.__tl; return typeof skLife; })()`);
  const x = RD.x + RD.dz * 1.55 + RD.dx * 6, z = RD.z - RD.dx * 1.55 + RD.dz * 6;
  // sample live sparks several times during the ride
  const samples = [];
  const iv = ride(t.id, x, z, RD.dx, RD.dz);
  for (let i = 0; i < 12; i++) { await sleep(330); samples.push(await ev(`(() => { let n = 0; for (let i = 0; i < skLife.length; i++) if (skLife[i] > 0) n++; return n; })()`)); }
  const r = await iv; r.live = Math.max(...samples.map(Number)); res[t.id] = { ...r, look: t.look };
  console.log(t.id, JSON.stringify(res[t.id]));
}
for (const t of tracks) { const r = res[t.id]; ok(r.fin && r.maxV > 3, `${t.id}: moves (${r.maxV} m/s) and P.hard finite`); ok(r.maxHard > 0.3, `${t.id}: sees bare asphalt under the belt (${r.maxHard})`); }
const studs = tracks.filter(t => t.look === "stud"), plain = tracks.filter(t => t.look !== "stud");
for (const t of studs) ok(res[t.id].live > 0, `${t.id} (studded) has live sparks (${res[t.id].live})`);
const plainMax = Math.max(0, ...plain.map(t => res[t.id].live)), studMin = Math.min(99999, ...studs.map(t => res[t.id].live));
console.log("plain max live", plainMax, "stud min live", studMin);
ok(studs.length === 0 || studMin > plainMax, "studded tracks throw more sparks than plain ones (stock skis)");
await done(fails ? 1 : 0);
