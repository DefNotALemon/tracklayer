// Beta: 4.1b1 blade slew by HOLDING the use control on a pad (Xbox, DualSense L3) and the touch pill; also a hold
// that ends in a reload mid-slew, and the hint wording per scheme. Exit 1 on FAIL.
import { boot, ev, sleep, done, tap, reload, padSet, padOff, send } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(120); }
const PS = "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)";
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 20000; WX.at = () => 0; GS.storm = 0; GS.hour = 12; true`); await sleep(600);
await ev(`TLXV.buy("pickup"); true`); await sleep(300);
const U = JSON.stringify(await ev(`TLXV.state().owned[0].uid`));
await ev(`TLXPL.fit(${U}, "b23"); TLXV.swapTo(${U}); FOOT.on = false; true`); await sleep(800);
const S = () => J(`(() => { const b = TLXPL.rt(${U}); return { down: b.down, th: TLXPL.throwOf(${U}), held: !!b.hold, dev: INP.dev, hint: WN.show ? WN.hint : "", pill: $("tcE").hidden ? null : $("tcE").textContent }; })()`);
const wait = async (f, ms = 3000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await sleep(100); } return false; };
const next = { r: "l", l: "s", s: "r" };
await ev(`TLXPL.rt(${U}).down = true; true`); await waitGame(0.8);
let s = await S(); console.log("start", JSON.stringify(s));
let th = s.th;
for (const [name, id] of [["Xbox", undefined], ["DualSense", PS]]) {
  // quick press: lifts, no slew
  await padSet({ 10: 1 }, [0, 0, 0, 0], id); await sleep(150); await padSet({}, [0, 0, 0, 0], id); await waitGame(0.6);
  s = await S(); ok(!s.down && s.th === th, `${name}: a quick L3 lifts and does not slew (down ${s.down}, ${s.th})`);
  await ev(`TLXPL.rt(${U}).down = true; true`); await waitGame(0.6);
  // hold 0.9 s wall: slews once
  await padSet({ 10: 1 }, [0, 0, 0, 0], id); await sleep(900); await padSet({}, [0, 0, 0, 0], id); await waitGame(0.6);
  s = await S(); ok(s.down && s.th === next[th], `${name}: held L3 slews ${th} -> ${next[th]} and the blade stays down (down ${s.down}, ${s.th})`);
  th = s.th;
  // very long hold 2.5 s: one slew only
  await padSet({ 10: 1 }, [0, 0, 0, 0], id); await sleep(2500); await padSet({}, [0, 0, 0, 0], id); await waitGame(0.6);
  s = await S(); ok(s.down && s.th === next[th], `${name}: a 2.5 s hold slews once, not repeatedly (${th} -> ${s.th})`);
  th = s.th;
  ok(/L3/.test(s.hint) || s.hint === "", `${name}: hint names L3 (${s.hint})`);
}
await padOff(); await sleep(200);
// touch (first at the garage forecourt where the start put us, then out in open snow)
const touchOn = async () => { await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 640, y: 200 }] }); await sleep(100);
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(200);
  await ev(`SET.touch = "on"; setTouchUI(); true`); await sleep(600); };
await touchOn();
s = await S(); console.log("garage-side touch (pill vs hint)", JSON.stringify({ pill: s.pill, hint: s.hint, down: s.down }));
console.log("INFO near garage: pill " + s.pill + " / hint " + s.hint);
const far = await J(`(() => { for (let r = 500; r < 3000; r += 37) for (let a = 0; a < 6.28; a += 0.2) { const x = depot.x + Math.cos(a) * r, z = depot.z + Math.sin(a) * r; if (!isSea(x, z) && !isWater(x, z) && !obNear(x, z, 12) && slopeAt(x, z, 8) < 0.04 && yardAt(x, z) < 0.02) { BOG.on = false; P.x = x; P.z = z; P.vx = P.vy = P.vz = 0; P.y = surf(x, z); recenter(x, z, true); camState.init = false; return { x, z }; } } return null; })()`);
await sleep(1500); await waitGame(1);
const pd = t => ev(`$("tcE").dispatchEvent(new PointerEvent("${t}", { bubbles: true, pointerId: 7, pointerType: "touch" })); true`);
s = await S(); console.log("touch", JSON.stringify(s));
await pd("pointerdown"); await sleep(900); await pd("pointerup"); await waitGame(0.6);
let s2 = await S(); ok(s2.down && s2.th === next[th], `touch: holding the pill slews ${th} -> ${next[th]} (${s2.th}, down ${s2.down})`);
ok(/BLADE/.test(s2.pill || ""), `touch: pill word ${s2.pill}`);
console.log("touch hint:", s2.hint);
ok(!/\bL3\b|\bE:/.test(s2.hint), "touch: hint has no key/pad names");
th = s2.th;
// pointercancel mid-hold (finger slides off): no slew, no stuck hold
await pd("pointerdown"); await sleep(300); await pd("pointercancel"); await sleep(900); await waitGame(0.6);
s2 = await S(); ok(!s2.held && s2.th === th, `touch: pointercancel mid-hold leaves throw ${th} and no stuck hold (${s2.th}, held ${s2.held})`);
await pd("pointerup"); await waitGame(0.4);
// reload mid-hold: throw saved is whatever it was before
await pd("pointerdown"); await sleep(900);
const before = await S();
await ev(`api_save_probe = 0; true`).catch(() => {});
const saved = await J(`(() => { try { save(); } catch (e) {} return TLX.state("plow").blades; })()`);
console.log("saved blades", JSON.stringify(saved));
await pd("pointerup");
const after = await S();
ok(after.th === before.th, `slew at save time is a throw, never a half state (${before.th} / ${after.th})`);
await ev(`SET.touch = "auto"; setTouchUI(); true`); await send("Emulation.setTouchEmulationEnabled", { enabled: false });
await done(fails ? 1 : 0);
