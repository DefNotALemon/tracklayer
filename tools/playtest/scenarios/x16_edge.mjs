// Expansion 16.4a: the edge of the land. A land has an extent; the ride used to stop 24 m short of it with no word
// said. Now a rider on land who comes within 400 m of an edge that is land too is warned once per approach (at home
// with the radio on: a safety cut-in through the news bus; otherwise a toast), the compass points back inland and
// counts the metres down with the cost, and a rider who carries on is turned back once, for the plain blackout's fee,
// with his load and jobs untouched. Sea edges say nothing.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_edge.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (the boots always run).
//  0 at home: the fingerprint; the fee is blackout's rule; a rider 600 m from the south edge hears nothing
//  1 at home, 390 m from the south edge with the radio on: a safety cut-in through the news bus, no toast, the
//    compass points inland with the metres and the cost; said once while he stays
//  2 at home with the radio off, after going clear and coming back: a toast instead
//  3 at home, carrying on: turned back once (the card, the fee, set down 560 m or more inside facing inland, the
//    load and the jobs as they were), not charged again; with the rescue kit the fee is the kit's
//  4 at home on foot: the walker is turned back, the sled stays where it stood
//  5 at home: the east edge is sea: nothing is said; the fingerprint again
//  6 the proving ground (no radio there): the toast 400 m from the east edge on keyboard, pad and touch wording
//  7 the proving ground: carrying on turns the rider back once at the cost; the window holds; the sea side is silent
import { boot, reload, ev, raw, sleep, shot, done, send, padSet, padOff, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, sec = n => !ONLY || ONLY.test(String(n));
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4079 };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const f0 = v => v.toFixed(0), f1 = v => v.toFixed(1);
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__who = () => (FOOT.on ? FOOT : P);
  window.__walk = (x, z) => { crashCancel(); FOOT.on = true; FOOT.x = x; FOOT.z = z; FOOT.y = surf(x, z); FOOT.sp = 0; return true; };
  window.__put = (x, z) => { crashCancel(); if (TLXV.state().cur != null) TLXV.swapTo(null); FOOT.on = false; P.x = x; P.z = z; P.vx = P.vz = P.vy = 0; P.yr = 0; P.y = surf(P.x, P.z) + 0.3; CRASH.cool = 1; return true; };
  // every toast shown since the last clear (a toast lives 4.2 s of wall time: read them as they appear)
  if (!window.__tsaw) { window.__tsaw = []; setInterval(() => { for (const m of [...document.querySelectorAll("#toasts > *")].map(e => e.textContent).concat((TOASTQ || []).map(t => t.msg))) if (!__tsaw.includes(m)) __tsaw.push(m); }, 80); }
  // a line in from an edge that is land all the way (dry, no lake), the gentlest of those found. axis "z+": the
  // south edge (x varies), "x+": the east edge (z varies); lo..hi the range searched along the edge
  window.__lane = (axis, lo, hi) => { const e = RG.extent; let best = null; for (let t = lo; t <= hi; t += 40) { let good = true, sl = 0; for (let d = 24; d <= 720 && good; d += 16) { const x = axis === "x+" ? e - d : t, z = axis === "x+" ? t : e - d; if (!inWorld(x, z, 20) || isSea(x, z) || isWater(x, z)) good = false; else sl = Math.max(sl, slopeAt(x, z, 8)); } if (good && (!best || sl < best.sl)) best = { t, sl }; } return best; };
  window.__edge = () => { const w = __who(), a = EDGE.at; return { d: RG.extent - Math.max(Math.abs(w.x), Math.abs(w.z)), x: w.x, z: w.z, at: a ? { d: a.d, nx: a.nx, nz: a.nz, side: a.side } : null, warned: EDGE.warned, warns: EDGE.warns, n: EDGE.n, busy: EDGE.busy, via: EDGE.via, said: EDGE.said, fee: EDGE.fee, cash: GS.cash, dead: !!GS.dead, card: !document.getElementById("black").hidden, cardText: document.getElementById("blackMsg").textContent, title: document.getElementById("jobTitle").textContent, sub: document.getElementById("jobSub").textContent, arrow: document.getElementById("arrow").style.transform, lbl: document.getElementById("cpLbl").classList.contains("on"), cpT: document.getElementById("cpT").textContent, cpS: document.getElementById("cpS").textContent, yaw: FOOT.on ? FOOT.yaw : P.yaw, cam: camState.yaw, foot: FOOT.on, load: GS.load.length, jobs: GS.jobs.length, claims: GS.claims.length, sea: isSea(w.x, w.z), wo: [WO.x, WO.z], dev: INP.dev, saw: __tsaw.slice() }; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z] }))()`;
const keep = () => ev("GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 20); WX.at = () => 0; GS.storm = 0; true");
const E = () => J("__edge()");
const clearSaw = () => ev("__tsaw.length = 0; true");
// the rider d m from the edge on the lane (axis as __lane); foot: the walker
const at = (axis, t, d, foot) => ev(`(() => { const e = RG.extent, x = ${axis === "x+" ? `e - ${d}` : t}, z = ${axis === "x+" ? t : `e - ${d}`}; return ${foot ? "__walk" : "__put"}(x, z); })()`);
async function poll(expr, ms = 12000, step = 100) { for (let t = 0; t < ms; t += step) { if (await J(expr)) return true; await sleep(step); } return false; }
// go clear of the edge until the warning is armed again
async function clear(axis, t, foot) { await at(axis, t, 700, foot); await keep(); const a = await poll("!EDGE.warned && !EDGE.at && !EDGE.busy"); await sleep(300); return a; }
const said = (e, re) => e.saw.filter(m => re.test(m));

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);
await ev("TUT.stage = 99; GS.cash = 1000; true");
await keep();

// ---------------- at home ----------------
const h0 = await J(FP);
ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
const K = await J("({ warn: EDGE.warn, turn: EDGE.turn, back: EDGE.back, rearm: EDGE.rearm, ext: RG.extent, fee: rescueFee(), tow: rescueFee('tow'), sea: rescueFee('sea'), res: ST.rescue, radio: !!(window.TLXRAD && TLXRAD.ready && TLXRAD.state().on), here: TLX.here('radio'), bus: TLX.on('gramnews') })");
ok(K.warn === 400 && K.turn > 24 && K.turn < 100 && K.back > K.rearm && K.rearm > K.warn, `0 the numbers: warned at ${K.warn} m, turned back at ${K.turn} m, set down ${K.back} m inside, told again after ${K.rearm} m clear`);
ok(K.fee === Math.round(60 * (1 - K.res)) && K.tow === Math.round(100 * (1 - K.res)) && K.sea === Math.round(140 * (1 - K.res)), `0 the fee is blackout's own rule: $${K.fee} plain (a tow $${K.tow}, the water $${K.sea}; the rescue kit's share ${K.res})`);
const LS = await J("__lane('z+', -3900, 3900)");
ok(!!LS, `0 the south edge has a line in that is land all the way (x ${LS ? LS.t : "none"}, steepest ${LS ? LS.sl.toFixed(2) : "-"})`);
if (!LS) await done(1);
const SX = LS.t;
{
  await at("z+", SX, 600); await keep(); await sleep(1200);
  const e = await E();
  ok(!e.at && e.warns === 0 && e.n === 0 && e.title !== "Edge of the mapped land", `0 a rider ${f0(e.d)} m from the south edge hears nothing (compass: "${e.title}")`);
}

if (sec(1)) {
  errors.length = 0;
  ok(K.radio && K.here && K.bus, "1 at home the radio is on and the news bus runs");
  await clearSaw();
  const n0 = await J("({ al: TLXRAD.alerts.length, posts: TLXN.all().filter(p => p.kind === 'edge').length })");
  await at("z+", SX, 390); await keep();
  await poll("EDGE.warns === 1"); await sleep(600);
  const e = await E(), r = await J("({ al: TLXRAD.alerts.filter(a => /^edge:/.test(a.key)).map(a => a.text), posts: TLXN.all().filter(p => p.kind === 'edge').length })");
  ok(e.warns === 1 && e.via === "radio" && r.al.length === 1 && r.posts === n0.posts + 1 && /south edge/.test(r.al[0]) && /no rescue cover/.test(r.al[0]) && r.al[0].includes("$" + K.fee), `1 ${f0(e.d)} m from the south edge: a safety cut-in through the news bus ("${(r.al[0] || "").slice(0, 150)}")`);
  ok(said(e, /mapped land/).length === 0, `1 and no toast beside it (${said(e, /mapped land/).length})`);
  ok(e.at && e.at.nz === -1 && e.at.nx === 0 && e.title === "Edge of the mapped land" && /m to the edge/.test(e.sub) && e.sub.includes("$" + K.fee), `1 the compass: "${e.title}" · "${e.sub}", pointing inland`);
  ok(e.lbl && e.cpT === "Edge of the mapped land" && e.cpS === e.sub, `1 and the strip under the compass holds it on screen though the way back is behind him ("${e.cpT}" · "${e.cpS}")`);
  { const deg = parseFloat((e.arrow.match(/rotate\(([-\d.]+)deg\)/) || [])[1]), want = -(Math.atan2(0, -1) - e.cam) * 180 / Math.PI, diff = Math.abs((((deg - want) % 360) + 540) % 360 - 180);
    ok(diff < 12, `1 the arrow is turned to the way back (${f1(deg)} deg against ${f1(want)} for a camera at ${e.cam.toFixed(2)})`); }
  if (STILLS) { await sleep(300); await shot("s1_home_south_edge_warning"); }
  await sleep(2500);
  const e2 = await E(), r2 = await J("TLXRAD.alerts.filter(a => /^edge:/.test(a.key)).length");
  ok(e2.warns === 1 && r2 === 1 && e2.n === 0 && e2.cash === 1000, `1 said once while he stays (${e2.warns} warning, ${r2} cut-in), nothing charged`);
  ok(errors.length === 0, "1 no page error" + errs());
}

if (sec(2)) {
  errors.length = 0;
  const c = await clear("z+", SX);
  const w0 = (await E()).warns;
  await ev("TLXRAD.state().on = false; true"); await clearSaw();
  await at("z+", SX, 390); await keep();
  await poll(`EDGE.warns === ${w0 + 1}`); await sleep(500);
  const e = await E(), t = said(e, /mapped land ends/);
  ok(c && e.warns === w0 + 1 && e.via === "toast" && t.length === 1 && t[0] === e.said && /Tab: the Map shows where you are/.test(t[0]) && t[0].includes("$" + K.fee), `2 clear of it and back with the radio off: a toast ("${(t[0] || "").slice(0, 190)}")`);
  await ev("TLXRAD.state().on = true; true");
  ok(errors.length === 0, "2 no page error" + errs());
}

if (sec(3)) {
  errors.length = 0;
  await clear("z+", SX); await ev("GS.cash = 1000; true");
  const b = await E();
  await at("z+", SX, 30); await keep();
  const went = await poll("EDGE.busy", 4000, 50);
  const c = await E();
  ok(went && c.card && /TURNED BACK/.test(c.cardText) && c.cardText.includes("$" + K.fee) && /load and your jobs are as they were/.test(c.cardText) && c.cash === 1000 - K.fee, `3 carrying on to ${f0(b.d > 100 ? 30 : b.d)} m: the card ("${c.cardText.slice(0, 120)}"), $${1000 - c.cash} charged`);
  if (STILLS) { await sleep(200); await shot("s3_home_turned_back_card"); }
  const over = await poll("!EDGE.busy && !GS.dead", 12000);
  await sleep(800);
  const e = await E();
  ok(over && !e.card && e.n === b.n + 1 && e.d >= K.back - 5 && e.d < K.back + 950 && !e.sea && !e.foot, `3 set down ${f0(e.d)} m inside the edge, on land, on the sled, the card gone`);
  ok(Math.abs(Math.sin(e.yaw) - 0) < 0.3 && Math.cos(e.yaw) < -0.9, `3 facing inland (yaw ${e.yaw.toFixed(2)})`);
  ok(e.load === b.load && e.jobs === b.jobs && e.claims === b.claims, `3 the load (${e.load}), the jobs (${e.jobs}) and the claims (${e.claims}) as they were`);
  await sleep(3000);
  const e2 = await E();
  ok(e2.n === b.n + 1 && e2.cash === 1000 - K.fee && !e2.at && !e2.warned && !(e2.lbl && e2.cpT === "Edge of the mapped land"), `3 charged once, not every frame (${e2.n - b.n} turn-back, $${1000 - e2.cash}); the warning is armed again and the compass is the game's own ("${e2.title}")`);
  const kit = await J("(() => { const o = ST.rescue; ST.rescue = 0.3; const r = rescueFee(); ST.rescue = o; return r; })()");
  ok(kit === 42, `3 with the shovel, strap and snowshoes the fee would be $${kit}`);
  ok(errors.length === 0, "3 no page error" + errs());
}

