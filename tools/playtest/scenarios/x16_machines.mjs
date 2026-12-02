// Expansion 16.2b1: machines have a land. A truck, a boat and the sled trailer stand in the land you left them in:
// tlx-vehicles keeps one set of records per land (state.land, state.lands), so abroad nothing of home is drawn, pinned,
// walked into or got into, the lists say where it stands ("on the Nordkinn, a crossing away"), and back home each one
// is at its spot with its fuel. You and the sled cross; on foot beside a truck you cross and the truck stays.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_machines.mjs  (NOSTILLS=1: no stills)
//  1 at home: a pickup, the sled trailer and a skiff; the state names its land; the refusals (at the wheel, strapped)
//  2 on foot beside the pickup (it is the machine you are nearest): the crossing is allowed, the save files the
//    pickup at its spot with its own fuel under the Nordkinn and the sled's fuel as yours
//  3 the proving ground: no machine of home in the world, on the Map, in the walker's way; the lists name them a
//    crossing away; no second trailer; a truck and a skiff got there are that land's, through a save and a reload
//  4 home by the game's own reload: the fingerprint, each machine at its spot with its fuel and drawn, the pickup can
//    be got into, the trailer is there, the two left abroad are listed "in the proving ground"
//  5 a save with a junk land and junk lands, naming a land this build does not have: the Nordkinn, every machine kept
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
// a tank read a few seconds on is not the number set: the sled starts beside the quay's pump and the forecourt has one too, and a
// pump fills the machine in hand (37 -> 37.1 in a quiet run, more under load). So: at least what was set, under the next tank's.
const from = (a, lo, hi) => typeof a === "number" && a >= lo - 0.001 && a <= hi;
const SLED_MAX = 18.01, T_MAX = 45;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const WANT = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -97304.756, depot: [-1300, -385], yards: 3965 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|undefined/i;
const strip = t => String(t || "").replace(/[^.!?·|]*a crossing away\.?/gi, " ");
const bad = t => { const s = strip(t), m = BAD.exec(s); return m ? s.slice(Math.max(0, m.index - 70), m.index + 50).replace(/\s+/g, " ") : null; };
const said = async () => { const a = await J("window.__tsaw"); await ev("window.__tsaw.length = 0; true"); return a; };
const clock = () => ev("gameClock");
async function waitUntil(expr, maxGame = 12) { const t0 = await clock(); while ((await clock()) - t0 < maxGame) { if (await ev(expr)) return true; await sleep(150); } return false; }
// a garage tab rendered as the garage renders it (a land with no town has no garage to walk into)
const GTAB = id => `(() => { const t = VEH.tabs.find(t => t.id === "${id}"); if (!t) return null; const body = document.createElement("div");
  t.render(body, (name, desc, price, cls) => { const e = document.createElement("div"); e.innerHTML = [name, desc, price, cls || "open"].join(" | "); body.appendChild(e); }); return body.textContent.replace(/\\s+/g, " "); })()`;
const boatsApp = async () => { await ev(`FOOT.on = true; TABLET.toggle(true, "boats"); true`); await sleep(500); const t = (await ev(`(TABLET.open ? TABLET.app + "§" : "shut§") + ($("tabS") ? $("tabS").innerText : "").replace(/\\s+/g, " ")`)) || ""; await ev("TABLET.toggle(false); FOOT.on = false; true"); await sleep(200); return t; };
// what the world shows of the machines: records here, runtimes drawn, Map pins, and whether a spot stops the walker
const SEEN = `(() => { const s = TLXV.state(); return { land: s.land, here: TLXV.land(), n: s.owned.length, ids: s.owned.map(r => r.id).sort(), haul: !!s.haul, cur: s.cur, sled: s.sled,
  lands: Object.keys(s.lands || {}), far: TLXV.far().map(f => (f.haul ? "haul" : f.r.id) + "@" + f.land + "/" + f.on), pins: TABLET.layerPts("vehicles").map(p => p.name) }; })()`;
