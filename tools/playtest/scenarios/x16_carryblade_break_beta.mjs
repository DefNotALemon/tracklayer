// Beta break test for 16.2b2b2a (a bladed truck crosses with you). Tries what x16_carryblade does not:
// (A) blade LOWERED and nearly worn out (cond 1) at departure; (B) reload in the other land right after arrival
// (blade must stay on the truck, lifted, record kept); (C) cross again straight back after the reload;
// (D) the Plow option switched off before crossing; (E) a plow truck (own blade) if it can be bought.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const CALM = `(() => { TUT.stage = 99; crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; TLX.monday = () => { }; if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } return true; })()`;
async function arrive(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) return true;
  }
  return false;
}
const BLADE = uid => `(() => { const pl = TLX.state("plow"), b = pl.blades[${JSON.stringify(uid)}] || null, R = TLXV.runtimeOf(${JSON.stringify(uid)}), B = TLXPL.rtb(${JSON.stringify(uid)});
  return { b, shed: pl.shed.slice(), on: !!(B && B.grp && R && B.grp.parent === R.grp), lift: B && B.B ? +B.B.position.y.toFixed(3) : null, down: !!(B && B.down), cur: TLXV.state().cur, rg: RG.id, n: TLXV.state().owned.length, fin: [P.x, P.y, P.z].every(isFinite) }; })()`;
await boot(); await ev("tutSkip(); true"); await sleep(1500); await ev(CALM); await ev("FOOT.on = false; true"); await sleep(400);
const made = await J(`(() => { GS.cash = 150000; GS.delivered = 60; TLX.setOn("police", false); TLX.setOn("traffic", false); TLXV.buy("pickup");
  const r = TLXV.state().owned.find(r => r.id === "pickup"), pl = TLX.state("plow"); pl.blades[r.uid] = { id: "b23", cond: 1, throw: "r" }; r.fuel = 20;
  TLXV.swapTo(r.uid); const B = TLXPL.rtb(r.uid); if (B) { B.down = true; } save(); return { uid: r.uid, why: travelWhy("proving"), down: !!(B && B.down) }; })()`);
console.log("made", JSON.stringify(made));
ok(made.uid && made.why === "", "A lowered, cond-1 blade: crossing allowed (" + made.why + ")");
await raw("window.__old = true; true");
const go = await J(`(() => { let e = null, did = null; try { did = travel("proving"); } catch (x) { e = String(x); } return { did, e, card: $("blackMsg").textContent }; })()`);
console.log("go", JSON.stringify(go));
ok(go.did && !go.e, "A travel ok");
if (go.did) {
  ok(await arrive(), "A arrived"); await sleep(3500); await ev(CALM); await sleep(800);
  const a = await J(BLADE(made.uid)); console.log("A arrived", JSON.stringify(a));
  ok(a.rg === "proving" && a.on && !a.down && a.b && a.b.cond === 1 && a.b.throw === "r" && a.cur === made.uid && a.fin, "A blade on truck, lifted, record kept (cond 1, throw r)");
  ok(a.shed.length === 0, "A nothing went to the shed");
  // B: reload
  errors.length = 0; await ev("save(); true"); await sleep(300); await reload(); await ev(CALM); await sleep(1500);
  const b = await J(BLADE(made.uid)); console.log("B reload", JSON.stringify(b));
  ok(b.b && b.b.cond === 1 && b.on && b.n === 1 && errors.length === 0, "B reload abroad: blade still on, record kept, no error " + errors.slice(0, 2).join("|"));
  // D: plow option off, C: back
  const d = await J(`(() => { try { TLX.setOn("plow", false); } catch (e) { return { e: String(e) }; } return { why: travelWhy("nordkinn"), on: TLX.on("plow") }; })()`);
  console.log("D", JSON.stringify(d));
  await raw("window.__old = true; true");
  const back = await J(`(() => { let e = null, did = null; try { did = travel("nordkinn"); } catch (x) { e = String(x); } return { did, e, card: $("blackMsg").textContent }; })()`);
  console.log("C", JSON.stringify(back));
  ok(back.did && !back.e, "C straight back with plow option off");
  if (back.did) {
    ok(await arrive(), "C home"); await sleep(3500); await ev(CALM); await sleep(800);
    await ev(`TLX.setOn("plow", true); true`); await sleep(500);
    const c = await J(BLADE(made.uid)); console.log("C home", JSON.stringify(c));
    ok(c.rg === "nordkinn" && c.b && c.b.cond === 1 && c.b.throw === "r" && c.cur === made.uid && c.n === 1 && c.shed.length === 0, "C home: same truck, blade record cond 1/throw r, shed empty");
    ok(c.on, "C blade model on truck at home");
    ok(errors.length === 0, "C no page errors " + errors.slice(0, 2).join("|"));
  }
}
// E: plow truck
const e = await J(`(() => { try { const before = TLXV.state().owned.length; TLXV.buy("plowtruck"); const r = TLXV.state().owned.find(r => r.id === "plowtruck"); if (!r) return { none: true };
  TLXV.swapTo(r.uid); return { why: travelWhy("proving"), uid: r.uid }; } catch (x) { return { e: String(x) }; } })()`);
console.log("E", JSON.stringify(e));
ok(!e.e, "E plow truck: no throw (" + (e.e || e.why || "none") + ")");
console.log("fails", fails);
done(fails);
