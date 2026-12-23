// Lemon's pad layout (19 Dec 2026): R2 gas, R1 brake (hold at a stop to reverse), L2 lean, L1 on/off the sled; reverse
// holds until the sled has stopped again, with R2 as the brake; pulling the left stick back while riding is a wheelie.
// Also the keyboard (S / W) follows the same reverse rule. Asserts, exit 1 on a fail.
import { boot, ev, sleep, done, park, down, up, padSet, padOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(100); }
async function waitUntil(expr, m = 12) { const t0 = await clock(); while ((await clock()) - t0 < m) { if (await ev(expr)) return true; await sleep(80); } return false; }
const S = () => J(`({ vf: P.vx * Math.sin(P.yaw) + P.vz * Math.cos(P.yaw), dir: GB.dir, lean: input.lean, brk: input.brk, thr: input.thr, wh: P.wh, foot: FOOT.on, gear: document.getElementById("gearV").textContent })`);
const fresh = () => ev(`(() => { crashCancel(); FOOT.on = false; VEH.cur && TLXV.swapTo && TLXV.swapTo(null); P.vx = P.vz = 0; GB.dir = 1; GS.fuel = 100; CRASH.cool = 99; return 1; })()`);

await boot();
await ev(`tutSkip(); true`); await sleep(600);
// record the sled's speed on the frame reverse lets go (a poll from outside lands frames later, already rolling forward)
await ev(`(() => { let d = GB.dir, v = 0; window.__flipV = null; const f = () => { const vf = P.vx * Math.sin(P.yaw) + P.vz * Math.cos(P.yaw); if (d < 0 && GB.dir > 0) window.__flipV = v; d = GB.dir; v = vf; requestAnimationFrame(f); }; f(); return 1; })()`);
await fresh(); await park(); await sleep(600); await fresh();

// 1. R2 drives forward
await padSet({ 7: 1 }); await waitGame(3); let s = await S();
ok(s.vf > 4 && s.dir === 1, `1: R2 drives forward (${s.vf.toFixed(1)} m/s)`);
// 2. L2 leans (and R1 is not lean any more)
await padSet({ 7: 1, 6: 1 }); await waitGame(0.3); s = await S();
ok(s.lean === 1, `2: L2 leans (input.lean ${s.lean})`);
await padSet({ 7: 1, 5: 1 }); await waitGame(0.3); s = await S();
ok(s.lean === 0 && s.brk === 1, `2b: R1 is the brake, not lean (lean ${s.lean}, brk ${s.brk})`);
// 3. stick pulled back while riding: a wheelie
await padSet({ 7: 1 }); await waitGame(1);
await padSet({ 7: 1 }, [0, 1, 0, 0]); await waitGame(1.2); s = await S();
ok(s.wh > 0.3, `3: left stick back while riding lifts the skis (P.wh ${s.wh.toFixed(2)})`);
await padSet({ 7: 1 }); await waitGame(1.5);
// 4. R1 brakes to a stop, then holding it backs up
await padSet({ 5: 1 }); const stopped = await waitUntil("Math.abs(P.vx * Math.sin(P.yaw) + P.vz * Math.cos(P.yaw)) < 0.8", 12);
ok(stopped, "4: R1 brakes the sled to a stop");
await waitGame(2.5); s = await S();
ok(s.vf < -1 && s.dir === -1 && /REVERSE/.test(s.gear), `4b: R1 held at a stop backs up (${s.vf.toFixed(2)} m/s, ${s.gear})`);
// 5. let go: it stays in reverse while it still rolls back
await padSet({}); await waitGame(0.15); s = await S();
ok(s.dir === -1 && s.vf < -0.3, `5: letting go of R1 keeps reverse while rolling back (dir ${s.dir}, ${s.vf.toFixed(2)} m/s)`);
// 6. R2 while reversing brakes to a stop, never through it at once
await ev("window.__flipV = null"); await padSet({ 7: 1 }); await waitGame(0.1); s = await S();
ok(s.dir === -1, `6: R2 while still rolling back is the brake, not the gas (dir ${s.dir})`);
const halted = await waitUntil("window.__flipV !== null", 6); let fv = await J("window.__flipV");
ok(halted && Math.abs(fv) < 1.2, `6b: R2 brakes the reverse to a stop (${fv} m/s when reverse let go)`);   // under 1.2, not rolling at speed: headless frames are dt-capped at 0.05 s, one full-brake frame moves up to ~0.84 m/s, so the flip records below GB_HALT by that much
// 7. once stopped, R2 drives forward again
await waitGame(2.5); s = await S();
ok(s.vf > 2 && s.dir === 1, `7: after the stop R2 drives forward (${s.vf.toFixed(1)} m/s)`);
// 8. stick back at a standstill does not drive off
await padSet({}); await padSet({ 5: 1 }); await waitUntil("Math.abs(P.vx * Math.sin(P.yaw) + P.vz * Math.cos(P.yaw)) < 0.5", 12); await padSet({}); await fresh(); await waitGame(0.5);
await padSet({}, [0, 1, 0, 0]); await waitGame(1.5); s = await S();
ok(s.thr === 0 && s.wh < 0.05, `8: stick back at a standstill gives no gas and no wheelie (thr ${s.thr}, wh ${s.wh.toFixed(2)})`);
await padSet({}); await waitGame(0.3);
// 9. keyboard follows the same rule: S backs up, release keeps reverse, W brakes it
await padOff(); await fresh(); await waitGame(0.3);
await down("KeyS"); await waitGame(3); await up("KeyS"); s = await S();
ok(s.dir === -1 && s.vf < -0.3, `9: keyboard S backs up and reverse holds after letting go (${s.vf.toFixed(2)})`);
await ev("window.__flipV = null"); await down("KeyW"); const kh = await waitUntil("window.__flipV !== null", 6); fv = await J("window.__flipV"); await up("KeyW");
ok(kh && Math.abs(fv) < 1.2, `9b: W brakes the reverse to a stop (${fv} m/s when reverse let go)`);   // same dt-capped frame step as 6b
// 10. prompts: the brake is R1 and lean L2 on a DualSense
const PS = "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)";
await padSet({ 3: 0 }, [0, 0, 0, 0], PS); await padSet({ 14: 1 }, [0, 0, 0, 0], PS); await sleep(200); await padSet({}, [0, 0, 0, 0], PS); await sleep(300);
const pr = await J(`({ dev: INP.dev, pad: INP.pad, brake: btn("brake"), lean: btn("lean"), gas: btn("gas"), mount: btn("mount") })`);
ok(pr.brake === "R1" && pr.lean === "L2" && pr.gas === "R2" && pr.mount === "L1", `10: DualSense prompts ${JSON.stringify(pr)}`);
// 11. L1 gets off the sled
await fresh(); await waitGame(0.5);
await padSet({ 4: 1 }, [0, 0, 0, 0], PS); await sleep(250); await padSet({}, [0, 0, 0, 0], PS);
ok(await waitUntil("FOOT.on && !DMT.on", 8), "11: L1 gets off the sled");
await padOff();
console.log(fails ? `${fails} FAIL(S)` : "all ok");
await done(fails ? 1 : 0);
