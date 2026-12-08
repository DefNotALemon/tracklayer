// Beta 4.1c3: a used plow truck is PAID, then before it is collected the player fills the three-truck cap
// (or loses the Freight licence). Collection must not make a 4th truck / must not lose the truck or the money.
// Exit 1 on FAIL.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(120); }
const setup = () => ev(`crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 12; TLX.setOn("traffic", false); TLX.setOn("police", false); GS.load = []; GS.claims = []; GS.apps.freight = 1; GS.signed.freight = true; GS.lic.freight = true; GS.delivered = 10; GS.cash = 90000; true`);
const makeL = site => J(`(() => { let l = null; for (let i = 0; i < 20000 && !l; i++) { const q = mktMake(CAL.abs()); if (q && q.cat === "veh" && q.item === "plowtruck") l = q; }
  if (!l) return null; l.site = "${site}"; l.lemon = false; l.real = l.adv; l.life = 200; l.mute = false; l.deal = null; GS.mkt.list.push(l); return { id: l.id, ask: l.ask }; })()`);
const toSite = id => J(`(() => { const s = SITES.find(q => q.id === "${id}"); crashCancel(); FOOT.on = false; if (TLX.state("vehicles").cur != null) TLXV.swapTo(null);
  for (let r = 8; r < 21; r += 2) for (let a = 0; a < 6.28; a += 0.4) { const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r;
    if (isSea(x, z) || isWater(x, z) || obNear(x, z, 3)) continue; P.x = x; P.z = z; P.y = surf(x, z) + 0.2; P.vx = P.vy = P.vz = 0; recenter(x, z, true); return 1; } return null; })()`);
const trucks = () => ev(`TLX.state("vehicles").owned.filter(r => r.id !== "boat" && !String(r.id).startsWith("trailer")).length`);
await boot(); await ev(`tutSkip(); true`); await sleep(600); await setup();
await ev(`window.__err = []; addEventListener("error", e => window.__err.push(String(e.message))); true`);
const site = (await J(`TLXV.mkt.sitesFor("plowtruck", mktSites()).map(s => s.id)`))[0];
const L = await makeL(site);
await ev(`P.x += 900; recenter(P.x, P.z, true); mktPay(GS.mkt.list.find(l => l.id === ${L.id})); true`); await sleep(300);
ok(await ev(`GS.mkt.held.some(h => h.item === "plowtruck")`), "paid, held at the seller");
const cash0 = await ev(`GS.cash`);
// fill the cap with three pickups
await ev(`(() => { const s = TLX.state("vehicles"); for (let i = 0; i < 3; i++) s.owned.push({ uid: "v" + (++s.seq), id: "pickup", x: depot.x + 40 + i * 6, z: depot.z + 6, yaw: 0, fuel: 60, cond: 100, load: [] }); return 1; })()`);
console.log("trucks owned before collect:", await trucks());
await toSite(site); await waitGame(6);
const n1 = await trucks();
const held1 = await ev(`GS.mkt.held.filter(h => h.item === "plowtruck").length`);
console.log("after collect try at cap: trucks", n1, "held", held1, "cash", await ev(`GS.cash`), "from", cash0);
ok(n1 <= 3 + 0, `no 4th truck from collecting at the cap (trucks ${n1})`);
ok(held1 === 0 && (await ev(`GS.cash`)) === cash0 + L.ask, `at the cap the paid truck is refunded in full (held ${held1})`);
await ev(`TLX.state("vehicles").owned = TLX.state("vehicles").owned.filter(r => r.id !== "pickup"); true`);
// licence revoked after pay
await ev(`TLX.state("vehicles").owned = TLX.state("vehicles").owned.filter(r => r.id !== "plowtruck"); GS.mkt.held.length = 0; true`);
const L2 = await makeL(site);
const c2 = await ev(`GS.cash`);
await ev(`mktPay(GS.mkt.list.find(l => l.id === ${L2.id})); GS.lic.freight = false; true`);
console.log("lic after set", await ev(`GS.lic.freight`), "cash paid", c2 - await ev(`GS.cash`));
await toSite(site); await waitGame(6);
const gotNoLic = await ev(`TLX.state("vehicles").owned.some(r => r.id === "plowtruck")`);
console.log("lic now", await ev(`GS.lic.freight`), "cash now", await ev(`GS.cash`), "from", c2);
console.log("collected with licence gone:", gotNoLic, "held", await ev(`GS.mkt.held.length`));
ok(!gotNoLic, "a paid truck is not handed over once the Freight licence is gone");
ok(await ev(`GS.cash`) === c2, "and the money comes back");
const errs = await ev(`JSON.stringify(window.__err)`);
ok(errs === "[]", "no page errors " + errs);
await done(); process.exit(fails ? 1 : 0);
