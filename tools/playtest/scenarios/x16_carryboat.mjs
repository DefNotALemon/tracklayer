// Expansion 16.2b2b1: the boat you steer aboard crosses with you. At the tiller of your skiff the crossing goes: her
// record moves from the set of the land you leave to the set of the land you reach, she floats on a free berth at
// that land's first jetty (or lies off its end when both berths are taken) with her tank and her hull as they were,
// you arrive at her tiller and the sled stands at the landing. Under tow she is refused. Who tows in a land with no
// harbour has its own words. A damaged record's condition (null) is sound (beta 0432 #3).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_carryboat.mjs  (NOSTILLS=1: no stills)
//  1 at home: a pickup and two skiffs; the refusal under tow; the tow's words at home
//  2 out at the first skiff's tiller: the card, the save
//  3 the proving ground: at her tiller afloat on a berth of the jetty, tank and hull kept, not at home any more, the
//    arrival line, the Boats app, the tow's words there, off onto the sled and back aboard, a plain reload
//  4 home again at her tiller: the fingerprint, she is on a berth of the quay jetty, the others as they stood
//  5 both berths taken where she lands: she lies off the jetty's end; a record with cond null
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const from = (a, lo, hi) => typeof a === "number" && a >= lo - 0.001 && a <= hi;
const B_MAX = 25.01;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const WANT = { hg: "33b5a760", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4053 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
const CALM = `(() => { TUT.stage = 99; crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|harbour|NaN|undefined/i;
// where everything is: the live set, the boat you are in, the water under her, the jetty, the sled
const SEEN = `(() => { const s = TLXV.state(), c = s.cur == null ? null : s.owned.find(r => r.uid === s.cur), L = RG.landing, D = TLXB.DOCKS[0], R = c ? TLXB.rt(c.uid) : null;
  const e = D ? TLXB.dockEnd(D) : null, at = TLXB.dockAt(P.x, P.z);
  const others = s.owned.filter(r => r !== c && r.id === TLXB.ROW.id).map(r => Math.hypot(r.x - P.x, r.z - P.z));
  return { land: s.land, here: TLXV.land(), carry: s.carry === undefined ? null : s.carry, ids: s.owned.map(r => r.uid + ":" + r.id), cur: s.cur, veh: !!VEH.cur, foot: FOOT.on, fuel: GS.fuel,
    rec: c ? { x: c.x, z: c.z, yaw: c.yaw, fuel: c.fuel, cond: c.cond, hard: c.hard || null } : null,
    atP: c ? Math.hypot(P.x - c.x, P.z - c.z) : -1, sea: isSea(P.x, P.z), dep: +TLXB.depthAt(P.x, P.z).toFixed(2), atDock: !!at && at === D, dEnd: e ? Math.hypot(P.x - e.x, P.z - e.z) : -1,
    where: c ? TLXB.whereOf(c).text : "", drawn: !!(R && R.grp.visible), fin: [P.x, P.y, P.z, camera.position.y].every(v => isFinite(v)), py: P.y, wl: wlvAt(P.x, P.z),
    near: others.length ? Math.min.apply(null, others) : -1,
    sled: s.sled ? { fuel: s.sled.fuel, dLand: Math.hypot(s.sled.x - L.x, s.sled.z - L.z), wet: isWater(s.sled.x, s.sled.z) || isSea(s.sled.x, s.sled.z) } : null,
    lands: Object.keys(s.lands || {}), far: TLXV.far().map(f => (f.haul ? "haul" : f.r.uid) + "@" + f.land + "/" + f.on), came: TLXV.came() }; })()`;
const said = async () => { const a = await J("window.__tsaw.concat((TOASTQ || []).map(t => t.msg))"); await ev("window.__tsaw.length = 0; true"); return a; };
const boatsApp = async () => { await ev(`FOOT.on = true; TABLET.toggle(true, "boats"); true`); await sleep(500); const t = await ev(`(TABLET.open ? TABLET.app + "§" : "shut§") + ($("tabS") ? $("tabS").innerText : "")`); await ev("TABLET.toggle(false); FOOT.on = false; true"); await sleep(200); return String(t).replace(/\s+/g, " "); };
const CAMK = `(() => { if (window.__camHk) return true; window.__camHk = true; const r0 = renderer.render.bind(renderer);
  renderer.render = (s, c) => { const o = window.__cm; if (o && c === camera) { c.position.set(o[0], o[1], o[2]); c.lookAt(o[3], o[4], o[5]); c.updateMatrixWorld(true); } return r0(s, c); }; return true; })()`;
async function still(name) {
  await ev(CAMK);
  const h0 = await J("GS.hour");
  await ev(`(() => { GS.hour = Math.floor(GS.hour / 24) * 24 + 12; const x = P.x, z = P.z, L = RG.landing, y = Math.max(surf(x, z), P.y), a = Math.atan2(x - L.x, z - L.z) + 0.9; window.__cm = [x + Math.sin(a) * 13, y + 5, z + Math.cos(a) * 13, x, y + 0.6, z]; return true; })()`);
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
const made = await J(`(() => { GS.cash = 90000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false); TLX.setOn("stormwear", false);
  TLXV.buy("pickup"); TLXB.buy(); TLXB.buy();
  const s = TLXV.state(), t = s.owned.find(r => r.id === "pickup"), bs = s.owned.filter(r => r.id === TLXB.ROW.id);
  if (t) { t.fuel = 37; t.cond = 88; } if (bs[0]) { bs[0].fuel = 9; bs[0].cond = 64; } if (bs[1]) { bs[1].fuel = 14; bs[1].cond = 91; }
  save(); return { t, b: bs[0], b2: bs[1], land: s.land, n: TLX.systems.length, kind: TLXB.ROW.kind }; })()`);
console.log("1", JSON.stringify(made));
ok(made.t && made.b && made.b2 && made.land === "nordkinn", "1 at home: a pickup and two skiffs, all the Nordkinn's");
const T = made.t, B = made.b, B2 = made.b2, KIND = made.kind || "skiff";
{
  const app = await boatsApp();
  ok(/^boats§/.test(app) && /the harbour boat tows for/.test(app), "1 the Boats app at home: the harbour boat tows");
  await ev(`FOOT.on = false; TLXV.swapTo("${B.uid}"); true`); await sleep(1500);
  const why = await J(`(() => { const o = {}, s = TLXV.state(), R = TLXB.rt("${B.uid}");
    o.rt = !!R; o.free = travelWhy("proving");
    if (R) { R.towing = true; o.tow = travelWhy("proving"); o.t = travel("proving"); o.blk = TLXB.towBlock(s.owned.find(r => r.uid === "${B.uid}")); R.towing = false; }
    o.after = travelWhy("proving"); o.region = TLX.regionSaved(); o.lock = SLOT.lock; o.busy = CROSS.busy; o.cur = s.cur; o.carry = s.carry === undefined ? null : s.carry; return o; })()`);
  console.log("1 why", JSON.stringify(why));
  ok(why.rt && why.free === "" && why.after === "", "1 at the skiff's tiller the crossing is allowed (it said \"a boat does not make the crossing yet\")");
  ok(/harbour boat has her: not just now/i.test(why.tow || "") && why.t === false && /The harbour boat has her already/.test(why.blk || ""), "1 under tow it is refused, and at home it is the harbour boat that tows: " + why.tow);
  ok(why.region === "nordkinn" && !why.lock && !why.busy && why.cur === B.uid && why.carry === null, "1 and the refusal changed nothing: the land, no lock, no note");
}

// 2: out at her tiller
errors.length = 0;
const pre = await J(`({ why: travelWhy("proving"), seen: ${SEEN} })`);
console.log("2 before", JSON.stringify(pre.seen.rec), pre.seen.where);
ok(pre.why === "" && pre.seen.cur === B.uid && pre.seen.veh && !pre.seen.foot && pre.seen.sea, "2 at her tiller afloat " + pre.seen.where + ": the crossing is allowed");
if (STILLS) await still("01_home_before");
await raw("window.__old = true; true");
const go = await J(`(() => { const did = travel("proving"); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")), v = sv.x.sys.vehicles.s;
  return { did, card: $("blackMsg").textContent, region: sv.x.region, land: v.land, cur: v.cur, carry: v.carry, sled: v.sled, b: v.owned.find(r => r.uid === "${B.uid}"), n: v.owned.length, lock: SLOT.lock }; })()`);
console.log("2 crossing", JSON.stringify(go));
ok(go.did && go.region === "proving" && go.lock, "2 the crossing goes: the save names the proving ground and is locked");
ok(new RegExp("The " + KIND + " crosses with you\\.").test(go.card), "2 the card says she crosses with you: " + go.card);
ok(go.land === "nordkinn" && go.n === 3 && go.cur === B.uid && go.carry && go.carry.uid === B.uid && go.carry.to === "proving", "2 the save is the Nordkinn's set with you in the skiff and a note naming her and where to");
ok(go.b && from(go.b.fuel, 8.5, B_MAX) && go.b.cond === 64, "2 her tank (" + (go.b ? go.b.fuel.toFixed(1) : "?") + " L) and her 64% hull are in it");
const bFuel = go.b ? go.b.fuel : 9;

// 3: the proving ground
const in3 = await arrive();
ok(in3, "3 the next page goes into play by itself");
await sleep(3500); await ev(CALM); await sleep(800);
let spot3 = null;
{
  const a = await J(`({ rg: RG.id, n: TLX.systems.length, seen: ${SEEN}, home: TLXV.state().lands.nordkinn })`);
  console.log("3", JSON.stringify(a.seen));
  const s = a.seen, t = await said();
  spot3 = s.rec;
  ok(a.rg === "proving" && a.n === made.n && errors.length === 0 && s.fin, "3 it is the proving ground, every system loaded, no page error" + errs());
  ok(s.land === "proving" && s.carry === null && s.cur === B.uid && s.veh && !s.foot && s.atP < 0.6 && s.drawn, "3 you are at the tiller of the same skiff (" + B.uid + "), drawn where you sit, and the note is gone");
  ok(s.sea && s.dep >= 0.5 && s.atDock && Math.abs(s.py - s.wl) < 0.8, "3 she floats on a berth of the landing's jetty (" + s.where + ", " + s.dep + " m of water, " + s.dEnd.toFixed(1) + " m from its end)");
  ok(s.rec && from(s.rec.fuel, bFuel - 0.5, B_MAX) && from(s.fuel, bFuel - 0.5, B_MAX) && s.rec.cond === 64 && !s.rec.hard, "3 with her tank (" + (s.fuel || 0).toFixed(1) + " L) and her 64% hull");
  ok(a.home && a.home.owned.length === 2 && !a.home.owned.some(r => r.uid === B.uid) && a.home.owned.some(r => r.uid === T.uid && r.fuel === 37 && r.cond === 88 && Math.abs(r.x - T.x) < 0.01) && a.home.owned.some(r => r.uid === B2.uid && r.fuel === 14 && Math.abs(r.x - B2.x) < 0.01), "3 she is not at home any more: the Nordkinn's set holds the pickup (37 L, 88%, its spot) and the other skiff on her berth");
  ok(s.far.length === 2 && s.far.every(f => /@nordkinn\/on the Nordkinn$/.test(f)) && s.ids.length === 1, "3 the two left behind are listed as on the Nordkinn (" + s.far.join(", ") + "), and this land has the one skiff");
  ok(s.sled && s.sled.dLand < 2 && !s.sled.wet, "3 the sled stands at the landing (" + (s.sled ? s.sled.dLand.toFixed(1) : "?") + " m), on dry ground");
  const line = t.find(x => /came across with you/.test(x)) || "";
  ok(new RegExp("The landing: .* on the crossing\\. The " + KIND + " came across with you: she is on a berth at the jetty, and your sled stands at the landing\\.").test(line) && !BAD.test(line), "3 the arrival line says so: " + (line || t.join(" | ")));
  if (STILLS) await still("02_proving_arrived");
  const tw = await J(`(() => { const R = TLXB.rt("${B.uid}"), r = TLXV.state().owned[0], o = {}; if (R) { R.towing = true; o.blk = TLXB.towBlock(r); o.why = travelWhy("nordkinn"); R.towing = false; } return o; })()`);
  ok(/^The boat from the landing has her already\.$/.test(tw.blk || "") && /^The boat from the landing has her: not just now\.$/.test(tw.why || ""), "3 in a land with no harbour it is the landing's boat that tows: " + tw.blk + " / " + tw.why);
  // off onto the sled, back aboard
  const io = await J(`(() => { const s = TLXV.state(), L = RG.landing, o = {}; FOOT.on = false; if (s.cur !== "${B.uid}") TLXV.swapTo("${B.uid}"); TLXV.swapTo(null); o.cur = s.cur; o.veh = !!VEH.cur; o.dL = Math.hypot(P.x - L.x, P.z - L.z); o.wet = isSea(P.x, P.z);
    const r = s.owned.find(r => r.uid === "${B.uid}"); o.left = { x: r.x, z: r.z, fuel: r.fuel };
    TLXV.swapTo("${B.uid}"); o.back = s.cur; o.fuel = GS.fuel; o.at = Math.hypot(P.x - ${s.rec.x}, P.z - ${s.rec.z}); return o; })()`);
  ok(io.cur === null && !io.veh && io.dL < 2 && !io.wet && Math.abs(io.left.x - s.rec.x) < 0.6 && io.back === B.uid && from(io.fuel, bFuel - 0.5, B_MAX) && io.at < 0.6, "3 you can take the sled at the landing (she stays on her berth) and step back aboard her");
  await ev("TLXV.swapTo(null); true"); await sleep(600);
  const app = await boatsApp();
  ok(/^boats§/.test(app) && /the boat from the landing tows for/.test(app) && /at the jetty/i.test(app) && /In other lands/i.test(app) && !/harbour/i.test(app), "3 the Boats app: she is at the jetty, the boat from the landing tows, the other skiff under \"In other lands\"");
  if (STILLS) { await ev(`FOOT.on = true; TABLET.toggle(true, "boats"); true`); await sleep(700); await shot("03_proving_boats_app"); await ev("TABLET.toggle(false); FOOT.on = false; true"); await sleep(300); }
  await ev(`FOOT.on = false; TLXV.swapTo("${B.uid}"); true`); await sleep(800);
  await ev("save(); true"); await sleep(300);
  errors.length = 0;
  await reload(); await ev(CALM); await ev(REC); await sleep(2000);
  const r = await J(`({ rg: RG.id, seen: ${SEEN} })`);
  console.log("3 reload", JSON.stringify(r.seen.rec), r.seen.cur);
  ok(r.rg === "proving" && r.seen.cur === B.uid && r.seen.veh && r.seen.ids.length === 1 && Math.abs(r.seen.rec.x - s.rec.x) < 0.8 && Math.abs(r.seen.rec.z - s.rec.z) < 0.8 && r.seen.far.length === 2 && r.seen.came === null && r.seen.sea && errors.length === 0, "3 a save and a plain reload there: the same skiff on the same berth, nothing carried twice, no page error" + errs());
}

// 4: home again at her tiller
errors.length = 0;
await ev(`FOOT.on = false; if (TLXV.state().cur !== "${B.uid}") TLXV.swapTo("${B.uid}"); true`); await sleep(600);
await raw("window.__old = true; true");
const back = await J(`(() => { const why = travelWhy("nordkinn"), did = travel("nordkinn"); const v = JSON.parse(localStorage.getItem("tracklayer.save.v2")).x.sys.vehicles.s; return { why, did, card: $("blackMsg").textContent, land: v.land, carry: v.carry, home: v.lands.nordkinn.owned.length, fuel: (v.owned.find(r => r.uid === "${B.uid}") || {}).fuel }; })()`);
console.log("4 crossing", JSON.stringify(back));
ok(back.why === "" && back.did && back.land === "proving" && back.carry && back.carry.to === "nordkinn" && back.home === 2, "4 the way back: the save is the proving ground's set with the note for the Nordkinn");
const in4 = await arrive();
ok(in4, "4 the game loads the page again by itself and goes into play");
await sleep(3500); await ev(CALM); await sleep(1200);
{
  const fp = await J(FP);
  const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
  if (!good) console.log("  got", JSON.stringify(fp));
  ok(good && fp.rg === "nordkinn", "4 home: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
  const a = await J(`({ n: TLX.systems.length, on: TLX.systems.filter(d => d.on).length, seen: ${SEEN}, t: TLXV.state().owned.find(r => r.uid === "${T.uid}"), b2: TLXV.state().owned.find(r => r.uid === "${B2.uid}"), away: TLXV.state().lands.proving })`);
  console.log("4", JSON.stringify(a.seen));
  const s = a.seen, t = await said();
  ok(a.n === made.n && a.on === a.n && errors.length === 0 && s.fin, "4 every system runs again, no page error" + errs());
  ok(s.land === "nordkinn" && s.cur === B.uid && s.veh && !s.foot && s.atP < 0.6 && s.drawn && s.ids.length === 3, "4 you are at her tiller, and the Nordkinn has its three machines again");
  ok(s.sea && s.dep >= 0.5 && s.atDock && s.near > 3 && from(s.rec.fuel, (back.fuel || bFuel) - 0.5, B_MAX) && s.rec.cond === 64, "4 she is on the free berth of the quay jetty (" + s.where + "), " + s.near.toFixed(1) + " m from the other skiff, with her tank and her 64%");
  ok(a.t && Math.abs(a.t.x - T.x) < 0.01 && a.t.fuel === 37 && a.t.cond === 88 && a.b2 && Math.abs(a.b2.x - B2.x) < 0.01 && Math.abs(a.b2.z - B2.z) < 0.01 && a.b2.fuel === 14, "4 the pickup and the other skiff are where they stood, as they stood");
  ok(a.away && a.away.owned.length === 0 && s.far.length === 0, "4 nothing of yours is left in the proving ground");
  const line = t.find(x => /came across with you/.test(x)) || "";
  ok(new RegExp("The " + KIND + " came across with you: she is on a berth at the quay jetty, and your sled stands at ").test(line), "4 the arrival line: " + (line || t.join(" | ")));
  ok(s.sled && s.sled.dLand < 2, "4 the sled stands at the quay where a crossing puts it (" + (s.sled ? s.sled.dLand.toFixed(1) : "?") + " m)");
  if (STILLS) await still("04_home_arrived");
  await ev("save(); true"); await sleep(300);
}

// 5: both berths taken where she lands; a record with cond null
{
  const p = JSON.parse(await stored());
  const q = JSON.parse(JSON.stringify(p)), v = q.x.sys.vehicles.s;
  // the proving ground's jetty holds two other skiffs: one on the berth she took in 3, one on the other side
  v.lands = v.lands || {}; v.lands.proving = { owned: [], haul: null, rig: null };
  v.carry = { uid: B.uid, to: "proving" }; q.x.region = "proving";
  // first boot there with one planted on her old berth, to learn the other berth (the game deals it to a bought boat)
  v.lands.proving.owned.push({ uid: "v901", id: "skiff", x: spot3.x, z: spot3.z, yaw: spot3.yaw, fuel: 5, cond: null, load: [] });
  const q0 = JSON.parse(JSON.stringify(q)); delete q0.x.sys.vehicles.s.carry;
  errors.length = 0;
  await reload(q0); await ev(CALM); await sleep(1500);
  const c0 = await J(`(() => { const s = TLXV.state(), r = s.owned.find(r => r.uid === "v901"), o = { rg: RG.id, cond: r ? r.cond : "none", where: r ? TLXB.whereOf(r).text : "" };
    GS.cash = 9000; TLXB.buy(); const n = s.owned.find(r => r.uid !== "v901"); o.n = n ? { uid: n.uid, id: n.id, x: n.x, z: n.z, yaw: n.yaw, fuel: 7, cond: 100, load: [] } : null; save();
    o.saved = JSON.parse(localStorage.getItem("tracklayer.save.v2")).x.sys.vehicles.s.owned.find(r => r.uid === "v901").cond; return o; })()`);
  console.log("5 planted", JSON.stringify(c0));
  ok(c0.rg === "proving" && c0.cond === 100 && c0.saved === 100 && /at the jetty/.test(c0.where) && errors.length === 0, "5 a skiff record with cond null reads as a sound hull (100) and is saved so (it was kept as null, and the save wrote 0); she is " + c0.where + errs());
  ok(!!c0.n, "5 a second skiff bought there takes the other berth");
  if (c0.n) {
    v.lands.proving.owned.push(Object.assign({}, c0.n, { uid: "v902" }));
    v.seq = Math.max(v.seq || 0, 902);
    errors.length = 0;
    await reload(q); await ev(CALM); await ev(REC); await sleep(2500);
    const a = await J(`({ rg: RG.id, seen: ${SEEN}, home: TLXV.state().lands.nordkinn.owned.map(r => r.uid) })`);
    console.log("5 off", JSON.stringify(a.seen));
    const s = a.seen, t = await said();
    ok(a.rg === "proving" && s.cur === B.uid && s.veh && s.ids.length === 3 && !a.home.includes(B.uid) && errors.length === 0, "5 with both berths taken she still comes: you are at her tiller, three skiffs in this land" + errs());
    ok(s.sea && s.dep >= 0.5, "5 she lies off the jetty's end in " + s.dep + " m of water, " + s.near.toFixed(1) + " m clear of the others (" + s.where + ")");
    ok(s.near > 4.5 && s.dEnd < 50, "5 clear of both berths and within " + s.dEnd.toFixed(0) + " m of the jetty's end");
    const line = (s.came && s.came.line) || t.find(x => /came across with you/.test(x)) || "";
    ok(/the berths at the jetty are taken, so she lies off its end\. Your sled stands at the landing\./.test(line) && !BAD.test(line), "5 and the line says so: " + line);
    if (STILLS) await still("05_proving_lying_off");
  }
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