// a still camera of the scenario's own: lib.mjs's sideCam hooks renderer.render once per node process, so it is gone on
// the page a crossing loads. noon for the picture, the clock put back after.
const CAMK = `(() => { if (window.__camHk) return true; window.__camHk = true; const r0 = renderer.render.bind(renderer);
  renderer.render = (s, c) => { const o = window.__cm; if (o && c === camera) { c.position.set(o[0], o[1], o[2]); c.lookAt(o[3], o[4], o[5]); c.updateMatrixWorld(true); } return r0(s, c); }; return true; })()`;
async function still(name, x, z) {
  await ev(CAMK);
  const h0 = await J("GS.hour");
  await ev(`(() => { GS.hour = Math.floor(GS.hour / 24) * 24 + 12; const y = surf(${x}, ${z}); window.__cm = [${x} + 7.5, y + 3.2, ${z} + 6.5, ${x}, y + 0.9, ${z}]; return true; })()`);
  await sleep(1500); await shot(name);
  await ev(`window.__cm = null; GS.hour = ${h0} + 0.001; camState.init = false; true`); await sleep(300);
}
// the page a crossing loads: nobody presses anything. In play on a NEW page, or false.
async function arrive(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) { await ev(REC); return true; }
  }
  return false;
}

await boot();
await ev("tutSkip(); true"); await sleep(1500);
await ev(SETUP); await ev(REC); await sleep(400);

// 1: at home
const made = await J(`(() => { GS.cash = 60000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false);
  GS.fuel = 11; TLXV.buy("pickup"); TLXV.buyHaul(); TLXB.buy();
  const s = TLXV.state(), t = s.owned.find(r => r.id === "pickup"), b = s.owned.find(r => r.id === TLXB.ROW.id);
  if (t) { t.fuel = 37; t.cond = 88; } if (b) b.fuel = 9;
  save(); return { t, b, haul: s.haul, land: s.land, lands: s.lands, here: TLXV.land(), seq: s.seq, cash: GS.cash, n: TLX.systems.length }; })()`);
console.log("1", JSON.stringify(made));
ok(made.t && made.b && made.haul && made.land === "nordkinn" && made.here === "nordkinn" && JSON.stringify(made.lands) === "{}", "1 at home: a pickup, the sled trailer and a skiff, and the state says they are the Nordkinn's (no other land's set)");
const T = made.t, B = made.b, H = made.haul;
{
  const seen = await J(SEEN);
  ok(seen.n === 2 && seen.haul && seen.far.length === 0 && seen.pins.includes("Pickup") && seen.pins.includes("Sled trailer"), "1 both are on the Map, nothing is listed in another land (" + seen.pins.join(", ") + ")");
  const g = await ev(GTAB("trucks"));
  ok(g && !/a crossing away/.test(g) && /Owned ×1/.test(g), "1 the garage's Trucks tab is as it was: no line about another land");
  const why = await J(`(() => { const o = {}, s = TLXV.state();
    FOOT.on = false; TLXV.swapTo("${B.uid}"); o.wheel = travelWhy("proving"); o.t = travel("proving"); TLXV.swapTo(null);
    s.haul.strap = { x: 0, z: 0, yaw: 0 }; o.strap = travelWhy("proving"); o.t2 = travel("proving"); s.haul.strap = null;
    o.ok = travelWhy("proving"); o.region = TLX.regionSaved(); o.lock = SLOT.lock; o.busy = CROSS.busy; o.cur = s.cur; o.fuel = GS.fuel; return o; })()`);
  console.log("1 why", JSON.stringify(why));
  ok(/Get out first/.test(why.wheel) && /boat/.test(why.wheel) && why.t === false, "1 at the skiff's tiller the crossing is refused (16.2b2a: a truck you are in crosses, x16_carry): " + why.wheel);
  ok(/strapped/.test(why.strap) && /straps off/.test(why.strap) && why.t2 === false, "1 with the sled strapped on the trailer it is refused: " + why.strap);
  ok(why.ok === "" && why.region === "nordkinn" && !why.lock && !why.busy && why.cur === null && from(why.fuel, 11, SLED_MAX), "1 and nothing changed: the land, no lock, back on the sled with its own tank (" + why.fuel.toFixed(1) + " L)");
}

