// Sled dealerships + the garage rebuilt (tlx-dealers.js, Lemon 19 Dec 2026). Asserts, exit 1 on a failure.
//  A. two showrooms stand at lit doors: Nordkinn Motor inside Kjøllefjord, Arktis Elsled in a village; signs; Map pins.
//  B. the garage sells no sleds: its "My sleds" tab lists only the sleds you own, with no prices; buySled() on one you
//     don't own refuses and points at a dealer / Bytteboden; owning a second one lists it and a tap rides it, free.
//  C. walking into Nordkinn Motor's ring puts you in its room; the sleds stand on display; door -> counter is clear.
//  D. at the counter the use control reads SLEDS; E opens "This year's sleds" with only the dealer's own tab (Apex,
//     Matriarch). Too few deliveries: disabled. Enough deliveries and cash: buys the Apex new (cash, owned, riding,
//     factory condition), the old sled stays in My sleds, the button then says it's in your garage.
//  E. older models are not sold new anywhere (dealerOf null) and the part-lock text sends you to Bytteboden.
//  F. Bytteboden keeps used sleds on the board (2+ visible, one above what you ride); collecting a paid one gives it
//     to you used (its condition).
//  G. a reload keeps the sleds and the dealer's first-visit flag.
import { boot, ev, tap, down, up, sleep, done, shot, reload } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function until(expr, secs) { const t0 = await clock(); while ((await clock()) - t0 < secs) { if (await ev(expr)) return true; await sleep(100); } return !!(await ev(expr)); }
const toasts = () => J(`(TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))`);
const panel = () => J(`({ open: !$("ifShop").hidden, h2: ($("ifShop").querySelector("h2") || {}).textContent, tabs: [...($("ifShopTabs") || { children: [] }).children].map(t => t.dataset.t), btns: [...$("ifShop").querySelectorAll("button[data-dlbuy]")].map(b => ({ id: b.dataset.dlbuy, dis: b.disabled, t: b.textContent })) })`);
const garageRows = () => J(`(() => { garageTab = "sleds"; openGarage(); return { tab: [...$("garageTabs").children].find(b => b.dataset.t === "sleds").textContent, rows: [...document.querySelectorAll("#garageBody .row")].map(r => ({ t: r.querySelector("b").textContent, pay: r.querySelector(".pay").textContent })), note: ($("garageSledNote") || {}).textContent }; })()`);

