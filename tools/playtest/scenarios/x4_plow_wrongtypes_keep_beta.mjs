// Beta, milestone 4: one wrong-typed field in the saved plow state must not wipe the good ones (opened 87 stretches, a held road, a worn blade).
import { boot, ev, sleep, done, reload, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const SETUP = `tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } true`;
await boot(); await ev(SETUP); await sleep(500);
const road = await J(`TLXR.routes.filter(r => !r.closed && !r.convoy && r.seg).map(r => r.id)[0]`);
for (const [jn, jv] of Object.entries({ str: '"junk"', nul: "null", arr: "[1,2]" })) {
  await ev(`(() => { const s = TLX.state("plow"); s.opened = 87; s.m = 12345; s.gritKg = 600; s.con = { ${road}: { name: "x", strikes: 1, due: {} } }; s.grit = ${jv}; s.shed = ${jv}; s.lot = ${jv}; save(); return true; })()`);
  const save = await J(`JSON.parse(localStorage.getItem("tracklayer.save.v2"))`);
  const e0 = errors.length;
  await reload(save); await ev(SETUP); await sleep(900);
  const r = await J(`(() => { const s = TLX.state("plow"); return { opened: s.opened, m: s.m, gritKg: s.gritKg, con: Object.keys(s.con || {}), grit: typeof s.grit, shed: Array.isArray(s.shed), lot: typeof s.lot }; })()`);
  console.log("  ", jn, JSON.stringify(r));
  ok(r.opened === 87 && r.m === 12345 && r.gritKg === 600, `${jn}: good counters kept (opened ${r.opened}, m ${r.m}, grit ${r.gritKg})`);
  ok(r.con.includes(road), `${jn}: held road kept (${r.con})`);
  ok(errors.length === e0, `${jn}: no page error`);
}
console.log(fails ? `FAILED: ${fails}` : "all ok");
await done(fails ? 1 : 0);
