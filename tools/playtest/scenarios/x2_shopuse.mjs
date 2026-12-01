// Beta fix 0420 #2 (+ 0163 #1): on foot inside the tackle shop's 6 m ring, a thing in hand's reach (the sled trailer's strap,
// a buried car's dig spot) takes the use control and the hint names it; a step away the shop takes it again; a rig line with
// nothing to press gives way to the shop's line. Keyboard, pad (L3) and touch (USE pill + the SHOP pill). Exit 1 on a failure.
import { boot, ev, tap, sleep, done, shot, send, padSet, padOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(100); }
const S = () => J(`(() => { const h = TLXV.haul(); return { hint: $("wnHint").textContent, use: footUse(), shop: FISH.ctxLabel(), open: FISH.blocking(), strap: !!(h && h.strap), dig: !!FOOT.dig, cdig: TLXC.dig,
  dShop: Math.hypot(FOOT.x - FISHSITES.shop.x, FOOT.z - FISHSITES.shop.z), dev: INP.dev, tcUse: $("tcUse").hidden ? null : $("tcUse").textContent, tcE: $("tcE").hidden ? null : $("tcE").textContent }; })()`);
const closeShop = () => ev(`(() => { const x = $("ifShopX"); if (x && !$("ifShop").hidden) x.click(); return true; })()`);
const foot = (x, z) => ev(`(() => { FOOT.on = true; FOOT.x = ${x}; FOOT.z = ${z}; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.sp = FOOT.fwd = FOOT.turn = 0; FOOT.dig = false; BOG.on = false; recenter(FOOT.x, FOOT.z, true); return true; })()`);

await boot(); await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 12; GS.warmth = 100; TLXC.cars.forEach(c => { c.wait = 999; }); true`);
await sleep(300);

// ---- setup: the sled trailer stood so that the strap spot beside its deck is inside the shop's ring, clear of walls
const T = await J(`(() => { const sh = FISHSITES.shop, lx = TLXV.HAUL.deckW / 2 + 0.75, lz = 0.3; let best = null;
  for (let a = 0; a < 6.28; a += 0.26) for (const r of [3.2, 4, 4.6]) for (let yaw = 0; yaw < 6.28; yaw += 0.785) {
    const wx = sh.x + Math.cos(a) * r, wz = sh.z + Math.sin(a) * r, fx = Math.sin(yaw), fz = Math.cos(yaw);
    const hx = wx - fz * lx - fx * lz, hz = wz + fx * lx - fz * lz;
    if (isWater(wx, wz) || isSea(wx, wz) || isSea(hx, hz)) continue;
    let clear = 9; for (const o of obstaclesNear(wx, wz, 5)) if (o.top > -1e8) clear = Math.min(clear, Math.hypot(o.x - wx, o.z - wz) - o.r);
    let clearH = 9; for (const o of obstaclesNear(hx, hz, 6)) if (o.top > -1e8) clearH = Math.min(clearH, Math.hypot(o.x - hx, o.z - hz) - o.r);
    if (clear < 0.8) continue; const sc = Math.min(clear, 3) + Math.min(clearH, 3) - r * 0.2;
    if (!best || sc > best.sc) best = { sc, wx, wz, hx, hz, yaw, r, clear, clearH };
  } return best; })()`);
ok(!!T, "setup: a strap spot inside the shop's ring " + JSON.stringify(T && { r: T.r, clear: +T.clear.toFixed(1), clearH: +T.clearH.toFixed(1) }));
if (!T) await done(1);
await ev(`(() => { TLX.state("vehicles").haul = { on: null, x: ${T.hx}, z: ${T.hz}, yaw: ${T.yaw}, ramp: 1 }; recenter(${T.hx}, ${T.hz}, true); return 1; })()`);
await waitGame(1.0);
const sledOnDeck = () => ev(`(() => { const h = TLXV.haul(), w = TLXV.haulWorld(h, 0, 0.3); crashCancel(); FOOT.on = false; MNT.on = DMT.on = false; h.strap = null;
  P.x = w[0]; P.z = w[1]; P.yaw = h.yaw; P.vx = P.vz = P.vy = 0; P.yr = 0; P.y = TLXV.deckAt(P.x, P.z, 99); recenter(P.x, P.z, true); return 1; })()`);
await sledOnDeck(); await waitGame(0.6);
await foot(T.wx, T.wz); await waitGame(0.8);

// ---- A. keyboard: beside the deck, in the shop's ring
let s = await S(); console.log("A:", JSON.stringify(s));
ok(s.shop === "SHOP" && s.dShop < 6, `A: standing in the shop's ring (${s.dShop.toFixed(1)} m, the shop's label ${s.shop})`);
ok(/strap the sled down/.test(s.hint), `A: the hint names the strap ("${s.hint}")`);
ok(s.use === "STRAP", "A: footUse says STRAP (" + s.use + ")");
await tap("KeyE"); await waitGame(0.5); s = await S();
ok(s.strap && !s.open, `A: E straps the sled, the shop stays shut (strap ${s.strap}, shop open ${s.open})`);
ok(/unstrap/.test(s.hint) && s.use === "UNSTRAP", `A: then the hint and the verb say unstrap ("${s.hint}")`);
await shot("x2shop_strapped");
await tap("KeyE"); await waitGame(0.5); s = await S();
ok(!s.strap && !s.open, "A: E again takes the strap off, the shop still shut");

// ---- B. a step away from the deck, still in the ring: the shop's
const B = await J(`(() => { const sh = FISHSITES.shop, h = TLXV.haul(); let best = null;
  for (let a = 0; a < 6.28; a += 0.2) for (const r of [1.5, 2.5, 3.5]) { const x = sh.x + Math.cos(a) * r, z = sh.z + Math.sin(a) * r, L = TLXV.haulLocal(h, x, z);
    if (Math.abs(L.x) < TLXV.HAUL.deckW / 2 + 2.2 && Math.abs(L.z) < 6) continue; if (TLXC.cars.some(c => Math.hypot(c.x - x, c.z - z) < 5)) continue;
    let clear = 9; for (const o of obstaclesNear(x, z, 5)) if (o.top > -1e8) clear = Math.min(clear, Math.hypot(o.x - x, o.z - z) - o.r);
    if (clear > 0.6 && (!best || clear > best.clear)) best = { x, z, clear }; } return best; })()`);
ok(!!B, "B setup: a spot in the ring away from the trailer");
if (B) {
  await foot(B.x, B.z); await waitGame(0.8); s = await S(); console.log("B:", JSON.stringify(s));
  ok(s.use === null && /Fisk & Friluft/.test(s.hint), `B: away from the deck the hint is the shop's and there is no verb ("${s.hint}", ${s.use})`);
  await tap("KeyE"); await waitGame(0.5); s = await S();
  ok(s.open && !s.strap, "B: E opens the shop there");
  await shot("x2shop_shop");
  await closeShop(); await waitGame(0.4); s = await S(); ok(!s.open, "B: shop closed again");
}

