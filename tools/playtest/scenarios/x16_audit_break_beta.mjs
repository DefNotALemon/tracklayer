// Beta break for 16.1b2b3a (site-id audit, v316): tutorial stages 1,2,4 carried abroad (runtime plays plain, save keeps the stage),
// natural clock with rescue duty on, Teleport rows abroad with no marker / a far marker.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_audit_break_beta.mjs
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev("tutSkip(); TUT.stage = 99; GS.cash = 9000; GS.apps.rescue = 1; GS.signed.rescue = true; GS.lic.rescue = true; sarSetDuty(true); save(); true"); await sleep(800);
const home = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
for (const stage of [1, 2, 4]) {
  const t = JSON.parse(JSON.stringify(home)); t.x = t.x || {}; t.x.region = "proving"; t.tut = stage; t.tutA = "mehamn"; t.tutB = "gamvik";
  await reload(t); await sleep(2500); errors.length = 0;
  const r = await J(`({ fin: [P.x,P.z,P.y,FOOT.x,FOOT.z,camera.position.x,camera.position.y].every(Number.isFinite), d: Math.round(Math.hypot(P.x-depot.x,P.z-depot.z)), card: !$("tut").hidden, claims: GS.claims.filter(j=>j.tut).length, hid: tutHidden() })`);
  ok(r.fin && r.d < 60 && !r.card && r.claims === 0 && !r.hid, `stage ${stage} abroad: finite, at landing, no card/parcel/hidden sled`);
  for (let i = 0; i < 6; i++) { await ev("GS.warmth = 100; CRASH.cool = 1; GS.hour += 1.5; true"); await sleep(500); }
  const q = await J(`({ ping: !!SAR.ping, claims: GS.claims.filter(j=>j.tut).length })`);
  await ev("save(); true"); await sleep(200);
  const s = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
  ok(!q.ping && q.claims === 0, `stage ${stage}: 9 h pass, no call-out, no parcel`);
  ok(s.tut === stage, `stage ${stage}: save still carries stage (${s.tut})`);
  ok(errors.length === 0, "no page errors " + JSON.stringify(errors.slice(0, 2)).slice(0, 200));
}
const rows = await J(`modFlat().filter(r => /Teleport/.test(r.path || "")).map(r => r.label)`);
console.log("teleport rows", JSON.stringify(rows));
for (const lab of rows) {
  await ev(`(() => { GS.dead = false; crashCancel(); P.x = depot.x + 40; P.z = depot.z; window.__e = null; try { modFlat().find(r => r.label === ${JSON.stringify(lab)} && /Teleport/.test(r.path||"")).go(); } catch (e) { window.__e = String(e); } return true; })()`);
  await sleep(700);
  const r = await J(`({ fin: [P.x,P.z,P.y,FOOT.x,FOOT.z,camera.position.x].every(Number.isFinite), d: Math.round(Math.hypot(P.x-depot.x,P.z-depot.z)), e: window.__e })`);
  console.log("tp", lab, JSON.stringify(r));
  ok(r.fin && !r.e, `Teleport "${lab}": finite, no throw`);
}
ok(errors.length === 0, "no page errors at end " + JSON.stringify(errors.slice(0, 2)).slice(0, 200));
console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
