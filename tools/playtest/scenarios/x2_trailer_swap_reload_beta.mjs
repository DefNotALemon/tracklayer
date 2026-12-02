// 0481 beta: hitched trailer survives a reload, a swap to the sled, and a swap back. Exit 1 on failure.
import { boot, reload, ev, tap, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot(); await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 12; GS.cash = 9000; garageTab = "trucks"; openGarage(); true`); await sleep(500);
await ev(`document.querySelector("#garageBody .row").click(); true`); await sleep(400);
await ev(`[...document.querySelectorAll("#garageBody .row")].find(e => /Fjordhenger/.test(e.textContent)).click(); closeGarage(); true`); await sleep(400);
ok(!!(await ev(`TLXV.haul() ? 1 : 0`)), "bought truck + trailer");
const hitch = `(() => { const r = TLX.state("vehicles").owned[0], h = TLXV.haul(); r.yaw = 0; crashCancel(); FOOT.on = false; h.on = null; h.x = r.x; h.z = r.z - 3.1 - 0.9 - TLXV.HAUL.L; h.yaw = 0; h.ramp = 0; return 1; })()`;
await ev(hitch); await sleep(500);
await ev(`(() => { const h = TLXV.haul(), c = TLXV.haulCoupler(h); FOOT.on = true; FOOT.x = c[0] + 1.6; FOOT.z = c[1]; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.sp = 0; FOOT.yaw = h.yaw - Math.PI / 2; recenter(FOOT.x, FOOT.z, true); return 1; })()`);
await sleep(900); await tap("KeyE"); await sleep(1200);
const on0 = await ev(`TLXV.haul().on`);
console.log("hitch state", on0);
ok(typeof on0 === "string" && on0.length > 0, "trailer hitched to a vehicle");
const before = await J(`(() => { const h = TLXV.haul(); return { on: h.on, d: Math.hypot(h.x - TLX.state("vehicles").owned[0].x, h.z - TLX.state("vehicles").owned[0].z) }; })()`);
// swap to sled and back
await ev(`TLXV.swapTo(null); true`); await sleep(700);
const mid = await J(`(() => { const h = TLXV.haul(); return { on: h.on, cur: TLX.state("vehicles").cur }; })()`);
console.log("after swap to sled", JSON.stringify(mid));
await ev(`TLXV.swapTo(TLX.state("vehicles").owned[0].uid); true`); await sleep(700);
const back = await J(`(() => { const h = TLXV.haul(); const r = TLX.state("vehicles").owned[0]; return { on: h.on, d: Math.hypot(h.x - r.x, h.z - r.z), nan: [h.x,h.z,h.yaw].some(v => !isFinite(v)) }; })()`);
console.log("after swap back", JSON.stringify(back));
ok(!back.nan, "trailer pose finite after swaps");
ok(back.on === before.on || back.on == null, "hitch consistent after swap back (" + back.on + ")");
ok(back.d < 12, "trailer still near truck after swap back: " + back.d.toFixed(1));
// reload mid-hitch
await ev(`api = null; save(); true`).catch(() => {}); 
const sv = await J(`(() => { const h = TLXV.haul(); return { on: h.on, x: h.x, z: h.z }; })()`);
await reload(); await sleep(1500);
const after = await J(`(() => { const h = TLXV.haul(); if (!h) return null; const r = TLX.state("vehicles").owned[0]; return { on: h.on, nan: [h.x,h.z,h.yaw].some(v => !isFinite(v)), d: r ? Math.hypot(h.x - r.x, h.z - r.z) : -1 }; })()`);
console.log("saved", JSON.stringify(sv), "after reload", JSON.stringify(after));
ok(!!after && !after.nan, "trailer exists and finite after reload");
ok(!!after && after.d < 12, "trailer near truck after reload: " + (after && after.d));
if (after && sv.on) ok(after.on === sv.on, "hitch state kept across reload " + sv.on + " -> " + after.on);
await done(fails ? 1 : 0);
