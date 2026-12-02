// Beta break of v327 (garage pill vs blade): sled without blade, on foot beside truck, reload with blade down, pad at garage.
import { boot, ev, sleep, done, send } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 20000; GS.warmth = 100; WX.at = () => 0; GS.storm = 0; GS.hour = 12; true`); await sleep(600);
const pill = () => J(`({ pill: $("tcE").hidden ? null : $("tcE").textContent, atG: GS.near === garageSite, dev: INP.dev, foot: FOOT.on, hint: WN.show ? WN.hint : "" })`);
const place = async (dx, dz) => { await ev(`(() => { const g = garageSite; BOG.on = false; P.x = g.x + ${dx}; P.z = g.z + ${dz}; P.vx = P.vy = P.vz = 0; P.y = surf(P.x, P.z); recenter(P.x, P.z, true); camState.init = false; return true; })()`); await sleep(900); };
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 640, y: 200 }] }); await sleep(100);
await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(200);
await ev(`SET.touch = "on"; setTouchUI(); true`); await sleep(600);
// A. plain sled (no truck) at the garage: pill is GARAGE
await place(-5, -6);
let s = await pill(); console.log("A", JSON.stringify(s));
ok(s.atG && s.pill === "GARAGE", `A sled at garage: pill GARAGE (${s.pill})`);
// B. truck with blade down; stale blade flag, then step off on foot: pill must not say BLADE
await ev(`TLXV.buy("pickup"); true`); await sleep(300);
const U = JSON.stringify(await ev(`TLXV.state().owned[0].uid`));
await ev(`TLXPL.fit(${U}, "b23"); TLXV.swapTo(${U}); FOOT.on = false; true`); await sleep(800);
await place(-5, -6);
await ev(`TLXPL.rt(${U}).down = true; true`); await sleep(1200);
s = await pill(); console.log("B1", JSON.stringify(s)); ok(s.pill === "BLADE UP", `B1 blade down: BLADE UP (${s.pill})`);
await ev(`FOOT.on = true; true`); await sleep(1500);
s = await pill(); console.log("B2 on foot", JSON.stringify(s)); ok(s.pill !== "BLADE UP" && s.pill !== "BLADE DOWN", `B2 on foot beside truck with blade down: pill not a blade word (${s.pill})`);
// C. back on, drive off with blade down: after leaving the garage ring the pill stays BLADE UP
await ev(`FOOT.on = false; true`); await sleep(1200);
await place(-60, -6); await sleep(600);
s = await pill(); console.log("C far", JSON.stringify(s)); ok(!s.atG && s.pill === "BLADE UP", `C blade down away from garage: BLADE UP (${s.pill})`);
await place(-5, -6); await sleep(600);
s = await pill(); console.log("C back", JSON.stringify(s)); ok(s.atG && s.pill === "BLADE UP", `C blade still down back at garage: BLADE UP (${s.pill})`);
console.log(fails ? `${fails} FAILED` : "ALL PASSED");
await send("Emulation.setTouchEmulationEnabled", { enabled: false });
await done(fails ? 1 : 0);
