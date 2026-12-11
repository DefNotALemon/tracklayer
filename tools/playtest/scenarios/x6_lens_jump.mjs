// 6.3c1 beta: does a long clock jump (days) soot the lens of a lit lamp? Steps of 1 day vs 90-day jump.
import { boot, ev, sleep, done, park } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const L = "finnkirka";
const Lr = () => J(`Object.assign({}, TLX.lights.rec("${L}"))`);
const set = o => ev(`(() => { Object.assign(TLX.lights.rec("${L}"), ${JSON.stringify(o)}); TLX.state("lights").hT = GS.hour; return true; })()`);
await boot();
await ev(`tutSkip(); crashCancel(); WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.cash = 30000; GS.apps.realestate = 1; TLX.state("staff").apps = []; TLX.state("staff").next = 1e9; setInterval(() => { GS.warmth = 100; }, 300); true`);
await sleep(1200); await park();
await ev(`TLX.prop.buy("${L}"); TLX.lights.step(); true`); await sleep(500);
for (const days of [1, 3, 7, 14, 30, 90]) {
  await set({ oil: 80, lit: 0, need: 0, dim: 0, soot: 0, on: true, low: false });
  await ev(`GS.hour += 24*${days}; TLX.lights.step(); true`);
  const r = await Lr();
  console.log(days + " d jump:", JSON.stringify({ oil: r.oil, lit: r.lit, need: r.need, soot: r.soot, dim: r.dim, on: r.on, low: r.low }));
  ok(Number.isFinite(r.soot) && r.soot >= 0 && r.soot <= 100, days + " d: soot sane");
  ok(r.lit > 0 || r.need === 0, days + " d: lamp burned some dark hours (lit " + r.lit + ", need " + r.need + ")");
}
await done(fails);
