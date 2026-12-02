// Beta fix 0458 #4: on touch the context pill is also the GARAGE button. At the garage forecourt a plow truck with its
// blade down has a pill that reads BLADE UP (it read GARAGE while the hint said "tap BLADE UP"); with the blade up the
// pill is the garage's and the hint offers no blade button. Asserts the rule: whatever blade button the hint names
// is the word on the pill, and a press does what the pill says. Exit 1 on FAIL.
import { boot, ev, sleep, done, send, shot } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(120); }
const poll = async (f, ms = 4000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await f(); if (v) return v; await sleep(100); } return v; };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 20000; GS.warmth = 100; WX.at = () => 0; GS.storm = 0; GS.hour = 12; true`); await sleep(600);
await ev(`TLXV.buy("pickup"); true`); await sleep(300);
const U = JSON.stringify(await ev(`TLXV.state().owned[0].uid`));
await ev(`TLXPL.fit(${U}, "b23"); TLXV.swapTo(${U}); FOOT.on = false; true`); await sleep(800);
const S = () => J(`(() => { const b = TLXPL.rt(${U}); return { down: b.down, th: TLXPL.throwOf(${U}), held: !!b.hold, dev: INP.dev, atG: GS.near === garageSite, gar: !!GS.garageOpen, hint: WN.show ? WN.hint : "", own: TLXPL.hint(), pill: $("tcE").hidden ? null : $("tcE").textContent, cut: b.cut || 0 }; })()`);
const touchOn = async () => { await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 640, y: 200 }] }); await sleep(100);
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(200);
  await ev(`SET.touch = "on"; setTouchUI(); true`); await sleep(600); };
await touchOn();
// stand the truck on the forecourt, at a spot where the riding hint is the blade's (only the first hint line shows:
// by a rental flat's door the flat's line replaces it, which is not this test's business)
let stood = null;
for (const [dx, dz] of [[-5, 6], [-5, -6], [-10, 0], [0, 8], [-14, 4], [3, -8], [-8, -10], [6, 4]]) {
  await ev(`(() => { const g = garageSite; BOG.on = false; P.x = g.x + ${dx}; P.z = g.z + ${dz}; P.vx = P.vy = P.vz = 0; P.y = surf(P.x, P.z); recenter(P.x, P.z, true); camState.init = false; TLXPL.rt(${U}).down = true; return true; })()`);
  await sleep(500); await waitGame(0.6);
  const q = await S(); if (q.atG && /BLADE/.test(q.hint)) { stood = [dx, dz]; break; }
}
ok(!!stood, `0 a forecourt spot where the hint is the blade's (${stood})`);
await ev(`TLXPL.rt(${U}).down = false; TLXPL.rt(${U}).hold = null; true`); await waitGame(0.6);
const pd = t => ev(`$("tcE").dispatchEvent(new PointerEvent("${t}", { bubbles: true, pointerId: 7, pointerType: "touch" })); true`);
const press = async ms => { await pd("pointerdown"); await sleep(ms); await pd("pointerup"); };
// the rule: a blade button named in the hint is the word on the pill (the hint on screen, and the blade's own line:
// beside a rental flat's door the flat's line is the one on screen)
const rule = (s, what) => { const m = /(?:tap|hold) (BLADE UP|BLADE DOWN)/.exec(s.hint + " | " + s.own); ok(!m || s.pill === m[1], `${what}: the hint names ${m ? m[1] : "no blade button"} and the pill reads ${s.pill}`); };

// 1. blade up on the forecourt: the garage's pill, a tap opens the garage
let s = await S(); console.log("1 start", JSON.stringify(s));
ok(s.atG && s.dev === "touch", `1 at the garage on touch (near ${s.atG}, dev ${s.dev})`);
ok(!s.down && s.pill === "GARAGE", `1 blade up: the pill reads GARAGE (${s.pill})`); rule(s, "1 blade up");
await press(150); await poll(async () => (await S()).gar);
s = await S(); ok(s.gar && !s.down, `1 a tap on GARAGE opens the garage and leaves the blade up (open ${s.gar}, down ${s.down})`);
await ev(`closeGarage(); true`); await sleep(500);

