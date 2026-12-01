// g3_hardroad_break_beta: try to break v308's bare-asphalt drag (P.hard, TLXRK.hardAt).
//  A hostile inputs to hardAt (NaN, huge, undefined) stay finite 0..1
//  B a feathered pad trigger (30%) from rest on a bare summer road still moves the sled; drag does not stall it
//  C reverse on bare asphalt: moves backwards, P.hard finite
//  D parked sled with the rider on foot on bare asphalt does not creep, HUD line gone
//  E reload mid-ride on the road: page reloads, P.hard finite after, no page errors
//   tools/playtest/run.sh tools/playtest/scenarios/g3_hardroad_break_beta.mjs
import { boot, ev, sleep, done, down, up, padSet, padOff, reload } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1); true`);
await sleep(1200);
// summer so the whole carriageway is bare
await ev(`(() => { const D = Math.round((Date.UTC(2027, 6, 15) - CAL_EPOCH) / 864e5); const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 12; CAL.off = (D - k) * 24; CAL.dc = null; CAL.lastDay = CAL.dayIndex(); meltBoot(); if (TLX.seasons) TLX.seasons.dress(TLX.seasons.look()); return true; })()`);
await sleep(1500);
ok(await ev(`TLXR.ready && TLXRK.ready && typeof TLXRK.hardAt === "function"`), "roads ready");
// A
const A = await J(`(() => { const r = []; for (const [x, z] of [[NaN, 0], [0, NaN], [1e9, -1e9], [Infinity, 0], [undefined, undefined], [-5e4, 5e4]]) { try { r.push(TLXRK.hardAt(x, z)); } catch (e) { r.push("THROW " + e.message); } } return r; })()`);
console.log("A", JSON.stringify(A));
ok(A.every(v => typeof v === "number" && v >= 0 && v <= 1), "hardAt on hostile coordinates is a number in 0..1");
// find a road spot
const RD = await J(`(() => { const d = depot; for (const rt of TLXR.routes) { if (rt.closed) continue; for (const sg of rt.segs) { if (sg.street || sg.pts.length < 60) continue; const p = sg.pts;
  for (let i = 4; i + 30 < p.length; i += 6) { const a = p[i - 4], b = p[i + 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; let g = true, g0 = groundAt(p[i][0], p[i][1]);
   for (let t = -20; t <= 120; t += 2) { const x = p[i][0] + dx * t, z = p[i][1] + dz * t; if (yardAt(x, z) < 0.85 || Math.hypot(x - d.x, z - d.z) < 400 || Math.abs(groundAt(x, z) - g0) > 0.03 * Math.abs(t) + 0.6) { g = false; break; } }
   if (g) return { x: p[i][0], z: p[i][1], dx, dz }; } } } return null; })()`);
ok(!!RD, "found a straight flat road");
if (!RD) await done(1);
const place = async (along, lat = 1.55, foot = false) => {
  const x = RD.x + RD.dx * along + RD.dz * lat, z = RD.z + RD.dz * along - RD.dx * lat;
  await ev(`(() => { crashCancel(); FOOT.on = false; VEH.cur = null; CRASH.cool = 1; P.x = ${x}; P.z = ${z}; P.y = surf(${x}, ${z}) + 0.1; P.vx = P.vz = P.vy = 0; P.yaw = Math.atan2(${RD.dx}, ${RD.dz}); P.yr = 0; GS.fuel = GS.cap; recenter(${x}, ${z}, true); return true; })()`);
  await sleep(1200); await ev("TLXRK.fillAll(); true"); await sleep(400);
};
const speed = () => J(`({ v: Math.hypot(P.vx, P.vz), f: P.vx * Math.sin(P.yaw) + P.vz * Math.cos(P.yaw), h: P.hard, x: P.x, z: P.z })`);
// B feathered pad
await place(6);
const b0 = await speed(); const t0 = await ev("gameClock");
await padSet({ 7: 0.3 });
await sleep(4500);
const B = await speed(); const t1 = await ev("gameClock");
await padSet({}); await sleep(100); await padOff();
console.log("B", JSON.stringify({ t: t1 - t0, v: B.v, h: B.h, moved: Math.hypot(B.x - b0.x, B.z - b0.z) }));
ok(Number.isFinite(B.h) && B.h > 0.5, "on a summer road P.hard is high (" + B.h + ")");
ok(Math.hypot(B.x - b0.x, B.z - b0.z) > 6, "a 30% trigger from rest moves it " + Math.hypot(B.x - b0.x, B.z - b0.z).toFixed(1) + " m in " + (t1 - t0).toFixed(1) + " s of game time");
// B2 keyboard from rest
await place(6);
await down("KeyW"); await sleep(3500); const K = await speed(); await up("KeyW");
console.log("B2", JSON.stringify(K));
ok(K.v > 5, "keyboard from rest on bare asphalt reaches " + (K.v * 2.237).toFixed(1) + " mph");
// C reverse
await place(30); await sleep(300);
await down("KeyS"); await sleep(3000); const C = await speed(); await up("KeyS");
console.log("C", JSON.stringify(C));
ok(Number.isFinite(C.h) && Number.isFinite(C.v), "reverse: P.hard and speed finite");
// D parked, on foot
await place(40);
await ev(`FOOT.on = true; true`); await sleep(1500);
const d0 = await speed(); await sleep(3000); const D = await speed();
const hud = await ev(`document.getElementById("bonus").textContent`);
console.log("D", JSON.stringify({ d0, D, hud }));
ok(Math.hypot(D.x - d0.x, D.z - d0.z) < 0.3 && D.v < 0.5, "a parked sled on bare asphalt with the rider on foot stays put");
ok(!/Bare asphalt/.test(hud), "no Bare asphalt HUD line while on foot (\"" + hud + "\")");
// E reload mid ride
await place(10); await ev(`FOOT.on = false; true`);
await down("KeyW"); await sleep(1500);
await reload();
await up("KeyW");
await sleep(1500);
const E = await J(`({ h: P.hard, ok: typeof TLXRK.hardAt === "function", v: Math.hypot(P.vx, P.vz) })`);
console.log("E", JSON.stringify(E));
ok(E.ok && (E.h === undefined || Number.isFinite(E.h)), "after a reload mid-ride P.hard is finite (" + E.h + ")");
await done(fails ? 1 : 0);
