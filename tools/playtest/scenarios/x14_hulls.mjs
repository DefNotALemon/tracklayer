// Expansion slice 14.5b1: tlx-boats.js stops assuming one hull (the refactor the rowboat needs). Asserts, exit 1 on a failure.
//   A. THE SKIFF IS UNCHANGED. A fingerprint of what the one-hull file gave (her row, range, the step-in keys, the hull
//      box, the plant spot, the garage's row, the Boats app's card, the yard's fees) is held against main's own numbers:
//      WANT below was printed by this file run on `git archive` of main before the refactor (BASE=1 prints it; that
//      run stops after part A, main has no second hull).
//   B. A SECOND HULL. TLXB.addHull puts a test dinghy in the table (smaller box, 12 L, 2 parcels, its own name and
//      price): the garage's Boats tab has a row for each and each row buys its own; two boats in all whatever the mix;
//      the Boats app names each and gives each its own tank, range and parcel count; boarding takes her own stats
//      (tank, slots, mass, eye); the hull box used for reach is her own; she drives, and is slower than the skiff;
//      stepping out works from her own gunwale; the tow, the haul-out, the launch and the repair take her; the sea
//      board posts no more than the roomiest boat afloat carries; the skiff beside her still reads as before.
import { boot, ev, sleep, done, down, up } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitUntil(expr, maxGame = 12) { const t0 = await clock(); while ((await clock()) - t0 < maxGame) { if (await ev(expr)) return true; await sleep(150); } return false; }
const BASE = !!process.env.BASE;
const WANT = {"rowTxt":"Fjordsnekka 460 20212021 · 4.6 m welded aluminium · 20 hp tiller outboard · 25 L tank · carries 4 parcels · open boat\nMoored at the jetty below the quay. Fast on flat water, wet and cold in a blow; the fjords never freeze, the lakes do. Mind the shallows: she draws 32 cm.\nA 4.6 m welded aluminium skiff with a 20 hp tiller outboard. Open to the weather, light, quick on flat water.$2600","foot1":"Fjordsnekka 460: 100% hull, 25 of 25 L, at the quay jetty. | Walk out along the jetty and get in. Step out at any jetty or onto a low bit of shore. 3 villages have a jetty of their own: tie up alongside and their parcels hand over there. Dents from the shallows are mended at the boatyard beside the quay jetty, $8 a point of hull.","card":"BOATS · YOUR MOORINGS Boats $6,400 1 of 2 berths taken at the quay jetty · the harbour boat tows for $40 and $30 a kilometre by sea Fjordsnekka 460 MOORED At the quay jetty Fuel 25 of 25 L: about 42 km flat out, further at an easy pace. Hull sound. Nothing aboard. MARK ON MAP Winter haul-out AT THE SLIP The yard lifts her out and stands her on the cradle Out of the water no storm wears her. $120 covers the lift, the storage and the launch when you want her back. Left afloat in a blow she chafes: about a point of hu","row":"skiff|Fjordsnekka 460|skiff|2600|330|14700|1500|10.8|25|1|4|1.25|0.32|-0.22,1.08,-1.42|-0.22|0.3|-1.55","range":41.9297,"keys":[[0.93,0.86,"S","S",0,0],[0.86,0.62,"S","S",0.3846,0],[0.62,0.64,"S","B",0.8833,0.1481],[0.64,0.6,"B","B",1.0442,0.3514],[0.6,0.42,"B","B",1.5468,1.8723],[0.42,0.3,"B","B",1.9436,2.8495],[0.42,0.3,"B","B",2,3]],"hd":[0,0.35,0.2,0.9552],"onBerth":0,"fuel":25,"cash":6400,"fees":"8,120,40,30"};
const app = async () => { await ev(`TABLET.toggle(false); true`); await sleep(250); await ev(`FOOT.on = true; TABLET.toggle(true, "boats"); true`); await sleep(900); return ev(`document.getElementById("tabV").innerText`); };
const toastKit = `(() => { if (!window.__tsaw) { window.__tsaw = []; setInterval(() => { for (const e of document.querySelectorAll("#toasts > *")) { const t = e.textContent; if (!window.__tsaw.includes(t)) window.__tsaw.push(t); } }, 80); } window.__tsaw.length = 0; if (typeof TOASTQ !== "undefined") TOASTQ.length = 0; document.getElementById("toasts").textContent = ""; return 1; })()`;
const toasts = () => J(`(window.__tsaw || []).concat(typeof TOASTQ !== "undefined" ? TOASTQ.map(t => t.msg || String(t)) : [])`);
const openWater = `(() => { const D = TLXB.DOCKS[0], fx = Math.sin(D.yaw), fz = Math.cos(D.yaw); for (let u = D.len + 30; u < D.len + 400; u += 10) { const x = D.x + fx * u, z = D.z + fz * u; let okk = true; for (let a = 0; a < 6.28 && okk; a += 0.5) for (const r of [0, 40, 90, 140]) if (TLXB.depthAt(x + Math.sin(a) * r, z + Math.cos(a) * r) < 3) { okk = false; break; } if (okk) return { x, z, yaw: D.yaw }; } return null; })()`;