// 2: on foot beside the pickup, then the crossing
errors.length = 0;
await ev(`(() => { const r = TLXV.state().owned.find(r => r.uid === "${T.uid}"); FOOT.on = true; FOOT.x = r.x + Math.cos(r.yaw) * 2.2; FOOT.z = r.z - Math.sin(r.yaw) * 2.2; return true; })()`);
const near = await waitUntil(`TLXV.state().cur === "${T.uid}"`, 6);
const b2 = await J(`({ cur: TLXV.state().cur, veh: !!VEH.cur, foot: FOOT.on, fuel: GS.fuel, sledFuel: TLXV.state().sled && TLXV.state().sled.fuel, why: travelWhy("proving"), dSled: Math.round(Math.hypot(FOOT.x - VEH.sled.x, FOOT.z - VEH.sled.z)) })`);
console.log("2 beside", JSON.stringify(b2));
ok(near && b2.veh && b2.foot && from(b2.fuel, 37, T_MAX) && from(b2.sledFuel, 11, SLED_MAX), "2 on foot beside the pickup it is the machine you are nearest (its 37 L are the tank in hand, the sled " + b2.dSled + " m off keeps its own " + (b2.sledFuel || 0).toFixed(1) + ")");
ok(b2.why === "", "2 and the crossing is allowed from there (\"" + b2.why + "\")");
await raw("window.__old = true; true");
const go = await J(`(() => { const did = travel("proving"); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")), v = sv.x.sys.vehicles.s;
  return { did, region: sv.x.region, fuel: sv.fuel, land: v.land, cur: v.cur, sled: v.sled, t: v.owned.find(r => r.uid === "${T.uid}"), b: v.owned.find(r => r.uid === "${B.uid}"), haul: v.haul, n: v.owned.length, lock: SLOT.lock }; })()`);
console.log("2 crossing", JSON.stringify(go));
ok(go.did && go.region === "proving" && go.lock, "2 the crossing goes: the save names the proving ground and is locked");
ok(go.land === "nordkinn" && go.n === 2 && go.cur === null && go.sled === null, "2 the save files the machines under the Nordkinn, and you are on the sled in it");
ok(go.t && Math.abs(go.t.x - T.x) < 0.01 && Math.abs(go.t.z - T.z) < 0.01 && from(go.t.fuel, b2.fuel, T_MAX) && go.t.cond === 88, "2 the pickup is closed where it stands with its 37 L and its 88%");
ok(go.haul && Math.abs(go.haul.x - H.x) < 0.01 && Math.abs(go.haul.z - H.z) < 0.01 && go.b && go.b.fuel === 9, "2 the trailer and the skiff are in it as they stood");
const dep = JSON.parse(await stored());

