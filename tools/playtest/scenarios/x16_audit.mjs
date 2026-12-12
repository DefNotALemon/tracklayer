// Expansion 16.1b2b3a: the site-id audit of the base game. Things that reach for a place of the Nordkinn by its id or
// its coordinates must do nothing in a land that has no such place: rescue call-outs, the first-ride tutorial (its
// replay, and a save that carries it unfinished), Santa's nine, and every row of the mod menu.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_audit.mjs  (NOSTILLS=1: no stills)
//  1 at home: the things audited are really there (nine spots, a Santa row in Jobs, a call-out, the mod menu's rows)
//  2 the proving ground, Santa's nine: no spot, no row, the found ones kept
//  3 rescue: on duty and licensed, nothing is dispatched, offered or called in; duty rides in the save
//  4 the mod menu: every row of every page pressed: no error, nobody at NaN, nothing of the Nordkinn's touched
//  5 a save with the tutorial unfinished (stage 3, then stage 0) boots there as a plain ride and keeps its stage
//  6 home again: the fingerprint, the same nine spots, a call-out comes, the tutorial picks up where it was
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const WANT = { hg: "33b5a760", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4053 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|garage/i;
const strip = t => String(t || "").replace(/[^.!?·|]*a crossing away\.?/gi, " ");
const bad = t => { const s = strip(t), m = BAD.exec(s); return m ? s.slice(Math.max(0, m.index - 70), m.index + 50).replace(/\s+/g, " ") : null; };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const POSE = `({ px: P.x, pz: P.z, py: P.y, fx: FOOT.x, fz: FOOT.z, fin: [P.x, P.y, P.z, P.yaw, P.vx, P.vz, FOOT.x, FOOT.z, FOOT.yaw, camera.position.x, camera.position.y, camera.quaternion.x].every(v => typeof v === "number" && isFinite(v)), d: Math.round(Math.hypot((FOOT.on ? FOOT.x : P.x) - depot.x, (FOOT.on ? FOOT.z : P.z) - depot.z)), foot: FOOT.on, sea: isSea(P.x, P.z) })`;
const SPOTS = "rareSpots().map(s => [s.id, Math.round(s.x), Math.round(s.z)])";
const CAREER = ["Fresh jobs", "Bytteboden: new listings", "Rescue callout now", "Restart tutorial"];
// press every row of every page of the mod menu, a few a frame; returns what threw and where everybody is afterwards
async function pressAll(tag) {
  const n = await J(`(() => { window.__rows = modFlat(); window.__rowErr = []; return window.__rows.length; })()`);
  for (let i = 0; i < n; i += 6) {
    await ev(`(() => { for (let k = ${i}; k < ${Math.min(n, i + 6)}; k++) { const r = window.__rows[k]; try { if (r.adj) r.adj(1); if (r.go) r.go(); } catch (e) { window.__rowErr.push((r.path ? r.path + " › " : "") + r.label + ": " + String(e && e.message).slice(0, 160)); }
      GS.dead = false; GS.warmth = 100; CRASH.cool = 1; } return true; })()`);
    await sleep(120);
  }
  await sleep(1500);
  const out = { n, thrown: await J("window.__rowErr"), labels: await J("window.__rows.map(r => r.label)") };
  console.log(tag, "rows", n, "thrown", JSON.stringify(out.thrown));
  return out;
}

await boot();
await ev("tutSkip(); true"); await sleep(1200);
// a played save: licensed for rescue and on duty, Santa's Sled owned with three of the nine found, the market as it stands
await ev(`(() => { TUT.stage = 99; GS.cash = 20000; GS.delivered = 12; GS.apps.freight = GS.apps.rescue = GS.apps.realestate = 1; GS.signed.rescue = true; GS.lic.rescue = true;
  if (!GS.own.sleds.includes("santa")) GS.own.sleds.push("santa"); santaSt().found = SANTA_TEAM.slice(0, 3).map(t => t[0]); sarSetDuty(true); mktTick(1); save(); return true; })()`);
await sleep(400);
const home = JSON.parse(await stored());
ok(home.x && home.x.region === "nordkinn" && home.sar && home.sar.duty === true && home.mkt && home.mkt.list.length > 0, "the Nordkinn save to carry over is written (on duty, " + (home.mkt ? home.mkt.list.length : 0) + " market listings)");

// 1: at home the audited things are there
const spots0 = await J(SPOTS);
const row0 = await J(`jobsList().filter(r => r.kind === "santa").length`);
ok(spots0.length === 9 && row0 === 1, "1 at home Santa's nine have their spots (" + spots0.length + ") and Jobs lists the team (" + row0 + " row)");
const lab0 = await J("modFlat().map(r => r.label)");
ok(CAREER.every(l => lab0.includes(l)), "1 at home the mod menu's Career page has its four Nordkinn rows (" + lab0.length + " rows in all)");

// 2: the proving ground
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await reload(plant); await ev(REC); await sleep(2500);
ok((await J("RG.id")) === "proving" && errors.length === 0, "2 the proving ground boots with the played save, no page error" + errs());
await ev("GS.warmth = 100; FOOT.on = false; true"); await sleep(400);
{
  const r = await J(`({ spots: rareSpots().length, hint: rareHint(), row: jobsList().filter(r => r.kind === "santa").length, found: santaSt().found.length, owned: santaOwned(), rigs: rareSpots().filter(s => s.q).length })`);
  ok(r.spots === 0 && r.hint === null && r.row === 0, "2 none of Santa's nine waits on this fell and Jobs lists no team to find (spots " + r.spots + ", row " + r.row + ")");
  ok(r.found === 3 && r.owned, "2 the three already found and the sleigh are still the rider's (" + r.found + " found)");
}

// 3: rescue
{
  errors.length = 0;
  const r = await J(`(() => { const o = { duty: SAR.duty, lic: sarLic() }; const n0 = TABLET.log.length; const rnd = Math.random;
    try { o.offer = !!sarOffer(); o.forced = !!sarOffer("search"); SAR.coolT = -999; Math.random = () => 0; for (let i = 0; i < 6; i++) { SAR.odT = 2; sarDispatch(1); } Math.random = rnd;
      o.callIn = !!sarCallIn({ x: P.x + 800, z: P.z, name: "Test", why: "A test.", dest: { x: P.x, z: P.z, name: "landing" } }); } catch (e) { Math.random = rnd; o.err = String(e && e.message); }
    o.ping = !!SAR.ping; o.cur = !!SAR.cur; o.notes = TABLET.log.length - n0; o.duty1 = SAR.duty; return o; })()`);
  console.log("3", JSON.stringify(r));
  ok(r.duty && r.lic, "3 the rider arrives licensed and on duty");
  ok(!r.err && !r.offer && !r.forced && !r.callIn && !r.ping && !r.cur && r.notes === 0, "3 nothing is offered, dispatched or called in there (offer " + r.offer + ", forced " + r.forced + ", call-in " + r.callIn + ", ping " + r.ping + ", notes " + r.notes + ")" + (r.err ? " threw: " + r.err : ""));
  await ev("save(); true"); await sleep(200);
  const s = JSON.parse(await stored());
  ok(r.duty1 && s.sar && s.sar.duty === true, "3 and the duty switch rides in the save as it was set at home");
  ok(errors.length === 0, "3 no page error" + errs());
}

// 4: the mod menu, every row
{
  errors.length = 0;
  const lab = await J("modFlat().map(r => r.label)");
  ok(!CAREER.some(l => lab.includes(l)), "4 the Career page leaves out the rows that are the Nordkinn's (" + CAREER.filter(l => lab.includes(l)).join(", ") + ")");
  { const tp = await J(`modFlat().filter(r => r.path === "Teleport").map(r => r.label)`), off = tp.filter(l => l !== "The landing" && l !== "500 m ahead" && l !== "Map marker");
    ok(tp.includes("The landing") && off.length === 0, "4 Teleport lists the landing and no place of the Nordkinn (" + tp.join(", ") + ")"); }
  const mkt0 = await ev("JSON.stringify(GS.mkt.list)");
  await ev("window.__tsaw.length = 0; true");
  const R = await pressAll("4 proving");
  ok(R.n > 40 && R.thrown.length === 0, "4 every row pressed (" + R.n + "), none throws" + (R.thrown.length ? ": " + R.thrown.slice(0, 4).join(" | ") : ""));
  const p = await J(POSE);
  ok(p.fin, "4 nobody is at NaN afterwards (sled " + Math.round(p.px) + ", " + Math.round(p.pz) + "; " + p.d + " m from the landing)");
  const st = await J(`({ jobs: GS.jobs.length, con: (GS.contracts || []).length, ping: !!SAR.ping, tut: TUT.stage, claims: GS.claims.filter(j => j.tut).length, same: JSON.stringify(GS.mkt.list) === ${JSON.stringify(mkt0)} })`);
  ok(st.jobs === 0 && st.con === 0 && !st.ping && st.claims === 0 && st.tut === 99, "4 no job, contract, call-out or tutorial parcel was posted (jobs " + st.jobs + ", contracts " + st.con + ", tutorial " + st.tut + ")");
  ok(st.same, "4 the Nordkinn's market listings wait as they were saved");
  const said = await J("window.__tsaw"); let n = 0;
  for (const t of said) { const b = bad(t); if (b) { n++; console.log("FAIL 4 a toast says: …" + b + "…"); fails++; } }
  ok(n === 0, "4 nothing toasted (" + said.length + ") speaks of Kjøllefjord, the Nordkinn, a quay, a ferry or a garage");
  ok(errors.length === 0, "4 no page error from any row" + errs());
  if (STILLS) { await ev(`(() => { if (!godOpen) toggleGod(true); return true; })()`); await sleep(500); await shot("01_modmenu_away"); await ev("toggleGod(false); true"); }
  // the depot row brings you back to the landing
  await ev(`(() => { GS.dead = false; crashCancel(); if (VEH.cur && window.TLXV) TLXV.swapTo(null); godTeleport(depot); return true; })()`); await sleep(600);
  const q = await J(POSE);
  ok(q.fin && q.d < 40 && !q.sea, "4 the Teleport page's landing row sets you down at the landing (" + q.d + " m)");
}

// 5: a save that carries the tutorial unfinished
for (const stage of [3, 0]) {
  const t = JSON.parse(JSON.stringify(home)); t.x.region = "proving"; t.tut = stage; t.tutA = stage === 3 ? "mehamn" : null; t.tutB = stage === 3 ? "gamvik" : null;
  errors.length = 0;
  await reload(t); await ev(REC); await sleep(2500);
  const r = await J(`(() => { const o = ${POSE}; o.stage = TUT.stage; o.card = !$("tut").hidden; o.sled = sledRoot.visible; o.claims = GS.claims.filter(j => j.tut).length; o.tgt = tutTarget(); o.hid = tutHidden(); o.skip = !$("tutSkip").hidden; return o; })()`);
  console.log("5 stage " + stage, JSON.stringify(r));
  ok(r.fin && r.d < 60 && errors.length === 0, "5 a save at tutorial stage " + stage + " boots there with everybody on the ground at the landing (" + r.d + " m), no page error" + errs());
  ok(!r.card && r.sled && !r.hid && r.claims === 0 && r.tgt === null && !r.skip, "5 stage " + stage + ": no tutorial card, no hidden sled, no first parcel, nothing to skip (card " + r.card + ", sled shown " + r.sled + ")");
  await ev("save(); true"); await sleep(200);
  const s = JSON.parse(await stored());
  ok(s.tut === stage && (s.tutA || null) === t.tutA && (s.tutB || null) === t.tutB, "5 stage " + stage + ": the save still says the tutorial is at stage " + stage + " (got " + s.tut + ", " + s.tutA + ", " + s.tutB + ")");
  const said = await J("window.__tsaw"); const b = said.map(bad).filter(Boolean);
  ok(b.length === 0, "5 stage " + stage + ": nothing toasted speaks of the garage or the quay" + (b.length ? ": …" + b[0] + "…" : ""));
}

// 6: home again, with the tutorial save at stage 0
{
  const t = JSON.parse(await stored()); t.x.region = "nordkinn";
  errors.length = 0;
  await reload(t); await sleep(2500);
  const fp = await J(FP);
  const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
  if (!good) console.log("  got", JSON.stringify(fp));
  ok(good && fp.rg === "nordkinn", "6 home again: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
  const r = await J(`({ stage: TUT.stage, card: !$("tut").hidden, hid: tutHidden(), foot: FOOT.on, dg: Math.round(Math.hypot(P.x - garageSite.x, P.z - garageSite.z)) })`);
  ok(r.stage === 0 && r.card && r.hid && r.foot && r.dg < 12, "6 the tutorial picks up at home where the save left it (stage " + r.stage + ", card " + r.card + ", sled " + r.dg + " m from the garage)");
  await ev("tutSkip(); true"); await sleep(800);
  const spots1 = await J(SPOTS);
  ok(JSON.stringify(spots1) === JSON.stringify(spots0), "6 Santa's nine wait on the same nine spots as before the trip");
  const c = await J(`(() => { let c = null; for (let i = 0; i < 8 && !c; i++) c = sarOffer(); const o = { got: !!c, ping: !!SAR.ping, duty: SAR.duty }; if (SAR.ping) sarMiss(SAR.ping.c, true); return o; })()`);
  ok(c.duty && c.got && c.ping, "6 still on duty, and dispatch has a call-out for you at home (" + JSON.stringify(c) + ")");
  const lab = await J("modFlat().map(r => r.label)");
  ok(CAREER.every(l => lab.includes(l)), "6 the mod menu's Career page has its four rows again");
  const m = await J(`(() => { const r = modFlat().find(r => r.label === "Bytteboden: new listings"); r.go(); const f = modFlat().find(r => r.label === "Fresh jobs"); f.go(); return { list: GS.mkt.list.length, jobs: GS.jobs.length }; })()`);
  ok(m.list > 0 && m.jobs > 0, "6 and they work: fresh listings (" + m.list + ") and fresh jobs (" + m.jobs + ")");
  ok(errors.length === 0, "6 no page error at home" + errs());
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
