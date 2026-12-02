// Expansion 16.2d3b3: the roads' snow over a long absence. The roads are the Nordkinn's: abroad their clock stands,
// and the first frame at home sees one jump. A jump (over ROADS.skip hours: a night's sleep, the summer skip, a trip)
// left every road bare and every stretch that had snow "plowed an hour ago", whatever the weather of the last days.
// Now the plow goes round as you leave and the last ROADS.walk (72) hours are walked by each hour's own weather; a road
// you hold the plow contract for is left to you in the walk, and what was due before the jump goes with the council's
// plow (a shut stretch of it: the warning, as ever), so the snow lying on the return has a new clock.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_awayroads.mjs
//  1 the save: a fixed weather, a plow truck, one road on contract with nobody driving it; two trip lengths picked
//    from the weather: one that ends in a storm, one that ends after a quiet half day
//  2 the trip that ends in a storm, lived at home a quarter hour at a time: the control (and what the bare contract
//    road does in a month at home, for the record)
//  3 the same in one jump with the old rule (ROADS.walk = 0): the measurement of before
//  4 the same in one jump, the build: the roads nobody holds are the control's; the held road's snow waits with a
//    new clock and no warning
//  5 a stretch lying shut at the leaving: one warning, said as "while you were away", and the new snow is yours
//  6 the trip that ends in quiet weather: every road open in the control and in the jump; the hour a stretch was
//    last plowed is the control's (the old rule: an hour ago)
//  7 a night's sleep at home: through a storm the snow lies in the morning; in still weather the cut is 8 h old
//  8 400 days are walked as 72 hours, quickly; a damaged clock never throws and leaves no NaN on a road
//  9 a real trip: the save booted in the proving ground, the days there, home again
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS, QUICK = !!process.env.QUICK;
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; GS.storm = 0; GS.warmth = 100; TLX.setOn("police", false); TLX.setOn("traffic", false);
  window.__tw = () => Array.from(document.querySelectorAll("#toasts > *")).map(e => e.textContent).concat((TOASTQ || []).map(t => t.msg));
  window.__snap = () => { const H = GS.hour, s = TLX.state("plow"), o = { rg: RG.id, h: +H.toFixed(2), rh: TLX.state("roads").h, day: CAL.now().label, r: {}, shut: 0, snowy: 0, n: 0, minAge: 1e9, con: {}, ban: Object.keys(s.conBan || {}), long: TLXR.long || null, nan: 0 };
    for (const rt of TLXR.routes) { if (!rt.st) continue; const q = o.r[rt.id] = { s: rt.st.s.map(v => +v.toFixed(3)), age: rt.st.t.map(t => +(H - t).toFixed(2)), p: Math.round(rt.st.p), held: !!(TLXR.hold && TLXR.hold(rt.id)) };
      rt.seg.forEach((g, i) => { if (!g.legs.length) return; o.n++; const v = rt.st.s[i]; if (!Number.isFinite(v)) o.nan++; if (v >= TLXR.ROADS.shut) o.shut++; if (v > 0.02) o.snowy++; if (q.age[i] < o.minAge) o.minAge = q.age[i]; }); }
    for (const id of Object.keys(s.con || {})) { const c = s.con[id]; o.con[id] = { strikes: c.strikes, cover: c.cover, told: c.told, due: Object.keys(c.due).length, clk: Math.max(0, ...Object.values(c.due).map(d => d[0])), shut: Object.values(c.due).filter(d => d[1]).length }; }
    o.tw = __tw(); return o; };
  return true; })()`;
const DAYSMAX = 38, CASH = 60000, SEED = 20261202;
let H0 = 0, RID = "", RNAME = "";
async function fresh(save, rg) {
  for (let k = 0; k < 2; k++) {
    await ev("SLOT.lock = true; true"); await reload(save); await ev(SETUP); await sleep(1000);
    const b = await J(`({ rg: RG.id, h: GS.hour, wx: WX.seed })`); if (b.rg === rg && Math.abs(b.h - save.hour) < 0.6 && b.wx === save.wx) return true;
    console.log("  planted save not taken (" + JSON.stringify(b) + "): once more");
  }
  ok(false, "the planted save loads in " + rg); return false;
}
// every run starts from the same point inside the same hour, so the same quarter hours are stepped whatever the wall clock did
const start = () => `TOASTQ.length = 0; GS.hour = ${H0} + 0.3; TLX.state("roads").h = GS.hour; TLX.state("plow").conH = GS.hour; TLXR.long = null;`;
const lived = hrs => J(`(() => { ${start()} const evs = [], rounds = {}; let shutQ = 0, was = {}, day = CAL.now().day; const s = TLX.state("plow");
  for (let i = 0; i < ${hrs} * 4; i++) { GS.hour += 0.25; TLXR.snowTick(); const k0 = (s.con[${JSON.stringify(RID)}] || {}).strikes, had = !!s.con[${JSON.stringify(RID)}]; TLXPL.con.step();
    const c1 = s.con[${JSON.stringify(RID)}]; if (had && !c1) evs.push(["taken back", +(GS.hour - ${H0}).toFixed(1)]); else if (c1 && c1.strikes > k0) evs.push(["warning " + c1.strikes, +(GS.hour - ${H0}).toFixed(1)]);
    let sh = false; for (const rt of TLXR.routes) if (rt.st) { if (rt.st.p >= 0 && !was[rt.id]) rounds[rt.id] = (rounds[rt.id] || 0) + 1; was[rt.id] = rt.st.p >= 0; if (rt.st.s.some((v, j) => rt.seg[j].legs.length && v >= TLXR.ROADS.shut)) sh = true; } if (sh) shutQ++;
    const c = CAL.now(); if (c.day !== day) { day = c.day; if (c.dow === 1) TLXPL.con.monday(c); } }
  const o = __snap(); o.ev = evs; o.rounds = Object.values(rounds).reduce((a, b) => a + b, 0); o.shutH = shutQ / 4; return o; })()`);
const jump = (hrs, pre) => J(`(() => { ${start()} ${pre || ""} GS.hour += ${hrs}; TLXR.snowTick(); TLXPL.con.step(); return __snap(); })()`);
const brief = o => JSON.stringify({ day: o.day, shut: o.shut, snowy: o.snowy, n: o.n, minAge: o.minAge, con: o.con, ban: o.ban, long: o.long, ev: o.ev, rounds: o.rounds, shutH: o.shutH });
// the roads nobody holds, stretch by stretch: the largest difference in snow, and how many stretches differ in being shut
const cmp = (A, B) => { let d = 0, sh = 0, n = 0; for (const id of Object.keys(A.r)) { if (id === RID) continue; A.r[id].s.forEach((v, i) => { n++; d = Math.max(d, Math.abs(v - B.r[id].s[i])); if ((v >= 0.35) !== (B.r[id].s[i] >= 0.35)) sh++; }); } return { d: +d.toFixed(3), sh, n }; };
const bad = s => /NaN|undefined|Infinity|\[object/.test(s);

await boot();
await ev("tutSkip(); true"); await sleep(1500);

// 1: the save
const made = await J(`(() => { TUT.stage = 99; GS.cash = ${CASH}; GS.delivered = 400; GS.lic = GS.lic || {}; GS.lic.freight = true; GS.hour = 34.2; WX.fc = null; WX.force = null;
  TLX.state("roads").h = GS.hour; TLXR.setSnow(null, 0); TLXV.buy("plowtruck"); TLXPL.tidy();
  const rs = TLXPL.con.routes().slice().sort((a, b) => b.len - a.len), r = rs[0], sg = TLXPL.con.sign(r.id);
  // the weather of the weeks ahead over every third stretch of every road: an hour that ends in a storm, an hour after a quiet half day
  const pts = []; for (const rt of TLXR.routes) if (rt.st && rt.id !== r.id) rt.seg.forEach((g, i) => { if (g.legs.length && i % 3 === 0) pts.push(g); });
  const H = Math.floor(GS.hour), A = 24 * 22, Z = 24 * ${DAYSMAX};
  let storm = 0, calm = 0, best = 0, seed = ${SEED};
  for (let tries = 0; tries < 40 && !(storm && calm); tries++, seed++) { WX.seed = seed; WX.fronts = {}; storm = calm = best = 0;
    const W = []; for (let h = A; h <= Z; h++) { let mx = 0, n = 0; for (const g of pts) { const w = WX.at(g.mx, g.mz, H + h + 0.3); if (w > mx) mx = w; if (w >= 0.75) n++; } W[h] = [mx, n / pts.length]; if (n / pts.length > best) best = n / pts.length; }
    for (let h = A + 80; h <= Z && !(storm && calm); h++) {
      if (!storm) { let k = 0; for (let b = 0; b <= 5; b++) if (W[h - b][1] >= 0.3) k++; if (k === 6) storm = h; }
      if (!calm) { let q = true; for (let b = 0; b <= 14 && q; b++) if (W[h - b][0] >= 0.4) q = false; if (q) { let any = false; for (let b = 15; b <= 60; b++) if (W[h - b][1] >= 0.3) any = true; if (any) calm = h; } } }
    if (storm && calm) break; } WX.fc = null;
  GS.cash = ${CASH}; save();
  return { sg, id: r.id, name: r.name, len: Math.round(r.len), h: GS.hour, day: CAL.now().label, storm, calm, best, walk: TLXR.ROADS.walk, step: TLXR.ROADS.walkStep, skip: TLXR.ROADS.skip, roads: TLXR.routes.filter(q => q.st).length, pts: pts.length, wx: WX.seed }; })()`);
console.log("1", JSON.stringify(made));
const kept = JSON.parse(await stored()); H0 = Math.floor(kept.hour); RID = made.id; RNAME = made.name;
const HS = made.storm, HC = made.calm;
ok(made.sg && made.walk === 72 && made.skip === 2 && kept.wx === made.wx && kept.x.sys.plow.s.con[RID], "1 the save: the " + RNAME + " (" + made.len + " m) on contract, nobody driving it, " + made.roads + " roads with snow, on " + made.day + "; a jump walks its last " + made.walk + " hours");
ok(HS > 0 && HC > 0, "1 the weather of this game: a trip of " + HS + " h (" + (HS / 24).toFixed(1) + " days) ends in a storm, one of " + HC + " h (" + (HC / 24).toFixed(1) + " days) after a quiet half day with a storm in the three days before");

let C = null, OLD = null, B = null;
// 2: the control
errors.length = 0;
if (HS && await fresh(kept, "nordkinn")) {
  C = await lived(HS);
  console.log("2 lived at home", brief(C));
  ok(C.shut > 0 && C.nan === 0 && C.rounds > 0, "2 the control, " + (HS / 24).toFixed(1) + " days lived at home: " + C.shut + " of " + C.n + " stretches lie shut at the end (" + C.snowy + " with snow), the council's plow set out " + C.rounds + " times, a road lay shut somewhere for " + C.shutH + " h of " + HS);
  console.log("2 the bare contract road at home, for the record: " + (C.ev.length ? C.ev.map(e => e[0] + " at " + e[1] + " h").join(", ") : "nothing") + "; held at the end: " + !!C.con[RID]);
}
// 3: before
if (HS && !QUICK && await fresh(kept, "nordkinn")) {
  OLD = await jump(HS, "TLXR.ROADS.walk = 0;");
  console.log("3 old rule", brief(OLD));
  ok(OLD.shut === 0 && OLD.snowy === 0 && OLD.con[RID] && OLD.con[RID].due === 0 && OLD.con[RID].strikes === 0, "3 before (the walk switched off): the same trip in one jump finds every road bare in the middle of the storm (0 of " + OLD.n + " shut, the control has " + (C ? C.shut : "?") + "), and nothing waiting on the contract road");
}
// 4: the build
if (HS && await fresh(kept, "nordkinn")) {
  B = await jump(HS);
  console.log("4 the build", brief(B));
  const d = C ? cmp(C, B) : { d: 9, sh: 9, n: 0 };
  ok(C && d.sh === 0 && d.d <= 0.05, "4 the roads nobody holds stand as in the control: of " + d.n + " stretches " + d.sh + " differ in being shut, the largest difference in snow " + d.d);
  ok(B.long && B.long.w === 72 && B.long.n === 288 && Math.abs(B.rh - B.h) < 0.01 && B.nan === 0, "4 the last 72 hours were walked in " + (B.long ? B.long.n + " steps, " + B.long.ms + " ms" : "?") + "; the roads' clock is at the hour");
  const c = B.con[RID], held = B.r[RID];
  ok(c && c.strikes === 0 && !c.cover && c.due > 0 && c.clk === 0 && held.held && Math.max(...held.s) >= 0.35, "4 the contract road was left to you: " + (c ? c.due : 0) + " stretches of it wait with snow (the deepest " + Math.max(...held.s) + "), each on a new clock, no warning, the kommune not covering");
  const t = B.tw.find(q => q.includes("Snow on the " + RNAME)) || "";
  ok(t && !bad(B.tw.join(" ")), "4 said on the return: " + (t || "(nothing; toasts: " + B.tw.join(" | ").slice(0, 300) + ")"));
  ok(errors.length === 0, "4 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
  if (!NOSTILLS) { await ev(`FOOT.on = true; TABLET.toggle(true, "map"); true`); await sleep(900); await shot("01_map_home_in_a_storm"); await ev(`TABLET.toggle(true, "plow"); true`); await sleep(700); await shot("02_plow_app_road_waiting"); await ev("TABLET.toggle(false); FOOT.on = false; true"); }
}
// 5: shut at the leaving
errors.length = 0;
const SHUT = `(() => { const rt = TLXR.routes.find(q => q.id === ${JSON.stringify(RID)}), i = rt.seg.findIndex(g => g.legs.length); rt.st.s[i] = 0.6; TLX.state("plow").con[${JSON.stringify(RID)}].due[i] = [5, 1]; })();`;
if (HS && !QUICK && await fresh(kept, "nordkinn")) {
  const S5 = await jump(HS, SHUT), c = S5.con[RID], t = S5.tw.find(q => /lay shut while you were away/.test(q)) || "";
  console.log("5 shut at the leaving, home in a storm", brief(S5));
  ok(c && c.strikes === 1 && !c.cover && c.due > 0 && c.clk === 0 && t.includes(RNAME), "5 a stretch lying shut when you left: one warning (\"" + t.slice(0, 120) + "\"), and the new snow is yours on a new clock, not covered");
  if (HC && await fresh(kept, "nordkinn")) {
    const S6 = await jump(HC, SHUT), c2 = S6.con[RID];
    console.log("5 shut at the leaving, home in quiet weather", brief(S6));
    ok(c2 && c2.strikes === 1 && !c2.cover && c2.clk === 0, "5 the same, home in quiet weather: one warning; " + c2.due + " stretches wait from the storm of the days before, each on a new clock");
  }
  ok(errors.length === 0, "5 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}
// 6: the quiet return
errors.length = 0;
if (HC && !QUICK && await fresh(kept, "nordkinn")) {
  const C2 = await lived(HC);
  console.log("6 lived at home", brief(C2));
  if (await fresh(kept, "nordkinn")) {
    const O2 = await jump(HC, "TLXR.ROADS.walk = 0;");
    if (await fresh(kept, "nordkinn")) {
      const B2 = await jump(HC), d = cmp(C2, B2);
      console.log("6 the build", brief(B2), "old minAge", O2.minAge);
      // the stretches the control's plow cut in the last 60 hours: the jump's hour for each
      let n = 0, off = 0, worst = 0; for (const id of Object.keys(C2.r)) { if (id === RID) continue; C2.r[id].age.forEach((a, i) => { if (a < 60) { n++; const e = Math.abs(a - B2.r[id].age[i]); if (e > worst) worst = e; if (e > 1) off++; } }); }
      ok(d.sh === 0 && d.d <= 0.05 && C2.shut === 0, "6 home after a quiet half day: the roads nobody holds are open in the control and in the jump (largest difference in snow " + d.d + ")");
      ok(n > 0 && off === 0, "6 the hour each stretch was last plowed is the control's: " + n + " stretches cut in the last 60 h, the largest difference " + worst.toFixed(2) + " h (the freshest cut " + C2.minAge + " h old in the control, " + B2.minAge + " h in the jump; with the walk off " + (O2.minAge > 1e5 ? "no stretch has an hour at all" : O2.minAge + " h") + ")");
    }
  }
  ok(errors.length === 0, "6 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}
// 7: a night's sleep at home
errors.length = 0;
if (!QUICK && await fresh(kept, "nordkinn")) {
  const N = await J(`(() => { const w = WX.at; ${start()} WX.at = () => 1; GS.hour += 8; TLXR.snowTick(); TLXPL.con.step(); const a = __snap();
    WX.at = () => 0; TLXR.setSnow(null, 0.5); TLX.state("roads").h = GS.hour; TLX.state("plow").conH = GS.hour; TLXPL.con.step(); GS.hour += 8; TLXR.snowTick(); TLXPL.con.step(); const b = __snap(); WX.at = w; return { a, b }; })()`);
  console.log("7 a night in a storm", brief(N.a)); console.log("7 a still night", brief(N.b));
  ok(N.a.shut === N.a.n && N.a.long.w === 8 && N.a.con[RID].strikes === 0 && N.a.con[RID].due > 0, "7 eight hours asleep through a storm: every stretch (" + N.a.shut + " of " + N.a.n + ") lies shut in the morning, the contract road's on a new clock");
  const ages = Object.values(N.b.r).flatMap(r => r.age);
  ok(N.b.snowy === 0 && ages.every(a => Math.abs(a - 8) < 0.01) && N.b.con[RID].strikes === 1, "7 eight hours asleep in still weather with snow on every road: all open in the morning, cut 8 h ago (still a scraped road in a cold snap), and the contract road that lay shut is a warning, as before");
  ok(errors.length === 0, "7 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}
// 8: 400 days; a damaged clock
errors.length = 0;
if (!QUICK && await fresh(kept, "nordkinn")) {
  const L = await jump(400 * 24);
  console.log("8 400 days", brief(L));
  ok(L.long && L.long.w === 72 && L.long.n === 288 && L.long.ms < 1500 && L.nan === 0, "8 400 days in one jump: the last 72 hours walked (" + L.long.n + " steps) in " + L.long.ms + " ms");
  const junk = await J(`(() => { const s = TLX.state("roads"), out = []; for (const v of [NaN, "x", null, undefined, 1e12, -1e12, -5]) { s.h = v; let e = ""; try { TLXR.snowTick(); GS.hour += 0.1; TLXR.snowTick(); } catch (x) { e = String(x); } out.push([String(v), e, s.h === GS.hour, __snap().nan]); }
    const p = TLX.state("plow"); for (const v of [NaN, "x", null, undefined, 1e12, -1e12]) { p.conH = v; let e = ""; try { TLXPL.con.step(); } catch (x) { e = String(x); } out.push(["conH " + String(v), e, true, 0]); } return out; })()`);
  console.log("8 junk", JSON.stringify(junk));
  ok(junk.every(q => !q[1] && q[2] && q[3] === 0), "8 a damaged clock (NaN, text, null, nothing, 1e12, -1e12, -5) never throws, ends at the hour and leaves no NaN on a road");
  ok(errors.length === 0, "8 no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
}
// 9: a real trip
errors.length = 0;
const away = JSON.parse(JSON.stringify(kept)); away.x.region = "proving";
if (HS && !QUICK && await fresh(away, "proving")) {
  const s0 = await ev(`JSON.stringify(TLX.dump().sys.roads)`);
  // the same hour of return as step 4, whatever the wall clock did on the way
  const A = await J(`(() => { const d = clockOn(${H0} + 0.3 + ${HS} - GS.hour - 0.05); GS.warmth = 100; return { d, h: GS.hour, same: JSON.stringify(TLX.dump().sys.roads) === ${JSON.stringify(s0)}, on: TLX.here("roads"), con: Object.keys(TLX.dump().sys.plow.s.con) }; })()`);
  console.log("9 abroad", JSON.stringify(A));
  ok(A.same && !A.on && A.con.includes(RID) && errors.length === 0, "9 " + A.d + " days in the proving ground: the roads' state does not move there, the contract is still held");
  await ev("SLOT.lock = false; save(); true"); await sleep(300);
  const back = JSON.parse(await stored()); back.x.region = "nordkinn";
  if (await fresh(back, "nordkinn")) {
    await sleep(1500);
    const R = await J(`__snap()`), d = B ? cmp(B, R) : { d: 9, sh: 9 }, c = R.con[RID];
    console.log("9 home", brief(R), JSON.stringify(d));
    ok(R.rg === "nordkinn" && R.long && R.long.w === 72 && R.long.dh > HS - 2 && R.nan === 0 && errors.length === 0, "9 home again: the roads walked the last 72 hours of a jump of " + (R.long ? R.long.dh.toFixed(1) : "?") + " h on the first frames, no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
    ok(B && R.shut > 0 && d.sh <= Math.ceil(R.n * 0.05) && d.d <= 0.2, "9 the roads stand as in step 4 (" + R.shut + " of " + R.n + " shut; " + d.sh + " stretches differ in being shut, the largest difference in snow " + d.d + ": the return is a few game minutes later)");
    ok(c && c.strikes === 0 && !c.cover && c.due > 0 && c.clk < 1.5, "9 the contract road waits with its snow: " + (c ? c.due : 0) + " stretches, no warning, the clock from the return (" + (c ? c.clk.toFixed(2) : "?") + " h)");
    if (!NOSTILLS) { await ev(`FOOT.on = true; TABLET.toggle(true, "map"); true`); await sleep(900); await shot("03_map_after_the_real_trip"); await ev("TABLET.toggle(false); FOOT.on = false; true"); }
  }
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