if (sec(4)) {
  errors.length = 0;
  await clear("z+", SX); await ev("GS.cash = 1000; true");
  await at("z+", SX, 300); await keep(); await sleep(600);
  const p0 = await J("({ x: P.x, z: P.z })"), b = await E();
  await at("z+", SX + 4, 30, true);
  const went = await poll("EDGE.busy", 4000, 50);
  const over = await poll("!EDGE.busy && !GS.dead", 12000);
  await sleep(800);
  const e = await E(), p1 = await J("({ x: P.x, z: P.z })"), mv = Math.hypot(p1.x - p0.x, p1.z - p0.z);
  ok(went && over && e.foot && e.n === b.n + 1 && e.d >= K.back - 5 && e.cash === 1000 - K.fee && mv < 3, `4 on foot the walker is turned back (${f0(e.d)} m inside, $${1000 - e.cash}); the sled stays where it stood (${mv.toFixed(2)} m)`);
  await ev("FOOT.on = false; true");
  ok(errors.length === 0, "4 no page error" + errs());
}

if (sec(5)) {
  errors.length = 0;
  // the east edge is sea along its whole length: a rider's place there asks nothing (read without putting him in the water)
  const s = await J("(() => { const o = [P.x, P.z, FOOT.on]; FOOT.on = false; const out = []; for (let z = -3800; z <= 3800; z += 200) { P.x = RG.extent - 100; P.z = z; const a = edgeAt(); out.push(a && a.land ? 1 : 0); } P.x = o[0]; P.z = o[1]; FOOT.on = o[2]; return { n: out.length, land: out.reduce((a, b) => a + b, 0) }; })()");
  ok(s.land === 0, `5 the east edge is sea: ${s.n} places 100 m from it, ${s.land} of them warned`);
  // and land that looks out on a sea edge: the first found
  const q = await J("(() => { const e = RG.extent; for (let z = -3900; z <= 3900; z += 40) for (let d = 60; d < 390; d += 30) { const x = e - d; if (!isSea(x, z) && !isWater(x, z) && isSea(e - 24, z)) return { x, z, d }; } return null; })()");
  if (q) { const w0 = (await E()).warns; await ev(`__put(${q.x}, ${q.z})`); await keep(); await sleep(1200); const e = await E(); ok(!e.at && e.warns === w0 && e.title !== "Edge of the mapped land", `5 on land ${f0(q.d)} m from the east edge with sea at the edge itself: nothing said`); }
  else console.log("5 (no land within 390 m of the east edge: nothing to try there)");
  await ev("__put(SPAWN.x, SPAWN.z); recenter(P.x, P.z, true); true"); await sleep(500);
  const h1 = await J(FP);
  ok(h1.hg === FPW.hg && h1.hf === FPW.hf && h1.hbio === FPW.hbio && h1.yards === FPW.yards && h1.wo[0] === 0 && h1.wo[1] === 0, "5 and the Nordkinn is as it was (the fingerprint again, WO (0, 0))");
  ok(errors.length === 0, "5 no page error" + errs());
}

