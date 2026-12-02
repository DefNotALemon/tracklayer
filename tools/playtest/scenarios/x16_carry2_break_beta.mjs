// Beta break test for 16.2b2b2b (a rig left off the sled is in one land only). Tries what x16_carry2 does not:
// A a groomer drag (not a trailer) left on its jack at home, crossed out; abroad the garage refuses the same drag
//   (it is a crossing away), fits the trailer instead (the groomer record goes back to the shed), and the trailer
//   comes home behind the sled
// B round trip twice with nothing standing: no stale record, no duplicate, hitch stable
// C a reload at home right after a return
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const CALM = `(() => { TUT.stage = 99; crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
const said = async () => { const a = await J("window.__tsaw.concat((TOASTQ || []).map(t => t.msg))"); await ev("window.__tsaw.length = 0; true"); return a; };
const RIG = `(() => { const s = TLXV.state(), f = TLXV.rigFar(); return { rg: RG.id, hitch: GS.own.parts.hitch, on: TLXV.rigOn(), tow: TOW.kind, bays: ST.bays,
  far: f ? { id: f.id, kind: f.r.kind, left: f.r.left || 0 } : null, why: TLXV.rigFarWhy("groomer"), whyT: TLXV.rigFarWhy("trailer"),
  fin: [P.x, P.y, P.z].every(isFinite), n: s.owned.length }; })()`;
async function arrive(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) { await ev(REC); return true; }
  }
  return false;
}
async function cross(to) {
  await sleep(500); await raw("window.__old = true; true");
  const r = await J(`(() => { const did = travel("${to}"); return { did, card: $("blackMsg").textContent }; })()`);
  r.in = r.did ? await arrive() : false;
  if (r.in) { await sleep(3500); await ev(CALM); await sleep(1200); }
  return r;
}
await boot(); await ev("tutSkip(); true"); await sleep(1500); await ev(CALM); await ev("FOOT.on = false; true"); await ev(REC); await sleep(400);

// A
await ev(`(() => { GS.cash = 90000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false); modFit("hitch", "groomer", true); return true; })()`);
await sleep(1500);
await ev(`(() => { const t = TLXV.tongueTip(); FOOT.on = true; FOOT.x = t[0] + 0.4; FOOT.z = t[1]; const f = TLXV.rigFoot(); if (f && f.act) f.act(); FOOT.on = false; save(); return true; })()`);
await sleep(800);
const a0 = await J(RIG); console.log("A0", JSON.stringify(a0));
ok(a0.on === null && a0.tow === "groomer", "A groomer stands on its jack at home");
const o = await cross("proving");
console.log("A card", o.card);
ok(o.did && o.in && /groomer|drag/i.test(o.card) && /stays/.test(o.card), "A card names the drag as staying");
{
  const a = await J(RIG), t = await said(); console.log("A abroad", JSON.stringify(a), JSON.stringify(t.filter(x => /drag|groomer/i.test(x))));
  ok(a.hitch === "none" && a.tow == null && a.bays === 0 && a.far && a.far.kind === "groomer" && a.far.left === 1, "A abroad: nothing behind the sled, home's drag marked left");
  ok(/groomer|drag/i.test(a.why) && /crossing away|Nordkinn/.test(a.why), "A abroad: rigFarWhy(groomer) says where it is: " + a.why);
  ok(a.whyT === "", "A abroad: trailer not blocked by the groomer's record: " + JSON.stringify(a.whyT));
  const r = await J(`(() => { fitPart("hitch", "groomer"); const g = GS.own.parts.hitch; fitPart("hitch", "trailer"); return { g, t: GS.own.parts.hitch, owned: !!GS.own.partsOwned["hitch:trailer"] }; })()`);
  console.log("A fit", JSON.stringify(r));
  ok(r.g === "none", "A abroad: the same groomer refused at the garage (hitch " + r.g + ")");
  await ev(`(() => { GS.own.partsOwned["hitch:trailer"] = true; fitPart("hitch", "trailer"); return true; })()`); await sleep(800);
  const b = await J(RIG); console.log("A trailer fit", JSON.stringify(b), JSON.stringify(await said()));
  ok(b.hitch === "trailer" && b.far == null, "A abroad: a trailer fitted, the groomer's record at home gone (far " + JSON.stringify(b.far) + ")");
}
errors.length = 0;
const h = await cross("nordkinn");
ok(h.did && h.in, "A home: crossing with the trailer on the sled");
{
  const a = await J(RIG); console.log("A home", JSON.stringify(a));
  ok(a.hitch === "trailer" && a.far == null && a.fin && errors.length === 0, "A home: trailer behind the sled, no far record, no page error" + (errors.length ? ": " + errors[0] : ""));
  ok(a.tow === "trailer" || a.on === "sled", "A home: rig live (tow " + a.tow + ", on " + a.on + ")");
}
// B
for (let i = 0; i < 2; i++) {
  const x = await cross("proving"), y = await cross("nordkinn");
  const a = await J(RIG);
  ok(x.did && y.did && a.hitch === "trailer" && a.far == null && a.bays > 0 && a.fin && errors.length === 0, "B round trip " + (i + 1) + ": trailer stays on the sled (hitch " + a.hitch + ", bays " + a.bays + ", far " + JSON.stringify(a.far) + ")");
}
// C
errors.length = 0;
await ev("save(); true"); await reload(); await ev(CALM); await sleep(1500);
{ const a = await J(RIG); ok(a.rg === "nordkinn" && a.hitch === "trailer" && a.far == null && errors.length === 0, "C reload at home: " + JSON.stringify(a)); }
console.log(fails ? "FAILED " + fails : "all passed");
await done(fails ? 1 : 0);
