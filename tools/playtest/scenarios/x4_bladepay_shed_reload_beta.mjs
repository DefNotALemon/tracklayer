// Beta break test for the used-blade pay guard (v330): a blade already in the plow shed, a held order surviving a save/reload, a lemon ad, a deal on a bad ask.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const IT = "blade:b23";
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.hour = 12; GS.storm = 0; WX.at = () => 0; TLX.setOn("traffic", false); GS.load = []; GS.claims = []; GS.delivered = 10; GS.cash = 20000; true`);
await sleep(600);
await ev(`(() => { P.x = depot.x + 40; P.z = depot.z + 40; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vy = P.vz = 0; recenter(P.x, P.z, true); return 1; })()`);
const sites = await J(`mktSites().map(s => ({ id: s.id, d: Math.hypot(s.x - depot.x, s.z - depot.z) })).sort((a, b) => a.d - b.d).filter(s => s.d > 300).slice(0, 3).map(s => s.id)`);
await ev(`GS.mkt.list = GS.mkt.list.filter(l => l.cat !== "veh"); GS.mkt.held.length = 0; TLXV.buy("pickup"); true`); await sleep(300);
const makeL = (site, patch = "") => J(`(() => { let l = null; for (let i = 0; i < 20000 && !l && !window.__tpl; i++) { const q = mktMake(CAL.abs()); if (q && q.cat === "veh" && q.item === "${IT}") l = q; }
  if (l) window.__tpl = JSON.stringify(l); else if (window.__tpl) l = JSON.parse(window.__tpl); if (!l) return null; window.__lid = (window.__lid || 0) + 1; l.id = 870000 + window.__lid; l.site = "${site}"; l.lemon = false; l.adv = 0.7; l.real = 0.7; l.life = 200; l.mute = false; l.deal = null; ${patch}; GS.mkt.list.push(l); return { id: l.id, ask: l.ask, seller: l.seller }; })()`);
const pay = id => J(`(() => { const l = GS.mkt.list.find(q => q.id === ${id}); if (!l) return { gone: true }; const c0 = GS.cash, h0 = GS.mkt.held.length; let w = "", err = ""; try { w = mktPayWhy(l); mktPay(l); } catch (e) { err = String(e); }
  return { w, err, dc: c0 - GS.cash, dh: GS.mkt.held.length - h0, fin: Number.isFinite(GS.cash), listed: GS.mkt.list.includes(l) }; })()`);
console.log("--- A blade already waiting in the shed, one pickup");
await ev(`(() => { const s = TLX.state("plow"); s.shed = [{ id: "b23", cond: 70, throw: "r" }]; return 1; })()`);
{ const L = await makeL(sites[0]); const r = await pay(L.id); console.log("  ", JSON.stringify(r)); ok(!r.err && r.fin, "no exception, cash finite");
  console.log("   shed blade counted?", r.dc === 0 ? "yes (refused: " + r.w + ")" : "NO, paid " + r.dc); }
await ev(`(() => { TLX.state("plow").shed = []; GS.mkt.held.length = 0; GS.mkt.list = GS.mkt.list.filter(l => l.cat !== "veh"); return 1; })()`);
console.log("--- B pay one, reload, a second ad");
const L1 = await makeL(sites[1]); const a = await pay(L1.id); ok(a.dh === 1 && a.dc === L1.ask, "first paid");
const held0 = await ev(`GS.mkt.held.length`);
await ev(`window.save && window.save(); true`);
const L2 = await makeL(sites[2]); const b = await pay(L2.id); console.log("  ", JSON.stringify(b)); ok(b.dc === 0 && b.dh === 0, "second refused before reload: " + b.w);
console.log("--- C deal on a bad ask");
{ await ev(`GS.mkt.held.length = 0; GS.mkt.list = GS.mkt.list.filter(l => l.cat !== "veh"); true`);
  const L = await makeL(sites[0], "l.ask = NaN; l.deal = 800"); const r = await pay(L.id); console.log("  ", JSON.stringify(r)); ok(!r.err && r.fin && (r.dc === 0 || r.dc === 800), "NaN ask with a 800 deal: sane (" + r.dc + ")"); }
console.log("--- D lemon ad, same guard");
{ await ev(`GS.mkt.held.length = 0; GS.mkt.list = GS.mkt.list.filter(l => l.cat !== "veh"); true`);
  const A = await makeL(sites[0], "l.lemon = true"); const a1 = await pay(A.id); const B = await makeL(sites[1], "l.lemon = true"); const b1 = await pay(B.id);
  console.log("  ", JSON.stringify(a1), JSON.stringify(b1)); ok(a1.dh === 1 && b1.dh === 0 && b1.dc === 0, "lemon: first paid, second refused"); }
await done(fails ? 1 : 0);
