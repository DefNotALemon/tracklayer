// Expansion 16.2b2b2a: the blade and the driver. A truck wearing a plow blade crosses with you (it was refused):
// the blade is bolted to it and rides lashed up, its record (cutting edge, throw) kept for the return; in another
// land it is on the truck as a model with its weight, and nothing else (the plow is the Nordkinn's). At home the
// blade of a truck that stands in another land is no longer put in the shed, and the other blades go on working.
// A hired plow driver whose truck is not on the Nordkinn keeps the assignment, plows nothing, is not paid for it
// and says so: at home (the Staff card, the note) and on a Monday you spend abroad (the statement's line).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_carryblade.mjs  (NOSTILLS=1: no stills)
//  1 at home: two bladed pickups, a road held, a driver in the first pickup; at its wheel the crossing is allowed
//  2 out at the wheel: the card says how the blade rides and who is left without a truck; the save
//  3 the proving ground: at the wheel, the blade on the truck (model, lifted, hull), its record as it was, the
//    arrival line; a Monday there pays nothing for the road and wears nothing, and with the OTHER pickup (at home)
//    the same driver earns the record; a plain reload
//  4 home on the sled, the pickup left abroad: the fingerprint, the blade not in the shed, the other blade still
//    slews, the driver waits and says where the truck is, snow on the road and nothing plowed or paid; given the
//    other pickup they set out
//  5 back for it and home at its wheel: the same edge and throw, and the blade drops on the use control
import { boot, reload, ev, raw, sleep, shot, done, errors, down, up } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const WANT = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -97304.756, depot: [-1300, -385], yards: 3965 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const fpOk = fp => fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards && fp.rg === "nordkinn";
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
// no tutSkip / FOOT here: after a crossing in a truck you are at its wheel, and the scenario must not move you
const CALM = `(() => { TUT.stage = 99; crashCancel(); WX.at = () => 0; GS.storm = 0; GS.warmth = 100; TLX.monday = () => { }; if (window.TLXPL) { TLXPL.PDR.bog.km = 0; TLXPL.PDR.wayMax = 0; } if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } return true; })()`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|undefined/i;
const said = async () => { const a = await J("window.__tsaw.concat((TOASTQ || []).map(t => t.msg))"); await ev("window.__tsaw.length = 0; true"); return a; };
const CAMK = `(() => { if (window.__camHk) return true; window.__camHk = true; const r0 = renderer.render.bind(renderer);
  renderer.render = (s, c) => { const o = window.__cm; if (o && c === camera) { c.position.set(o[0], o[1], o[2]); c.lookAt(o[3], o[4], o[5]); c.updateMatrixWorld(true); } return r0(s, c); }; return true; })()`;
