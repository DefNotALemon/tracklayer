// Beta break test for 16.2b2a (the truck you drive aboard crosses with you). Tries what x16_carry does not:
// (A) a lorry (tractor) at home, plain crossing + the rig-on-hitch refusal; (B) a pickup with a bogged record and
// condition 3 crossing; (C) round trip out and straight back: counts/uids stable, nothing duplicated, truck at the wheel;
// (D) a reload on the new page right after arrival.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const CALM = `(() => { TUT.stage = 99; crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
async function arrive(ms = 120000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) return true;
  }
  return false;
}
const SEEN0=0;
const SEEN = `({ rg: RG.id, land: TLXV.state().land, n: TLXV.state().owned.length, uids: TLXV.state().owned.map(r => r.uid + ":" + r.id), cur: TLXV.state().cur, veh: !!VEH.cur,
  far: TLXV.far().length, fin: [P.x, P.y, P.z].every(isFinite), wet: isWater(P.x, P.z) || isSea(P.x, P.z), carry: TLXV.state().carry === undefined ? null : TLXV.state().carry })`;
await boot(); await ev("tutSkip(); true"); await sleep(1500); await ev(CALM); await ev("FOOT.on = false; true"); await sleep(400);

const made = await J(`(() => { GS.cash = 150000; GS.delivered = 30; GS.lic = GS.lic || {}; GS.lic.freight = true; TLX.setOn("police", false); TLX.setOn("traffic", false);
  TLXV.buy("pickup"); TLXV.buy("tractor"); const s = TLXV.state(); const p = s.owned.find(r => r.id === "pickup"), l = s.owned.find(r => r.id === "tractor");
  save(); return { p: p && p.uid, l: l && l.uid, n: s.owned.length }; })()`);
console.log("made", JSON.stringify(made));
ok(made.p && made.l, "setup: pickup and lorry bought");

// A: lorry
const a = await J(`(() => { const o = {}; FOOT.on = false; TLXV.swapTo("${made.l}"); o.cur = TLXV.state().cur; o.why = travelWhy("proving"); return o; })()`);
console.log("A", JSON.stringify(a));
ok(a.cur === made.l && a.why === "", "A lorry at the wheel: crossing allowed, no refusal (" + a.why + ")");

// B: pickup, bogged, cond 3
const b = await J(`(() => { const s = TLXV.state(), r = s.owned.find(r => r.uid === "${made.p}"); TLXV.swapTo(null); r.cond = 3; r.fuel = 1; r.bog = { d: 0.5 }; 
  TLXV.swapTo(r.uid); const o = { cur: s.cur, why: travelWhy("proving"), bog: r.bog }; return o; })()`);
console.log("B", JSON.stringify(b));
await raw("window.__old = true; true");
const go = await J(`(() => { let e = null, did = null; try { did = travel("proving"); } catch (x) { e = String(x); } return { did, e, lock: SLOT.lock, card: $("blackMsg").textContent }; })()`);
console.log("B go", JSON.stringify(go));
ok(!go.e, "B travel() bogged, cond 3, 1 L throws nothing");
if (go.did) {
  ok(await arrive(), "B next page reaches play");
  await sleep(3500); await ev(CALM); await sleep(800);
  const c = await J(SEEN); console.log("B arrived", JSON.stringify(c));
  const r = await J(`(() => { const s = TLXV.state(), r = s.owned.find(r => r.uid === "${made.p}"); return r ? { bog: r.bog || null, cond: r.cond, fuel: r.fuel, out: r.out || null } : null; })()`);
  console.log("B rec", JSON.stringify(r));
  ok(c.rg === "proving" && c.fin && !c.wet && c.cur === made.p && c.veh, "B arrived at the wheel on dry ground, finite");
  ok(r && !r.bog && r.cond === 3, "B no longer bogged at arrival (bog=" + JSON.stringify(r && r.bog) + "), cond kept " + (r && r.cond));
  ok(errors.length === 0, "B no page error " + errors.slice(0, 2).join("|"));

  // C: straight back
  await raw("window.__old = true; true");
  const back = await J(`(() => { let did = null, e = null; try { did = travel("nordkinn"); } catch (x) { e = String(x); } return { did, e, why: "" , card: $("blackMsg").textContent }; })()`);
  console.log("C", JSON.stringify(back));
  ok(back.did && !back.e, "C travel back at the wheel works: " + back.card);
  if (back.did) {
    ok(await arrive(), "C home page reaches play");
    await sleep(3500); await ev(CALM); await sleep(800);
    const h = await J(SEEN); console.log("C home", JSON.stringify(h));
    ok(h.rg === "nordkinn" && h.cur === made.p && h.veh && h.fin && !h.wet, "C home, at the same pickup's wheel");
    ok(h.n === made.n && new Set(h.uids).size === h.uids.length && h.carry === null, "C owned count stable (" + h.n + "/" + made.n + "), uids unique, no note left: " + h.uids.join(","));
    // D: reload
    errors.length = 0; await ev("save(); true"); await sleep(300); await reload(); await ev(CALM); await sleep(1500);
    const d = await J(SEEN); console.log("D", JSON.stringify(d));
    ok(d.n === made.n && d.cur === made.p && errors.length === 0, "D reload after arrival: same set, same truck, no error");
  }
} else ok(false, "B travel refused for a bogged pickup: " + go.card + " / why=" + b.why);
console.log("fails", fails);
done(fails);
