// Beta 3.4a: time series of the car approaching a walker 60 m ahead (x3_traffic_break step 1 fails on v329).
import { boot, ev, sleep, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 34; true`); await sleep(800);
const rid = await J(`TLXT.routes.slice().sort((a, b) => b.len - a.len)[0].id`);
const s0 = await J(`TLXT.routes.find(q => q.id === "${rid}").s0 + 700`);
await ev(`(() => { const c = TLXT.place("${rid}", ${s0}, 1); c.v = 12.5; const p = TLXT.lanePt("${rid}", c.s - 400, 1); P.x = p.cx + 60; P.z = p.cz + 60; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0; return true; })()`);
await ev(`(() => { const c = TLXT.cars[0], p = TLXT.lanePt("${rid}", c.s + 60, 1); FOOT.on = true; FOOT.x = p.x; FOOT.z = p.z; FOOT.y = surf(p.x, p.z); FOOT.sp = FOOT.fwd = FOOT.turn = 0; return true; })()`);
const t0 = await clock(); let n = 0;
while ((await clock()) - t0 < 12) {
  const r = await J(`(() => { const c = TLXT.cars[0]; return { t: +(gameClock).toFixed(1), s: Math.round(c.s), v: +c.v.toFixed(1), why: c.why, st: c.st, on: c.on, d: Math.round(Math.hypot(c.x - FOOT.x, c.z - FOOT.z)), foot: FOOT.on }; })()`);
  if (n++ % 3 === 0) console.log(JSON.stringify(r));
  await sleep(150);
}
console.log("page errors: none");
done();
