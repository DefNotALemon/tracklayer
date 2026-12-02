// Beta break test for 16.2c crossLeave: odd things in hand (damaged claims/load/SAR/rescue/tour) read through
// TLX.travelLeaves() and then a real crossing with a damaged hand. Prints one line per state; exit 1 on a throw or NaN.
import { boot, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
await boot();
await sleep(1500);
await ev(`(() => { tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.cash = 5000; TLX.setOn("police", false); TLX.setOn("traffic", false); })()`);
await sleep(800);
const T = async (name, setup, undo) => {
  const r = await ev(`(() => { try { ${setup}; const l = TLX.travelLeaves(); const out = JSON.stringify(l); return out; } catch (e) { return "THROW " + e; } finally { try { ${undo || ""} } catch (e) {} } })()`);
  const info = /^(claims is|SAR\.cur)/.test(name); const bad = !info && /THROW|NaN|undefined|null/.test(String(r).replace(/"rep":0/g, ""));
  console.log((info ? "info " : bad ? "FAIL " : "ok   ") + name + " -> " + String(r).slice(0, 230));
  if (bad) fails++;
};
const SV = `window.__s = { c: GS.claims, l: GS.load, g: GS.groomJob, t: GS.tour, r: GS.rescueJob, cash: GS.cash };`;
const RS = `GS.claims = window.__s.c; GS.load = window.__s.l; GS.groomJob = window.__s.g; GS.tour = window.__s.t; GS.rescueJob = window.__s.r; GS.cash = window.__s.cash;`;
await ev(`(() => { ${SV} })()`);
await T("claims with null and a number", `GS.claims = [null, 5, {tour:true}, {}]`, RS);
await T("claims entry tour without pax/from", `GS.claims = [{tour:true,pax:null}]`, RS);
await T("load with null, string, no cargo", `GS.load = [null, "x", {}, {priority:true, bond:50}]`, RS);
await T("load with bond Infinity", `GS.load = [{bond:Infinity, cargo:"Parcel"}, {bond:-5}]`, RS);
await T("load job cond NaN, bond 20", `GS.load = [{bond:20, cond:NaN, cargo:"Box"}]`, RS);
await T("tour = true (not object)", `GS.tour = true`, RS);
await T("groomJob = 1 / rescueJob = 'x'", `GS.groomJob = 1; GS.rescueJob = 'x'`, RS);
await T("claims is null", `GS.claims = null`, RS);
await T("claims is a string", `GS.claims = "abc"`, RS);
await T("load is an object", `GS.load = {length: 2}`, RS);
await T("SAR.cur no name, rep NaN", `window.__sc = SAR.cur; window.__sr = SAR.rep; SAR.cur = {}; SAR.rep = NaN`, `SAR.cur = window.__sc; SAR.rep = window.__sr`);
await ev(`(() => { ${RS} })()`);
// info rows: states no save can produce (claims are never saved; SAR.rep is sanitised on load)
// a real crossing with a damaged hand
await ev(`(() => { GS.claims = [null, {tour:true}, {cargo:"Odd", bond:"12"}]; GS.load = [{cargo:"Box", bond:"abc"}, null, {cargo:"Crate", bond:30, cond:90}]; GS.tour = true; GS.rescueJob = {}; })()`);
await raw("window.__old = true; true");
const r = await ev(`(() => { try { const did = travel("proving"); return JSON.stringify({ did, cash: GS.cash, fin: Number.isFinite(GS.cash), busy: CROSS.busy, claims: Array.isArray(GS.claims) }); } catch (e) { return "THROW " + e; } })()`);
console.log("crossing with damaged hand ->", r);
ok(!/THROW/.test(r), "no throw at the crossing");
let arrived = false;
for (let t = 0; t < 90000 && !arrived; t += 500) {
  await sleep(500);
  const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(3000).then(() => 0)]);
  if (v) arrived = true;
}
ok(arrived, "the other land is in play");
if (arrived) {
  await sleep(3000);
  const s = await ev(`JSON.stringify({ rg: RG.id, cash: GS.cash, load: GS.load.length, claims: GS.claims.length, tour: !!GS.tour, rj: !!GS.rescueJob })`);
  console.log("arrived", s);
  const o = JSON.parse(s);
  ok(o.rg === "proving" && Number.isFinite(o.cash) && o.load === 0 && o.claims === 0 && !o.tour && !o.rj, "hands empty, cash finite");
}
ok(errors.length === 0, "no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
console.log(fails ? "FAILED " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
