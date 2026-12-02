// 16.2d2 break test (beta): damaged positions in a save, booted at home and abroad. Reports lines, never exits 1 on a finding.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; GS.warmth = 100; return true; })()`;
await boot(); await ev("tutSkip(); true"); await sleep(1500); await ev(SETUP);
await ev(`(() => { GS.cash = 5000; TLXV.buy("pickup"); TLXV.buyHaul(); save(); return true; })()`);
await sleep(600);
const base = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
const bad = [["NaN-ish string", "abc"], ["1e9", 1e9], ["null", null], ["negative huge", -5e6]];
for (const region of ["nordkinn", "proving"]) for (const [name, val] of bad) {
  const s = JSON.parse(JSON.stringify(base)); s.x.region = region;
  const v = s.x.sys.vehicles.s;
  const set = region === "nordkinn" ? v : (v.lands && v.lands.nordkinn) || v;
  (set.owned || []).forEach(r => { r.x = val; });
  if (set.haul) { set.haul.x = val; }
  errors.length = 0;
  await ev("SLOT.lock = true; true"); await reload(s); await ev(SETUP); await sleep(1800);
  const r = await J(`(() => { const s = TLXV.state(); const o = s.owned.concat(Object.values(s.lands||{}).flatMap(l => l.owned||[])); return { rg: RG.id, n: o.length, xs: o.map(q => String(q.x)), px: P.x, pz: P.z, camNaN: !Number.isFinite(camera.position.x) }; })()`);
  await sleep(1500);
  console.log(region, name, JSON.stringify(r), "errors:", errors.length, errors.slice(0, 2).join(" | ").slice(0, 200));
  await ev("save(); true");
}
console.log("done");
await done(0);