// ---------------- into the proving ground ----------------
await ev("TUT.stage = 99; GS.cash = 1000; save(); true");
const plant = JSON.parse(await stored()); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WIN.auto = true; WIN.hold = false; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; true"); await keep();
const p0 = await J(FP), PK = await J("({ ext: RG.extent, here: TLX.here('radio'), fee: rescueFee() })");
ok(p0.rg === "proving" && p0.stream && errors.length === 0, `the proving ground boots (WO ${p0.wo}), no page error` + errs());
// bring the window to the east edge
await ev(`__put(${PK.ext - 700}, 0)`);
const there = await poll("(() => { const w = __who(); return !WIN.job && inWorld(w.x, w.z, 300) && !windowWant(w.x, w.z); })()", 180000, 200);
await ev(`__put(${PK.ext - 700}, 0)`); await keep(); await sleep(1200);
const LE = await J("__lane('x+', -1400, 1400)");
ok(there && !!LE, `the window stands at the east edge (WO ${(await E()).wo}) and a line in is land all the way (z ${LE ? LE.t : "none"}, steepest ${LE ? LE.sl.toFixed(2) : "-"})`);
if (!LE) await done(1);
const EZ = LE.t;

if (sec(6)) {
  errors.length = 0;
  ok(!PK.here, "6 no radio in the proving ground");
  await clear("x+", EZ); await clearSaw();
  { const e = await E(); ok(!e.at && e.title !== "Edge of the mapped land", `6 ${f0(e.d)} m from the east edge: nothing said`); }
  const tryDev = async (name, re) => {
    await clear("x+", EZ); await clearSaw();
    const w0 = (await E()).warns;
    await at("x+", EZ, 390); await keep();
    await poll(`EDGE.warns === ${w0 + 1}`); await sleep(500);
    const e = await E(), t = said(e, /mapped land ends/);
    ok(e.dev === name && e.via === "toast" && t.includes(e.said) && re.test(e.said) && e.said.includes("$" + PK.fee) && !/Nordkinn|Kjøllefjord|quay|Redning/.test(e.said), `6 ${name}: the toast shown ends "${e.said.slice(-60)}" (${f0(e.d)} m out, device ${e.dev})`);
    ok(e.at && e.at.nx === -1 && e.title === "Edge of the mapped land" && e.sub.includes("$" + PK.fee) && e.lbl && e.cpT === e.title && e.cpS === e.sub, `6 ${name}: the compass, held on screen: "${e.cpS}"`);
    return e;
  };
  await tryDev("kbm", /Tab: the Map shows where you are\.$/);
  if (STILLS) { await sleep(300); await shot("s6_proving_east_edge_warning"); }
  await padSet({ 0: 1 }, [0, 0, 0, 0]); await sleep(300); await padSet({}, [0, 0, 0, 0]); await sleep(300);
  await tryDev("pad", /D-pad up: the Map shows where you are\.$/);
  await padOff();
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await ev(`SET.touch = "on"; setTouchUI(); true`); await sleep(400);
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 640, y: 120, id: 3 }] }); await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(400);
  await tryDev("touch", /Tap TABLET for the Map\.$/);
  ok(errors.length === 0, "6 no page error" + errs());
}

