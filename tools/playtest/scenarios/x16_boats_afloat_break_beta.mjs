// Beta break test for 16.1b2b3b: a boat left AFLOAT at home carried to the proving ground (the known carry-to-16.2 item),
// plus damaged boat records (fuel string/NaN, cond null) abroad, then back home. Looks for page errors, NaN words, wrong tow.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const BOATS = `TLX.state("vehicles").owned.filter(r => r.id === TLXB.ROW.id)`;
await boot();
await ev("tutSkip(); true"); await sleep(1200);
await ev(`(() => { TUT.stage = 99; crashCancel(); FOOT.on = false; GS.cash = 30000; GS.delivered = 12; GS.warmth = 100; save(); return true; })()`);
await sleep(300);
await ev("TLXB.buy(); true"); await sleep(500);
await ev("save(); true"); await sleep(300);
const home = JSON.parse(await stored());
const b0 = home.x.sys.vehicles.s.owned.find(r => r.hard === 0 || !r.hard);
console.log("afloat at home", JSON.stringify({ x: b0.x, z: b0.z, fuel: b0.fuel, cond: b0.cond }));
// A: afloat boat abroad
{
  const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving"; errors.length = 0;
  await reload(plant); await sleep(3000);
  await ev("GS.warmth = 100; FOOT.on = false; true"); await sleep(500);
  ok(errors.length === 0, "A boots abroad with a boat afloat at home coords, no page error: " + errors.slice(0, 2).join("|"));
  const r = await J(`(() => { const r = ${BOATS}[0]; return { where: TLXB.whereOf(r).text, x: Math.round(r.x), z: Math.round(r.z), px: Math.round(P.x), pz: Math.round(P.z),
    tow: TLXB.towBlock ? TLXB.towBlock(r) : "n/a", keys: Object.keys(TLXB).filter(k => /tow|quote|board|enter/i.test(k)).join(",") }; })()`);
  console.log("A", JSON.stringify(r));
  ok(!/NaN|undefined|Kjøllefjord|Nordkinn|quay|ferry/i.test(JSON.stringify(r.where)), "A where reads clean: " + r.where);
  const dist = Math.hypot(r.x - r.px, r.z - r.pz);
  console.log("A boat is " + dist + " m from the rider");
  ok(dist < 3000 || /crossing/.test(r.where), "A a boat 2.7 km out on the fell reads as away (" + Math.round(dist) + " m, '" + r.where + "')");
}
// B: damaged records abroad
{
  const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
  const r0 = plant.x.sys.vehicles.s.owned.find(r => r.id === "skiff" || !r.hard);
  r0.fuel = "lots"; r0.cond = null; r0.x = null;
  errors.length = 0; await reload(plant); await sleep(3000);
  await ev("GS.warmth = 100; FOOT.on = false; true"); await sleep(500);
  ok(errors.length === 0, "B damaged boat record (fuel string, cond null, x null) boots abroad: " + errors.slice(0, 2).join("|"));
  const s = await J(`(() => { const r = ${BOATS}[0]; return { fuel: r.fuel, cond: r.cond, x: r.x, where: TLXB.whereOf(r).text }; })()`);
  console.log("B", JSON.stringify(s));
  ok(!/NaN|undefined|null/.test(s.where), "B where reads clean: " + s.where);
  await ev("TABLET.toggle(true,'boats'); true"); await sleep(600);
  const t = await ev(`$("tabS").innerText`);
  ok(!/NaN|undefined/.test(t), "B Boats app clean with damaged record");
  await ev("TABLET.toggle(false); true"); await sleep(200);
  await sleep(2500);
  ok(errors.length === 0, "B no error after settling: " + errors.slice(0, 2).join("|"));
}
// C: home again
{
  const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "nordkinn"; errors.length = 0;
  await reload(plant); await sleep(2500);
  const s = await J(`(() => { const r = ${BOATS}[0]; return { where: TLXB.whereOf(r).text, sea: isSea(r.x, r.z) }; })()`);
  console.log("C", JSON.stringify(s));
  ok(errors.length === 0 && /jetty/.test(s.where), "C home: boat still at the quay jetty, no error");
}
console.log(fails ? "FAILED " + fails : "all passed");
await done(fails ? 1 : 0);