// ---- C. a rig line with nothing to press (the sled askew on the deck) gives way to the shop's line
await ev(`(() => { const h = TLXV.haul(); FOOT.on = false; P.yaw = h.yaw + 0.8; return 1; })()`);
await foot(T.wx, T.wz); await waitGame(0.8); s = await S(); console.log("C:", JSON.stringify(s));
ok(s.use === null, "C: sled askew on the deck: no verb (" + s.use + ")");
ok(/Fisk & Friluft/.test(s.hint), `C: the hint is the shop's, the press is the shop's ("${s.hint}")`);
await tap("KeyE"); await waitGame(0.5); s = await S();
ok(s.open && !s.strap, "C: E opens the shop");
await closeShop(); await waitGame(0.4);

// ---- D. pad: L3 straps, the hint names the pad's control
await sledOnDeck(); await foot(T.wx, T.wz); await waitGame(0.6);
await padSet({}, [0, 0, 0, 0]); await waitGame(0.3); await padSet({ 0: 0, 10: 1 }); await waitGame(0.25); await padSet({}); await waitGame(0.5);
s = await S(); console.log("D:", JSON.stringify(s));
ok(s.dev === "pad" || /L3/.test(s.hint), "D: the pad is the device in hand (" + s.dev + ")");
ok(s.strap && !s.open, "D: L3 straps the sled, the shop stays shut");
ok(/L3/.test(s.hint) && /unstrap/.test(s.hint), `D: the hint names L3 ("${s.hint}")`);
await padSet({ 10: 1 }); await waitGame(0.25); await padSet({}); await waitGame(0.5); s = await S();
ok(!s.strap && !s.open, "D: L3 again unstraps");
await padOff(); await waitGame(0.3);