await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 36; GS.warmth = 100; P.x += 60; P.z += 60; P.y = surf(P.x, P.z) + 0.3; true`); await sleep(500);

// A
const A = await J(`(() => { const S = TLXDL.shops, o = {}; for (const k of ["motor", "elsled"]) { const h = S[k]; o[k] = h ? { town: h.town, dDepot: Math.round(Math.hypot(h.x - depot.x, h.z - depot.z)), sign: !!h.sign, beacon: INT.beacons.includes(h.b), sea: isSea(h.x, h.z) || isWater(h.x, h.z), dGarage: Math.round(Math.hypot(h.x - garageSite.x, h.z - garageSite.z)) } : null; }
  const marks = (TABLET.layers.marks || []).flatMap(f => f() || []).filter(m => /NEW SLEDS/.test(m.name)).map(m => m.name); return Object.assign(o, { marks, townR: TOWN_R }); })()`);
console.log("A", JSON.stringify(A));
ok(A.motor && A.motor.beacon && A.motor.sign && !A.motor.sea && A.motor.dDepot < A.townR + 20 && A.motor.dGarage >= 20, "A: Nordkinn Motor at a town door " + (A.motor ? A.motor.dDepot + " m from the quay" : ""));
ok(A.elsled && A.elsled.beacon && A.elsled.sign && !A.elsled.sea && A.elsled.dDepot > 400, "A: Arktis Elsled in a village: " + (A.elsled ? A.elsled.town + ", " + A.elsled.dDepot + " m out" : "none"));
ok(A.marks.length === 2, "A: both showrooms pinned on the Map: " + A.marks.join(" / "));

// B: the garage
let g = await garageRows(); console.log("B", JSON.stringify(g));
ok(g.tab === "My sleds" && g.rows.length === 1 && g.rows[0].t === "Frontier 340" && !g.rows.some(r => /\$/.test(r.pay)), "B: My sleds lists only the Frontier, no prices: " + g.rows.map(r => r.t + " [" + r.pay + "]").join(", "));
ok(/doesn't sell sleds/.test(g.note) && /Nordkinn Motor/.test(g.note) && /Arktis Elsled/.test(g.note) && /Bytteboden/.test(g.note), "B: the footnote names the dealers and Bytteboden");
await shot("x20_garage_one");
let b = await J(`(() => { GS.cash = 99999; GS.delivered = 99; const c0 = GS.cash; window.__ts = []; const t0 = toast; toast = (m, k) => { window.__ts.push(m); return t0(m, k); }; buySled("ranger"); toast = t0; return { sled: GS.own.sled, own: GS.own.sleds.slice(), cash: GS.cash, c0, why: genWhy(4) }; })()`);
let tl = await J(`window.__ts`); console.log("B refuse", JSON.stringify(tl), b.why);
ok(b.sled === "frontier" && !b.own.includes("ranger") && b.cash === b.c0 && tl.some(t => /garage doesn't sell sleds/.test(t) && /Bytteboden/.test(t)), "B: the garage won't sell a Ranger; it points at Bytteboden");
ok(/used on Bytteboden/.test(b.why), "B: a locked part names where its sled comes from: " + b.why);
await ev(`ownSled("woodsman", { ride: false, cond: 0.8, wear: { s: 3, a: 0.2 } }); true`);
g = await garageRows(); console.log("B2", JSON.stringify(g.rows));
ok(g.rows.length === 2 && g.rows.some(r => r.t === "Woodsman 440 W/T" && r.pay === "Ride this") && g.rows.some(r => r.t === "Frontier 340" && r.pay === "Riding"), "B: a second owned sled lists as Ride this");
b = await J(`(() => { const c0 = GS.cash; [...document.querySelectorAll("#garageBody .row")].find(r => /Woodsman/.test(r.textContent)).click(); return { sled: GS.own.sled, cash: GS.cash, c0, cond: GS.own.cond["sled:woodsman"] }; })()`);
ok(b.sled === "woodsman" && b.cash === b.c0 && b.cond === 0.8, "B: tapping it rides the Woodsman, free, its 80% kept");
await shot("x20_garage_two");
await ev(`closeGarage(); GS.delivered = 0; GS.cash = 500; true`);

// C: walk into Nordkinn Motor
await ev(`(() => { const b = TLXDL.shops.motor.b, nx = Math.sin(b.ry), nz = Math.cos(b.ry); FOOT.on = true; FOOT.x = b.x + nx * 3.5; FOOT.z = b.z + nz * 3.5; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.yaw = b.ry + Math.PI; FOOT.sp = FOOT.fwd = 0; camState.init = false; return true; })()`);
await sleep(900); await shot("x20_front");
let hint = await ev(`$("wnHint").textContent`); console.log("C outside:", hint);
ok(/Nordkinn Motor's door/.test(hint), "C: the outdoor hint names the showroom door: " + hint);
await down("KeyW"); await until("INT.on || !!INT.ph", 10); await up("KeyW");
const inside = await until("INT.on", 6);
tl = await toasts();
ok(inside && (await ev(`INT.on && INT.cab.id`)) === "motor", "C: walked in: inside Nordkinn Motor");
ok(tl.some(t => /Nordkinn Motor: new sleds under the lights/.test(t)), "C: the first-visit toast");
const C = await J(`(() => { const R = INT.room, lim = 0.34, C0 = TLXDL.COUNTER;
  const hit = (x, z) => R.cols.some(c => x > c.x0 - lim && x < c.x1 + lim && z > c.z0 - lim && z < c.z1 + lim) || Math.abs(x) > R.hx - lim || Math.abs(z) > R.hz - lim;
  const path = [[R.exit.x, R.exit.z], [R.exit.x, R.exit.z + 0.95], [R.exit.x, 1.6], [C0.x, 1.6], [C0.x, C0.z - 0.85]];
  const bad = []; for (let i = 0; i < path.length - 1; i++) { const [a, b] = [path[i], path[i + 1]]; for (let k = 0; k <= 20; k++) { const x = a[0] + (b[0] - a[0]) * k / 20, z = a[1] + (b[1] - a[1]) * k / 20; if (hit(x, z)) bad.push([+x.toFixed(2), +z.toFixed(2)]); } }
  let sleds = 0; R.g.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position.count > 400) sleds++; });
  return { bad, spots: (TLXDL.DEALERS[0]._spots || []).length, exit: [R.exit.x, R.exit.z], hx: R.hx, cols: R.cols.length, big: sleds }; })()`);
console.log("C", JSON.stringify(C));
ok(C.spots === 2 && C.big > 4, "C: two sleds on display (" + C.big + " detailed meshes)");
ok(C.bad.length === 0, "C: door -> counter walk is clear (blocked at " + JSON.stringify(C.bad.slice(0, 3)) + ")");
await ev(`(() => { const c = INT.room.cam; return true; })()`);
await sleep(400); await shot("x20_room");
// stand at the counter
await ev(`INT.px = TLXDL.COUNTER.x; INT.pz = TLXDL.COUNTER.z - 0.8; FOOT.yaw = 0; true`); await sleep(500);
let u = await J(`({ use: footUse(), hint: $("wnHint").textContent })`); console.log("D at counter", JSON.stringify(u));
ok(u.use === "SLEDS" && /look at the new sleds/.test(u.hint), "D: at the counter the use control reads SLEDS: " + u.hint);
// D
await tap("KeyE"); await sleep(400);
let pn = await panel(); console.log("D", JSON.stringify(pn));
ok(pn.open && pn.h2 === "This year's sleds" && pn.tabs.join() === "dl_motor", "D: E opens This year's sleds with only the dealer's tab: " + pn.tabs.join());
ok(pn.btns.map(x => x.id).join() === "apex,matriarch" && pn.btns.every(x => x.dis && /deliveries/.test(x.t)), "D: Apex + Matriarch, both locked behind deliveries: " + pn.btns.map(x => x.t).join(" | "));
await shot("x20_panel_locked");
await ev(`GS.delivered = 40; GS.cash = 6000; $("ifShopTabs").querySelector('[data-t="dl_motor"]').click(); true`); await sleep(200);
pn = await panel();
ok(pn.btns.find(x => x.id === "apex").dis === false && pn.btns.find(x => x.id === "matriarch").dis === true, "D: 40 deliveries + $6000: Apex for sale, Matriarch still locked");
await ev(`$("ifShop").querySelector('button[data-dlbuy="apex"]').click(); true`); await sleep(300);
let d = await J(`({ cash: GS.cash, sled: GS.own.sled, own: GS.own.sleds.slice(), cond: GS.own.cond["sled:apex"], wear: GS.own.wear["sled:apex"] })`);
ok(d.sled === "apex" && d.own.includes("apex") && d.own.includes("woodsman") && d.cash === 800 && d.cond === undefined && d.wear === undefined, `D: bought the Apex new: riding it, $6000 -> $${d.cash}, factory condition, the Woodsman kept`);
pn = await panel();
ok(/In your garage/.test(pn.btns.find(x => x.id === "apex").t), "D: the Apex card now says it's in your garage");
await shot("x20_panel_bought");
await ev(`FISH.panelOpen() && document.querySelector("#ifShopX").click(); true`); await sleep(200);

// E
const E = await J(`({ w: dealerOf("woodsman"), t: dealerOf("trekker"), a: dealerOf("aurora"), why: genWhy(4), list: TLXDL.list().map(q => q.name + ":" + q.sleds.join("+")) })`);
console.log("E", JSON.stringify(E));
ok(E.w === null && E.t === null && E.a && E.a.name === "Arktis Elsled", "E: older models have no dealer; the Aurora E is Arktis Elsled's");

// F: Bytteboden
const F = await J(`(() => { GS.own.sleds = ["frontier"]; GS.own.sled = "frontier"; GS.delivered = 0; restat(); GS.mkt.last = null; mktReseed(CAL.abs()); const v = GS.mkt.list.filter(l => l.cat === "sled" && mktVisible(l)); return { n: v.length, items: v.map(l => l.item + "@" + l.ask), up: v.some(l => SLEDS.findIndex(q => q.id === l.item) > 0) }; })()`);
console.log("F", JSON.stringify(F));
ok(F.n >= 2 && F.up, "F: Bytteboden has " + F.n + " used sleds up from a Frontier: " + F.items.join(", "));
const F2 = await J(`(() => { const l = GS.mkt.list.find(q => q.cat === "sled" && mktVisible(q)); const site = SITES.find(s => s.id === l.site); GS.mkt.held.push({ lid: l.id, cat: "sled", item: l.item, site: l.site, seller: l.seller, name: mktInfo(l).name, cond: 0.71, adv: 0.71, lemon: false, insp: true, paid: l.ask, hrs: 300, seed: 7, state: "wait" }); GS.mkt.list = GS.mkt.list.filter(q => q !== l);
  mktCollect(site); return { item: l.item, sled: GS.own.sled, own: GS.own.sleds.slice(), cond: GS.own.cond["sled:" + l.item], held: GS.mkt.held.length }; })()`);
ok(F2.sled === F2.item && F2.own.includes(F2.item) && F2.cond === 0.71 && F2.held === 0, `F: collected a used ${F2.item} from its seller: riding it at ${Math.round(F2.cond * 100)}%`);

// G: reload
const sv = await J(`({ own: GS.own.sleds.slice(), seen: TLX.state("dealers").seen })`);
await ev(`save(); true`); await sleep(300);
await reload();
const G = await J(`({ own: GS.own.sleds.slice(), seen: TLX.state("dealers").seen, shops: Object.keys(TLXDL.shops).length })`);
ok(JSON.stringify(G.own) === JSON.stringify(sv.own) && G.seen.motor === 1 && G.shops === 2, "G: a reload keeps " + G.own.join(", ") + " and the visit flag; both showrooms rebuilt");
console.log(fails ? `\n${fails} FAILED` : "\nall ok");
await done(fails ? 1 : 0);