if (sec(7)) {
  errors.length = 0;
  await clear("x+", EZ); await ev("GS.cash = 1000; true");
  const b = await E();
  await at("x+", EZ, 30); await keep();
  const went = await poll("EDGE.busy", 4000, 50);
  const c = await E();
  ok(went && c.card && /TURNED BACK/.test(c.cardText) && c.cash === 1000 - PK.fee && !/Nordkinn|Kjøllefjord|quay/.test(c.cardText), `7 carrying on: the card, $${1000 - c.cash} charged`);
  const over = await poll("!EDGE.busy && !GS.dead", 12000);
  await sleep(3500);
  const e = await E();
  ok(over && e.n === b.n + 1 && e.cash === 1000 - PK.fee && e.d >= 555 && e.d < 1520 && !e.sea && !e.card, `7 turned back once: ${f0(e.d)} m inside the east edge, $${1000 - e.cash} in all after 3 s more`);
  ok(Math.sin(e.yaw) < -0.9, `7 facing inland (yaw ${e.yaw.toFixed(2)})`);
  ok(e.wo[0] === b.wo[0] && e.wo[1] === b.wo[1], `7 the window holds (WO ${e.wo})`);
  const s = await J("(() => { const o = [P.x, P.z, FOOT.on]; FOOT.on = false; P.x = -RG.extent + 100; P.z = 0; const a = edgeAt(); P.x = o[0]; P.z = o[1]; FOOT.on = o[2]; return { land: !!(a && a.land) }; })()");
  ok(!s.land, "7 the west side is sea: a place 100 m from that edge asks nothing");
  ok(errors.length === 0, "7 no page error" + errs());
}

console.log(fails ? `FAILED: ${fails}` : "all ok");
await done(fails ? 1 : 0);