await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; CRASH.cool = 1; WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.warmth = 100; GS.cash = 9000; true`);

// ---- A. the skiff's fingerprint
await ev(`garageTab = "boats"; openGarage(); true`); await sleep(500);
const rowTxt = await ev(`document.querySelector("#garageBody .row").textContent`);
await ev(`document.querySelector("#garageBody .row").click(); true`); await sleep(400);
const foot1 = await ev(`[...document.querySelectorAll("#garageBody .bfoot")].map(e => e.textContent).join(" | ")`);
await ev(`closeGarage(); true`); await sleep(200);
const card = (await app()).replace(/\s+/g, " ");
await ev(`TABLET.toggle(false); FOOT.on = false; true`); await sleep(200);
const fpA = await J(`(() => { const R = TLXB.ROW, r = n => +n.toFixed(4), k = u => { const q = TLXB.keyAt(u); return [r(q.hA), r(q.hB), q.bA, q.bB, r(q.at), r(q.yaw)]; };
  const b = TLX.state("vehicles").owned.find(q => q.id === "skiff"), bp = TLXB.berthPose(TLXB.DOCKS[0], -1), bq = TLXB.berthPose(TLXB.DOCKS[0], 1);
  return { row: [R.id, R.name, R.kind, R.cost, R.mass, R.power, R.fmax, R.top, R.fuel, R.burn, R.slots, R.cold, R.draft, R.eye.join(","), R.seat.x, R.seat.y, R.seat.z].join("|"),
    range: r(TLXB.rangeKm(25)), keys: [0, 0.3, 0.5, 0.6, 0.8, 0.95, 1].map(k), hd: [[0.8, 0], [1.2, 0], [0, 2.5], [1.5, 3]].map(p => r(TLXB.hullDist(0, 0, 0, p[0], p[1]))),
    onBerth: r(Math.min(Math.hypot(b.x - bp.x, b.z - bp.z), Math.hypot(b.x - bq.x, b.z - bq.z))), fuel: b.fuel, cash: GS.cash,
    fees: [TLXB.YARD.perPt, TLXB.HARD.fee, TLXB.TOW.base, TLXB.TOW.perKm].join(",") }; })()`);
const fp = Object.assign({ rowTxt, foot1, card: card.slice(0, 520) }, fpA);
// flat out in open water, kept within 90 m of the spot (her way kept on): the best speed she makes in `secs` of game time
async function flatOut(w, fuel, secs) {
  await down("KeyW"); let top = 0; const t0 = await clock();
  while ((await clock()) - t0 < secs) { await sleep(300); top = Math.max(top, await ev(`(() => { GS.fuel = ${fuel}; CRASH.cool = 1; if (Math.hypot(P.x - ${w.x}, P.z - ${w.z}) > 90) { P.x = ${w.x}; P.z = ${w.z}; recenter(P.x, P.z, true); } return Math.hypot(P.vx, P.vz); })()`)); }
  await up("KeyW"); return top;
}
if (BASE) {
  const w = await J(openWater);
  await ev(`(() => { const b = TLX.state("vehicles").owned.find(q => q.id === "skiff"); TLXV.swapTo(b.uid); FOOT.on = false; const w = ${JSON.stringify(w)}; P.x = w.x; P.z = w.z; P.yaw = w.yaw; P.vx = P.vz = 0; recenter(P.x, P.z, true); GS.fuel = 25; return 1; })()`); await sleep(500);
  console.log("skiffTop on this tree: " + (await flatOut(w, 25, 26)).toFixed(2));
  console.log("WANT " + JSON.stringify(fp)); await done(0);
}
if (!WANT) { console.log("FAIL no WANT recorded: run with BASE=1 on main and paste the line"); fails++; }
else for (const k of Object.keys(WANT)) ok(JSON.stringify(fp[k]) === JSON.stringify(WANT[k]), `the skiff as on main: ${k}` + (JSON.stringify(fp[k]) === JSON.stringify(WANT[k]) ? "" : `\n     got  ${JSON.stringify(fp[k])}\n     want ${JSON.stringify(WANT[k])}`));
ok(await ev(`TLXB.HULLS.length === 1 && TLXB.HULLS[0] === TLXB.ROW && TLXB.defOf({ id: "skiff" }) === TLXB.ROW && TLXB.isBoat({ id: "skiff" }) && !TLXB.isBoat({ id: "pickup" })`), "the table of hulls holds the skiff alone; a pickup is no boat");
{ // she drives as she did: flat out in open water she settles near her top speed
  const w = await J(openWater); ok(!!w, "open water found off the quay jetty");
  await ev(`(() => { const b = TLX.state("vehicles").owned.find(q => q.id === "skiff"); window.__sb = { x: b.x, z: b.z, yaw: b.yaw }; TLXV.swapTo(b.uid); FOOT.on = false; const w = ${JSON.stringify(w)}; P.x = w.x; P.z = w.z; P.yaw = w.yaw; P.vx = P.vz = 0; recenter(P.x, P.z, true); GS.fuel = 25; return 1; })()`); await sleep(500);
  const s0 = await J(`({ fuel: ST.fuel, slots: ST.slots, mass: VEH.cur.mass, pin: VEH.cur.pin })`);
  ok(s0.fuel === 25 && s0.slots === 4 && s0.mass === 420 && s0.pin === "boat", `aboard the skiff: 25 L tank, 4 parcels, 420 kg with you (${JSON.stringify(s0)})`);
  const top = await flatOut(w, 25, 26);
  fp.skiffTop = top; ok(Math.abs(top - 8.73) < 0.2, `flat out the skiff settles at ${top.toFixed(2)} m/s (8.73 on main, measured with BASE=1; the row's "top" says 10.8)`);
}

