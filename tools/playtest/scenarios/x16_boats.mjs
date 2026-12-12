// Expansion 16.1b2b3b: the boat kind abroad. tlx-boats goes with the rider (it plugs into tlx-vehicles), so its init runs
// in every land, and it asks the land thing by thing: one jetty at the land's depot, the village jetties only where
// there are villages, the boatyard (counter, Yard tab, repairs, haul-out) only in the town. Its words read the first
// jetty's own name, and what is the yard's says where the yard is ("... a crossing away").
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_boats.mjs  (NOSTILLS=1: no stills)
//  1 at home: the jetties, the yard, its tab, and the Nordkinn's own words ("quay jetty") with a skiff
//  2 the proving ground, no boat yet: one jetty named "jetty", no yard, no Yard tab; a skiff bought there floats at it
//  3 the words there: the Boats app (sound, dented), the garage's Boats tab, the yard's refusals, a tow, the tackle card
//  4 aboard and off again by keyboard
//  5 a save that carries a boat on the yard's hard and one afloat: no error, the hauled-out one is left as she was
//  6 home again: the fingerprint, the jetties and the yard as in 1, she still stands on the cradle and can be launched
import { boot, reload, ev, raw, sleep, shot, done, errors, tap, sideCam, camOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const WANT = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4079 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|undefined/i;
const strip = t => String(t || "").replace(/[^.!?·|]*a crossing away\.?/gi, " ");
const bad = t => { const s = strip(t), m = BAD.exec(s); return m ? s.slice(Math.max(0, m.index - 70), m.index + 50).replace(/\s+/g, " ") : null; };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const clock = () => ev("gameClock");
async function waitUntil(expr, maxGame = 12) { const t0 = await clock(); while ((await clock()) - t0 < maxGame) { if (await ev(expr)) return true; await sleep(150); } return false; }
const boatsApp = async () => { await ev(`FOOT.on = true; TABLET.toggle(true, "boats"); true`); await sleep(500); const t = (await ev(`(TABLET.open ? TABLET.app + "§" : "shut§") + ($("tabS") ? $("tabS").innerText : "").replace(/\\s+/g, " ")`)) || ""; await ev("TABLET.toggle(false); true"); await sleep(200); return t; };
// the garage's Boats tab, rendered as the garage renders it (there is no garage to walk into in a land with no town)
const GTAB = `(() => { const t = VEH.tabs.find(t => t.id === "boats"); if (!t) return null; const body = document.createElement("div");
  t.render(body, (name, desc, price) => { const e = document.createElement("div"); e.innerHTML = [name, desc, price].join(" | "); body.appendChild(e); }); return body.textContent.replace(/\\s+/g, " "); })()`;
const WORLD = `({ n: TLXB.DOCKS.length, names: TLXB.DOCKS.map(D => D.name), yard: !!TLXB.yard(), tab: (TLX.shopTabs || []).some(t => t.id === "by_yard"), yardHere: TLXB.yardHere ? TLXB.yardHere() : null, layer: TLXB.DOCKS.map(D => D.name) })`;
const BOATS = `TLX.state("vehicles").owned.filter(r => r.id === TLXB.ROW.id)`;
const said = async () => { const a = await J("window.__tsaw"); await ev("window.__tsaw.length = 0; true"); return a; };
const noBad = (list, what) => { let n = 0; for (const t of list) { const b = bad(t); if (b) { n++; console.log("FAIL " + what + " says: …" + b + "…"); fails++; } } return n === 0; };

await boot();
await ev("tutSkip(); true"); await sleep(1200);
await ev(`(() => { TUT.stage = 99; crashCancel(); FOOT.on = false; GS.cash = 30000; GS.delivered = 12; GS.warmth = 100; save(); return true; })()`);
await sleep(300);
const home0 = JSON.parse(await stored());                                       // no boat yet
ok(home0.x && home0.x.region === "nordkinn", "the Nordkinn save to carry over is written");

// 1: at home
await ev(REC);
const W0 = await J(WORLD);
console.log("1 home", JSON.stringify(W0));
ok(W0.n >= 2 && W0.names[0] === "quay jetty" && W0.yard && W0.tab && W0.yardHere !== false, "1 at home: " + W0.n + " jetties, the first the quay jetty, the boatyard and its Yard tab");
await ev("TLXB.buy(); TLXB.buy(); true"); await sleep(400);
{
  const t = await said();
  ok(t.some(x => /jetty below the quay/.test(x)), "1 a skiff bought at home is moored at the jetty below the quay");
  const bs = await J(BOATS);
  ok(bs.length === 2, "1 two skiffs owned at home (" + bs.length + ")");
  // the first is dented and hauled out onto the cradle, as the yard does it; the second stays afloat on her berth
  const h = await J(`(() => { const r = ${BOATS}[0]; r.cond = 70; const y = TLXB.yard(); r.x = y.foot.x; r.z = y.foot.z; GS.cash = 30000; const o = { why: TLXB.haulBlock(r), did: TLXB.haulOut(r.uid), hard: r.hard }; save(); return o; })()`);
  ok(h.did && h.hard === 1, "1 the yard hauls the first out onto the cradle (" + JSON.stringify(h) + ")");
  const app = await boatsApp(), g = await ev(GTAB);
  ok(/^boats§/.test(app) && /quay jetty/.test(app) && /Boatyard · hull repair/.test(app), "1 the Boats app speaks of the quay jetty and has the yard's repair card");
  ok(/jetty below the quay/.test(g) && /boatyard beside the quay jetty/.test(g) && /villages have a jetty/.test(g), "1 the garage's Boats tab says what it said");
  await ev("save(); true"); await sleep(300);
}
const homeB = JSON.parse(await stored());                                       // two boats: one on the hard, one afloat at the quay jetty
const hard0 = homeB.x.sys.vehicles.s.owned.find(r => r.hard);
ok(!!hard0 && hard0.hard === 1, "1 the save carries her on the hard");

// 2: the proving ground with no boat
{
  const plant = JSON.parse(JSON.stringify(home0)); plant.x.region = "proving";
  errors.length = 0;
  await reload(plant); await ev(REC); await sleep(2500);
  ok((await J("RG.id")) === "proving" && errors.length === 0, "2 the proving ground boots, no page error" + errs());
  await ev("GS.warmth = 100; FOOT.on = false; GS.cash = 30000; true"); await sleep(300);
  const W = await J(WORLD);
  console.log("2 proving", JSON.stringify(W));
  ok(W.n === 1 && W.names[0] === "jetty", "2 one jetty there, named \"jetty\" (" + W.n + ": " + W.names.join(", ") + ")");
  ok(!W.yard && !W.tab && !W.yardHere, "2 no boatyard and no Yard tab at its counter (yard " + W.yard + ", tab " + W.tab + ")");
  const d = await J(`(() => { const D = TLXB.DOCKS[0], e = TLXB.dockEnd(D); return { dd: Math.round(Math.hypot(D.x - depot.x, D.z - depot.z)), sea: isSea(e.x, e.z), dep: +TLXB.depthAt(e.x, e.z).toFixed(1), berth: TLXB.berthOK(D, 1) || TLXB.berthOK(D, -1) }; })()`);
  ok(d.sea && d.dep > 1 && d.berth && d.dd < 320, "2 the jetty stands " + d.dd + " m from the landing, its end over " + d.dep + " m of sea, with a berth");
  await ev("window.__tsaw.length = 0; TLXB.buy(); true"); await sleep(500);
  const t = await said(); console.log("2 buy:", JSON.stringify(t));
  const b = await J(`(() => { const r = ${BOATS}[0]; if (!r) return null; return { uid: r.uid, x: r.x, z: r.z, sea: isSea(r.x, r.z), dep: +TLXB.depthAt(r.x, r.z).toFixed(2), at: TLXB.whereOf(r).text }; })()`);
  ok(b && b.sea && b.dep > 0.4 && b.at === "at the jetty", "2 a skiff bought there lies afloat at the jetty (" + JSON.stringify(b) + ")");
  ok(t.length > 0 && /jetty at the landing/.test(t.join(" ")) && noBad(t, "2 the buying toast"), "2 and the toast says where: the jetty at the landing");
  await sleep(1500);
  ok(errors.length === 0, "2 no page error with a boat there" + errs());
}

// 3: the words there
{
  errors.length = 0;
  const app = await boatsApp();
  ok(/^boats§/.test(app) && app.length > 200 && !bad(app), "3 the Boats app, a sound boat: none of the words" + (bad(app) ? ": …" + bad(app) + "…" : ""));
  ok(/berths taken at the jetty/.test(app) && /tied alongside the jetty/.test(app), "3 and it names the jetty where it named the quay jetty");
  await ev(`(() => { const r = ${BOATS}[0]; r.cond = 62; return true; })()`);
  const app2 = await boatsApp();
  ok(!bad(app2) && /a crossing away/.test(app2) && !/REPAIR HULL/.test(app2) && !/HAUL OUT/.test(app2), "3 dented: the app says the yard is a crossing away and offers no repair or haul-out" + (bad(app2) ? ": …" + bad(app2) + "…" : ""));
  const g = await ev(GTAB);
  ok(g && !bad(g) && !/villages have a jetty/.test(g) && /a crossing away/.test(g), "3 the garage's Boats tab: none of the words, no villages, the yard a crossing away" + (bad(g || "") ? ": …" + bad(g) + "…" : ""));
  const blk = await J(`(() => { const r = ${BOATS}[0]; return { rep: TLXB.repairBlock(r), haul: TLXB.haulBlock(r), at: TLXB.atYard(r), did: TLXB.repair(r.uid), did2: TLXB.haulOut(r.uid), cond: r.cond, hard: r.hard || 0, help: TLXV.rt ? "" : "" }; })()`);
  ok(!blk.at && !blk.did && !blk.did2 && blk.cond === 62 && !blk.hard && /a crossing away/.test(blk.rep) && /a crossing away/.test(blk.haul), "3 no repair and no haul-out can be had there (" + blk.rep.slice(0, 60) + "…)");
  // a tow: she lies 500 m off, you are ashore
  const tw = await J(`(() => { const r = ${BOATS}[0], D = TLXB.DOCKS[0], e = TLXB.dockEnd(D), fx = Math.sin(D.yaw), fz = Math.cos(D.yaw); let x = e.x, z = e.z;
    for (let u = 500; u > 60; u -= 40) { x = e.x + fx * u; z = e.z + fz * u; if (isSea(x, z) && TLXB.depthAt(x, z) > 2) break; }
    if (VEH.cur) TLXV.swapTo(null); FOOT.on = false; r.x = x; r.z = z; GS.cash = 5000; window.__tsaw.length = 0;
    const o = { off: Math.round(Math.hypot(x - e.x, z - e.z)), where: TLXB.whereOf(r).text, why: TLXB.towBlock(r), fee: TLXB.towFee(r) }; o.did = TLXB.tow(r.uid); o.at = TLXB.whereOf(r).text; o.cash = GS.cash; return o; })()`);
  await sleep(500);
  const t = await said(); console.log("3 tow", JSON.stringify(tw), JSON.stringify(t));
  ok(tw.did && tw.at === "at the jetty" && tw.cash === 5000 - tw.fee && !bad(tw.where), "3 a tow from " + tw.off + " m off brings her to the jetty for " + tw.fee);
  ok(t.some(x => /berth at the jetty/.test(x)) && noBad(t, "3 the tow's toast"), "3 and the toast names the jetty");
  const again = await J(`TLXB.towBlock(${BOATS}[0])`);
  ok(/at the jetty already/.test(again) && !bad(again), "3 asked again: \"" + again + "\"");
  // the handline's card in the Boats app (tlx-seafish.js plugs into the boat)
  ok(/Handline/.test(app) && /sold at the boatyard in Kjøllefjord, a crossing away/.test(app), "3 the tackle card says where tackle is sold");
  // the Map's jetty pin, painted on a canvas
  await raw(`(() => { window.__ctx = []; const P = CanvasRenderingContext2D.prototype; for (const k of ["fillText", "strokeText"]) { const f = P[k]; P[k] = function (t) { t = String(t); if (window.__ctx.indexOf(t) < 0 && window.__ctx.length < 4000) window.__ctx.push(t); return f.apply(this, arguments); }; } return true; })()`);
  await ev(`FOOT.on = true; TABLET.toggle(true, "map"); true`); await sleep(900); await ev("TABLET.toggle(false); FOOT.on = false; true");
  const ctx = await J("window.__ctx");
  ok(noBad(ctx, "3 the Map's chart"), "3 nothing painted on the Map (" + ctx.length + " strings) says the words");
  ok(errors.length === 0, "3 no page error" + errs());
}

// 4: aboard and off by keyboard
{
  errors.length = 0;
  const bt = await J(`(() => { const r = ${BOATS}[0]; return { uid: r.uid, x: r.x, z: r.z }; })()`);
  await ev(`(() => { const D = TLXB.DOCKS[0], fx = Math.sin(D.yaw), fz = Math.cos(D.yaw), sd = Math.sign((${bt.x} - D.x) * fz - (${bt.z} - D.z) * fx) || 1, u = D.len - 3.1, v = sd * 0.6;
    crashCancel(); FOOT.on = true; FOOT.x = D.x + fz * v + fx * u; FOOT.z = D.z - fx * v + fz * u; FOOT.yaw = D.yaw; FOOT.y = walkFloor(FOOT.x, FOOT.z); FOOT.sp = 0; recenter(FOOT.x, FOOT.z, true); GS.warmth = 100; return 1; })()`);
  await sleep(1400);
  let s = await J(`({ cur: TLX.state("vehicles").cur, hint: $("wnHint").textContent, near: VEH.cur && VEH.cur.nearMount ? !!VEH.cur.nearMount() : false, fl: TLXB.floorAt(FOOT.x, FOOT.z) })`);
  ok(s.cur === bt.uid && s.near && s.fl !== null, "4 stood on the jetty's planks beside her she is within reach (" + s.hint + ")");
  ok(!bad(s.hint), "4 the hint says none of the words");
  if (STILLS) { await sideCam("[P.x, P.y + 0.3, P.z]", 9, 3.2, 2.2); await sleep(300); await shot("01_proving_jetty_skiff"); await camOff(); }
  await tap("KeyQ"); await sleep(300);
  const inSt = await ev("MNT.on");
  const inDone = await waitUntil("!MNT.on", 12); await sleep(300);
  s = await J(`({ foot: FOOT.on, pin: VEH.cur && VEH.cur.pin, y: P.y, dep: +TLXB.depthAt(P.x, P.z).toFixed(2), sea: isSea(P.x, P.z), fin: [P.x, P.y, P.z, P.yaw, camera.position.x, camera.position.y].every(v => typeof v === "number" && isFinite(v)) })`);
  ok(inSt && inDone && !s.foot && s.pin === "boat" && s.sea && s.dep > 0.4 && s.fin, "4 the mount key steps you aboard and she floats (" + s.dep + " m under her)");
  if (STILLS) { await sideCam("[P.x, P.y + 0.6, P.z]", 5.5, 2, 1.9); await sleep(300); await shot("02_proving_aboard"); await camOff(); }
  await tap("KeyQ"); await sleep(300);
  const outSt = await ev("DMT.on");
  const outDone = await waitUntil("!DMT.on", 12); await sleep(400);
  s = await J(`({ foot: FOOT.on, fl: TLXB.floorAt(FOOT.x, FOOT.z), sea: isSea(FOOT.x, FOOT.z), fin: isFinite(FOOT.x + FOOT.y + FOOT.z) })`);
  ok(outSt && outDone && s.foot && s.fin && (s.fl !== null || !s.sea), "4 and steps you off again onto " + (s.fl !== null ? "the jetty" : "the shore"));
  const t = await said();
  ok(noBad(t, "4 a toast"), "4 nothing toasted on the way (" + t.length + ") says the words");
  ok(errors.length === 0, "4 no page error" + errs());
}

// 5: a save that carries a boat on the yard's hard and one afloat at the quay jetty. Since 16.2b1 machines have a
// land: both stay on the Nordkinn (tlx-vehicles files them under it), and here they are only listed.
{
  const plant = JSON.parse(JSON.stringify(homeB)); plant.x.region = "proving";
  errors.length = 0;
  await reload(plant); await ev(REC); await sleep(3000);
  await ev("GS.warmth = 100; FOOT.on = false; true"); await sleep(600);
  ok((await J("RG.id")) === "proving" && errors.length === 0, "5 the proving ground boots with two boats left at home, no page error" + errs());
  const r = await J(`(() => { const bs = ${BOATS}, far = TLXV.far().filter(f => f.r && f.r.id === TLXB.ROW.id), h = far.find(f => f.r.hard), a = far.find(f => !f.r.hard), R = h && TLXB.rt(h.r.uid);
    return { n: bs.length, far: far.length, on: far.map(f => f.on), hard: h && h.r.hard, hx: h && h.r.x, hz: h && h.r.z, cond: h && h.r.cond, shown: R ? R.grp.visible : false, did: h ? TLXB.launch(h.r.uid) : null, hard1: h && h.r.hard,
      afl: a ? { x: Math.round(a.r.x), z: Math.round(a.r.z) } : null, pins: TABLET.layerPts("vehicles").length, fin: [P.x, P.y, P.z, camera.position.y].every(v => isFinite(v)) }; })()`);
  console.log("5", JSON.stringify(r));
  ok(r.n === 0 && r.far === 2 && r.on.every(o => o === "on the Nordkinn") && r.pins === 0 && r.fin, "5 neither boat is this land's: both are listed as on the Nordkinn, none is on the Map here");
  ok(r.hard === 1 && r.hard1 === 1 && !r.did && r.shown === false && Math.abs(r.hx - hard0.x) < 0.01 && Math.abs(r.hz - hard0.z) < 0.01 && r.cond === hard0.cond,
    "5 the hauled-out boat is left as she was: still on the hard, not drawn here, not to be launched from here");
  ok(r.afl && !r.shown, "5 and the one afloat at the quay jetty is not a hull on this land's fell (beta 16.1b2b3b (a))");
  const app = await boatsApp();
  ok(/^boats§/.test(app) && /In other lands/i.test(app) && /Hauled out on the Nordkinn, a crossing away\./.test(app) && /Afloat on the Nordkinn, a crossing away\./.test(app) && !bad(app) && !/LAUNCH|TOW HOME/.test(app), "5 the Boats app lists both under In other lands: none of the words, no launch, no tow" + (bad(app) ? ": …" + bad(app) + "…" : ""));
  const g = await ev(GTAB);
  ok(g && /hauled out on the Nordkinn, a crossing away\./.test(g) && /afloat on the Nordkinn, a crossing away\./.test(g) && !bad(g), "5 the garage's Boats tab says where both are: none of the words" + (bad(g || "") ? ": …" + bad(g) + "…" : ""));
  await ev("GS.hour += 1.2; true"); await sleep(1500);
  await ev("save(); true"); await sleep(300);
  const s = JSON.parse(await stored()), v = s.x.sys.vehicles.s, h = v.land === "proving" && v.owned.length === 0 && v.lands && v.lands.nordkinn ? v.lands.nordkinn.owned.find(q => q.uid === hard0.uid) : null;
  ok(h && h.hard === 1 && Math.abs(h.x - hard0.x) < 0.01 && Math.abs(h.z - hard0.z) < 0.01, "5 the save written there files her under the Nordkinn, still on the cradle at the yard's coordinates");
  const t = await said();
  ok(noBad(t, "5 a toast"), "5 nothing toasted (" + t.length + ") says the words");
  ok(errors.length === 0, "5 no page error after an hour of clock" + errs());
}

// 6: home again
{
  const t = JSON.parse(await stored()); t.x.region = "nordkinn";
  errors.length = 0;
  await reload(t); await ev(REC); await sleep(2500);
  const fp = await J(FP);
  const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
  if (!good) console.log("  got", JSON.stringify(fp));
  ok(good && fp.rg === "nordkinn", "6 home again: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
  const W = await J(WORLD);
  ok(JSON.stringify(W) === JSON.stringify(W0), "6 the same jetties, the yard and its tab (" + W.n + " jetties)");
  await ev("GS.warmth = 100; FOOT.on = false; true"); await sleep(800);
  const r = await J(`(() => { const h = ${BOATS}.find(r => r.hard), R = h && TLXB.rt(h.uid), p = h && TLXB.hardPose(h); return h ? { hard: h.hard, shown: R ? R.grp.visible : null, d: p ? +Math.hypot(h.x - p.x, h.z - p.z).toFixed(2) : -1, where: TLXB.whereOf(h).text, uid: h.uid } : null; })()`);
  console.log("6", JSON.stringify(r));
  ok(r && r.hard === 1 && r.d >= 0 && r.d < 0.1 && /cradle/.test(r.where), "6 she stands on the cradle at the slip as she was left");
  const app = await boatsApp();
  ok(/quay jetty/.test(app) && /LAUNCH/.test(app), "6 the Boats app speaks of the quay jetty again and offers the launch");
  const l = await J(`(() => { window.__tsaw.length = 0; const h = ${BOATS}.find(r => r.hard); const did = TLXB.launch(h.uid); return { did, hard: h.hard || 0, where: TLXB.whereOf(h).text }; })()`);
  await sleep(400);
  const ts = await said();
  ok(l.did && !l.hard && l.where === "at the quay jetty" && ts.some(x => /berth at the quay jetty/.test(x)), "6 and the yard launches her onto a berth at the quay jetty (" + JSON.stringify(l) + ")");
  ok(errors.length === 0, "6 no page error at home" + errs());
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
