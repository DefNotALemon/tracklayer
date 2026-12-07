// Beta fix 0553 #1 + 0522 #1: Bytteboden never takes money it should not. A second used blade for one pickup is refused
// before the cash moves (it was paid: two blades, one truck), a blade with no truck to carry it is refused, a second
// pickup makes room for a second blade, and an ad whose price is not a sum of money (a damaged save) is taken down
// instead of sold (cash went NaN, or the ad paid you). A sound ad is paid at its ask as before. Exit 1 on a FAIL.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const IT = "blade:b23";
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.hour = 12; GS.storm = 0; WX.at = () => 0; TLX.setOn("traffic", false); GS.load = []; GS.claims = []; GS.delivered = 10; GS.cash = 20000; true`);
await sleep(600);
// far from every seller, so paying never collects on the spot
await ev(`(() => { P.x = depot.x + 40; P.z = depot.z + 40; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vy = P.vz = 0; recenter(P.x, P.z, true); return 1; })()`);
const sites = await J(`mktSites().map(s => ({ id: s.id, d: Math.hypot(s.x - depot.x, s.z - depot.z) })).sort((a, b) => a.d - b.d).filter(s => s.d > 300).slice(0, 3).map(s => s.id)`);
const makeL = (site, patch = "") => J(`(() => { let l = null; for (let i = 0; i < 20000 && !l && !window.__tpl; i++) { const q = mktMake(CAL.abs()); if (q && q.cat === "veh" && q.item === "${IT}") l = q; }
  if (l) window.__tpl = JSON.stringify(l); else if (window.__tpl) l = JSON.parse(window.__tpl);   /* the pool lists one at a time: later ads are copies of the first */
  if (!l) return null; window.__lid = (window.__lid || 0) + 1; l.id = 880000 + window.__lid; l.site = "${site}"; l.lemon = false; l.adv = 0.7; l.real = 0.7; l.life = 200; l.mute = false; l.deal = null; ${patch}; GS.mkt.list.push(l); return { id: l.id, ask: l.ask, seller: l.seller }; })()`);
const pay = id => J(`(() => { const l = GS.mkt.list.find(q => q.id === ${id}); if (!l) return { gone: true }; const c0 = GS.cash, h0 = GS.mkt.held.length; let w = "", err = "";
  try { w = mktPayWhy(l); mktPay(l); } catch (e) { err = String(e); }
  return { w, err, dc: c0 - GS.cash, dh: GS.mkt.held.length - h0, fin: Number.isFinite(GS.cash), listed: GS.mkt.list.includes(l) }; })()`);

console.log("--- 1 no truck that carries it");
await ev(`GS.mkt.list = GS.mkt.list.filter(l => l.cat !== "veh"); GS.mkt.held.length = 0; true`);
await ev(`TLXV.buy("pickup"); true`); await sleep(300);
const L0 = await makeL(sites[0]);                                       // the ad is made while a pickup is owned...
ok(!!L0, "a used blade ad can be made with a pickup owned");
const keep = await J(`(() => { const s = TLX.state("vehicles"); const o = s.owned.slice(); s.owned = []; window.__own = o; return o.length; })()`);   // ...and the pickup goes
{ const r = await pay(L0.id); console.log("  ", JSON.stringify(r));
  ok(!r.err && r.w.length > 0 && r.dc === 0 && r.dh === 0, "no truck it fits: refused, no cash moves (" + r.w + ")");
  ok(/pickup|Fjellvogn/i.test(r.w), "the line names the truck it needs"); }
await ev(`TLX.state("vehicles").owned = window.__own; true`);
ok(keep === 1, "one pickup back");

console.log("--- 2 two ads, one pickup");
const L2 = await makeL(sites[1]);
{ const a = await pay(L0.id); console.log("  ", JSON.stringify(a));
  ok(!a.err && a.w === "" && a.dc === L0.ask && a.dh === 1, `the first is paid at its ask (${a.dc} vs ${L0.ask})`);
  const vis = await ev(`GS.mkt.list.some(l => l.id === ${L2.id} && mktVisible(l))`);
  console.log("   second ad still on the board:", vis);
  const b = await pay(L2.id); console.log("  ", JSON.stringify(b));
  ok(!b.err && b.dc === 0 && b.dh === 0 && b.fin, "the second is refused, no cash moves");
  ok(b.w.includes(L0.seller) && /already paid/.test(b.w), "the line says one is paid for and at whose shed: " + b.w);
  ok(b.listed, "the refused ad is not taken down"); }

console.log("--- 3 a second pickup makes room for a second blade");
await ev(`TLXV.buy("pickup"); true`); await sleep(300);
{ const n = await ev(`TLX.state("vehicles").owned.filter(r => r.id === "pickup").length`);
  const b = await pay(L2.id); console.log("  ", JSON.stringify(b));
  ok(n === 2 && !b.err && b.w === "" && b.dc === L2.ask && b.dh === 1, `two pickups: the second blade is paid (${b.dc} vs ${L2.ask})`);
  const L3 = await makeL(sites[2]); const c = await pay(L3.id); console.log("  ", JSON.stringify(c));
  ok(c.dc === 0 && c.dh === 0 && c.w.length > 0, "a third is refused: " + c.w); }

console.log("--- 4 a blade on the truck counts");
await ev(`(() => { GS.mkt.held.length = 0; GS.mkt.list = GS.mkt.list.filter(l => l.cat !== "veh"); const s = TLX.state("plow"), o = TLX.state("vehicles").owned; s.blades = {}; s.shed = []; s.shedC = [];
  for (const r of o) s.blades[r.uid] = { id: "b23", cond: 80, throw: "r" }; return 1; })()`);
{ const L = await makeL(sites[0]); const r = await pay(L.id); console.log("  ", JSON.stringify(r));
  ok(r.dc === 0 && r.dh === 0 && /every truck/.test(r.w) && !/already paid/.test(r.w), "both pickups bladed: refused with its own line: " + r.w); }
await ev(`(() => { const s = TLX.state("plow"); s.blades = {}; return 1; })()`);

console.log("--- 5 an ad with no price is taken down, never sold");
for (const p of ["l.ask = NaN", "l.ask = -100", "l.ask = 0", "l.ask = 'abc'", "l.ask = null; l.deal = undefined", "l.deal = -40", "l.ask = Infinity"]) {
  await ev(`GS.mkt.held.length = 0; GS.cash = 20000; GS.mkt.list = GS.mkt.list.filter(l => l.cat !== "veh"); true`);
  const L = await makeL(sites[0], p); const r = await pay(L.id);
  ok(!r.err && r.dc === 0 && r.dh === 0 && r.fin && !r.listed, `${p}: nothing paid, nothing held, the ad is gone ` + JSON.stringify(r));
}
// the same guard for a thing that is not a vehicle
{ const r = await J(`(() => { let l = null; for (let i = 0; i < 20000 && !l; i++) { const q = mktMake(CAL.abs()); if (q && q.cat !== "veh") l = q; } if (!l) return null;
    l.ask = NaN; l.deal = null; GS.mkt.list.push(l); const c0 = GS.cash, h0 = GS.mkt.held.length; let err = ""; try { mktPay(l); } catch (e) { err = String(e); }
    return { cat: l.cat, err, dc: c0 - GS.cash, dh: GS.mkt.held.length - h0, fin: Number.isFinite(GS.cash), listed: GS.mkt.list.includes(l) }; })()`);
  console.log("  ", JSON.stringify(r));
  ok(r && !r.err && r.dc === 0 && r.dh === 0 && r.fin && !r.listed, "a " + (r && r.cat) + " ad with a NaN price: the same"); }

console.log("--- 6 a sound ad and a haggled price still sell");
{ await ev(`GS.mkt.held.length = 0; GS.cash = 20000; GS.mkt.list = GS.mkt.list.filter(l => l.cat !== "veh"); true`);
  const L = await makeL(sites[0], "l.deal = l.ask - 50"); const r = await pay(L.id); console.log("  ", JSON.stringify(r));
  ok(!r.err && r.dc === L.ask - 50 && r.dh === 1 && !r.listed, `a price agreed in the chat is what is paid (${r.dc} vs ${L.ask - 50})`);
  const big = await makeL(sites[1], "l.ask = 1e12");
  await ev(`TLX.state("vehicles").owned.length >= 2`);
  const b = await pay(big.id); ok(b.dc === 0 && b.dh === 0 && b.fin && b.listed, "an ad you cannot afford is refused and stays up"); }
await done(fails ? 1 : 0);
