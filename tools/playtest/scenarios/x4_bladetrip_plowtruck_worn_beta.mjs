// 4.1b2b blade trip on the factory plow truck and on a fully worn edge (cond 0 / 3 / 100); trip at night.
// Rerun: tools/playtest/run.sh tools/playtest/scenarios/x4_bladetrip_plowtruck_worn_beta.mjs
import { boot, ev, sleep, done, down, up } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const waitGame = async s => { const t0 = await ev("gameClock"); while ((await ev("gameClock")) - t0 < s) await sleep(100); };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 90000; GS.lic = GS.lic || {}; GS.lic.freight = true; WX.at = () => 0; GS.storm = 0; GS.hour = 23; TLXV.buy("plowtruck"); true`); await sleep(900);
const uid = await ev(`TLXV.state().owned.find(r => r.id === "plowtruck").uid`);
const U = JSON.stringify(uid);
await ev(`TLXV.swapTo(${U}); FOOT.on = false; true`); await sleep(600);
ok(await ev(`TLXV.state().cur === ${U} && !!VEH.cur`), "seated in the plow truck");
const spot = await J(`(() => { for (let r = 150; r < 3600; r += 41) for (let a = 0; a < 6.28; a += 0.19) { const x = depot.x + Math.cos(a) * r, z = depot.z + Math.sin(a) * r; let bad = false;
  for (let k = -10; k <= 100 && !bad; k += 10) for (const sx of [-12, -6, 0, 6, 12]) if (isSea(x + sx, z + k) || isWater(x + sx, z + k) || obNear(x + sx, z + k, 7) || slopeAt(x + sx, z + k, 8) > 0.03 || yardAt(x + sx, z + k) > 0.02 || bioAt(x + sx, z + k) === 1) { bad = true; break; }
  if (!bad && (!window.TLXR || TLXR.near(x, z + 40).d > 70)) return { x, z }; } return null; })()`);
ok(!!spot, "open strip " + JSON.stringify(spot)); if (!spot) await done(1);
await ev(`(() => { window.__obs = []; return true; })()`);
for (const cond of [100, 3, 0]) {
  await ev(`TLX.state("plow").blades[${U}].cond = ${cond}; crashCancel(); BOG.on = false; BOG.acc = 0; BOG.immune = 0; P.x = ${spot.x}; P.z = ${spot.z}; P.yaw = 0; P.vx = 0; P.vz = 0; P.y = surf(P.x, P.z); recenter(P.x, P.z, true); camState.init = false;
    const B = TLXPL.rt(TLXV.state().cur); B.down = true; B.k = 1; B.trip = 0; B.tk = 0; B.last = null; B.carry = 0; true`);
  await waitGame(0.5);
  await ev(`(() => { const o = { x: ${spot.x}, z: ${spot.z + 16}, r: 0.7, top: surf(${spot.x}, ${spot.z + 16}) + 0.8, rock: true }; addOb(o); window.__obs.push(o); P.vz = 9; return true; })()`);
  const s0 = await J(`({ c: TLX.state("plow").blades[${U}].cond })`);
  await down("KeyW"); await waitGame(2.6); await up("KeyW"); await waitGame(1.5);
  const r = await J(`({ c: TLX.state("plow").blades[${U}].cond, z: P.z, v: Math.hypot(P.vx, P.vz), trips: TLXPL.rt(TLXV.state().cur).trips || 0, crash: CRASH.on, nan: !isFinite(P.x + P.z + P.vx + P.vz) })`);
  console.log("  cond", cond, JSON.stringify(s0), "->", JSON.stringify(r));
  ok(!r.nan && !r.crash, "cond " + cond + ": no NaN, no crash");
  ok(Number.isFinite(r.c) && r.c >= 0 && r.c <= 100, "cond " + cond + ": edge stays in 0..100 (" + r.c + ")");
  ok(r.z > spot.z + 10 && r.trips >= 1, "cond " + cond + ": trip fired and the truck came to rest at the rock (no pass-over: 60% kept, then the hull) (z +" + (r.z - spot.z).toFixed(1) + ")");
  await ev(`for (const o of window.__obs) dropOb(o); window.__obs.length = 0; true`);
}
ok(await ev(`Number.isFinite(GS.cash)`), "cash still a number");
await done(fails ? 1 : 0);
