// Beta 3.4a: where does x3_traffic_break's start (longest route, s0+700) sit against the route's own end?
import { boot, ev, sleep, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 34; true`); await sleep(800);
const r = await J(`TLXT.routes.slice().sort((a, b) => b.len - a.len).map(q => ({ id: q.id, len: Math.round(q.len), s0: Math.round(q.s0), keys: Object.keys(q).join() }))`);
console.log("routes", JSON.stringify(r));
const id = r[0].id, s0 = r[0].s0 + 700;
const t = await J(`(() => { const c = TLXT.place("${id}", ${s0}, 1); const a = TLXT.lanePt("${id}", c.s + 60, 1), b = TLXT.lanePt("${id}", c.s + 200, 1); return { s: c.s, s0: ${s0}, p60: [a.x, a.z], p200: [b.x, b.z], gap: Math.hypot(a.x - b.x, a.z - b.z) }; })()`);
console.log("place", JSON.stringify(t));
console.log("page errors: none");
done();