// 2. blade down on the forecourt: the blade's pill, as the hint says
await ev(`TLXPL.rt(${U}).down = true; true`); await waitGame(0.8);
s = await S(); console.log("2 down", JSON.stringify(s));
ok(s.atG && s.down && s.pill === "BLADE UP", `2 blade down at the garage: the pill reads BLADE UP (${s.pill})`);
ok(/tap BLADE UP/.test(s.hint), `2 the hint says tap BLADE UP (${s.hint})`); rule(s, "2 blade down");
if (!process.env.NOSTILLS) await shot("01_forecourt_blade_down_pill");
// a hold slews it there, the garage stays shut
const th0 = s.th; await press(900); await waitGame(0.6);
s = await S(); ok(s.down && s.th !== th0 && !s.gar, `2 holding the pill slews the blade at the garage (${th0} -> ${s.th}, down ${s.down}, garage ${s.gar})`);
ok(s.pill === "BLADE UP", `2 after the slew the pill still reads BLADE UP (${s.pill})`);
// a tap lifts it, the garage stays shut, and the pill is the garage's again
await press(150); await poll(async () => !(await S()).down); await waitGame(0.4);
s = await S(); ok(!s.down && !s.gar, `2 a tap lifts the blade and does not open the garage (down ${s.down}, garage ${s.gar})`);
ok(s.pill === "GARAGE", `2 blade up again: the pill reads GARAGE (${s.pill})`); rule(s, "2 lifted");
if (!process.env.NOSTILLS) await shot("02_forecourt_blade_up_pill");
await press(150); await poll(async () => (await S()).gar);
s = await S(); ok(s.gar && !s.down, `2 and the next tap opens the garage (open ${s.gar})`);
await ev(`closeGarage(); true`); await sleep(500);

// 3. blade down, the tablet up: no pill (0104 #3 holds)
await ev(`TLXPL.rt(${U}).down = true; true`); await waitGame(0.5);
await ev(`TABLET.toggle(true, "map"); true`); await sleep(600);
s = await S(); ok(s.pill === null, `3 with the tablet up there is no pill (${s.pill})`);
await ev(`TABLET.toggle(false); true`); await sleep(500);
await ev(`TLXPL.rt(${U}).down = false; TLXPL.rt(${U}).hold = null; true`); await waitGame(0.5);

// 4. blade up in uncut snow inside the garage's ring: the drop is not offered on touch, the pill is the garage's.
// The real ring (22 m) is all plowed, so the garage's site is stood 10 m from a snow spot for this step and put back.
const spot = await J(`(() => { const g = garageSite; for (let r = 30; r < 90; r += 3) for (let a = 0; a < 6.28; a += 0.3) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (isSea(x, z) || isWater(x, z) || obNear(x, z, 7) || slopeAt(x, z, 6) > 0.08 || yardAt(x, z) > 0.02) continue; const ix = Math.floor((x + HALF) / CELL), iz = Math.floor((z + HALF) / CELL); if (depthAt(ix, iz) < 0.25) continue; return { x, z, r, d: depthAt(ix, iz) }; } return null; })()`);
if (spot) {
  await ev(`(() => { BOG.on = false; P.x = ${spot.x}; P.z = ${spot.z}; P.vx = P.vy = P.vz = 0; P.y = surf(P.x, P.z); recenter(P.x, P.z, true); camState.init = false; return true; })()`);
  await sleep(900); await waitGame(1.2);
  s = await S(); console.log("4 snow, no garage", JSON.stringify(spot), JSON.stringify(s));
  ok(!s.atG && s.pill === "BLADE DOWN" && /tap BLADE DOWN/.test(s.own), `4 away from the garage the drop is offered and the pill reads BLADE DOWN (${s.pill} / ${s.own})`); rule(s, "4 open snow");
  await ev(`(() => { const g = garageSite; window.__g0 = [g.x, g.z]; g.x = ${spot.x} + 10; g.z = ${spot.z}; return true; })()`); await waitGame(1.0);
  s = await S(); console.log("4 snow, garage 10 m off", JSON.stringify(s));
  if (s.atG) {
    ok(s.pill === "GARAGE", `4 blade up in ${Math.round(spot.d * 100)} cm of snow ${spot.r} m from the garage: the pill reads GARAGE (${s.pill})`); rule(s, "4 snow by the garage, touch");
    ok(!/BLADE DOWN/.test(s.hint + s.own), `4 the blade does not offer BLADE DOWN there on touch (${s.own || "nothing"} / on screen: ${s.hint})`);
    // the same spot on the keyboard: the drop is offered by its key (nothing was taken from keyboard players)
    await ev(`SET.touch = "auto"; setTouchUI(); true`); await send("Emulation.setTouchEmulationEnabled", { enabled: false });
    await send("Input.dispatchKeyEvent", { type: "keyDown", code: "ShiftLeft", key: "Shift", windowsVirtualKeyCode: 16 }); await sleep(80);
    await send("Input.dispatchKeyEvent", { type: "keyUp", code: "ShiftLeft", key: "Shift", windowsVirtualKeyCode: 16 }); await waitGame(0.8);
    const k = await S(); console.log("4 kbm", JSON.stringify(k));
    ok(k.dev !== "touch" && /drop the blade/.test(k.own), `4 on ${k.dev} the same spot offers the drop by its own control (${k.own})`);
  } else ok(false, "4 the garage's ring did not follow the site");
  await ev(`(() => { const g = garageSite; g.x = window.__g0[0]; g.z = window.__g0[1]; return true; })()`);
} else ok(false, "4 no uncut snow found for the offer check");
await ev(`SET.touch = "auto"; setTouchUI(); true`); await send("Emulation.setTouchEmulationEnabled", { enabled: false });
console.log(fails ? `${fails} FAILED` : "ALL PASSED");
await done(fails ? 1 : 0);