// ---- B. a second hull
const DH = `{ id: "testjolle", name: "Prøvejolle 380", kind: "dinghy", year: 2019, cost: 900, mass: 190, power: 4400, fmax: 700, top: 6.5, fuel: 12, slots: 2, cold: 1.3, len: 3.8, wid: 1.4, draft: 0.26, hb: 0.7, hl: 1.9, floor: -0.1, eye: [-0.2, 1.0, -1.1], seat: { x: -0.2, z: -1.25, y: 0.28 }, plant: { x: 0.34, z0: -0.9, z1: 1.0 }, spec: "3.8 m test dinghy · 6 hp", how: "A test hull.", blurb: "The second row of the table." }`;
ok(await ev(`(() => { const d = TLXB.addHull(${DH}); return TLXB.HULLS.length === 2 && d.id === "testjolle" && TLXB.isBoat({ id: "testjolle" }) && TLXB.defOf({ id: "testjolle" }) === d && TLXB.addHull(${DH}) === d && TLXB.HULLS.length === 2 && Math.abs(d.bw(0) - TLXB.ROW.bw(0) * 0.7 / 0.85) < 0.02; })()`), "addHull adds a row once (her lines scaled from the skiff's when she brings none)");
ok(await ev(`(() => { const d = TLXB.addHull({ id: "toobig", hb: 2, hl: 5 }); const okk = d.hb === 0.85 && d.hl === 2.3; TLXB.HULLS.splice(TLXB.HULLS.indexOf(d), 1); const i = TLXV.VEHICLES.findIndex(v => v.id === "toobig"); if (i >= 0) TLXV.VEHICLES.splice(i, 1); return okk; })()`), "a hull bigger than the berth box is cut down to it");
await ev(`(() => { const b = window.__sb; P.x = b.x; P.z = b.z; P.yaw = b.yaw; P.vx = P.vz = 0; recenter(P.x, P.z, true); return 1; })()`); await sleep(600);   // the skiff back on her berth
await ev(`TLXV.swapTo(null); FOOT.on = false; GS.cash = 5000; true`); await sleep(300);
await ev(`garageTab = "boats"; openGarage(); true`); await sleep(500);
let g = await J(`[...document.querySelectorAll("#garageBody .row")].map(b => b.textContent)`);
ok(g.length === 2 && /Fjordsnekka 460/.test(g[0]) && /Owned ×1/.test(g[0]) && /Prøvejolle 380/.test(g[1]) && /\$900/.test(g[1]) && /12 L tank/.test(g[1]) && /carries 2 parcels/.test(g[1]) && !/Owned/.test(g[1]), "the Boats tab has a row a hull: the skiff owned, the dinghy at $900 with her own tank and parcels");
await ev(toastKit);
await ev(`document.querySelectorAll("#garageBody .row")[1].click(); true`); await sleep(500);
let s = await J(`(() => { const o = TLX.state("vehicles").owned, a = o.find(q => q.id === "skiff"), b = o.find(q => q.id === "testjolle"); return { cash: GS.cash, n: o.filter(TLXB.isBoat).length, b: b && { fuel: b.fuel, cond: b.cond, d: Math.hypot(a.x - b.x, a.z - b.z), sea: isSea(b.x, b.z) }, foot: [...document.querySelectorAll("#garageBody .bfoot")].map(e => e.textContent).join(" | ") }; })()`);
ok(s.cash === 4100 && s.n === 2 && s.b && s.b.fuel === 12 && s.b.cond === 100 && s.b.sea && s.b.d > 3, `the second row buys the dinghy for $900: full 12 L tank, afloat on the other berth (${s.b && s.b.d.toFixed(1)} m from the skiff)`);
ok((await toasts()).some(t => /Bought the Prøvejolle 380/.test(t)), "the toast names her");
ok(/Fjordsnekka 460: 100% hull, \d+ of 25 L/.test(s.foot) && /Prøvejolle 380: 100% hull, 12 of 12 L/.test(s.foot), "the tab's lines name each boat with her own tank");
await ev(toastKit);
await ev(`TLXB.buy("testjolle"); TLXB.buy(); true`); await sleep(400);
ok(await ev(`GS.cash === 4100 && TLXB.boats().length === 2`) && (await toasts()).some(t => /room for 2 of your boats/.test(t)), "two boats in all, whatever the mix: a third of either is refused");
await ev(`closeGarage(); true`); await sleep(200);