// 3: the proving ground
const in3 = await arrive();
ok(in3, "3 the next page goes into play by itself");
await sleep(3000); await ev(SETUP); await sleep(600);
{
  const a = await J(`({ rg: RG.id, n: TLX.systems.length, fuel: GS.fuel, seen: ${SEEN}, rtT: !!TLXV.runtimeOf("${T.uid}"), rtB: !!(TLXB.rt && TLXB.rt("${B.uid}")), haulR: !!(TLXV.haulR() && TLXV.haulR().grp && TLXV.haulR().grp.visible),
    wall: (() => { const q = VEH.block(${T.x}, ${T.z}); return Math.hypot(q[0] - ${T.x}, q[1] - ${T.z}); })(), set: TLXV.state().lands.nordkinn, veh: !!VEH.cur, foot: FOOT.on,
    fin: [P.x, P.y, P.z, camera.position.y].every(v => isFinite(v)), d: Math.round(Math.hypot(P.x - depot.x, P.z - depot.z)) })`);
  console.log("3", JSON.stringify(a));
  ok(a.rg === "proving" && a.n === made.n && errors.length === 0 && a.fin, "3 it is the proving ground, every system loaded, no page error" + errs());
  ok(a.seen.land === "proving" && a.seen.here === "proving" && a.seen.n === 0 && !a.seen.haul && a.seen.cur === null && !a.veh, "3 no machine of home is this land's: none owned here, no trailer, you are on the sled");
  ok(!a.rtT && !a.rtB && !a.haulR && a.seen.pins.length === 0 && a.wall < 0.001, "3 none is built or drawn, none is on the Map, and the pickup's coordinates stop nobody");
  ok(a.fuel > 0 && a.fuel <= 40 && a.d < 30, "3 the sled stands at the landing (" + a.d + " m) with a sled's tank, not the pickup's (" + a.fuel + " L: a load fills the sled, as every load does)");
  ok(JSON.stringify(a.set.owned) === JSON.stringify(dep.x.sys.vehicles.s.owned) && JSON.stringify(a.set.haul) === JSON.stringify(dep.x.sys.vehicles.s.haul), "3 the Nordkinn's set rides in the state exactly as it left");
  ok(a.seen.far.length === 3 && a.seen.far.every(f => /@nordkinn\/on the Nordkinn$/.test(f)), "3 the three are listed as standing on the Nordkinn (" + a.seen.far.join(", ") + ")");
  const g = await ev(GTAB("trucks"));
  ok(new RegExp("88% condition, " + go.t.fuel.toFixed(0) + " of \\d+ L, parked on the Nordkinn, a crossing away\\.").test(g || ""), "3 the Trucks tab says where the pickup is: 88%, 37 L, on the Nordkinn, a crossing away");
  ok(g && /Yours stands on the Nordkinn, a crossing away\./.test(g) && /Owned \| locked/.test(g), "3 and that the sled trailer is yours and stands there (no second one for sale)");
  const gb = await ev(GTAB("boats"));
  ok(gb && /afloat on the Nordkinn, a crossing away\./.test(gb) && !bad(gb), "3 the Boats tab says the skiff is afloat on the Nordkinn, a crossing away" + (bad(gb || "") ? ": …" + bad(gb) + "…" : ""));
  const app = await boatsApp();
  ok(/^boats§/.test(app) && /In other lands/i.test(app) && /Afloat on the Nordkinn, a crossing away\./.test(app) && !/TOW HOME|LAUNCH|MARK ON MAP/.test(app) && !bad(app), "3 the Boats app opens with her under \"In other lands\": no tow, no mark, none of the words" + (bad(app) ? ": …" + bad(app) + "…" : ""));
  if (STILLS) { await ev(`FOOT.on = true; TABLET.toggle(true, "boats"); true`); await sleep(700); await shot("01_proving_boats_app"); await ev("TABLET.toggle(false); FOOT.on = false; true"); await sleep(300); }
  const c0 = await J("GS.cash");
  await ev("TLXV.buyHaul(); true"); await sleep(400);
  const t = await said(), c1 = await J("GS.cash"), h1 = await J("!!TLXV.haul()");
  ok(c1 === c0 && !h1 && t.some(x => /You already own the sled trailer\. It stands on the Nordkinn, a crossing away\./.test(x)), "3 a second trailer is refused, and says where yours is");
  const paths = await J(`(() => { const v = TLX.state("vehicles"); let n = v.owned.length; for (const k in v.lands) n += v.lands[k].owned.length; return n; })()`);
  ok(paths === 2, "3 what you own is still two machines in all (" + paths + ")");
}
// a truck and a skiff got there
{
  const got = await J(`(() => { GS.cash = 60000; modVeh("pickup"); TLXB.buy(); const s = TLXV.state(), t = s.owned.find(r => r.id === "pickup"), b = s.owned.find(r => r.id === TLXB.ROW.id); if (t) t.fuel = 21; save();
    return { t, b, seq: s.seq, n: s.owned.length, uids: s.owned.map(r => r.uid), pins: TABLET.layerPts("vehicles").map(p => p.name) }; })()`);
  console.log("3 got", JSON.stringify(got));
  ok(got.t && got.b && got.n === 2 && got.seq > made.seq && !got.uids.includes(T.uid) && !got.uids.includes(B.uid), "3 a pickup and a skiff got there are this land's, with ids no machine at home has (" + got.uids.join(", ") + ")");
  await sleep(1500);
  const dr = await J(`({ rt: !!TLXV.runtimeOf("${got.t.uid}"), vis: TLXV.runtimeOf("${got.t.uid}") ? TLXV.runtimeOf("${got.t.uid}").grp.visible : false, pins: TABLET.layerPts("vehicles").map(p => p.name) })`);
  ok(dr.rt && dr.vis && dr.pins.length === 2, "3 they are drawn and on the Map (" + dr.pins.join(", ") + ")");
  if (STILLS) await still("02_proving_pickup", got.t.x, got.t.z);
  errors.length = 0;
  await reload(); await ev(SETUP); await ev(REC); await sleep(2000);
  const r = await J(`({ rg: RG.id, seen: ${SEEN}, t: TLXV.state().owned.find(r => r.uid === "${got.t.uid}"), home: TLXV.state().lands.nordkinn })`);
  console.log("3 reload", JSON.stringify(r.seen));
  ok(r.rg === "proving" && r.seen.n === 2 && r.t && r.t.fuel === 21 && r.seen.far.length === 3 && JSON.stringify(r.home.owned) === JSON.stringify(dep.x.sys.vehicles.s.owned) && errors.length === 0, "3 a save and a plain reload there: the two are there, the three at home untouched, no page error" + errs());
}

