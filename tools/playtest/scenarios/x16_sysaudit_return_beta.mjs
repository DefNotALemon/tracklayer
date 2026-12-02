// 16.2d2 break test 2 (beta): a truck filed under the Nordkinn with a damaged x, carried abroad then home again.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; GS.warmth = 100; return true; })()`;
await boot(); await ev("tutSkip(); true"); await sleep(1500); await ev(SETUP);
await ev(`(() => { GS.cash = 5000; TLXV.buy("pickup"); save(); return true; })()`); await sleep(600);
const base = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
for (const [name, val] of [["1e9", 1e9], ["null", null], ["abc", "abc"], ["-5e6", -5e6]]) {
  let s = JSON.parse(JSON.stringify(base)); s.x.region = "proving";
  const v = s.x.sys.vehicles.s; v.lands = v.lands || {}; v.lands.nordkinn = { owned: v.owned, haul: v.haul };
  v.owned = []; v.land = "proving"; v.lands.nordkinn.owned.forEach(r => { r.x = val; });
  errors.length = 0; await ev("SLOT.lock = true; true"); await reload(s); await ev(SETUP); await sleep(1200);
  await ev("save(); true");
  s = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`)); s.x.region = "nordkinn";
  await ev("SLOT.lock = true; true"); await reload(s); await ev(SETUP); await sleep(2500);
  const r = await J(`(() => { const o = TLXV.state().owned; return { rg: RG.id, land: TLXV.state().land, xs: o.map(q => [String(q.x), String(q.z)]), g: o.map(q => Number.isFinite(q.x) ? isSea(q.x, q.z) : "nan"), camNaN: !Number.isFinite(camera.position.x), pins: TABLET.layerPts("vehicles").map(p => [p.x, p.z]) }; })()`);
  console.log(name, JSON.stringify(r), "errors:", errors.length, errors.slice(0, 2).join(" | ").slice(0, 200));
}
await done(0);