let t = (await app()).replace(/\s+/g, " ");
console.log("app:", t.slice(0, 700));
ok(/2 of 2 berths taken/.test(t) && /Fjordsnekka 460 · no\. 1/.test(t) && /Prøvejolle 380 · no\. 2/.test(t), "the Boats app has a card for each, by her own name");
ok(/Fuel \d+ of 25 L/.test(t) && /Fuel 12 of 12 L/.test(t), "each card gives her own tank");
{ const km = [...t.matchAll(/about (\d+) km flat out/g)].map(m => +m[1]); const want = await J(`[Math.round(TLXB.rangeKm(12, TLXB.defOf({ id: "testjolle" })))]`); ok(km.length === 2 && km[1] === want[0] && km[1] !== km[0], `the dinghy's range is reckoned from her own numbers (${km.join(" / ")} km)`); }
await ev(`TABLET.toggle(false); FOOT.on = false; true`); await sleep(300);

// her own box
s = await J(`(() => { const d = TLXB.defOf({ id: "testjolle" }), R = TLXB.ROW, P0 = { x: 0, z: 0, yaw: 0 }; return { hdS: TLXB.hullDist(0, 0, 0, 0.8, 0), hdD: TLXB.hullDist(0, 0, 0, 0.8, 0, d), hlS: TLXB.hullDist(0, 0, 0, 0, 2.2), hlD: TLXB.hullDist(0, 0, 0, 0, 2.2, d), pS: TLXB.plantFor(P0, 3, 3), pD: TLXB.plantFor(P0, 3, 3, d), kS: TLXB.keyAt(1).hB, kD: TLXB.keyAt(1, d).hB, kS2: TLXB.keyAt(0.6).hA, kD2: TLXB.keyAt(0.6, d).hA }; })()`);
ok(s.hdS === 0 && Math.abs(s.hdD - 0.1) < 1e-6 && s.hlS === 0 && Math.abs(s.hlD - 0.3) < 1e-6, "reach is measured from each boat's own box (0.8 m abeam is inside the skiff, 10 cm off the dinghy)");
ok(s.pS[0] === 0.42 && s.pS[1] === 1.2 && s.pD[0] === 0.34 && s.pD[1] === 1.0, "a boot lands inside each boat's own floor");
ok(Math.abs(s.kS - 0.30) < 1e-9 && Math.abs(s.kD - 0.28) < 1e-9 && Math.abs(s.kS2 - 0.64) < 1e-9 && Math.abs(s.kD2 - 0.68) < 1e-9, "the step-in keys sit on each boat's own seat and floor");

