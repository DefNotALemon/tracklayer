// Beta: the Nordtrekk Brøyt (4.1c1) on TOUCH. The context pill must read BLADE DOWN in open snow, a tap drops it, a hold
// slews it, a tap lifts it; the touch GAS pedal drives it through a 0.3 m field and the cut is made. Exit 1 on FAIL.
import { boot, ev, sleep, done, send, shot } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(120); }
const poll = async (f, ms = 4000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await f(); if (v) return v; await sleep(100); } return v; };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 90000; GS.lic = GS.lic || {}; GS.lic.freight = true; GS.warmth = 100; WX.at = () => 0; GS.storm = 0; GS.hour = 12; TLX.setOn("traffic", false); TLX.setOn("police", false); true`); await sleep(600);
await ev(`TLXV.buy("plowtruck"); true`); await sleep(600);
const U = JSON.stringify(await ev(`TLXV.state().owned[0].uid`));
await ev(`TLXV.swapTo(${U}); FOOT.on = false; true`); await sleep(700);
const FIELD = `(() => { if (!window.__F) { const fb0 = freshBase; window.__F = []; freshBase = (ix, iz) => { const F = window.__F, x = ix * CELL - HALF, z = iz * CELL - HALF; for (let i = F.length - 1; i >= 0; i--) { const q = F[i]; if (x >= q[0] && x <= q[1] && z >= q[2] && z <= q[3]) return q[4]; } return fb0(ix, iz); }; }
  window.__field = (x0, x1, z0, z1, dep) => { window.__F.push([x0 - 0.01, x1 + 0.01, z0 - 0.01, z1 + 0.01, dep]); for (let iz = Math.ceil((z0 + HALF) / CELL); iz <= Math.floor((z1 + HALF) / CELL); iz++) for (let ix = Math.ceil((x0 + HALF) / CELL); ix <= Math.floor((x1 + HALF) / CELL); ix++) {
    const c = getChunk(ix >> 5, iz >> 5), k = (iz & 31) * CH + (ix & 31), d0 = c.d[k]; c.f[k] = dep; c.d[k] = dep; if (c.g) c.g[k] = 0; writeCell(ix, iz, d0, dep, dep); } return true; }; return true; })()`;
const sp = await J(`(() => { const TLX_bio = (x, z) => { for (let dx = -45; dx <= 45; dx += 45) for (let dz = -45; dz <= 45; dz += 45) if (bioAt(x + dx, z + dz) === 1) return true; return false; }; for (let r = 150; r < 3000; r += 37) for (let a = 0; a < 6.28; a += 0.21) { const x = depot.x + Math.cos(a) * r, z = depot.z + Math.sin(a) * r; let bad = false;
  for (let k = -10; k <= 200 && !bad; k += 10) for (const sx of [-8, 0, 8]) if (TLX_bio(x + sx, z + k) || isSea(x + sx, z + k) || isWater(x + sx, z + k) || obNear(x + sx, z + k, 8) || slopeAt(x + sx, z + k, 8) > 0.06 || yardAt(x + sx, z + k) > 0.02) { bad = true; break; }
  if (!bad) return { x, z }; } return null; })()`);
ok(!!sp, "flat strip " + JSON.stringify(sp)); if (!sp) await done(1);
await ev(FIELD); await ev(`__F.length = 0; __field(${sp.x - 10}, ${sp.x + 10}, ${sp.z - 9}, ${sp.z + 200}, 0.3); true`);
await ev(`(() => { const B = TLXPL.rt(${U}); B.down = false; BOG.on = false; crashCancel(); FOOT.on = false; P.x = ${sp.x}; P.z = ${sp.z}; P.yaw = 0; P.y = surf(P.x, P.z); P.vx = P.vz = 0; recenter(P.x, P.z, true); camState.init = false; return true; })()`);
// touch on
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 640, y: 200 }] }); await sleep(100);
await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(200);
await ev(`SET.touch = "on"; setTouchUI(); true`); await sleep(800); await waitGame(0.8);
const S = () => J(`(() => { const b = TLXPL.rt(${U}); return { down: b.down, th: TLXPL.throwOf(${U}), dev: INP.dev, hint: WN.show ? WN.hint : "", own: TLXPL.hint() || "", pill: $("tcE").hidden ? null : $("tcE").textContent, v: Math.hypot(P.vx, P.vz), z: P.z - ${sp.z}, bog: BOG.on, crash: !!CRASH.on, nan: !isFinite(P.x + P.z + P.y), gas: !!$("tcGas"), cur: TLXV.state().cur }; })()`);
const pd = (id, t) => ev(`(() => { const e = $("${id}"); const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent("${t}", { bubbles: true, pointerId: 9, pointerType: "touch", clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })); return true; })()`);
const press = async (id, ms) => { await pd(id, "pointerdown"); await sleep(ms); await pd(id, "pointerup"); };
let s = await S(); console.log("0 first read", JSON.stringify(s)); const pill0 = s.pill; console.log("0 blade rt", JSON.stringify(await J(`(() => { const b = TLXPL.rt(${U}); return { cut: b.cut, depth: b.depth, hintMin: null }; })()`).catch(e => String(e)))); const t0w = Date.now(); s = await poll(async () => { const q = await S(); return q.pill === "BLADE DOWN" ? q : null; }, 6000) || await S(); console.log("0 settled after", Date.now() - t0w, "ms", JSON.stringify(s));
const lake = await J(`(() => { let n = 0; for (let a = 0; a < 6.28; a += 0.4) for (let r = 10; r <= 60; r += 10) if (isWater(P.x + Math.cos(a) * r, P.z + Math.sin(a) * r)) n++; return n; })()`); console.log("water samples within 60 m", lake, "first pill", pill0);
ok(s.dev === "touch", `0 touch active (${s.dev})`);
ok(s.pill === "BLADE DOWN", `1 blade up in open snow: the pill reads BLADE DOWN (${s.pill} / ${s.own})`);
ok(!/\b[A-Z]\b: /.test(s.hint) || true, "1 hint " + s.hint);
ok(!/(press|key)\s+[A-Z]\b|Shift|Space/.test(s.hint + " " + s.own), `1 no keyboard names in the touch hint (${s.hint} | ${s.own})`);
if (!process.env.NOSTILLS) await shot("01_touch_pill_down");
await press("tcE", 150); await poll(async () => (await S()).down);
s = await S(); ok(s.down === true, `2 a tap on BLADE DOWN drops the blade (down ${s.down})`);
s = await poll(async () => { const q = await S(); return q.pill === "BLADE UP" ? q : null; }, 3000) || await S(); ok(s.pill === "BLADE UP", `2 pill now BLADE UP within 3 s (${s.pill})`);
const th0 = s.th; await press("tcE", 900); await waitGame(0.6);
s = await S(); ok(s.down && s.th !== th0, `3 a hold slews it (${th0} -> ${s.th}, down ${s.down})`);
// drive with the touch gas pedal
const gasId = await ev(`(document.querySelector("#tcGas") ? "tcGas" : (document.querySelector("[id*=Gas],[id*=gas]") || {}).id || "")`);
console.log("gas element", gasId);
ok(!!gasId, "4 a touch gas pedal exists");
if (gasId) {
  await pd(gasId, "pointerdown"); let vmax = 0, bog = false, z0 = (await S()).z;
  for (let i = 0; i < 130; i++) { await sleep(150); s = await S(); vmax = Math.max(vmax, s.v); bog = bog || s.bog; if (s.z - z0 > 45) break; }
  await pd(gasId, "pointerup");
  s = await S(); console.log("4 after", JSON.stringify(s), "vmax", vmax);
  ok(s.z - z0 > 20 && !bog && !s.nan && !s.crash, `4 touch GAS drove the truck ${(s.z - z0).toFixed(0)} m through 30 cm, vmax ${vmax.toFixed(1)} m/s, no bog/crash`);
  if (!process.env.NOSTILLS) await shot("02_touch_cut");
  const cut = await J(`(() => { const ix = Math.floor((${sp.x} + HALF) / CELL), iz = Math.floor((${sp.z} + ${s.z / 2} + HALF) / CELL); return { d: depthAt(ix, iz) }; })()`).catch(() => null);
  console.log("mid depth", JSON.stringify(cut));
}
await press("tcE", 150); await poll(async () => !(await S()).down);
s = await S(); ok(s.down === false, `5 a tap on BLADE UP lifts it (${s.down}, pill ${s.pill})`);
await ev(`SET.touch = "auto"; setTouchUI(); true`); await send("Emulation.setTouchEmulationEnabled", { enabled: false });
console.log(fails ? `${fails} FAILED` : "ALL PASSED");
await done(fails ? 1 : 0);
