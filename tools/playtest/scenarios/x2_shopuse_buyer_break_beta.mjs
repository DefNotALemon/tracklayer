// Beta break of fix 0420 #2 (v314): same strap/dig-before-shop rule at the FISH BUYER's ring, strap kept across a reload, E mashing, shop-only mix.
import { boot, ev, tap, sleep, done, shot, reload } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(100); }
const S = () => J(`(() => { const h = TLXV.haul(); return { hint: $("wnHint").textContent, use: footUse(), ctx: FISH.ctxLabel(), open: FISH.blocking(), strap: !!(h && h.strap), by: FISHSITES.buyer ? Math.hypot(FOOT.x - FISHSITES.buyer.x, FOOT.z - FISHSITES.buyer.z) : null }; })()`);
const foot = (x, z) => ev(`(() => { FOOT.on = true; FOOT.x = ${x}; FOOT.z = ${z}; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.sp = FOOT.fwd = FOOT.turn = 0; FOOT.dig = false; BOG.on = false; recenter(FOOT.x, FOOT.z, true); return true; })()`);
await boot(); await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 12; GS.warmth = 100; TLXC.cars.forEach(c => { c.wait = 999; }); true`);
const T = await J(`(() => { const sh = FISHSITES.buyer; if (!sh) return null; const lx = TLXV.HAUL.deckW / 2 + 0.75, lz = 0.3; let best = null;
  for (let a = 0; a < 6.28; a += 0.26) for (const r of [3.2, 4, 4.6]) for (let yaw = 0; yaw < 6.28; yaw += 0.785) {
    const wx = sh.x + Math.cos(a) * r, wz = sh.z + Math.sin(a) * r, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const hx = wx - fz * lx - fx * lz, hz = wz + fx * lx - fz * lz;
    if (isWater(wx, wz) || isSea(wx, wz) || isSea(hx, hz)) continue;
    let clear = 9; for (const o of obstaclesNear(wx, wz, 5)) if (o.top > -1e8) clear = Math.min(clear, Math.hypot(o.x - wx, o.z - wz) - o.r);
    if (clear < 0.8) continue; const sc = Math.min(clear, 3) - r * 0.2; if (!best || sc > best.sc) best = { sc, wx, wz, hx, hz, yaw, r }; } return best; })()`);
ok(!!T, "setup spot at buyer " + JSON.stringify(T && { r: T.r }));
if (!T) await done(1);
await ev(`(() => { TLX.state("vehicles").haul = { on: null, x: ${T.hx}, z: ${T.hz}, yaw: ${T.yaw}, ramp: 1 }; recenter(${T.hx}, ${T.hz}, true); return 1; })()`);
await waitGame(1);
await ev(`(() => { const h = TLXV.haul(), w = TLXV.haulWorld(h, 0, 0.3); h.strap = null; P.x = w[0]; P.z = w[1]; P.yaw = h.yaw; P.vx = P.vz = P.vy = 0; P.y = TLXV.deckAt(P.x, P.z, 99); recenter(P.x, P.z, true); return 1; })()`);
await waitGame(0.6); await foot(T.wx, T.wz); await waitGame(0.8);
let s = await S(); console.log("A:", JSON.stringify(s));
ok(s.ctx === "SELL", "A: buyer's ring is active (" + s.ctx + ")");
ok(/strap/.test(s.hint) && s.use === "STRAP", `A: hint+verb are the strap ("${s.hint}")`);
await tap("KeyE"); await waitGame(0.4); s = await S();
ok(s.strap && !s.open, "A: E straps, buyer shut");
// mash E 6 times quickly: ends even toggled, never opens a panel
for (let i = 0; i < 6; i++) { await tap("KeyE"); await sleep(60); }
await waitGame(0.5); s = await S();
ok(!s.open, "B: mashing E never opened the buyer (open " + s.open + ", strap " + s.strap + ")");
// strap on, then reload mid-strap
if (!s.strap) { await tap("KeyE"); await waitGame(0.4); }
await reload(); await sleep(800);
s = await J(`(() => { const h = TLXV.haul(); return { strap: !!(h && h.strap), on: FOOT.on, open: FISH.blocking(), hint: $("wnHint").textContent }; })()`);
console.log("C:", JSON.stringify(s));
ok(!s.open, "C: reload leaves no shop panel open");
ok(s.strap, "C: strap survives reload (" + s.strap + ")");
await shot("x2shopbuyer_after");
console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
