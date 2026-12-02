// Expansion 16.2b2a: the truck you drive aboard crosses with you. At the wheel of a wheeled truck the crossing goes:
// the truck's record moves from the set of the land you leave to the set of the land you reach, set down on clear
// ground beside the landing with its tank and its dents; the sled trailer on its ball (and the sled strapped on it)
// and a rig on its hitch come by the same move; you arrive at the wheel. A boat, a truck wearing a plow blade and a
// strapped sled on a trailer that is not behind this truck are refused, each with its own line.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_carry.mjs  (NOSTILLS=1: no stills)
//  1 at home: two pickups, the sled trailer, a skiff; the refusals at a wheel
//  2 out, at the wheel of the first pickup, the trailer on its ball and the sled strapped on: the card, the save
//  3 the proving ground: at the wheel by the landing, the tank and condition kept, the trailer coupled behind, the
//    sled on its deck, the other pickup and the skiff listed at home; out of the truck and back in; a plain reload
//  4 home again in the pickup with a rig on its hitch, the trailer left abroad: the fingerprint, the pickup by the
//    quay (not at its old spot), the other pickup and the skiff where they stood, the trailer listed abroad
//  5 a note for a truck that is not there, for a boat, for another land: you arrive on the sled, nothing is lost
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
// a tank read a few seconds on is not the number set (a pump beside the machine fills it): at least what was set, under the tank's size
const from = (a, lo, hi) => typeof a === "number" && a >= lo - 0.001 && a <= hi;
const SLED_MAX = 40, T_MAX = 70.01;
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
// no tutSkip / FOOT here: after a crossing in a truck you are at its wheel, and the scenario must not move you
const CALM = `(() => { TUT.stage = 99; crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|undefined/i;
const GTAB = id => `(() => { const t = VEH.tabs.find(t => t.id === "${id}"); if (!t) return null; const body = document.createElement("div");
  t.render(body, (name, desc, price, cls) => { const e = document.createElement("div"); e.innerHTML = [name, desc, price, cls || "open"].join(" | "); body.appendChild(e); }); return body.textContent.replace(/\\s+/g, " "); })()`;
// where everything is: the live set, who you are in, what the truck tows, where the sled is
const SEEN = `(() => { const s = TLXV.state(), c = s.cur == null ? null : s.owned.find(r => r.uid === s.cur), h = s.haul, L = RG.landing;
  const ball = c ? TLXV.ballOf(c.uid) : null, cp = h ? TLXV.haulCoupler(h) : null, R = c ? TLXV.runtimeOf(c.uid) : null;
  const deck = h && h.strap ? TLXV.haulWorld(h, h.strap.x, h.strap.z) : null;
  return { land: s.land, here: TLXV.land(), carry: s.carry === undefined ? null : s.carry, ids: s.owned.map(r => r.uid + ":" + r.id), cur: s.cur, veh: !!VEH.cur, foot: FOOT.on, fuel: GS.fuel,
    rec: c ? { x: c.x, z: c.z, yaw: c.yaw, fuel: c.fuel, cond: c.cond, bog: c.bog || null, out: c.out || null } : null,
    atP: c ? Math.hypot(P.x - c.x, P.z - c.z) : -1, dLand: Math.hypot(P.x - L.x, P.z - L.z), wet: isWater(P.x, P.z) || isSea(P.x, P.z), ob: !!obNear(P.x, P.z, 1.2),
    drawn: !!(R && R.grp.visible), fin: [P.x, P.y, P.z, camera.position.y].every(v => isFinite(v)),
    haul: h ? { on: h.on, strap: h.strap, gap: ball && cp ? Math.hypot(ball[0] - cp[0], ball[1] - cp[1]) : -1, wet: isWater(h.x, h.z) || isSea(h.x, h.z), vis: !!(TLXV.haulR() && TLXV.haulR().grp && TLXV.haulR().grp.visible) } : null,
    sled: s.sled ? { fuel: s.sled.fuel, dLand: Math.hypot(s.sled.x - L.x, s.sled.z - L.z), dDeck: deck ? Math.hypot(s.sled.x - deck[0], s.sled.z - deck[1]) : -1, dTruck: c ? Math.hypot(s.sled.x - c.x, s.sled.z - c.z) : -1 } : null,
    rig: s.rig ? { on: s.rig.on, kind: s.rig.kind } : null, tow: { kind: TOW.kind, d: ball ? Math.hypot(TOW.x - ball[0], TOW.z - ball[1]) : -1 },
    lands: Object.keys(s.lands || {}), far: TLXV.far().map(f => (f.haul ? "haul" : f.r.uid) + "@" + f.land + "/" + f.on), pins: TABLET.layerPts("vehicles").map(p => p.name),
    came: TLXV.came() }; })()`;
const said = async () => { const a = await J("window.__tsaw.concat((TOASTQ || []).map(t => t.msg))"); await ev("window.__tsaw.length = 0; true"); return a; };
const CAMK = `(() => { if (window.__camHk) return true; window.__camHk = true; const r0 = renderer.render.bind(renderer);
  renderer.render = (s, c) => { const o = window.__cm; if (o && c === camera) { c.position.set(o[0], o[1], o[2]); c.lookAt(o[3], o[4], o[5]); c.updateMatrixWorld(true); } return r0(s, c); }; return true; })()`;
async function still(name) {
  await ev(CAMK);
  const h0 = await J("GS.hour");
  await ev(`(() => { GS.hour = Math.floor(GS.hour / 24) * 24 + 12; const x = P.x, z = P.z, y = surf(x, z), a = P.yaw + 2.2; window.__cm = [x + Math.sin(a) * 12, y + 4.2, z + Math.cos(a) * 12, x - Math.sin(P.yaw) * 3, y + 0.9, z - Math.cos(P.yaw) * 3]; return true; })()`);
  await sleep(1500); await shot(name);
  await ev(`window.__cm = null; GS.hour = ${h0} + 0.001; camState.init = false; true`); await sleep(300);
}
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
await ev(CALM); await ev("FOOT.on = false; true"); await ev(REC); await sleep(400);

// 1: at home
const made = await J(`(() => { GS.cash = 90000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false);
  GS.fuel = 11; TLXV.buy("pickup"); TLXV.buy("pickup"); TLXV.buyHaul(); TLXB.buy();
  const s = TLXV.state(), ts = s.owned.filter(r => r.id === "pickup"), b = s.owned.find(r => r.id === TLXB.ROW.id);
  if (ts[0]) { ts[0].fuel = 37; ts[0].cond = 88; } if (ts[1]) { ts[1].fuel = 52; ts[1].cond = 71; } if (b) b.fuel = 9;
  save(); return { t: ts[0], t2: ts[1], b, haul: s.haul, land: s.land, n: TLX.systems.length, L: RG.landing }; })()`);
console.log("1", JSON.stringify(made));
ok(made.t && made.t2 && made.b && made.haul && made.land === "nordkinn", "1 at home: two pickups, the sled trailer and a skiff, all the Nordkinn's");
const T = made.t, T2 = made.t2, B = made.b, H = made.haul;
{
  const why = await J(`(() => { const o = {}, s = TLXV.state(), pl = TLX.state("plow");
    FOOT.on = false; TLXV.swapTo("${B.uid}"); o.boat = travelWhy("proving"); o.tb = travel("proving"); TLXV.swapTo(null);
    TLXV.swapTo("${T.uid}"); o.free = travelWhy("proving");
    pl.blades["${T.uid}"] = { id: "b23", cond: 100, throw: "r" }; o.blade = travelWhy("proving"); o.t1 = travel("proving"); delete pl.blades["${T.uid}"];
    s.haul.strap = { x: 0, z: 0.3, yaw: 0 }; o.strap = travelWhy("proving"); o.t2 = travel("proving"); s.haul.strap = null;
    o.after = travelWhy("proving"); TLXV.swapTo(null);
    o.region = TLX.regionSaved(); o.lock = SLOT.lock; o.busy = CROSS.busy; o.cur = s.cur; o.carry = s.carry === undefined ? null : s.carry; return o; })()`);
  console.log("1 why", JSON.stringify(why));
  ok(/boat does not make the crossing/.test(why.boat) && why.tb === false, "1 at the skiff's tiller the crossing is refused: " + why.boat);
  ok(why.free === "" && why.after === "", "1 at the pickup's wheel it is allowed (it used to say \"Get out first\")");
  ok(/plow blade/.test(why.blade) && /stays here/.test(why.blade) && why.t1 === false, "1 with a plow blade on the pickup it is refused: " + why.blade);
  ok(/strapped/.test(why.strap) && /not behind this truck/.test(why.strap) && why.t2 === false, "1 with the sled strapped on a trailer that is not on this pickup's ball it is refused: " + why.strap);
  ok(why.region === "nordkinn" && !why.lock && !why.busy && why.cur === null && why.carry === null, "1 and nothing changed: the land, no lock, no note left in the state");
}

// 2: out at the wheel, the trailer on the ball, the sled strapped on its deck
errors.length = 0;
const set2 = await J(`(() => { const s = TLXV.state(), h = s.haul, r = s.owned.find(r => r.uid === "${T.uid}"), L = TLXV.HAUL.L;
  FOOT.on = false; TLXV.swapTo(r.uid);
  const b = TLXV.ballOf(r.uid); h.yaw = P.yaw; h.x = b[0] - Math.sin(P.yaw) * L; h.z = b[1] - Math.cos(P.yaw) * L; h.on = r.uid; h.ramp = 0;
  h.strap = { x: 0, z: 0, yaw: 0 };
  return { cur: s.cur, sledFuel: s.sled && s.sled.fuel, fuel: GS.fuel, gap: Math.hypot(b[0] - TLXV.haulCoupler(h)[0], b[1] - TLXV.haulCoupler(h)[1]) }; })()`);
await sleep(1200);
const pre = await J(`({ why: travelWhy("proving"), seen: ${SEEN} })`);
console.log("2 before", JSON.stringify(set2), JSON.stringify(pre.seen.haul), JSON.stringify(pre.seen.sled));
ok(pre.why === "" && pre.seen.cur === T.uid && pre.seen.veh && !pre.seen.foot && pre.seen.haul.on === T.uid && pre.seen.haul.strap && pre.seen.sled.dDeck < 0.4, "2 at the wheel, the trailer coupled, the sled strapped on its deck (" + pre.seen.sled.dDeck.toFixed(2) + " m off its strap spot): the crossing is allowed");
if (STILLS) await still("01_home_before");
await raw("window.__old = true; true");
const go = await J(`(() => { const did = travel("proving"); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")), v = sv.x.sys.vehicles.s;
  return { did, card: $("blackMsg").textContent, region: sv.x.region, land: v.land, cur: v.cur, carry: v.carry, sled: v.sled, t: v.owned.find(r => r.uid === "${T.uid}"), n: v.owned.length, haulOn: v.haul && v.haul.on, lock: SLOT.lock }; })()`);
console.log("2 crossing", JSON.stringify(go));
ok(go.did && go.region === "proving" && go.lock, "2 the crossing goes: the save names the proving ground and is locked");
ok(/The pickup and the sled trailer behind it, your sled strapped on, cross with you\./.test(go.card), "2 the card says what crosses with you: " + go.card);
ok(go.land === "nordkinn" && go.n === 3 && go.cur === T.uid && go.carry && go.carry.uid === T.uid && go.carry.to === "proving" && go.haulOn === T.uid, "2 the save is the Nordkinn's set with you in the pickup and a note naming it and where to");
ok(go.t && from(go.t.fuel, 37, T_MAX) && go.t.cond === 88 && go.sled && from(go.sled.fuel, 11, SLED_MAX), "2 its tank (" + (go.t ? go.t.fuel.toFixed(1) : "?") + " L), its 88% and the sled's own tank are in it");
const tFuel = go.t ? go.t.fuel : 37, sFuel = go.sled ? go.sled.fuel : 11;

// 3: the proving ground
const in3 = await arrive();
ok(in3, "3 the next page goes into play by itself");
await sleep(3500); await ev(CALM); await sleep(800);
{
  const a = await J(`({ rg: RG.id, n: TLX.systems.length, seen: ${SEEN}, home: TLXV.state().lands.nordkinn })`);
  console.log("3", JSON.stringify(a.seen));
  const s = a.seen, t = await said();
  ok(a.rg === "proving" && a.n === made.n && errors.length === 0 && s.fin, "3 it is the proving ground, every system loaded, no page error" + errs());
  ok(s.land === "proving" && s.carry === null && s.cur === T.uid && s.veh && !s.foot && s.atP < 0.6 && s.drawn, "3 you are at the wheel of the same pickup (" + T.uid + "), drawn where you sit, and the note is gone");
  ok(s.rec && from(s.rec.fuel, tFuel - 0.5, T_MAX) && from(s.fuel, tFuel - 0.5, T_MAX) && s.rec.cond === 88 && !s.rec.bog && !s.rec.out, "3 with its tank (" + (s.fuel || 0).toFixed(1) + " L) and its 88%");
  ok(s.dLand >= 7 && s.dLand <= 40 && !s.wet && !s.ob, "3 set down on clear dry ground " + s.dLand.toFixed(0) + " m from the landing");
  ok(s.haul && s.haul.on === T.uid && s.haul.gap < 0.3 && !s.haul.wet && s.haul.vis, "3 the sled trailer is on its ball behind it (" + (s.haul ? s.haul.gap.toFixed(2) : "?") + " m coupler to ball), drawn, on dry ground");
  ok(s.haul && s.haul.strap && s.sled && s.sled.dDeck < 0.4 && from(s.sled.fuel, sFuel, SLED_MAX), "3 and the sled is strapped on its deck with its own tank (" + (s.sled ? s.sled.fuel.toFixed(1) : "?") + " L)");
  ok(a.home && a.home.owned.length === 2 && !a.home.owned.some(r => r.uid === T.uid) && a.home.haul === null && a.home.owned.some(r => r.uid === T2.uid && r.fuel === 52 && r.cond === 71 && Math.abs(r.x - T2.x) < 0.01) && a.home.owned.some(r => r.uid === B.uid && r.fuel === 9), "3 it is not at home any more: the Nordkinn's set holds the other pickup (52 L, 71%, its spot) and the skiff, no trailer");
  ok(s.far.length === 2 && s.far.every(f => /@nordkinn\/on the Nordkinn$/.test(f)) && s.ids.length === 1, "3 the two left behind are listed as on the Nordkinn (" + s.far.join(", ") + "), and this land has the one pickup");
  const line = t.find(x => /came across with you/.test(x)) || "";
  ok(/The landing: .* on the crossing\. The pickup and the sled trailer behind it, your sled strapped on, came across with you\./.test(line) && !BAD.test(line), "3 the arrival line says so: " + (line || t.join(" | ")));
  const g = await ev(GTAB("trucks"));
  ok(/52 of \d+ L, parked on the Nordkinn, a crossing away\./.test(g || "") && /Owned · \d+%/.test(g || "") && !/Yours stands/.test(g || ""), "3 the Trucks tab: the other pickup on the Nordkinn, the trailer's row its own (it is here)");
  if (STILLS) await still("02_proving_arrived");
  // out of the truck, onto the sled, back in
  const io = await J(`(() => { const s = TLXV.state(), o = {}; s.haul.strap = null; TLXV.swapTo(null); o.cur = s.cur; o.sledFuel = GS.fuel; o.veh = !!VEH.cur; o.dT = Math.hypot(P.x - ${s.rec.x}, P.z - ${s.rec.z});
    TLXV.swapTo("${T.uid}"); o.back = s.cur; o.fuel = GS.fuel; o.at = Math.hypot(P.x - ${s.rec.x}, P.z - ${s.rec.z}); return o; })()`);
  ok(io.cur === null && !io.veh && from(io.sledFuel, sFuel, SLED_MAX) && io.dT < 12 && io.back === T.uid && from(io.fuel, tFuel - 0.5, T_MAX) && io.at < 0.6, "3 off the straps you can take the sled (" + io.sledFuel.toFixed(1) + " L, " + io.dT.toFixed(1) + " m from the pickup) and get back in the pickup");
  await ev("save(); true"); await sleep(300);
  errors.length = 0;
  await reload(); await ev(CALM); await ev(REC); await sleep(2000);
  const r = await J(`({ rg: RG.id, seen: ${SEEN} })`);
  console.log("3 reload", JSON.stringify(r.seen.rec), r.seen.cur);
  ok(r.rg === "proving" && r.seen.cur === T.uid && r.seen.veh && r.seen.ids.length === 1 && Math.abs(r.seen.rec.x - s.rec.x) < 0.5 && Math.abs(r.seen.rec.z - s.rec.z) < 0.5 && r.seen.haul && r.seen.haul.on === T.uid && r.seen.far.length === 2 && r.seen.came === null && errors.length === 0, "3 a save and a plain reload there: the same pickup at the same spot with its trailer, nothing carried twice, no page error" + errs());
}

// 4: home again in the pickup, a rig on its hitch, the trailer left in the proving ground
errors.length = 0;
const set4 = await J(`(() => { const s = TLXV.state(), h = s.haul; FOOT.on = false; if (s.cur !== "${T.uid}") TLXV.swapTo("${T.uid}");
  h.on = null; h.x += Math.cos(P.yaw) * 9; h.z -= Math.sin(P.yaw) * 9;
  GS.own.parts.hitch = "trailer"; const b = TLXV.ballOf("${T.uid}"), len = HITCH.trailer.len;
  TOW.kind = "trailer"; TOW.x = b[0] - Math.sin(P.yaw) * len; TOW.z = b[1] - Math.cos(P.yaw) * len; TOW.yaw = P.yaw; TOW.y = surf(TOW.x, TOW.z);
  s.rig = { on: "${T.uid}", kind: "trailer", x: TOW.x, z: TOW.z, yaw: TOW.yaw }; restat();
  return { why: travelWhy("nordkinn"), rig: TLXV.rigOn(), hx: h.x, hz: h.z, d: Math.hypot(TOW.x - b[0], TOW.z - b[1]) }; })()`);
console.log("4 before", JSON.stringify(set4));
ok(set4.why === "" && set4.rig === T.uid, "4 the trailer uncoupled and left, a cargo trailer on the pickup's hitch: the way back is allowed");
await sleep(600);
await raw("window.__old = true; true");
const back = await J(`(() => { const did = travel("nordkinn"); const v = JSON.parse(localStorage.getItem("tracklayer.save.v2")).x.sys.vehicles.s; return { did, card: $("blackMsg").textContent, land: v.land, carry: v.carry, rig: v.rig, home: v.lands.nordkinn.owned.length }; })()`);
console.log("4 crossing", JSON.stringify(back));
ok(back.did && back.land === "proving" && back.carry && back.carry.to === "nordkinn" && back.home === 2, "4 the way back: the save is the proving ground's set with the note for the Nordkinn");
ok(/The pickup and the trailer on its hitch cross with you\./.test(back.card), "4 the card: " + back.card);
const in4 = await arrive();
ok(in4, "4 the game loads the page again by itself and goes into play");
await sleep(3500); await ev(CALM); await sleep(1200);
{
  const fp = await J(FP);
  const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
  if (!good) console.log("  got", JSON.stringify(fp));
  ok(good && fp.rg === "nordkinn", "4 home: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
  const a = await J(`({ n: TLX.systems.length, on: TLX.systems.filter(d => d.on).length, seen: ${SEEN}, t2: TLXV.state().owned.find(r => r.uid === "${T2.uid}"), b: TLXV.state().owned.find(r => r.uid === "${B.uid}"), away: TLXV.state().lands.proving, yard: yardAt(P.x, P.z) })`);
  console.log("4", JSON.stringify(a.seen));
  const s = a.seen, t = await said();
  ok(a.n === made.n && a.on === a.n && errors.length === 0 && s.fin, "4 every system runs again, no page error" + errs());
  ok(s.land === "nordkinn" && s.cur === T.uid && s.veh && !s.foot && s.atP < 0.6 && s.drawn && s.ids.length === 3, "4 you are at the wheel of the pickup, and the Nordkinn has its three machines again");
  const dOld = Math.hypot(s.rec.x - T.x, s.rec.z - T.z);
  ok(s.dLand >= 7 && s.dLand <= 40 && !s.wet && !s.ob && dOld > 3 && from(s.rec.fuel, tFuel - 1, T_MAX) && s.rec.cond === 88, "4 it stands by the quay (" + s.dLand.toFixed(0) + " m, plowed " + (+a.yard).toFixed(1) + "), not at its old spot (" + dOld.toFixed(0) + " m off), with its tank and its 88%");
  ok(s.rig && s.rig.on === T.uid && s.rig.kind === "trailer" && s.tow.kind === "trailer" && s.tow.d > 1.5 && s.tow.d < 4, "4 the cargo trailer is on its hitch behind it (" + s.tow.d.toFixed(2) + " m from the ball)");
  ok(a.t2 && Math.abs(a.t2.x - T2.x) < 0.01 && Math.abs(a.t2.z - T2.z) < 0.01 && a.t2.fuel === 52 && a.t2.cond === 71 && a.b && Math.abs(a.b.x - B.x) < 0.01 && a.b.fuel === 9, "4 the other pickup and the skiff are where they stood, as they stood");
  ok(!s.haul && a.away && a.away.owned.length === 0 && a.away.haul && Math.abs(a.away.haul.x - set4.hx) < 0.01 && s.far.length === 1 && /^haul@proving\/in the proving ground$/.test(s.far[0]), "4 the sled trailer stayed where you left it, and is listed as in the proving ground");
  const line = t.find(x => /came across with you/.test(x)) || "";
  ok(/The pickup and the trailer on its hitch came across with you: your sled stands beside it\./.test(line), "4 the arrival line: " + (line || t.join(" | ")));
  ok(s.sled && s.sled.dLand < 2 && s.sled.dTruck >= 6.5, "4 the sled stands at the quay where a crossing puts it (" + s.sled.dLand.toFixed(1) + " m), " + s.sled.dTruck.toFixed(1) + " m from the pickup");
  const g = await ev(GTAB("trucks"));
  ok(/Yours stands in the proving ground, a crossing away\./.test(g || ""), "4 the Trucks tab says where the trailer is");
  if (STILLS) await still("03_home_arrived");
  await ev(`TLXV.swapTo(null); GS.own.parts.hitch = "none"; save(); true`); await sleep(300);
}

// 5: notes that name nothing that can cross
{
  const p = JSON.parse(await stored());
  const q = JSON.parse(JSON.stringify(p)); q.x.region = "proving"; q.x.sys.vehicles.s.carry = { uid: "v999", to: "proving" };
  errors.length = 0;
  await reload(q); await ev(CALM); await sleep(1500);
  const a = await J(`({ rg: RG.id, seen: ${SEEN}, home: TLXV.state().lands.nordkinn.owned.length })`);
  ok(a.rg === "proving" && a.seen.cur === null && !a.seen.veh && a.seen.ids.length === 0 && a.home === 3 && a.seen.carry === null && errors.length === 0, "5 a note for a truck that is not there: you land on the sled, the Nordkinn keeps its three, no page error" + errs());
  const q2 = JSON.parse(JSON.stringify(p)); q2.x.region = "proving"; q2.x.sys.vehicles.s.carry = { uid: B.uid, to: "proving" };
  errors.length = 0;
  await reload(q2); await ev(CALM); await sleep(1500);
  const b = await J(`({ rg: RG.id, seen: ${SEEN}, home: TLXV.state().lands.nordkinn.owned.map(r => r.uid) })`);
  ok(b.rg === "proving" && b.seen.cur === null && b.seen.ids.length === 0 && b.home.includes(B.uid) && errors.length === 0, "5 a note for the skiff: she stays on her berth at home" + errs());
  const q3 = JSON.parse(JSON.stringify(p)); q3.x.sys.vehicles.s.carry = { uid: T.uid, to: "proving" }; q3.x.sys.vehicles.s.cur = null;
  errors.length = 0;
  await reload(q3); await ev(CALM); await sleep(1500);
  const c = await J(`({ rg: RG.id, seen: ${SEEN} })`);
  ok(c.rg === "nordkinn" && c.seen.ids.length === 3 && c.seen.carry === null && c.seen.came === null && errors.length === 0, "5 a note left by a crossing that never happened (the save still says the Nordkinn): taken away, nothing moves" + errs());
  const q4 = JSON.parse(JSON.stringify(p)); q4.x.region = "proving"; q4.x.sys.vehicles.s.carry = "junk";
  errors.length = 0;
  await reload(q4); await ev(CALM); await sleep(1500);
  const d = await J(`({ rg: RG.id, seen: ${SEEN} })`);
  ok(d.rg === "proving" && d.seen.cur === null && d.seen.ids.length === 0 && d.seen.far.length === 3 && !!d.seen.haul && errors.length === 0, "5 a junk note: you land on the sled, the three machines listed at home (" + d.seen.far.join(", ") + "), the trailer here" + errs());
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
