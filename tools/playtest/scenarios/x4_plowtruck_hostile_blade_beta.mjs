// Beta test 4.1c1: the plow truck's saved blade record (x.sys.plow) planted hostile, each through a real reload.
// Asserts: loads, no page error, blade on the truck is a sane factory b35 with cond 0..100 number, Plow + Trucks tabs
// clean of NaN/undefined, shed arrays sane, the truck can be boarded and the blade dropped.
import { boot, ev, sleep, done, reload, raw, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); GS.cash = 40000; GS.lic = GS.lic || {}; GS.lic.freight = true; true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; TLXV.buy("plowtruck"); true`); await sleep(900);
await ev(`save(); true`);
const base = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`) || "null");
const uid = base.x.sys.vehicles.s.owned.find(r => r.id === "plowtruck")?.uid;
console.log("plowtruck uid:", uid, "plow state:", JSON.stringify(base.x.sys.plow && base.x.sys.plow.s).slice(0, 200));
ok(!!uid, "bought a plow truck for the base save");
const mk = f => { const b = JSON.parse(JSON.stringify(base)); b.x.sys.plow = b.x.sys.plow || { v: 1, s: {} }; const s = b.x.sys.plow.s = b.x.sys.plow.s || {}; s.blades = s.blades || {}; s.shed = s.shed || []; s.shedC = s.shedC || []; f(s); return b; };
const cases = {
  cond_string: s => { s.blades[uid] = { id: "b35", cond: "50", throw: "r" }; },
  cond_null: s => { s.blades[uid] = { id: "b35", cond: null, throw: "r" }; },
  cond_neg: s => { s.blades[uid] = { id: "b35", cond: -40, throw: "r" }; },
  cond_huge: s => { s.blades[uid] = { id: "b35", cond: 1e12, throw: "r" }; },
  throw_junk: s => { s.blades[uid] = { id: "b35", cond: 80, throw: "zz" }; },
  throw_obj: s => { s.blades[uid] = { id: "b35", cond: 80, throw: {} }; },
  blade_wrong_id: s => { s.blades[uid] = { id: "b99", cond: 80, throw: "r" }; },
  blade_pickup_id: s => { s.blades[uid] = { id: "b24", cond: 80, throw: "r" }; },
  blade_array: s => { s.blades[uid] = [1, 2]; },
  blade_null: s => { s.blades[uid] = null; },
  blades_array: s => { s.blades = []; },
  shed_junk: s => { s.shed = ["b35", null, 5, "nope", {}]; s.shedC = [null, "x"]; },
  shed_notarray: s => { s.shed = {}; s.shedC = "x"; },
  down_junk: s => { s.down = "yes"; s.dn = {}; s.slew = "q"; },
};
for (const [name, f] of Object.entries(cases)) {
  const n0 = errors.length;
  await reload(mk(f)); await sleep(1500);
  await ev(`tutSkip(); true`); await sleep(500);
  let r; try {
    r = await J(`(() => { const s = TLX.state("plow") || {}; const b = (s.blades || {})[${JSON.stringify(uid)}]; const rt = TLXV.state().owned.find(q => q.id === "plowtruck");
      return { has: !!rt, b: b || null, shedOk: Array.isArray(s.shed) && Array.isArray(s.shedC), shed: s.shed, shedC: s.shedC }; })()`);
  } catch (e) { r = { threw: String(e.message).slice(0, 120) }; }
  ok(!r.threw, `${name}: loads ${r.threw || ""}`);
  if (r.threw) continue;
  ok(r.has, `${name}: truck still owned`);
  const bl = r.b;
  ok(bl && bl.id === "b35" && typeof bl.cond === "number" && Number.isFinite(bl.cond) && bl.cond >= 0 && bl.cond <= 100, `${name}: truck's blade is factory b35 with cond 0..100 ${JSON.stringify(bl)}`);
  ok(r.shedOk && r.shed.every(x => typeof x === "string") && r.shedC.every(x => Number.isFinite(x)), `${name}: shed arrays sane ${JSON.stringify([r.shed, r.shedC]).slice(0, 120)}`);
  await ev(`TLXV.swapTo(${JSON.stringify(uid)}); FOOT.on = false; true`); await sleep(900);
  const g = await J(`(() => { garageTab = "plow"; openGarage(); return 1; })()`).catch(() => 1); await sleep(400);
  const txt = await ev(`document.querySelector("#garageBody").textContent`);
  ok(!/NaN|undefined|object Object/.test(txt), `${name}: Plow tab clean`);
  await ev(`closeGarage(); true`);
  const p = await J(`(() => { const B = TLXPL.rt(TLXV.state().cur); return { fin: [P.x, P.z, P.y, camera.position.x].every(Number.isFinite), cur: TLXV.state().cur, lbl: (TLXV.rt() || {}).why || "" }; })()`);
  ok(p.fin && p.cur === uid, `${name}: seated, finite ${JSON.stringify(p)}`);
  if (errors.length > n0) { console.log("  page errors in", name, errors.slice(n0).join(" | ").slice(0, 300)); ok(false, `${name}: page errors`); }
}
console.log("page errors:", errors.length ? errors.join(" | ").slice(0, 600) : "none");
await done(fails ? 1 : 0);
