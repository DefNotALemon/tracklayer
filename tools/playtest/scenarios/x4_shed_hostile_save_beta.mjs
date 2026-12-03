// Beta (4.1b3a shed x damaged save): a planted save whose plow shed / shedC / blades records are junk must load
// with no page error, numeric edges in 0..100, no NaN in the garage's Plow tab, and still let a blade be fitted.
// Rerun: tools/playtest/run.sh tools/playtest/scenarios/x4_shed_hostile_save_beta.mjs
import { reload, boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 90000; true`); await sleep(500);
await ev(`TLXV.buy("pickup"); true`); await sleep(400);
await ev(`save(); true`); await sleep(300);
const base = await J(`JSON.parse(localStorage.getItem("tracklayer.save.v2"))`);
const uid = await ev(`TLXV.state().owned[0].uid`);
const cases = {
  A_strings: { shed: ["b23", "b23", "nope"], shedC: ["x", null, 5000], blades: {} },
  B_shed_not_array: { shed: "b23", shedC: { 0: 5 }, blades: {} },
  C_short_shedC: { shed: ["b23", "b23", "b23"], shedC: [10], blades: {} },
  D_blade_unknown_id: { shed: [], shedC: [], blades: { [uid]: { id: "zzz", cond: "50", throw: "left" } } },
  E_blade_null: { shed: [], shedC: [], blades: { [uid]: null } },
  F_neg_inf: { shed: ["b23", "b23"], shedC: [-9, "Infinity"], blades: { [uid]: { id: "b23", cond: -1e9, throw: 99 } } },
};
for (const [name, p] of Object.entries(cases)) {
  console.log("--- " + name);
  try {
    const sv = JSON.parse(JSON.stringify(base)); sv.x = sv.x || {}; sv.x.sys = sv.x.sys || {};
    console.log('plow keys', Object.keys((sv.x.sys.plow||{}).s||{}).length); const o = sv.x.sys.plow || { v: 45, s: {} }; o.s = Object.assign({}, o.s || {}, p); sv.x.sys.plow = o;
    await ev(`SLOT.lock = true; true`).catch(() => {});
    await reload(sv); await sleep(900);
    const r = await J(`(() => { try { const s = TLX.state("plow"); const u = TLXV.state().owned[0] && TLXV.state().owned[0].uid;
      return { shed: s.shed, shedC: s.shedC, arr: Array.isArray(s.shed) && Array.isArray(s.shedC), blade: s.blades[u] || null, cond: u != null ? TLXPL.condOf(u) : null, mc: u != null ? TLXPL.mendCost(u) : null }; } catch (e) { return { err: String(e) }; } })()`);
    console.log(JSON.stringify(r));
    ok(!r.err && r.arr, name + ": state arrays after load");
    ok(r.shedC && r.shed && r.shedC.length === r.shed.length && r.shedC.every(c => Number.isFinite(c) && c >= 0 && c <= 100), name + ": shedC numeric, in range, same length");
    ok(r.cond === null || (Number.isFinite(r.cond) && r.cond >= 0 && r.cond <= 100 && Number.isFinite(r.mc)), name + ": condOf/mendCost finite");
    // open garage plow tab, read text for NaN / undefined
    const t = await J(`(() => { try { const g = garageSite; TLXV.swapTo(${JSON.stringify(uid)}); P.x = g.x + 2; P.z = g.z + 2; openGarage && openGarage(); return "opened"; } catch (e) { return String(e); } })()`);
    await sleep(500);
    const txt = await J(`document.body.innerText.match(/NaN|undefined|Infinity|\\[object/g) || []`);
    ok(txt.length === 0, name + ": no NaN/undefined text on page " + JSON.stringify(txt) + " " + t);
    const fit = await ev(`(() => { try { return TLXPL.fit(${JSON.stringify(uid)}, "b23"); } catch (e) { return "ERR " + e; } })()`);
    ok(!String(fit).startsWith("ERR"), name + ": fit does not throw (" + fit + ")");
    await ev(`(() => { try { closeGarage(); } catch (e) {} return true; })()`);
  } catch (e) { ok(false, name + " threw " + String(e.message).slice(0, 200)); }
}
console.log("fails " + fails);
await done(fails ? 1 : 0);