async function still(name, a = 0.75, dist = 8.5) {
  if (!STILLS) return;
  await ev(CAMK);
  const h0 = await J("GS.hour");
  await ev(`(() => { GS.hour = Math.floor(GS.hour / 24) * 24 + 12; const x = P.x, z = P.z, y = surf(x, z), a = P.yaw + ${a}; window.__cm = [x + Math.sin(a) * ${dist}, y + 2.6, z + Math.cos(a) * ${dist}, x + Math.sin(P.yaw) * 1.2, y + 0.9, z + Math.cos(P.yaw) * 1.2]; return true; })()`);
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
// the blade on a truck: its record, and what hangs on the truck's model
const BLADE = uid => `(() => { const pl = TLX.state("plow"), b = pl.blades[${JSON.stringify(uid)}] || null, R = TLXV.runtimeOf(${JSON.stringify(uid)}), B = TLXPL.rtb(${JSON.stringify(uid)}), hu = R ? TLXV.hullOf(R) : null;
  return { b, shed: pl.shed.slice(), on: !!(B && B.grp && R && B.grp.parent === R.grp), lift: B && B.B ? +B.B.position.y.toFixed(3) : null, down: !!(B && B.down), a: B && Number.isFinite(B.a) ? +B.a.toFixed(3) : null, hull: !!hu, vis: !!(R && R.grp.visible) }; })()`;
const cross = async to => { await raw("window.__old = true; true"); return J(`(() => { const did = travel(${JSON.stringify(to)}); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")); return { did, card: $("blackMsg").textContent, region: sv.x.region, carry: sv.x.sys.vehicles.s.carry || null, blades: sv.x.sys.plow.s.blades, shed: sv.x.sys.plow.s.shed, pdr: sv.x.sys.plow.s.pdr }; })()`); };

await boot();
await ev("tutSkip(); true"); await sleep(1500);
await ev(CALM); await ev("FOOT.on = false; true"); await ev(REC); await sleep(400);

// 1: at home
const made = await J(`(() => { GS.cash = 90000; GS.delivered = 60; GS.hour = 34; TLX.state("roads").h = 34; TLX.setOn("police", false); TLX.setOn("traffic", false); TLXPL.PDR.mine = 0;
  TLXV.buy("pickup"); TLXV.buy("pickup");
  const s = TLXV.state(), ts = s.owned.filter(r => r.id === "pickup"), pl = TLX.state("plow");
  ts[0].fuel = 41; ts[0].cond = 88; ts[1].fuel = 55; ts[1].cond = 71;
  pl.blades[ts[0].uid] = { id: "b23", cond: 63, throw: "l" }; pl.blades[ts[1].uid] = { id: "b23", cond: 91, throw: "r" };
  const rs = TLXPL.con.routes(), r = rs[0];
  pl.con[r.id] = { name: r.name, since: GS.hour, strikes: 0, due: {}, cover: false, told: false, warned: false, clean: true, wk: 0, wkM: 0 };
  pl.conLast = [{ d: "plant 2", road: r.name, pay: 520, m: 2400, w: 0, lapsed: false, dn: 5, dc: 500 }, { d: "plant 1", road: r.name, pay: 300, m: 1200, w: 0, lapsed: false, dn: 3, dc: 300 }];
  TLX.staff.tick();
  const a = TLX.staff.post({ id: "plow:" + r.id, role: "plowdriver" }); Object.assign(a, { xp: 8, xpReal: 8, wage: 200, kit: "mine" }); a.tr = { honest: true, temper: 0, work: 1.2 }; const hired = TLX.staff.hire(a.id);
  const m = TLX.staff.at("plow:" + r.id);
  pl.pdr[r.id] = { st: "home", p: 0, w: 0, n: 0, cash: 0, wkN: 0, wkCash: 0, who: m && m.id, truck: ts[0].uid, f0: 0, told: "", why: "", rc: false, hold: false };
  TLXPL.tidy(); save();
  return { t: ts[0], t2: ts[1], road: r.id, rname: r.name, hired, who: m ? String(m.name).split(" ")[0] : "", kit: m && m.kit, skill: m ? TLXPL.pdr.skill(m, r.id) : 0, n: TLX.systems.length, blades: Object.keys(pl.blades).length, truck: pl.pdr[r.id] && pl.pdr[r.id].truck }; })()`);
console.log("1", JSON.stringify(made));
const T = made.t, T2 = made.t2, RID = made.road;
ok(T && T2 && made.hired && made.kit === "mine" && made.skill > 0 && made.blades === 2 && made.truck === T.uid, "1 at home: two pickups with a blade each, the " + made.rname + " held, " + made.who + " hired to plow it in the first pickup");
{
  const a = await J(`(() => { FOOT.on = false; TLXV.swapTo(${JSON.stringify(T.uid)}); return { why: travelWhy("proving"), cur: TLXV.state().cur, bl: ${BLADE(T.uid)} }; })()`);
  await sleep(900);
  const b = await J(BLADE(T.uid));
  console.log("1 wheel", JSON.stringify(a.why), JSON.stringify(b));
  ok(a.why === "" && a.cur === T.uid, "1 at the wheel of the bladed pickup the crossing is allowed (it said \"A truck with a plow blade on does not make the crossing yet\")" + (a.why ? ": " + a.why : ""));
  ok(b.on && b.b && b.b.cond === 63 && b.b.throw === "l" && b.shed.length === 0, "1 its blade is on it: the cutting edge at 63%, slewed to throw left");
  await still("01_home_before");
}

// 2: out at the wheel
errors.length = 0;
const go = await cross("proving");
console.log("2 crossing", JSON.stringify({ did: go.did, card: go.card, carry: go.carry }));
ok(go.did && go.region === "proving" && go.carry && go.carry.uid === T.uid, "2 the crossing goes, with a note for the pickup");
ok(/The pickup crosses with you\. Its Fjellskjær 2\.3 rides lashed up: there is no road of yours to plow over there\./.test(go.card), "2 the card says how the blade rides: " + go.card);
ok(new RegExp(made.who + " has no truck for the " + made.rname + " until it is back\\.").test(go.card), "2 and who is left without a truck");
ok(go.blades[T.uid] && go.blades[T.uid].cond === 63 && go.blades[T.uid].throw === "l" && go.blades[T2.uid] && go.shed.length === 0 && go.pdr[RID] && go.pdr[RID].truck === T.uid, "2 the save: both blades' records, nothing in the shed, the driver's assignment");

// 3: the proving ground
const in3 = await arrive();
ok(in3, "3 the next page goes into play by itself");
await sleep(3500); await ev(CALM); await sleep(900);
{
  const a = await J(`({ rg: RG.id, n: TLX.systems.length, plowOn: TLX.systems.find(d => d.id === "plow").on, cur: TLXV.state().cur, veh: !!VEH.cur, foot: FOOT.on, ids: TLXV.state().owned.map(r => r.uid), home: TLXV.state().lands.nordkinn.owned.map(r => r.uid),
    rec: TLXV.state().owned.find(r => r.uid === ${JSON.stringify(T.uid)}) || null, bl: ${BLADE(T.uid)}, b2: TLX.state("plow").blades[${JSON.stringify(T2.uid)}] || null, truck: TLX.state("plow").pdr[${JSON.stringify(RID)}].truck, lift: TLXPL.BL.lift,
    wet: isWater(P.x, P.z) || isSea(P.x, P.z), fin: [P.x, P.y, P.z, camera.position.y].every(v => isFinite(v)), tabs: VEH.tabs.map(t => t.id), app: TABLET.apps ? TABLET.apps.some(q => q.id === "plow") : null })`);
  console.log("3", JSON.stringify(a));
  const t = await said();
  ok(a.rg === "proving" && a.n === made.n && a.plowOn === false && errors.length === 0 && a.fin, "3 it is the proving ground, every system loaded, the plow switched off, no page error" + errs());
  ok(a.cur === T.uid && a.veh && !a.foot && a.ids.length === 1 && a.home.length === 1 && a.home[0] === T2.uid && !a.wet, "3 you are at the wheel of the same pickup on dry ground; the other pickup is in the Nordkinn's set");
  ok(a.bl.b && a.bl.b.cond === 63 && a.bl.b.throw === "l" && a.b2 && a.b2.cond === 91 && a.bl.shed.length === 0 && a.truck === T.uid, "3 the blades' records are as they were (63% left, 91% right), nothing went to the shed, the driver's assignment stands");
  ok(a.bl.on && a.bl.vis && Math.abs(a.bl.lift - a.lift) < 0.01 && !a.bl.down && a.bl.hull, "3 the blade is on the truck here: its model hung on the pickup, lifted (" + a.bl.lift + " m), solid, not down");
  ok(!a.tabs.includes("plow"), "3 and nothing else of the plow is here (no garage tab)");
  const line = t.find(x => /came across with you/.test(x)) || "";
  ok(/The pickup came across with you: your sled stands beside it\. Its Fjellskjær 2\.3 rides lashed up: there is no road of yours to plow here\./.test(line) && !BAD.test(line), "3 the arrival line says so: " + (line || t.join(" | ")));
  await still("02_proving_blade");
  // a Monday abroad: the road's driver has no truck at home; then with the other pickup, which stands there
  const m = await J(`(() => { const s = TLX.state("plow"), id = ${JSON.stringify(RID)}, q = s.pdr[id], c = s.con[id], sys = TLX.systems.find(d => d.id === "plow"), T2 = TLXV.state().lands.nordkinn.owned.find(r => r.uid === ${JSON.stringify(T2.uid)}), T = TLXV.state().owned.find(r => r.uid === ${JSON.stringify(T.uid)});
    const run = lab => { const c0 = GS.cash, f = [T.fuel, T2.fuel], e = [s.blades[T.uid].cond, s.blades[T2.uid].cond], k0 = c.strikes; sys.monday({ label: lab }); const l = s.conLast.find(v => v.d === lab && v.road === c.name) || {};
      return { pay: Math.round(GS.cash - c0), line: l.pay, away: l.away || 0, noT: l.noT || 0, dn: l.dn, dT: +(f[0] - T.fuel).toFixed(2), dT2: +(f[1] - T2.fuel).toFixed(2), eT: +(e[0] - s.blades[T.uid].cond).toFixed(2), eT2: +(e[1] - s.blades[T2.uid].cond).toFixed(2), strikes: c.strikes - k0, left: [c.aw, c.awT].filter(v => v !== undefined).length }; };
    const gone = run("t gone"); q.truck = T2.uid; const there = run("t there"); q.truck = T.uid;
    return { gone, there, truck: q.truck }; })()`);
  console.log("3 mondays", JSON.stringify(m));
  ok(m.gone.pay === 0 && m.gone.line === 0 && m.gone.away === 2 && m.gone.noT === 1 && m.gone.dT === 0 && m.gone.eT === 0 && m.gone.dT2 === 0 && m.gone.eT2 === 0 && m.gone.strikes === 0 && m.gone.left === 0, "3 a Monday abroad with the driver's pickup abroad too: nothing plowed, nothing paid, no diesel burned, no edge worn, no warning, and the statement's line says why");
  ok(m.there.pay > 100 && m.there.away === 1 && m.there.noT === 0 && m.there.dT2 > 0.05 && m.there.eT2 > 0.5 && m.there.dT === 0 && m.there.eT === 0, "3 given the pickup that stands at home, the same driver earns the road's record on its diesel and its edge: $" + m.there.pay + ", " + m.there.dT2 + " L, " + m.there.eT2 + " points");
  await ev(`(() => { const s = TLX.state("plow"); s.blades[${JSON.stringify(T2.uid)}].cond = 91; TLXV.state().lands.nordkinn.owned.find(r => r.uid === ${JSON.stringify(T2.uid)}).fuel = 55; save(); return true; })()`); await sleep(300);
  errors.length = 0;
  await reload(); await ev(CALM); await ev(REC); await sleep(2000);
  const r = await J(`({ rg: RG.id, cur: TLXV.state().cur, bl: ${BLADE(T.uid)}, came: TLXV.came() })`);
  ok(r.rg === "proving" && r.cur === T.uid && r.bl.on && r.bl.b && r.bl.b.cond === 63 && r.came === null && errors.length === 0, "3 a plain reload: still at its wheel, the blade on it, its edge 63%" + errs());
}

// 4: home on the sled, the pickup left in the proving ground
errors.length = 0;
{
  const pre = await J(`(() => { TLXV.swapTo(null); FOOT.on = false; return { cur: TLXV.state().cur, why: travelWhy("nordkinn") }; })()`);
  ok(pre.cur === null && pre.why === "", "4 off the pickup and on the sled: the way home is allowed");
  await sleep(500);
  const back = await cross("nordkinn");
  ok(back.did && !back.carry && !/lashed/.test(back.card), "4 the crossing home on the sled: nothing noted to cross: " + back.card);
  ok(await arrive(), "4 the page loads again by itself");
  await sleep(3500); await ev(CALM); await sleep(1200);
  const fp = await J(FP);
  if (!fpOk(fp)) console.log("  got", JSON.stringify(fp));
  ok(fpOk(fp), "4 home: the Nordkinn's fingerprint (ground " + fp.hg + ", " + fp.yards + " yards)");
  const a = await J(`(() => { const pl = TLX.state("plow"), id = ${JSON.stringify(RID)}, m = TLX.staff.at("plow:" + id), p = { road: id, name: pl.con[id].name };
    return { on: TLX.systems.filter(d => d.on).length, n: TLX.systems.length, ids: TLXV.state().owned.map(r => r.uid), far: TLXV.far().map(f => f.r ? f.r.uid + "@" + f.land : "haul"), bl: ${BLADE(T.uid)}, b2: ${BLADE(T2.uid)}, truck: pl.pdr[id].truck,
      kit: TLXPL.pdr.kitWhy(id), where: TLXPL.pdr.where(id), note: TLXPL.pdr.role.note(m, p), acts: TLXPL.pdr.role.acts(m, p).map(x => x.label) }; })()`);
  console.log("4", JSON.stringify(a));
  ok(a.on === a.n && errors.length === 0 && a.ids.length === 1 && a.ids[0] === T2.uid && a.far.includes(T.uid + "@proving"), "4 every system runs, no page error; the Nordkinn has the other pickup, the first is listed in the proving ground" + errs());
  ok(a.bl.b && a.bl.b.id === "b23" && a.bl.b.cond === 63 && a.bl.b.throw === "l" && a.bl.shed.length === 0 && !a.bl.on, "4 the blade of the pickup abroad is NOT in the shed: its record stands (63%, left), and no model of it hangs here");
  ok(a.truck === T.uid && /the Fjellvogn you gave them is in the proving ground|you gave them is in the proving ground/.test(a.kit) && /in the proving ground/.test(a.where) && /which is in the proving ground/.test(a.note), "4 the driver keeps the pickup and says where it is: " + a.kit + " / " + a.where);
  ok(a.acts.length === 1 && /^ASSIGN THE /.test(a.acts[0]), "4 and their card offers the pickup that is here: " + a.acts.join(", "));
  // the other blade still answers: slew it and watch its angle move (tick steps over the blade abroad, it used to stop there)
  await ev(`TLX.state("plow").blades[${JSON.stringify(T2.uid)}].throw = "l"; true`);
  let moved = false, a0 = a.b2.a;
  for (let i = 0; i < 30 && !moved; i++) { await sleep(200); const q = await J(BLADE(T2.uid)); moved = q.on && q.a !== null && a0 !== null && Math.abs(q.a - a0) > 0.2; }
  ok(a.b2.on && moved, "4 the other pickup's blade still works: slewed, its mouldboard swings (from " + a0 + " rad)");
  const g = await ev(`(() => { const t = VEH.tabs.find(t => t.id === "plow"); const body = document.createElement("div"); t.render(body, (name, desc, price, cls) => { const e = document.createElement("div"); e.innerHTML = [name, desc, price, cls || "open"].join(" | "); body.appendChild(e); }); return body.textContent.replace(/\\s+/g, " "); })()`);
  ok(/The Fjellskjær 2\.3 on your .* is in the proving ground with the truck, its cutting edge at 63%\./.test(g || ""), "4 the garage's Plow tab says where that blade is");
  // snow on the road: the driver waits, nothing is opened, nothing is paid
  const w = await J(`(() => { const pl = TLX.state("plow"), id = ${JSON.stringify(RID)}, q = pl.pdr[id], c0 = pl.conPaid || 0; TABLET.log.length = 0;
    TLXR.setSnow(id, 0.6); TLXPL.con.step();
    for (let t = 0; t < 4; t += 0.25) { GS.hour += 0.25; TLX.state("roads").h = GS.hour; TLXPL.con.step(); }
    return { st: q.st, told: q.told, n: q.n, wkN: q.wkN, wkCash: q.wkCash, cash: Math.round((pl.conPaid || 0) - c0), due: Object.keys(pl.con[id].due || {}).length, notes: TABLET.log.map(n => n.title + " | " + n.body), where: TLXPL.pdr.where(id), t2out: TLXV.state().owned[0].out || null }; })()`);
  console.log("4 snow", JSON.stringify(w));
  ok(w.due > 0 && w.st === "home" && w.wkN === 0 && w.wkCash === 0 && w.cash === 0 && !w.t2out, "4 snow on the road (" + w.due + " stretches due), four hours on: the driver is in, nothing opened, nothing paid, the other pickup untouched");
  ok(w.notes.some(n => /cannot go out/.test(n) && /is in the proving ground\. They wait\./.test(n)) && /snow on the road: the .* you gave them is in the proving ground/.test(w.where), "4 and they say so: " + (w.notes.find(n => /cannot go out/.test(n)) || w.notes.join(" || ")));
  // given the pickup that is here, they set out
  const s2 = await J(`(() => { const pl = TLX.state("plow"), id = ${JSON.stringify(RID)}, q = pl.pdr[id], m = TLX.staff.at("plow:" + id), p = { road: id, name: pl.con[id].name };
    FOOT.on = false; P.x += 60; P.z += 60; P.y = surf(P.x, P.z) + 0.3;
    const did = TLXPL.pdr.role.act(m, "a" + ${JSON.stringify(T2.uid)}, p);
    for (let t = 0; t < 4 && q.st === "home"; t += 0.25) { GS.hour += 0.25; TLX.state("roads").h = GS.hour; TLXPL.con.step(); }
    const o = { did, truck: q.truck, st: q.st, out: TLXV.state().owned[0].out || null, why: TLXPL.pdr.kitWhy(id) };
    /* put it back as it was: the first pickup is theirs, the other is home, the road is clear */
    q.rc = false; if (q.st !== "home") { TLXV.setOut(${JSON.stringify(T2.uid)}, null); q.st = "home"; q.p = 0; q.a = 0; q.n = 0; q.cash = 0; } q.truck = ${JSON.stringify(T.uid)}; q.told = ""; q.wkN = 0; q.wkCash = 0;
    TLXR.setSnow(id, 0); pl.con[id].due = {}; pl.con[id].strikes = 0; TLXPL.con.step(); TLXPL.tidy(); save();
    return Object.assign(o, { after: pl.pdr[id].truck, bl: pl.blades[${JSON.stringify(T.uid)}] || null, shed: pl.shed.length }); })()`);
  console.log("4 assign", JSON.stringify(s2));
  ok(s2.did && s2.truck === T2.uid && s2.st === "out" && /with /.test(s2.out || ""), "4 given the pickup that is here, the same driver sets out in it (" + s2.out + ")");
  ok(s2.after === T.uid && s2.bl && s2.bl.cond === 63 && s2.shed === 0, "4 a save's housekeeping leaves the blade abroad and the assignment alone");
  errors.length = 0;
  await reload(); await ev(CALM); await ev(REC); await sleep(2000);
  const r = await J(`({ bl: ${BLADE(T.uid)}, truck: TLX.state("plow").pdr[${JSON.stringify(RID)}].truck })`);
  ok(r.bl.b && r.bl.b.cond === 63 && r.bl.b.throw === "l" && r.bl.shed.length === 0 && r.truck === T.uid && errors.length === 0, "4 a plain reload at home: the same" + errs());
}

// 5: back for it, and home at its wheel
errors.length = 0;
{
  await ev("FOOT.on = false; TLXV.swapTo(null); true"); await sleep(300);
  const out = await cross("proving");
  ok(out.did && (await arrive()), "5 back to the proving ground on the sled");
  await sleep(3000); await ev(CALM); await sleep(600);
  const pre = await J(`(() => { FOOT.on = false; TLXV.swapTo(${JSON.stringify(T.uid)}); return { cur: TLXV.state().cur, why: travelWhy("nordkinn"), bl: ${BLADE(T.uid)} }; })()`);
  ok(pre.cur === T.uid && pre.why === "" && pre.bl.b && pre.bl.b.cond === 63, "5 the pickup stands where it was left, its blade on it; at its wheel the way home is allowed");
  await sleep(600);
  const back = await cross("nordkinn");
  ok(back.did && back.carry && back.carry.uid === T.uid && /The pickup crosses with you\./.test(back.card) && !/lashed/.test(back.card), "5 the card home: " + back.card);
  ok(await arrive(), "5 the page loads again by itself");
  await sleep(3500); await ev(CALM); await sleep(1200);
  const fp = await J(FP);
  if (!fpOk(fp)) console.log("  got", JSON.stringify(fp));
  ok(fpOk(fp), "5 home: the Nordkinn's fingerprint");
  const a = await J(`({ cur: TLXV.state().cur, veh: !!VEH.cur, foot: FOOT.on, ids: TLXV.state().owned.map(r => r.uid).sort(), far: TLXV.far().length, bl: ${BLADE(T.uid)}, truck: TLX.state("plow").pdr[${JSON.stringify(RID)}].truck, kit: TLXPL.pdr.kitWhy(${JSON.stringify(RID)}), ang: TLXPL.BLADES.find(b => b.id === "b23").ang })`);
  console.log("5", JSON.stringify(a));
  const t = await said(), line = t.find(x => /came across with you/.test(x)) || "";
  ok(a.cur === T.uid && a.veh && !a.foot && a.ids.length === 2 && a.far === 0 && errors.length === 0, "5 at the wheel of the pickup at home, both pickups the Nordkinn's again, no page error" + errs());
  ok(a.bl.b && a.bl.b.id === "b23" && a.bl.b.cond === 63 && a.bl.b.throw === "l" && a.bl.shed.length === 0 && a.bl.on, "5 it came home with the same blade: the cutting edge at 63%, slewed left, on the truck");
  ok(a.truck === T.uid && !/proving ground/.test(a.kit), "5 the driver's pickup is back: " + (a.kit || "they can set out"));
  ok(/The pickup came across with you/.test(line) && !/lashed/.test(line), "5 the arrival line at home: " + (line || t.join(" | ")));
  // the blade is the plow's again: the use control drops it
  await sleep(800);
  let dn = false;
  for (let k = 0; k < 4 && !dn; k++) { await down("KeyE"); await sleep(140); await up("KeyE"); for (let i = 0; i < 12 && !dn; i++) { await sleep(150); dn = (await J(BLADE(T.uid))).down; } }
  ok(dn, "5 and the use control drops it: it is the plow's blade again");
  await still("03_home_blade_down");
}

console.log(fails ? fails + " FAILED" : "all passed");
await done(fails ? 1 : 0);
