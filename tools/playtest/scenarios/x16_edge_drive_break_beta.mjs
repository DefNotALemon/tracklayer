// Beta break test for 16.4a: ride INTO the south edge with real keys (not a teleport), and ride along it.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_edge_drive_break_beta.mjs
import { boot, ev, sleep, shot, done, down, up, errors } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
await boot(); await ev("tutSkip(); true"); await sleep(1200); await ev("TUT.stage = 99; GS.cash = 1000; true");
const keep = () => ev("GS.warmth = 100; GS.fuel = 99; WX.at = () => 0; GS.storm = 0; CRASH.cool = 1; true");
await keep();
const lane = await J(`(() => { const e = RG.extent; let best = null; for (let t = -3900; t <= 3900; t += 40) { let good = true, sl = 0; for (let d = 24; d <= 900 && good; d += 16) { const x = t, z = e - d; if (!inWorld(x, z, 20) || isSea(x, z) || isWater(x, z)) good = false; else sl = Math.max(sl, slopeAt(x, z, 8)); } if (good && (!best || sl < best.sl)) best = { t, sl }; } return best; })()`);
ok(!!lane, "lane found " + JSON.stringify(lane)); if (!lane) await done(1);
const put = (z, yaw) => ev(`(() => { crashCancel(); if (TLXV.state().cur != null) TLXV.swapTo(null); FOOT.on = false; const e = RG.extent; P.x = ${lane.t}; P.z = e - ${z}; P.vx = P.vz = P.vy = 0; P.yr = 0; P.yaw = ${yaw}; P.y = surf(P.x, P.z) + 0.3; return true; })()`);
const S = () => J(`({ d: RG.extent - Math.abs(P.z), z: P.z, cash: GS.cash, n: EDGE.n, warns: EDGE.warns, card: !document.getElementById("black").hidden, dead: !!GS.dead, foot: FOOT.on, v: Math.hypot(P.vx, P.vz), yaw: P.yaw, fuel: GS.fuel })`);
// A: ride south into the edge at full throttle
for (const yaw of [0, Math.PI]) { /* find which yaw heads to +z */ }
await put(700, 0); await keep(); await sleep(800);
const probe = await S(); await down("KeyW"); await sleep(1500); const p2 = await S(); await up("KeyW");
const south = p2.z > probe.z; console.log("yaw 0 moves", south ? "+z (toward edge)" : "-z", JSON.stringify([probe.z, p2.z]));
const yawOut = south ? 0 : Math.PI;
await put(700, yawOut); await keep(); await sleep(600);
await down("KeyW");
let seen = { warn: false, card: false }, min = 1e9, tN = 0;
for (let i = 0; i < 400; i++) { await keep(); const s = await S(); min = Math.min(min, s.d); if (s.warns > 0) seen.warn = true; if (s.card) seen.card = true; if (s.n > 0 && !s.card && i > 5) { tN++; if (tN > 8) break; } await sleep(150); }
await up("KeyW");
await sleep(6000); let s = await S();
console.log("A", JSON.stringify(s), "closest", min.toFixed(0), JSON.stringify(seen));
ok(seen.warn, "A warned on the way in");
ok(s.n === 1 && s.cash === 940, `A turned back once for $60 (n ${s.n}, cash ${s.cash})`);
ok(min > 0 && !s.dead, `A never reached the edge itself (closest ${min.toFixed(0)} m), not dead`);
ok(s.d > 450, `A set down well inside (${s.d.toFixed(0)} m)`);
await shot("a_after_turnback");
// B: ride again straight back out: must be warned again and charged again once, not stuck in a loop
await put(500, yawOut); await keep(); await sleep(500); await down("KeyW");
for (let i = 0; i < 700; i++) { await keep(); await ev(`(() => { if (!GS.dead && document.getElementById("black").hidden) { P.yaw = ${yawOut}; P.yr = 0; } return 1; })()`); const x = await S(); if (x.n >= 2 && !x.card) break; await sleep(150); }
await up("KeyW"); s = await S(); console.log("B", JSON.stringify(s));
ok(s.n === 2 && s.cash === 880, `B second approach turns back once more (n ${s.n}, cash ${s.cash})`);
// C: ride along the edge 150 m out, sideways: no turn back
await put(150, yawOut + Math.PI / 2); await keep(); const n0 = (await S()).n; await down("KeyW");
let dmin = 1e9; for (let i = 0; i < 25; i++) { await keep(); const x = await S(); dmin = Math.min(dmin, x.d); await sleep(150); }
await up("KeyW"); s = await S(); console.log("C", JSON.stringify(s), dmin.toFixed(0));
ok(s.n === n0, `C riding along the edge at ~${dmin.toFixed(0)} m is not turned back (n ${s.n})`);
// D: run into the edge with no cash
await ev("GS.cash = 10; true"); await put(500, yawOut); await keep(); await sleep(500); await down("KeyW");
for (let i = 0; i < 700; i++) { await keep(); await ev(`(() => { if (!GS.dead && document.getElementById("black").hidden) { P.yaw = ${yawOut}; P.yr = 0; } return 1; })()`); const x = await S(); if (x.n >= 3 && !x.card) break; await sleep(150); }
await up("KeyW"); s = await S(); console.log("D", JSON.stringify(s));
ok(s.n === 3 && s.cash >= 0 && !s.dead, `D with $10 turned back, cash ${s.cash} (not negative), dead ${s.dead}`);
ok(errors.length === 0, "no page errors " + errors.slice(0, 2).join("|"));
await done(fails ? 1 : 0);
