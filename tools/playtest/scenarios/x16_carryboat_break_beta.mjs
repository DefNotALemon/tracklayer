// Beta break test for 16.2b2b1 (the boat you steer aboard crosses with you). Tries what x16_carryboat does not:
// (A) on foot beside a skiff: the crossing leaves her at home; (B) second skiff of two, empty tank + 0% hull crosses
// out and straight back: counts/uids stable, her record kept, the first skiff untouched; (C) a plain reload on the
// way home; no page error anywhere.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const CALM = `(() => { TUT.stage = 99; crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
async function arrive(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) return true;
  }
  return false;
}
const SEEN = `({ rg: RG.id, land: TLXV.state().land, n: TLXV.state().owned.length, recs: TLXV.state().owned.map(r => ({ u: r.uid, id: r.id, f: r.fuel, c: r.cond })), cur: TLXV.state().cur, veh: !!VEH.cur,
  far: TLXV.far().map(f => (f.r ? f.r.uid : "haul") + "@" + f.land), fin: [P.x, P.y, P.z].every(isFinite), sea: isSea(P.x, P.z), carry: TLXV.state().carry === undefined ? null : TLXV.state().carry })`;
await boot(); await ev("tutSkip(); true"); await sleep(1500); await ev(CALM); await ev("FOOT.on = false; true"); await sleep(400);
const made = await J(`(() => { GS.cash = 90000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false); TLX.setOn("stormwear", false);
  TLXB.buy(); TLXB.buy(); const bs = TLXV.state().owned.filter(r => r.id === TLXB.ROW.id);
  bs[0].fuel = 20; bs[0].cond = 77; bs[1].fuel = 0; bs[1].cond = 0; save(); return { a: bs[0].uid, b: bs[1].uid }; })()`);
console.log("made", JSON.stringify(made));
ok(made.a && made.b, "setup: two skiffs");

// A: on foot beside skiff a
const a = await J(`(() => { TLXV.swapTo("${made.a}"); const r = TLXV.state().owned.find(r => r.uid === "${made.a}"); TLXV.swapTo(null); FOOT.on = true; P.x = r.x + 2; P.z = r.z; return { cur: TLXV.state().cur, why: travelWhy("proving") }; })()`);
console.log("A", JSON.stringify(a));
ok(typeof a.why === "string", "A on foot beside a skiff: travelWhy answers (" + a.why + ")");
// B: second skiff, 0 fuel 0 cond
const b = await J(`(() => { FOOT.on = false; TLXV.swapTo("${made.b}"); return { cur: TLXV.state().cur, why: travelWhy("proving") }; })()`);
console.log("B", JSON.stringify(b));
ok(b.cur === made.b && b.why === "", "B at the empty, 0% skiff's tiller the crossing is allowed (" + b.why + ")");
await raw("window.__old = true; true");
const go = await J(`(() => { let e = null, did = null; try { did = travel("proving"); } catch (x) { e = String(x); } return { did, e, card: $("blackMsg").textContent }; })()`);
console.log("B go", JSON.stringify(go));
ok(go.did && !go.e, "B travel() goes, throws nothing");
if (go.did) {
  ok(await arrive(), "B proving ground reached");
  await sleep(3500); await ev(CALM); await sleep(800);
  const c = await J(SEEN); console.log("B there", JSON.stringify(c));
  ok(c.rg === "proving" && c.cur === made.b && c.veh && c.fin && c.sea, "B at her tiller afloat, finite");
  const rr = c.recs.find(r => r.u === made.b);
  ok(c.n === 1 && rr && rr.f === 0 && rr.c === 0, "B she kept 0 L and 0% hull: " + JSON.stringify(rr));
  ok(c.far.length === 1 && /@nordkinn/.test(c.far[0]), "B skiff a stayed home: " + c.far.join(","));
  ok(errors.length === 0, "B no page error " + errors.slice(0, 2).join("|"));
  await raw("window.__old = true; true");
  const back = await J(`(() => { let e = null, did = null; try { did = travel("nordkinn"); } catch (x) { e = String(x); } return { did, e, card: $("blackMsg").textContent }; })()`);
  ok(back.did && !back.e, "C the way back goes: " + back.card);
  if (back.did) {
    ok(await arrive(), "C home reached");
    await sleep(3500); await ev(CALM); await sleep(800);
    const h = await J(SEEN); console.log("C home", JSON.stringify(h));
    ok(h.rg === "nordkinn" && h.cur === made.b && h.veh && h.sea && h.fin, "C home at her tiller afloat");
    ok(h.n === 2 && new Set(h.recs.map(r => r.u)).size === 2 && h.carry === null, "C two skiffs, unique uids, no note left");
    const ra = h.recs.find(r => r.u === made.a);
    ok(ra && ra.f === 20 && ra.c === 77, "C skiff a untouched: " + JSON.stringify(ra));
    errors.length = 0; await ev("save(); true"); await sleep(300); await reload(); await ev(CALM); await sleep(1500);
    const d = await J(SEEN); console.log("D", JSON.stringify(d));
    ok(d.n === 2 && d.cur === made.b && d.sea && errors.length === 0, "D reload: same set, still afloat at the same skiff");
  }
}
console.log("fails", fails);
await done(fails ? 1 : 0);
