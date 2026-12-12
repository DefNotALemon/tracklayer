// Expansion 16.2b2b2b: the rig left off the sled. The rig (trailer, drag, toboggan) is one thing: standing on its jack
// in one land, or on the hitch of a truck that stayed there, it is not behind the sled in another. The part comes off
// the sled for the trip (hitch "none"), the record that stands is marked, and it is yours again where it stands.
// At a garage or a seller's the same rig is refused while it stands a crossing away; another rig replaces it.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_carry2.mjs  (NOSTILLS=1: no stills)
//  1 at home: a trailer on the sled, stood on its jack; the crossing's card says it stays
//  2 the proving ground: nothing behind the sled, no bays, the record at home marked, the arrival line, the refusals
//    (the garage's fit, the seller's, the job's "what you need"), a plain reload
//  3 home again: the fingerprint, the trailer where it stood, the part yours again, the arrival line
//  4 across on a pickup's hitch, left there, home on the sled: not on the sled at home, the card and the line
//  5 the garage's rule: the same rig refused, another rig goes on and the one left is in the shed again
//  6 damaged and old saves: two standing records, a save from before this rule, a junk record
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const WANT = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4079 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
const CALM = `(() => { TUT.stage = 99; crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
const said = async () => { const a = await J("window.__tsaw.concat((TOASTQ || []).map(t => t.msg))"); await ev("window.__tsaw.length = 0; true"); return a; };
// where the rig is, by every reader
const RIG = `(() => { const s = TLXV.state(), f = TLXV.rigFar(), on = TLXV.rigOn(), L = {};
  for (const k in s.lands || {}) L[k] = s.lands[k] && s.lands[k].rig ? s.lands[k].rig : null;
  return { rg: RG.id, hitch: GS.own.parts.hitch, on, rig: s.rig || null, tow: { kind: TOW.kind, x: TOW.x, z: TOW.z }, bays: ST.bays,
    far: f ? { id: f.id, on: f.r.on, kind: f.r.kind, left: f.r.left || 0, x: f.r.x, z: f.r.z } : null, lands: L,
    why: TLXV.rigFarWhy("trailer"), need: rigNeed("trailer"), foot: !!TLXV.rigFoot(), ids: s.owned.map(r => r.uid), cur: s.cur,
    fin: [P.x, P.y, P.z, camera.position.y].every(v => isFinite(v)), owned: !!GS.own.partsOwned["hitch:trailer"], dSled: Math.hypot(TOW.x - P.x, TOW.z - P.z) }; })()`;
const CAMK = `(() => { if (window.__camHk) return true; window.__camHk = true; const r0 = renderer.render.bind(renderer);
  renderer.render = (s, c) => { const o = window.__cm; if (o && c === camera) { c.position.set(o[0], o[1], o[2]); c.lookAt(o[3], o[4], o[5]); c.updateMatrixWorld(true); } return r0(s, c); }; return true; })()`;
async function still(name, at) {                                               // at: "P" (behind the sled) or "TOW" (the rig where it stands)
  await ev(CAMK);
  const h0 = await J("GS.hour");
  await ev(`(() => { GS.hour = Math.floor(GS.hour / 24) * 24 + 12; const T = ${at === "TOW" ? "TOW" : "P"}, x = T.x, z = T.z, y = surf(x, z), a = T.yaw + 2.2; window.__cm = [x + Math.sin(a) * 9, y + 3.4, z + Math.cos(a) * 9, x - Math.sin(T.yaw) * 1.5, y + 0.7, z - Math.cos(T.yaw) * 1.5]; return true; })()`);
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
async function cross(to) {                                                     // -> { did, card }, then the new page in play
  await sleep(500);
  await raw("window.__old = true; true");
  const r = await J(`(() => { const did = travel("${to}"); return { did, card: $("blackMsg").textContent }; })()`);
  r.in = r.did ? await arrive() : false;
  if (r.in) { await sleep(3500); await ev(CALM); await sleep(1200); }
  return r;
}

await boot();
await ev("tutSkip(); true"); await sleep(1500);
await ev(CALM); await ev("FOOT.on = false; true"); await ev(REC); await sleep(400);

// 1: at home, the trailer on the sled, then stood on its jack
await ev(`(() => { GS.cash = 90000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false); modFit("hitch", "trailer", true); return true; })()`);
await sleep(1500);
const on1 = await J(RIG);
console.log("1 hitched", JSON.stringify(on1));
ok(on1.hitch === "trailer" && on1.on === "sled" && on1.tow.kind === "trailer" && on1.bays > 0 && on1.dSled < 8, "1 at home: the trailer is behind the sled (" + on1.bays + " bays)");
const cardOn = await J(`(() => { VEH.crossOut("proving"); const w = VEH.crossSay(); VEH.crossBack(); return w; })()`);
ok(cardOn === "", "1 with it on the sled the crossing's card has no word of it: " + JSON.stringify(cardOn));
const un = await J(`(() => { const t = TLXV.tongueTip(); FOOT.on = true; FOOT.x = t[0] + 0.4; FOOT.z = t[1]; const f = TLXV.rigFoot(); const lab = f ? f.label : null; if (f && f.act) f.act(); FOOT.on = false; save(); return { lab }; })()`);
await sleep(800);
const off1 = await J(RIG);
console.log("1 stood", JSON.stringify(off1));
ok(un.lab === "UNHITCH" && off1.on === null && off1.rig && off1.rig.kind === "trailer" && off1.hitch === "trailer" && off1.bays === 0, "1 unhitched with the use control: it stands on its jack, the sled has no bays");
const R0 = off1.rig;
const out1 = await cross("proving");
console.log("1 crossing", JSON.stringify(out1));
ok(out1.did && /Your trailer stays here, on its jack: it will not be behind the sled over there\./.test(out1.card), "1 the card: " + out1.card);
ok(out1.in, "1 the game loads the page again by itself and goes into play");

// 2: the proving ground
{
  const a = await J(RIG), t = await said();
  console.log("2", JSON.stringify(a));
  ok(a.rg === "proving" && errors.length === 0 && a.fin, "2 the proving ground, no page error" + errs());
  ok(a.hitch === "none" && a.on === "sled" && a.tow.kind == null && a.bays === 0 && !a.foot, "2 nothing is behind the sled: no rig on the hitch, no trailer in the world, no bays, nothing to unhitch");
  ok(a.far && a.far.id === "nordkinn" && a.far.on === null && a.far.kind === "trailer" && a.far.left === 1 && Math.abs(a.far.x - R0.x) < 0.01 && Math.abs(a.far.z - R0.z) < 0.01, "2 the Nordkinn's record still stands where it stood, marked as left");
  ok(a.owned, "2 the trailer is still yours");
  const line = t.find(x => /stayed on the Nordkinn/.test(x)) || "";
  ok(/Your trailer stayed on the Nordkinn, on its jack: it is not behind the sled here\./.test(line), "2 the arrival line: " + (line || t.join(" | ")));
  ok(/Your trailer stands on the Nordkinn, a crossing away/.test(a.why) && a.need === a.why, "2 a job that wants it says where it is: " + a.need);
  const ref = await J(`(() => { const c0 = GS.cash; fitPart("hitch", "trailer"); return { hitch: GS.own.parts.hitch, cash: GS.cash - c0, held: heldWhy({ cat: "trailer", item: "trailer" }), other: heldWhy({ cat: "groomer", item: "groomer" }) }; })()`);
  await sleep(600);
  const t2 = await said();
  ok(ref.hitch === "none" && ref.cash === 0 && t2.some(x => /Your trailer stands on the Nordkinn, a crossing away, and it is the one you own/.test(x)), "2 the garage's fit of the same trailer is refused, with the line: " + (t2.find(x => /crossing away/.test(x)) || t2.join(" | ")));
  ok(/stands on the Nordkinn/.test(ref.held) && !/stands on the Nordkinn/.test(ref.other), "2 a seller's trailer is refused the same way; a seller's drag is not (" + JSON.stringify(ref.other) + ")");
  if (STILLS) await still("01_abroad_no_trailer", "P");
  await ev("save(); true");
  errors.length = 0;
  await reload(); await ev(CALM); await ev(REC); await sleep(1500);
  const b = await J(RIG), t3 = await said();
  ok(b.rg === "proving" && b.hitch === "none" && b.tow.kind == null && b.far && b.far.left === 1 && Math.abs(b.far.x - R0.x) < 0.01 && errors.length === 0, "2 a save and a plain reload there: the same, no page error" + errs());
  ok(!t3.some(x => /stayed on the Nordkinn/.test(x)), "2 and no arrival line on a plain reload");
}

// 3: home again
errors.length = 0;
const back3 = await cross("nordkinn");
ok(back3.did && back3.in && !/stays here/.test(back3.card), "3 the way home: the card has no word of a rig (" + back3.card.slice(-60) + ")");
let SAVE3 = null;
{
  const fp = await J(FP);
  const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
  if (!good) console.log("  got", JSON.stringify(fp));
  ok(good && fp.rg === "nordkinn", "3 home: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
  const a = await J(RIG), t = await said();
  console.log("3", JSON.stringify(a));
  ok(errors.length === 0 && a.fin, "3 no page error" + errs());
  ok(a.hitch === "trailer" && a.on === null && a.rig && !a.rig.left && a.tow.kind === "trailer" && Math.abs(a.tow.x - R0.x) < 0.05 && Math.abs(a.tow.z - R0.z) < 0.05, "3 the trailer is yours again and stands where it stood (" + Math.hypot(a.tow.x - R0.x, a.tow.z - R0.z).toFixed(2) + " m off)");
  ok(!a.far && a.why === "" && a.bays === 0 && !(a.lands.proving && a.lands.proving.on !== "sled"), "3 no record of it anywhere else, and it is not on the sled (no bays)");
  const line = t.find(x => /where you left it/.test(x)) || "";
  ok(/Your trailer is where you left it\./.test(line), "3 the arrival line: " + (line || t.join(" | ")));
  const f = await J(`(() => { const t = TLXV.tongueTip(); FOOT.on = true; FOOT.x = t[0] + 0.4; FOOT.z = t[1]; const f = TLXV.rigFoot(); FOOT.on = false; return f ? { label: f.label, what: f.what } : null; })()`);
  ok(f && /trailer/.test(f.what), "3 at its tongue the use control knows it: " + (f ? f.what : "nothing"));
  if (STILLS) await still("02_home_trailer_stands", "TOW");
  await ev("save(); true"); SAVE3 = JSON.parse(await stored());
}

// 4: across on a pickup's hitch, left there, home on the sled
errors.length = 0;
const T = await J(`(() => { TLXV.buy("pickup"); const s = TLXV.state(), r = s.owned.find(r => r.id === "pickup"); FOOT.on = false; TLXV.swapTo(r.uid);
  const b = TLXV.ballOf(r.uid), len = HITCH.trailer.len;
  TOW.kind = "trailer"; TOW.x = b[0] - Math.sin(P.yaw) * len; TOW.z = b[1] - Math.cos(P.yaw) * len; TOW.yaw = P.yaw; TOW.y = surf(TOW.x, TOW.z);
  s.rig = { on: r.uid, kind: "trailer", x: TOW.x, z: TOW.z, yaw: TOW.yaw }; restat();
  return { uid: r.uid, why: travelWhy("proving"), on: TLXV.rigOn() }; })()`);
ok(T.uid && T.why === "" && T.on === T.uid, "4 a pickup with the trailer on its hitch, you at the wheel: the crossing is allowed");
const out4 = await cross("proving");
ok(out4.did && out4.in && /The pickup and the trailer on its hitch cross with you\./.test(out4.card) && !/stays here/.test(out4.card), "4 the card: " + out4.card);
{
  const a = await J(RIG), t = await said();
  console.log("4 abroad", JSON.stringify(a));
  ok(a.rg === "proving" && a.hitch === "trailer" && a.on === T.uid && a.cur === T.uid && a.tow.kind === "trailer" && !a.far && !a.lands.nordkinn && errors.length === 0, "4 in the proving ground the trailer is on the pickup's hitch, and nothing of it is left at home" + errs());
  ok(!t.some(x => /stayed|where you left it/.test(x)), "4 the arrival line has no word of a rig that stayed");
  const Ra = a.rig;
  await ev("TLXV.swapTo(null); save(); true"); await sleep(600);
  errors.length = 0;
  const back = await cross("nordkinn");
  ok(back.did && back.in && /Your trailer stays here, on the pickup's hitch: it will not be behind the sled over there\./.test(back.card), "4 back on the sled, the pickup left: the card: " + back.card);
  const h = await J(RIG), th = await said();
  console.log("4 home", JSON.stringify(h));
  ok(h.rg === "nordkinn" && h.hitch === "none" && h.on === "sled" && h.tow.kind == null && h.bays === 0 && errors.length === 0 && h.fin, "4 at home nothing is behind the sled, no page error" + errs());
  ok(h.far && h.far.id === "proving" && h.far.on === T.uid && h.far.left === 1 && Math.abs(h.far.x - Ra.x) < 0.6 && Math.abs(h.far.z - Ra.z) < 0.6 && h.ids.length === 0, "4 it is on the pickup's hitch in the proving ground, marked as left");
  const line = th.find(x => /stayed in the proving ground/.test(x)) || "";
  ok(/Your trailer stayed in the proving ground, on the hitch you left it on: it is not behind the sled here\./.test(line), "4 the arrival line: " + (line || th.join(" | ")));
}

// 5: the garage's rule
{
  const ref = await J(`(() => { fitPart("hitch", "trailer"); return { hitch: GS.own.parts.hitch, need: rigNeed("trailer") }; })()`);
  await sleep(600);
  const t = await said();
  ok(ref.hitch === "none" && /stands in the proving ground, a crossing away/.test(ref.need) && t.some(x => /Your trailer stands in the proving ground, a crossing away/.test(x)), "5 at home's garage the same trailer is refused: " + ref.need);
  await ev(`modFit("hitch", "groomer", true); true`); await sleep(1500);
  const a = await J(RIG), t2 = await said();
  console.log("5", JSON.stringify(a));
  ok(a.hitch === "groomer" && a.on === "sled" && a.tow.kind === "groomer" && !a.far && !a.lands.proving && a.why === "", "5 another rig goes on (a groomer drag behind the sled), and the trailer's record in the proving ground is gone");
  ok(t2.some(x => /The trailer you left in the proving ground is in the garage's shed again: one rig on the hitch at a time\./.test(x)), "5 with the line: " + (t2.find(x => /shed again/.test(x)) || t2.join(" | ")));
  const fit = await J(`(() => { fitPart("hitch", "trailer"); return GS.own.parts.hitch; })()`);
  await sleep(1200);
  const b = await J(RIG);
  ok(fit === "trailer" && b.on === "sled" && b.tow.kind === "trailer" && b.bays > 0 && errors.length === 0, "5 and now the trailer can be fitted from the shed: it is behind the sled" + errs());
  await ev("save(); true");
  const v = JSON.parse(await stored()).x.sys.vehicles.s;
  ok(v.lands.proving && !v.lands.proving.rig && v.lands.proving.owned.length === 1, "5 the save: the pickup still in the proving ground, no rig filed there");
}

// 6: damaged and old saves (from the save of step 3: at home, the trailer on its jack)
{
  const p = SAVE3, vs = q => q.x.sys.vehicles.s;
  const q1 = JSON.parse(JSON.stringify(p)); vs(q1).lands = vs(q1).lands || {}; vs(q1).lands.proving = { owned: [], haul: null, rig: { on: null, kind: "trailer", x: 5, z: 5, yaw: 0, left: 1 } };
  errors.length = 0;
  await reload(q1); await ev(CALM); await sleep(1500);
  const a = await J(RIG);
  ok(a.rg === "nordkinn" && a.hitch === "trailer" && a.on === null && Math.abs(a.tow.x - R0.x) < 0.05 && !a.far && !a.lands.proving && errors.length === 0, "6 two standing records: the one in the land you are in is kept, the other dropped, no page error" + errs());
  const q2 = JSON.parse(JSON.stringify(p)); q2.x.region = "proving";
  errors.length = 0;
  await reload(q2); await ev(CALM); await sleep(1500);
  const b = await J(RIG);
  ok(b.rg === "proving" && b.hitch === "none" && b.on === "sled" && b.tow.kind == null && b.far && b.far.id === "nordkinn" && b.far.left === 1 && errors.length === 0, "6 a save from before this rule, abroad with the trailer standing at home: it comes off the sled" + errs());
  const q3 = JSON.parse(JSON.stringify(p)); q3.x.region = "proving"; vs(q3).rig = "junk";
  errors.length = 0;
  await reload(q3); await ev(CALM); await sleep(1500);
  const c = await J(RIG);
  ok(c.rg === "proving" && c.hitch === "trailer" && c.on === "sled" && !c.far && c.fin && errors.length === 0, "6 a junk record at home: the trailer is on the sled as before, no page error" + errs());
  const q4 = JSON.parse(JSON.stringify(p)); q4.x.region = "proving"; vs(q4).rig = { on: null, kind: "nosuch", x: "a", z: null, yaw: {}, left: "yes" };
  errors.length = 0;
  await reload(q4); await ev(CALM); await sleep(1500);
  const d = await J(RIG);
  ok(d.rg === "proving" && d.hitch === "trailer" && d.on === "sled" && !d.far && d.fin && errors.length === 0, "6 a standing record of a rig that does not exist: ignored, no page error" + errs());
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