// ---- E. a buried car whose dig spot the shop's ring covers (beta 0163 #1: car 23 could never be dug)
const C = await J(`(() => { const sh = FISHSITES.shop, by = FISHSITES.buyer, h = TLXV.haul(); let best = null;
  for (const c of TLXC.cars) for (const sgn of [1, -1]) for (const k of [2.4, 2.9]) { const rx = Math.cos(c.yaw) * sgn, rz = -Math.sin(c.yaw) * sgn, x = c.x + rx * k, z = c.z + rz * k;
    const d = Math.min(Math.hypot(x - sh.x, z - sh.z), by ? Math.hypot(x - by.x, z - by.z) : 99); if (d > 5.6) continue;
    const L = TLXV.haulLocal(h, x, z); if (Math.abs(L.x) < 3 && Math.abs(L.z) < 6) continue;
    if (obstaclesNear(x, z, 3).some(o => o.top > -1e8 && Math.hypot(o.x - x, o.z - z) < o.r + 0.45)) continue;
    if (!best || d < best.d) best = { i: c.i, x, z, d }; } return best; })()`);
console.log("E car:", JSON.stringify(C));
let moved = null;
let C2 = C;
if (!C) {   // no car stands in a ring on today's map (0163's car 23 did): move the shop's point to a car for this section, put it back after
  C2 = await J(`(() => { const cars = TLXC.cars.slice().sort((a, b) => Math.hypot(a.x - depot.x, a.z - depot.z) - Math.hypot(b.x - depot.x, b.z - depot.z));
    for (const c of cars) { const rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), x = c.x + rx * 2.4, z = c.z + rz * 2.4;
      if (obstaclesNear(x, z, 3).some(o => o.top > -1e8 && Math.hypot(o.x - x, o.z - z) < o.r + 0.45)) continue; return { i: c.i, x, z, sx: FISHSITES.shop.x, sz: FISHSITES.shop.z }; } return null; })()`);
  if (C2) { moved = C2; await ev(`FISHSITES.shop.x = ${C2.x} + 2; FISHSITES.shop.z = ${C2.z} + 2; true`); console.log("note E: no parked car has a dig spot inside a shop ring on this map: the shop's point moved to car " + C2.i + " for this section"); }
}
if (!C2) ok(false, "E setup: a parked car with a clear dig spot");
else {
  const C = C2;
  await ev(`TLXC.setAway(${C.i}, false); TLXC.setSnow(${C.i}, 0.8); TLXC.cars[${C.i}].paid = false; FOOT.on = false; true`);
  await foot(C.x, C.z); await waitGame(0.8); s = await S(); console.log("E:", JSON.stringify(s));
  ok(!!s.shop, "E: the dig spot is inside a shop ring (" + s.shop + ")");
  ok(s.use === "DIG" && /dig out/.test(s.hint), `E: the verb and the hint are the dig ("${s.hint}", ${s.use})`);
  await tap("KeyE"); await waitGame(0.5); s = await S();
  ok(s.dig && s.cdig === C.i && !s.open, `E: E starts the dig, the shop stays shut (dig ${s.dig}, car ${s.cdig})`);
  await shot("x2shop_dig");
  await tap("KeyE"); await waitGame(0.5); s = await S();
  ok(!s.dig && !s.open, "E: E again stops the dig");
  await ev(`TLXC.setSnow(${C.i}, 0); true`);
  if (moved) await ev(`FISHSITES.shop.x = ${moved.sx}; FISHSITES.shop.z = ${moved.sz}; true`);
}

// ---- F. touch: the USE pill wears STRAP and straps; the SHOP pill is still the shop
await sledOnDeck(); await foot(T.wx, T.wz);
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await ev(`SET.touch = "on"; setTouchUI(); true`); await sleep(400);
await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 700, y: 200 }] }); await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await waitGame(0.8);
s = await S(); console.log("F:", JSON.stringify(s));
ok(s.dev === "touch", "F: touch is the device in hand (" + s.dev + ")");
ok(s.tcUse === "STRAP", "F: the USE pill wears STRAP (" + s.tcUse + ")");
ok(s.tcE === "SHOP", "F: the shop's own pill wears SHOP (" + s.tcE + ")");
ok(/STRAP/.test(s.hint) && !/\bE:/.test(s.hint), `F: the hint names the pill, no key ("${s.hint}")`);
const press = (id, type) => ev(`(() => { const e = $("${id}"), r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent("${type}", { pointerId: 7, pointerType: "touch", bubbles: true, clientX: r.x + 5, clientY: r.y + 5 })); return true; })()`);
await press("tcUse", "pointerdown"); await sleep(120); await press("tcUse", "pointerup"); await waitGame(0.5); s = await S();
ok(s.strap && !s.open, "F: a tap on USE straps the sled, the shop stays shut");
await shot("x2shop_touch");
await press("tcE", "pointerdown"); await sleep(120); await press("tcE", "pointerup"); await waitGame(0.5); s = await S();
ok(s.open && s.strap, "F: a tap on SHOP opens the shop (open " + s.open + ")");
await closeShop();
console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