// aboard her
const duid = await ev(`TLX.state("vehicles").owned.find(q => q.id === "testjolle").uid`), suid = await ev(`TLX.state("vehicles").owned.find(q => q.id === "skiff").uid`);
await ev(`TLXV.swapTo("${duid}"); FOOT.on = false; true`); await sleep(500);
s = await J(`({ cur: TLX.state("vehicles").cur, fuel: ST.fuel, slots: ST.slots, mass: VEH.cur.mass, pin: VEH.cur.pin, floats: !!VEH.cur.floats, gs: GS.fuel, def: TLXB.rt("${duid}").def.id, drv: TLXB.rt("${duid}").drvBody.visible, seatZ: TLXB.rt("${duid}").fig ? TLXB.rt("${duid}").fig.position.z : null })`);
ok(s.cur === duid && s.fuel === 12 && s.slots === 2 && s.mass === 280 && s.floats && s.def === "testjolle" && s.gs > 11.9 && s.gs <= 12, `aboard the dinghy: her 12 L tank, 2 parcels, 280 kg with you (${JSON.stringify(s)})`);
ok(s.seatZ === null || Math.abs(s.seatZ + 1.25) < 1e-6, "the helmsman sits on her own seat");
await ev(toastKit);
await ev(`VEH.cur.dismount(); true`);
ok(await waitUntil(`FOOT.on && !DMT.on`, 8), "you can step out of her at the berth");
s = await J(`({ plank: TLXB.floorAt(FOOT.x, FOOT.z) !== null, hd: TLXB.hullDist(P.x, P.z, P.yaw, FOOT.x, FOOT.z, TLXB.defOf({ id: "testjolle" })), cur: TLX.state("vehicles").cur })`);
ok(s.plank && s.hd < 1.3, `onto the jetty's planks, ${s.hd.toFixed(2)} m from her own gunwale`);
await ev(`VEH.cur && VEH.cur.mount(); true`);
ok(await waitUntil(`!FOOT.on && !MNT.on && TLX.state("vehicles").cur === "${duid}"`, 12), "and step back in (the nearest boat is the one you take)");
{ const w = await J(openWater);
  await ev(`(() => { const w = ${JSON.stringify(w)}; P.x = w.x; P.z = w.z; P.yaw = w.yaw; P.vx = P.vz = 0; recenter(P.x, P.z, true); GS.fuel = 12; return 1; })()`); await sleep(400);
  const top = await flatOut(w, 12, 14);
  ok(top > 2 && top < fp.skiffTop - 1.5, `she drives on her own power: ${top.toFixed(2)} m/s flat out, slower than the skiff's ${fp.skiffTop.toFixed(2)}`);
  ok(await ev(`GS.fuel <= 12 && ST.fuel === 12`), "her tank stays her own under way"); }

