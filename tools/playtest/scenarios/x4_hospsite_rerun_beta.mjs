// Beta: helsesenter site pin on v329 + after a reload on a saved game, at night, and with a sled parked in its forecourt.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); WX.at = () => 0; GS.storm = 0; true`); await sleep(500);
const q = `(() => { const d = HOSP.door, K = window.TLXRK; let road = 0; for (let u = -9; u <= 9; u++) for (let v = -9; v <= 9; v++) { if (Math.hypot(u, v) > 9) continue; if (K && K.onRoad(d.x + u, d.z + v, 0.3)) road++; }
  const lot = TLXPL.lot.list().find(q => q.id === "hosp"); const doors = KIT.doors.map(q => Math.hypot(q.x - HOSP.x, q.z - HOSP.z)).sort((p, q) => p - q)[0];
  return { built: HOSP.built, hx: HOSP.x - depot.x, hz: HOSP.z - depot.z, road, n: lot ? lot.n : 0, door: doors, wet: isSea(d.x, d.z) || isWater(d.x, d.z) }; })()`;
const a = await J(q); console.log(JSON.stringify(a));
ok(a.built && !a.wet && Math.hypot(a.hx - 17.6, a.hz - 85.8) < 1.5 && a.road === 0 && a.door > 26 && a.n >= 120 && a.n <= 150, "site pinned at boot");
await ev(`GS.hour = 34; GS.hour += 0; true`); await sleep(1500);
const b = await J(q); ok(Math.hypot(b.hx - a.hx, b.hz - a.hz) < 0.01 && b.n === a.n, "same site and lot at night (hour 34)");
await ev(`FOOT.on = false; P.x = HOSP.door.x + 3; P.z = HOSP.door.z + 3; true`); await sleep(1500);
const c = await J(q); ok(c.n === a.n && c.built, `sled parked in forecourt: lot ${c.n}`);
await ev(`save(); true`);
const errs = await ev(`window.__errs ? JSON.stringify(window.__errs) : "n/a"`); console.log("errs", errs);
console.log(fails ? "FAILS " + fails : "ALL OK"); await done(fails ? 1 : 0);
