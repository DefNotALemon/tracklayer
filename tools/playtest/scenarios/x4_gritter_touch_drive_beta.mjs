// Beta: the gritter (4.1c2) DRIVEN on touch. Hold the BLADE DOWN pill with the blade up starts the spinner, the touch GAS
// pedal rolls the truck along a hard road, the hopper falls by the metres, lengths behind are stamped, a small hopper
// runs dry mid-drive (toast, spinner off), a hold on the empty hopper refuses, a tap still drops the blade. Exit 1 on FAIL.
import { boot, ev, sleep, done, send, shot } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(120); }
const poll = async (f, ms = 4000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await f(); if (v) return v; await sleep(100); } return v; };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 90000; GS.lic = GS.lic || {}; GS.lic.freight = true; GS.warmth = 100; WX.at = () => 0; GS.storm = 0; GS.hour = 12; TLXR.ROADS.plowAt = 2; TLX.setOn("traffic", false); TLX.setOn("police", false); if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } true`); await sleep(600);
await ev(`TLXV.buy("plowtruck"); true`); await sleep(600);
const U = JSON.stringify(await ev(`TLXV.state().owned[0].uid`));
await ev(`TLXV.swapTo(${U}); FOOT.on = false; TLXR.setPlowed(null, 30); true`); await sleep(700);
await ev(`(() => { window.__rt = id => TLXR.routes.find(r => r.id === id);
  window.__lane = (id, s, dir, off) => { const r = __rt(id), c = r.cum, p = r.pts; s = Math.max(0, Math.min(r.len - 0.01, s)); let i = 1; while (i < c.length - 1 && c[i] < s) i++;
    const a = p[i - 1], b = p[i], L = c[i] - c[i - 1] || 1, t = (s - c[i - 1]) / L, tx = (b[0] - a[0]) / L * dir, tz = (b[1] - a[1]) / L * dir;
    return { x: a[0] + (b[0] - a[0]) * t - tz * off, z: a[1] + (b[1] - a[1]) * t + tx * off, yaw: Math.atan2(tx, tz) }; };
  window.__steer = (id, dir, off, ahead) => { const n = TLXR.near(P.x, P.z), t = __lane(id, n.s + dir * ahead, dir, off); let e = Math.atan2(t.x - P.x, t.z - P.z) - P.yaw; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; return { s: n.s, d: n.d }; };
  return true; })()`);
// a straight stretch with legs on both neighbours (same picker as x4_gritter)
const RD = await J(`(() => { const SEG = TLXR.ROADS.seg, out = [];
  for (const def of TLXR.ROADS.routes) { if (def.convoy || def.closed) continue; const r = __rt(def.id); if (!r || !r.st) continue;
    for (let i = 1; i < r.seg.length - 1; i++) { if (!r.seg[i - 1].legs.length || !r.seg[i].legs.length || !r.seg[i + 1].legs.length || (i + 1) * SEG + 40 > r.len) continue;
      let turn = 0, y0 = null, bad = false; for (let s = i * SEG - 40; s <= (i + 1) * SEG + 40; s += 8) { const q = __lane(def.id, s, 1, 0); if (y0 !== null) { let e = q.yaw - y0; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; turn = Math.max(turn, Math.abs(e)); } y0 = q.yaw; const n = TLXR.near(q.x, q.z); if (n.route !== r || Math.abs(n.s - s) > 3) bad = true; }
      if (!bad) out.push({ id: def.id, i, sc: turn }); } }
  out.sort((a, b) => a.sc - b.sc); return out[0] || null; })()`);
ok(!!RD, "a straight road stretch " + JSON.stringify(RD)); if (!RD) await done(1);
const ID = JSON.stringify(RD.id), S0 = RD.i * 400 + 20;
// small hopper: 120 kg = 300 m of road at 0.4 kg/m
await ev(`(() => { const b = TLX.state("plow").blades[${U}]; b.hop = 120; const q = __lane(${ID}, ${S0}, 1, 0); BOG.on = false; crashCancel(); FOOT.on = false; P.x = q.x; P.z = q.z; P.yaw = q.yaw; P.y = surf(q.x, q.z); P.vx = P.vz = 0; recenter(q.x, q.z, true); camState.init = false; window.__tsaw = []; if (!window.__tsawI) window.__tsawI = setInterval(() => { const a = window.__tsaw; for (const m of (TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))) if (!a.includes(m)) a.push(m); }, 80); return true; })()`);
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 640, y: 200 }] }); await sleep(100);
await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(200);
await ev(`SET.touch = "on"; setTouchUI(); true`); await sleep(800); await waitGame(1);
const S = () => J(`(() => { const b = TLXPL.rt(${U}); return { down: b.down, grit: !!b.grit, hop: Math.round(TLXPL.hopOf(${U})), dev: INP.dev, hint: WN.show ? WN.hint : "", pill: $("tcE").hidden ? null : $("tcE").textContent, v: Math.hypot(P.vx, P.vz), bog: BOG.on, crash: !!CRASH.on, nan: !isFinite(P.x + P.z + P.y), s: TLXR.near(P.x, P.z).s, d: TLXR.near(P.x, P.z).d, note: b.gNote || "", toasts: window.__tsaw.slice() }; })()`);
const pd = (id, t) => ev(`(() => { const e = $("${id}"); const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent("${t}", { bubbles: true, pointerId: 9, pointerType: "touch", clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })); return true; })()`);
const press = async (id, ms) => { await pd(id, "pointerdown"); await sleep(ms); await pd(id, "pointerup"); };
let s = await S(); console.log("0", JSON.stringify(s));
ok(s.dev === "touch" && s.pill === "BLADE DOWN" && s.hop === 120, `0 touch, pill BLADE DOWN, hopper 120 kg (${s.dev}/${s.pill}/${s.hop})`);
ok(/hold BLADE DOWN: gritter on/.test(s.hint) && !/\bhold [A-Z0-9]\b|L3/.test(s.hint), "0 hint names the pill: " + s.hint);
await press("tcE", 800); await waitGame(0.6); s = await S();
ok(s.grit && !s.down, `1 pill held: gritter on, blade stays up (grit ${s.grit}, down ${s.down}) toasts ${JSON.stringify(s.toasts)}`);
ok(/GRITTING/.test(s.hint) && /hold BLADE DOWN: gritter off/.test(s.hint), "1 hint now GRITTING ... hold BLADE DOWN: gritter off: " + s.hint);
// drive with the touch gas, steering by puppet nudging yaw is not needed: the stretch is straight; keep the lane with a gentle yaw lock
const s0 = s.s; let hopMid = null, vmax = 0, dmax = 0, last = s;
await pd("tcGas", "pointerdown");
for (let i = 0; i < 600; i++) {
  await sleep(150);
  await ev(`(() => { const n = __steer(${ID}, 1, 0, 14); const q = __lane(${ID}, n.s + 14, 1, 0); P.yaw = Math.atan2(q.x - P.x, q.z - P.z); crashCancel(); CRASH.cool = 1; return true; })()`);
  last = await S(); vmax = Math.max(vmax, last.v); dmax = Math.max(dmax, last.d);
  if (hopMid === null && last.s - s0 > 120) hopMid = last.hop;
  if (!last.grit && last.hop === 0) break;
  if (last.s - s0 > 400) break;
}
await pd("tcGas", "pointerup");
console.log("2 end", JSON.stringify(last), "hopMid", hopMid, "vmax", vmax.toFixed(1), "dmax", dmax.toFixed(1));
const rolled = last.s - s0;
ok(hopMid !== null && hopMid < 120 && hopMid > 40, `2 after ~120 m the hopper has fallen from 120 to ${hopMid} kg (0.4 kg/m expects ~72)`);
ok(!last.bog && !last.crash && !last.nan, "2 no bog/crash/NaN on the way");
ok(last.hop === 0 && !last.grit, `3 the hopper ran dry after ${rolled.toFixed(0)} m: spinner off (hop ${last.hop}, grit ${last.grit})`);
ok(last.toasts.some(m => /hopper is empty: the spinner has stopped/.test(m)), "3 the toast says so: " + JSON.stringify(last.toasts.slice(-2)));
ok(rolled > 250 && rolled < 400, `3 empty at about 300 m of road (${rolled.toFixed(0)} m)`);
await ev(`(() => { const q = __lane(${ID}, ${S0} + 60, 1, 0); return true; })()`);
const cover = await J(`(() => { let n = 0, g = 0; for (let t = ${S0} + 5; t < ${S0} + ${Math.floor(rolled)} - 15; t += 10) { const q = __lane(${ID}, t, 1, 0); n++; if (TLXPL.gritAt(q.x, q.z) > 0.5) g++; } return { n, g }; })()`);
ok(cover.n > 0 && cover.g / cover.n > 0.85, `4 the lengths rolled are gritted (${cover.g}/${cover.n} samples)`);
if (!process.env.NOSTILLS) await shot("01_touch_grit_end");
// empty hopper: a hold refuses, a tap still works the blade
await ev(`window.__tsaw.length = 0; P.vx = P.vz = 0; true`); await waitGame(1.2);
await press("tcE", 800); await waitGame(0.6); s = await S();
ok(!s.grit && !s.down && s.toasts.some(m => /The hopper is empty\. The garage's Plow tab fills it/.test(m)), `5 hold with an empty hopper: refused with the garage line, no blade drop (${JSON.stringify(s.toasts)} down ${s.down})`);
await press("tcE", 150); await waitGame(0.8); s = await S();
ok(s.down, `6 a tap still drops the blade after the refusal (down ${s.down}, pill ${s.pill})`);
await press("tcE", 150); await waitGame(0.8);
await ev(`SET.touch = "auto"; setTouchUI(); true`); await send("Emulation.setTouchEmulationEnabled", { enabled: false });
console.log(fails ? `${fails} FAILED` : "ALL PASSED");
await done(fails ? 1 : 0);