// the tow takes her
await ev(`(() => { P.vx = P.vz = 0; TLXV.swapTo(null); FOOT.on = false; GS.cash = 4000; return 1; })()`); await sleep(500);
s = await J(`(() => { const r = TLX.state("vehicles").owned.find(q => q.uid === "${duid}"); return { why: TLXB.towBlock(r), fee: TLXB.towFee(r), at: TLXB.whereOf(r).text }; })()`);
ok(s.why === "" && s.fee >= 40, `left lying off (${s.at}) she can be towed: ${s.fee}`);
await ev(toastKit);
ok(await ev(`TLXB.tow("${duid}")`) === true, "the tow takes the dinghy");
await sleep(300);
{ const q = await J(`(() => { const r = TLX.state("vehicles").owned.find(q => q.uid === "${duid}"), a = TLX.state("vehicles").owned.find(q => q.uid === "${suid}"); return { cash: GS.cash, at: TLXB.whereOf(r).text, d: Math.hypot(r.x - a.x, r.z - a.z) }; })()`);
  ok(q.cash === 4000 - s.fee && /at the quay jetty/.test(q.at) && q.d > 3, `she is fetched to a free berth at the quay jetty for the fee (${q.at})`); }

// the yard takes her: repair, haul-out, launch
await ev(`TLX.state("vehicles").owned.find(q => q.uid === "${duid}").cond = 80; GS.cash = 4000; true`);
s = await J(`(() => { const r = TLX.state("vehicles").owned.find(q => q.uid === "${duid}"); return { cost: TLXB.repairCost(r), why: TLXB.repairBlock(r) }; })()`);
ok(s.cost === 160 && s.why === "", "a dented dinghy at the slip: the yard quotes 20 points at $8");
ok(await ev(`TLXB.repair("${duid}") === true && TLX.state("vehicles").owned.find(q => q.uid === "${duid}").cond === 100 && GS.cash === 3840`), "and mends her");
ok(await ev(`TLXB.haulOut("${suid}") === true && TLXB.haulOut("${duid}") === true`), "the yard hauls out both hulls");
s = await J(`TLX.state("vehicles").owned.filter(TLXB.isBoat).map(r => [r.id, r.hard])`);
ok(JSON.stringify(s) === JSON.stringify([["skiff", 1], ["testjolle", 2]]) && await ev(`GS.cash === 3600`), "the skiff on the cradle, the dinghy in the shed, $120 each");
ok(await ev(`TLXB.launch("${duid}") === true && !TLX.state("vehicles").owned.find(q => q.uid === "${duid}").hard`), "and launches the dinghy again");

// the sea board: no more than the roomiest boat AFLOAT carries (the skiff is on the hard: the dinghy's two)
s = await J(`(() => { for (const j of TLXB.seaJobs()) j.hits = 0; GS.jobs = GS.jobs.filter(j => !j.sea); GS.claims = GS.claims.filter(j => !j.sea); for (let i = 0; i < 2; i++) { const j = TLXB.seaPost(); if (!j) break; GS.jobs.splice(GS.jobs.indexOf(j), 1); GS.claims.push(j); } TLXB.seaHold(0); return TLXB.seaJobs().length; })()`);
await sleep(3200);
{ const n = await ev(`TLXB.seaJobs().length`); ok(s === 2 && n === 2, `with two sea jobs taken and only the dinghy afloat (2 parcels) the board posts no third (${s}, then ${n})`); }
await ev(`TLXB.launch("${suid}"); TLXB.seaHold(0); true`); await sleep(3600);
{ const n = await ev(`TLXB.seaJobs().length`); ok(n === 3, `the skiff launched (4 parcels), the board posts again (${n})`); }
await ev(`GS.jobs = GS.jobs.filter(j => !j.sea); GS.claims = GS.claims.filter(j => !j.sea); TLXB.seaHold(1e6); true`);

// the skiff beside her still reads as her own
await ev(`TLXV.swapTo("${suid}"); FOOT.on = false; true`); await sleep(500);
s = await J(`({ fuel: ST.fuel, slots: ST.slots, mass: VEH.cur.mass, def: TLXB.rt("${suid}").def.id })`);
ok(s.fuel === 25 && s.slots === 4 && s.mass === 420 && s.def === "skiff", "back aboard the skiff: 25 L, 4 parcels, 420 kg");
t = (await app()).replace(/\s+/g, " ");
ok(/Fjordsnekka 460 · no\. 1/.test(t) && /Prøvejolle 380 · no\. 2/.test(t) && /Nothing aboard/.test(t), "the app still lists both");

console.log(fails ? `\n${fails} FAILED` : "\nall ok");
await done(fails ? 1 : 0);