// 4: home, by the game's own reload
errors.length = 0;
await raw("window.__old = true; true");
const back = await J(`(() => { const did = travel("nordkinn"); const v = JSON.parse(localStorage.getItem("tracklayer.save.v2")).x.sys.vehicles.s; return { did, land: v.land, n: v.owned.length, home: v.lands.nordkinn.owned.length }; })()`);
ok(back.did && back.land === "proving" && back.n === 2 && back.home === 2, "4 the way back: the save files the two under the proving ground, the Nordkinn's set beside them");
const in4 = await arrive();
ok(in4, "4 the game loads the page again by itself and goes into play");
await sleep(3000); await ev(SETUP); await sleep(1500);
{
  const fp = await J(FP);
  const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
  if (!good) console.log("  got", JSON.stringify(fp));
  ok(good && fp.rg === "nordkinn", "4 home: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
  const a = await J(`(() => { const s = TLXV.state(), t = s.owned.find(r => r.uid === "${T.uid}"), b = s.owned.find(r => r.uid === "${B.uid}"), R = TLXV.runtimeOf("${T.uid}");
    return { n: TLX.systems.length, on: TLX.systems.filter(d => d.on).length, seen: ${SEEN}, t, b, haul: s.haul, fuel: GS.fuel, vis: !!(R && R.grp.visible), at: R ? Math.hypot(R.grp.position.x - t.x, R.grp.position.z - t.z) : -1,
      haulVis: !!(TLXV.haulR() && TLXV.haulR().grp && TLXV.haulR().grp.visible), wall: (() => { const q = VEH.block(t.x, t.z); return Math.hypot(q[0] - t.x, q[1] - t.z); })() }; })()`);
  console.log("4", JSON.stringify(a));
  ok(a.n === made.n && a.on === a.n && errors.length === 0, "4 every system runs again, no page error" + errs());
  ok(a.seen.land === "nordkinn" && a.seen.n === 2 && a.seen.haul && a.seen.cur === null && a.fuel > 0 && a.fuel <= 40, "4 the Nordkinn's machines are the live ones again, and you are on the sled");
  ok(a.t && Math.abs(a.t.x - T.x) < 0.01 && Math.abs(a.t.z - T.z) < 0.01 && a.t.fuel === go.t.fuel && a.t.cond === 88, "4 the pickup is at its spot with its 37 L and its 88%");
  ok(a.b && Math.abs(a.b.x - B.x) < 0.01 && Math.abs(a.b.z - B.z) < 0.01 && a.b.fuel === 9 && a.haul && Math.abs(a.haul.x - H.x) < 0.01 && Math.abs(a.haul.z - H.z) < 0.01, "4 the skiff is on her berth with her 9 L and the trailer where it stood");
  ok(a.vis && a.at >= 0 && a.at < 0.5 && a.haulVis && a.wall > 0.5 && a.seen.pins.includes("Pickup") && a.seen.pins.includes("Sled trailer"), "4 they are drawn there, on the Map, and the pickup stops the walker again");
  ok(a.seen.far.length === 2 && a.seen.far.every(f => /@proving\/in the proving ground$/.test(f)), "4 the two left abroad are listed as in the proving ground (" + a.seen.far.join(", ") + ")");
  const g = await ev(GTAB("trucks")), gb = await ev(GTAB("boats"));
  ok(/21 of \d+ L, parked in the proving ground, a crossing away\./.test(g || "") && /afloat in the proving ground, a crossing away\./.test(gb || "") && /Owned · \d+%/.test(g || ""), "4 the garage's tabs say so, and the trailer's row is its own again");
  const inT = await J(`(() => { FOOT.on = false; TLXV.swapTo("${T.uid}"); const o = { cur: TLXV.state().cur, fuel: GS.fuel, veh: !!VEH.cur, sled: TLXV.state().sled && TLXV.state().sled.fuel, d: Math.hypot(P.x - ${T.x}, P.z - ${T.z}) }; TLXV.swapTo(null); o.back = GS.fuel; return o; })()`);
  ok(inT.cur === T.uid && inT.veh && from(inT.fuel, go.t.fuel, T_MAX) && inT.d < 0.5 && from(inT.back, inT.sled, SLED_MAX) && inT.sled <= SLED_MAX, "4 the pickup can be got into (its 37 L in hand, the sled keeps its own " + inT.sled + ") and left again");
  if (STILLS) await still("03_home_pickup_where_left", T.x, T.z);
  await ev("save(); true"); await sleep(300);
}

// 5: junk in the land fields, and a land this build does not have
{
  const p = JSON.parse(await stored());
  const v = p.x.sys.vehicles.s; v.land = 7; v.lands = "junk"; p.x.region = "zzz";
  errors.length = 0;
  await reload(p); await ev(SETUP); await sleep(1500);
  const a = await J(`({ rg: RG.id, saved: TLX.regionSaved(), seen: ${SEEN} })`);
  console.log("5", JSON.stringify(a));
  ok(a.rg === "nordkinn" && a.saved === "zzz" && a.seen.land === "nordkinn" && a.seen.n === 2 && a.seen.haul && a.seen.far.length === 0 && errors.length === 0, "5 a junk land, junk lands and an unknown land's name: the Nordkinn, the two machines and the trailer kept, no page error" + errs());
  const q = JSON.parse(JSON.stringify(p)); q.x.region = "nordkinn"; q.x.sys.vehicles.s.land = "elsewhere"; q.x.sys.vehicles.s.lands = { nordkinn: { owned: [{ uid: "v901", id: "pickup", x: T.x + 9, z: T.z, yaw: 0, fuel: 5, cond: 50, load: [] }], haul: null, rig: null } };
  errors.length = 0;
  await reload(q); await ev(SETUP); await sleep(1500);
  const b = await J(`({ seen: ${SEEN}, set: TLXV.state().lands.elsewhere })`);
  console.log("5b", JSON.stringify(b.seen));
  ok(b.seen.land === "nordkinn" && b.seen.n === 1 && b.seen.ids[0] === "pickup" && b.set && b.set.owned.length === 2 && b.seen.far.length === 3 && b.seen.far.every(f => /in another land$/.test(f)) && errors.length === 0, "5 machines filed under a land this build has never heard of are kept, listed \"in another land\", and this land's own set is taken out" + errs());
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
