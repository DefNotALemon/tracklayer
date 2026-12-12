// Expansion 16.1b1: the proving ground boots. The second row of the region table: a bare seeded fell with the sea
// along its west side, one landing and nothing else, reached only by a save whose x.region says "proving".
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_proving.mjs  (NOSTILLS=1: no stills)
//  1 it boots with no page error, and it is the proving ground on the booted row, on TLX and on the api
//  2 the land: ground under the landing, the sea along the whole west edge, land along the whole east edge, no lake
//  3 nothing of the Nordkinn stands in it: one site, no door, no road, no quay, no ferry, no station, no rider
//  4 the systems that go with the rider run; the Nordkinn's get no init and no tick and their saved state rides untouched
//  5 the boards post nothing and say where the work is; the Nordkinn's market listings wait as they were saved
//  6 what the game says on arrival names the landing, never Kjøllefjord or a ferry
//  7 the sled rides 300 m and leaves a pressed trench; the rider gets off, walks, gets back on (keyboard)
//  8 a day and a half of clock passes the Nordkinn's ferry hours with nothing sailing and no error
//  9 save and reload: still the proving ground, the cash kept
// 10 planted back to nordkinn: the Nordkinn's fingerprint to the bit, every system running again
import { boot, reload, ev, raw, sleep, shot, done, down, up, tap, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const WANT = { hg: "33b5a760", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4053 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, kids: scene.children.length, region: TLX.region(), rg: RG.id, apiId: TLX.api.world.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
const RIDER = ["camera", "gear", "guns", "gunwheel", "haptics", "hud", "paths", "seasons", "survival", "vehicles", "wounds"];
const AWAY = "Nothing here. The Nordkinn's board is a crossing away.";
const poll = async (expr, ms = 15000, step = 200) => { for (let t = 0; t < ms; t += step) { if (await ev(expr)) return true; await sleep(step); } return false; };

await boot();
await ev("tutSkip(); true");
await sleep(1200);
// a played Nordkinn save to carry over: cash, a few deliveries, the market's listings as they stand
await ev("TUT.stage = 99; GS.cash = 4321; GS.delivered = 2; mktTick(1); save(); true");
const home = JSON.parse(await stored());
const homeIds = await J("TLX.systems.map(d => d.id)");
ok(home.x && home.x.region === "nordkinn" && home.mkt && home.mkt.list.length > 0, "the Nordkinn save to carry over is written (" + (home.mkt ? home.mkt.list.length : 0) + " market listings, " + homeIds.length + " systems)");
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";

// 1: it boots
errors.length = 0;
await reload(plant); await ev(REC); await sleep(2500);
ok(errors.length === 0, "1 the proving ground boots with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
const a = await J(`({ rg: RG.id, region: TLX.region(), saved: TLX.regionSaved(), apiId: TLX.api.world.id, ids: TLX.regionIds, name: RG.name, stream: RG.stream, build: RG.build, started: started, cash: GS.cash, delivered: GS.delivered })`);
console.log("1", JSON.stringify(a));
ok(a.rg === "proving" && a.region === "proving" && a.saved === "proving" && a.apiId === "proving" && a.started, "1 it is the proving ground on the booted row, on TLX and on the api's world, and the game is running");
ok(a.ids.length === 2 && a.ids.indexOf("nordkinn") >= 0 && a.ids.indexOf("proving") >= 0, "1 the table has two rows (" + a.ids.join(", ") + ")");
ok(Object.values(a.build).every(v => v === false) && a.stream === true, "1 its row wants none of the Nordkinn's builders (" + Object.keys(a.build).join(", ") + ") and is streamed (since 16.3b1: its window may move)");
ok(a.cash === 4321 && a.delivered === 2, "1 the rider's cash and deliveries came along");

// 2: the land
const land = await J(`(() => { const n = 60, at = i => -HALF + 40 + i * (WORLD - 80) / (n - 1); let w = 0, e = 0, lake = 0, maxH = 0, minE = 1e9;
  for (let i = 0; i < n; i++) { if (isSea(-HALF + 60, at(i))) w++; if (!isSea(HALF - 60, at(i)) && groundAt(HALF - 60, at(i)) > 5) e++; minE = Math.min(minE, groundAt(HALF - 60, at(i))); }
  for (let i = 0; i < lakeId.length; i++) if (lakeId[i]) lake++;
  for (let i = 0; i < ground.length; i += 7) if (ground[i] > maxH) maxH = ground[i];
  let fin = true; for (let i = 0; i < ground.length; i += 3) if (!isFinite(ground[i]) || !isFinite(freshG[i])) { fin = false; break; }
  let shoreX = null; for (let x = depot.x; x > -HALF; x -= 4) if (isSea(x, depot.z)) { shoreX = x; break; }
  return { n, w, e, lake, maxH: Math.round(maxH), minE: Math.round(minE), fin, d: [Math.round(depot.x), Math.round(depot.z), +depot.y.toFixed(1)], bioD: bioAt(depot.x, depot.z), gD: +groundAt(depot.x, depot.z).toFixed(1),
    shore: shoreX === null ? null : Math.round(depot.x - shoreX), seaEastOfLanding: isSea(depot.x + 300, depot.z), snowD: +sampleG(freshG, depot.x + 120, depot.z).toFixed(2), slope: +slopeAt(depot.x, depot.z, 6).toFixed(3),
    P: [Math.round(P.x), Math.round(P.z)], py: +(P.y - surf(P.x, P.z)).toFixed(2) }; })()`);
console.log("2", JSON.stringify(land));
ok(land.fin, "2 every ground and snow value is a number");
ok(land.bioD === 0 && land.gD > 2 && land.slope < 0.2, "2 the landing stands on land (" + land.gD + " m up, slope " + land.slope + ")");
ok(land.w === land.n, "2 the sea runs along the whole west edge (" + land.w + " of " + land.n + " samples)");
ok(land.e === land.n && land.minE > 100, "2 the east edge is fell all the way (" + land.e + " of " + land.n + ", lowest " + land.minE + " m; the top of the land " + land.maxH + " m)");
ok(land.shore !== null && land.shore > 40 && land.shore < 900 && !land.seaEastOfLanding, "2 the shore is west of the landing (" + land.shore + " m) and there is no sea east of it");
ok(land.lake === 0, "2 no lake");
ok(land.snowD > 0.3, "2 there is snow to ride (" + land.snowD + " m near the landing)");
ok(Math.hypot(land.P[0] - land.d[0], land.P[1] - land.d[1]) < 30 && Math.abs(land.py) < 1.5, "2 the sled starts at the landing, on the snow");

// 3: nothing of the Nordkinn
const bare = await J(`({ sites: SITES.map(s => s.id), doors: KIT.doors.length, yards: YARDS.length, npcs: NPCS.length, steamer: !!steamer, quay: !!QUAY, stations: STATIONS.filter(t => t.x !== undefined).length,
  routes: typeof TLXR !== "undefined" && TLXR.routes ? (typeof TLXR.routes === "function" ? TLXR.routes().length : TLXR.routes.length) : 0, kids: scene.children.length, garage: garageSite.x === undefined,
  schools: Object.keys(SCHOOLS).filter(k => SCHOOLS[k].x !== undefined).length, re: RE_CABINS.filter(c => c.x !== undefined).length, ferry: ferryInfo().c, steamState: steamerAt(GS.hour).s, badge: placeBadge(depot.x, depot.z), near: GS.near && GS.near.id })`);
console.log("3", JSON.stringify(bare));
ok(bare.sites.length === 1 && bare.sites[0] === "landing" && bare.near === "landing", "3 one place, the landing, and you are at it");
ok(bare.doors === 0 && bare.yards <= 4 && bare.routes === 0, "3 no house door, no road, and no plowed ground but the landing's own yard and its path to the jetty (" + bare.yards + "; 16.1b2c2 added the path's three legs)");
ok(!bare.steamer && !bare.quay && bare.ferry === null && bare.steamState === "away", "3 no quay and no ferry");
ok(bare.npcs === 0 && bare.stations === 0 && bare.schools === 0 && bare.re === 0 && bare.garage, "3 no other rider, fuel station, school, cabin for sale or garage");
ok(bare.kids < 450, "3 the scene is small (" + bare.kids + " children; the Nordkinn has about 1,600)");
ok(bare.badge === "THE LANDING", "3 the place badge at the landing reads THE LANDING");

// 4: systems
const sys = await J(`(() => { const on = TLX.systems.filter(d => d.on).map(d => d.id).sort(), off = TLX.systems.filter(d => d.on === false).map(d => d.id).sort(), d = TLX.dump();
  return { on, off, n: TLX.systems.length, dumped: Object.keys(d.sys).length, sys: d.sys, here: [TLX.here("vehicles"), TLX.here("roads"), TLX.here("nosuch")] }; })()`);
console.log("4 on", sys.on.join(","), "| off", sys.off.join(","));
ok(JSON.stringify(sys.on) === JSON.stringify(RIDER), "4 the systems that go with the rider run here: " + sys.on.join(", "));
ok(sys.on.length + sys.off.length === sys.n && sys.n === homeIds.length && sys.off.length >= 20, "4 the other " + sys.off.length + " are the Nordkinn's and are off (no init, no tick)");
ok(sys.here[0] === true && sys.here[1] === false && sys.here[2] === false, "4 TLX.here answers for a rider's system, a Nordkinn system and an unknown id");
{
  let same = 0, diff = [];
  for (const id of sys.off) { const was = home.x.sys[id], now = sys.sys[id]; if (was && now && JSON.stringify(was.s) === JSON.stringify(now.s) && was.v === now.v) same++; else diff.push(id); }
  ok(sys.dumped >= sys.n && diff.length === 0, "4 every Nordkinn system's saved state rides in the save untouched (" + same + " of " + sys.off.length + (diff.length ? "; changed: " + diff.join(", ") : "") + ")");
}

// 5: the boards
await ev("makeJobs(depot); makeContracts(depot); mktTick(1); true"); await sleep(300);
const brd = await J(`({ jobs: GS.jobs.length, con: (GS.contracts || []).length, mkt: GS.mkt.list.length, claims: GS.claims.length, mail: GS.mail.length })`);
ok(brd.jobs === 0 && brd.con === 0, "5 the parcels board and the contracts post nothing (" + brd.jobs + " jobs, " + brd.con + " contracts)");
ok(brd.mkt === home.mkt.list.length, "5 the Nordkinn's market listings wait as they were saved (" + brd.mkt + " of " + home.mkt.list.length + ")");
await ev("FOOT.on = true; FOOT.x = P.x + 3; FOOT.z = P.z; FOOT.y = surf(FOOT.x, FOOT.z); true"); await sleep(400);
const appText = async id => { await ev(`TABLET.toggle(true, ${JSON.stringify(id)}); true`); await sleep(500); return (await ev(`($("tabS") ? $("tabS").innerText : "").replace(/\\s+/g, " ")`)) || ""; };
errors.length = 0;
const tp = await appText("parcels"), tm = await appText("market");
ok(tp.indexOf(AWAY) >= 0, "5 Parcels says: " + AWAY + (tp.indexOf(AWAY) < 0 ? " (got: " + tp.slice(0, 200) + ")" : ""));
ok(tm.indexOf(AWAY) >= 0 && !/listed/.test(tm), "5 Bytteboden says the same and lists nothing" + (tm.indexOf(AWAY) < 0 ? " (got: " + tm.slice(0, 200) + ")" : ""));
if (STILLS) await shot("01_parcels_away");
const apps = await J("TABLET.apps.map(a => a.id)");
for (const id of apps) { try { await appText(id); } catch (e) { errors.push("EXC app " + id + " " + String(e).slice(0, 200)); } }
await ev("TABLET.toggle(false); true"); await sleep(300);
ok(errors.length === 0, "5 every tablet app (" + apps.length + ") opens with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
await ev("FOOT.on = false; true"); await sleep(400);

// 6: what it says
const said = await J("window.__tsaw");
console.log("6 toasts", JSON.stringify(said));
ok(said.some(t => /Welcome to the proving ground/.test(t)), "6 the arrival line welcomes you to the proving ground");
ok(said.some(t => /^The landing\. /.test(t)), "6 the place line names the landing");
ok(!said.some(t => /Kjøllefjord|ferry/i.test(t)), "6 nothing said names Kjøllefjord or a ferry");

// 7: ride, trench, off, walk, on
await ev("GS.hour = Math.floor(GS.hour / 24) * 24 + 12; GS.storm = 0; GS.warmth = 100; CRASH.cool = 1; true"); await sleep(600);
if (STILLS) { await ev(`$("toasts").style.visibility = "hidden"; true`); await sleep(300); await shot("02_landing_noon"); }
const p0 = await J("({ x: P.x, z: P.z })");
await ev(`P.yaw = Math.PI / 2; camState.yaw = P.yaw; window.__trk = []; window.__trkT = setInterval(() => { try { window.__tl("CRASH.cool = 1; window.__trk.push([P.x, P.z]); 0"); } catch (e) { } }, 250); true`);
await down("KeyW");
const rode = await poll(`Math.hypot(P.x - ${p0.x}, P.z - ${p0.z}) >= 320`, 60000, 300);
await up("KeyW");
await raw("clearInterval(window.__trkT); true");
const ride = await J(`(() => { const T = window.__trk, pk = (x, z) => { const ix = Math.round((x + HALF) / CELL), iz = Math.round((z + HALF) / CELL); return packOf(depthAt(ix, iz), freshAt(ix, iz)); };
  let best = 0, n = 0, sum = 0; for (const [x, z] of T) { const d = Math.hypot(x - ${p0.x}, z - ${p0.z}); if (d < 60 || Math.hypot(x - P.x, z - P.z) < 20) continue; let m = 0; for (let o = -0.5; o <= 0.5; o += 0.25) m = Math.max(m, pk(x, z + o)); n++; sum += m; best = Math.max(best, m); }
  return { dist: Math.round(Math.hypot(P.x - ${p0.x}, P.z - ${p0.z})), n, mean: n ? +(sum / n).toFixed(2) : 0, best: +best.toFixed(2), gnd: P.gnd, foot: FOOT.on, crash: CRASH.on, chunks: activeChunks.length, x: Math.round(P.x) }; })()`);
console.log("7 ride", JSON.stringify(ride));
ok(rode && ride.dist >= 300 && !ride.crash, "7 the sled rides " + ride.dist + " m inland from the landing");
ok(ride.n >= 8 && ride.mean > 0.5, "7 it leaves a pressed trench behind it (pack " + ride.mean + " mean over " + ride.n + " points of its line, limit 0.5)");
await down("KeyS"); await poll("Math.hypot(P.vx, P.vz) < 1.5", 20000, 100); await up("KeyS"); await sleep(300);
await raw("window.__tsaw.length = 0; true");
await tap("KeyQ", 120);
const off = await poll("FOOT.on && !DMT.on", 15000, 250);
if (!off) console.log("  not off:", JSON.stringify(await J("({ sp: Math.hypot(P.vx, P.vz), gnd: P.gnd, wet: P.wet, foot: FOOT.on, dmt: DMT.on, mnt: MNT.on, crash: CRASH.on, said: window.__tsaw, veh: !!VEH.cur, tab: TABLET.open })")));
ok(off, "7 the rider gets off (keyboard)");
const f0 = await J("({ x: FOOT.x, z: FOOT.z })");
await down("KeyW"); await poll(`Math.hypot(FOOT.x - ${f0.x}, FOOT.z - ${f0.z}) > 2.5`, 20000, 250); await up("KeyW");
const f1 = await J(`+Math.hypot(FOOT.x - ${f0.x}, FOOT.z - ${f0.z}).toFixed(1)`);
ok(f1 >= 2.5, "7 and walks (" + f1 + " m through the snow)");
if (STILLS) await shot("03_fell_on_foot");
await ev(`(() => { const dx = P.x - FOOT.x, dz = P.z - FOOT.z, d = Math.hypot(dx, dz) || 1; FOOT.x = P.x - dx / d * 2.2; FOOT.z = P.z - dz / d * 2.2; FOOT.y = surf(FOOT.x, FOOT.z); return true; })()`); await sleep(500);
await tap("KeyQ");
const on = await poll("!FOOT.on && !MNT.on", 20000, 250);
ok(on, "7 and gets back on");
// a kilometre in, for the picture
if (STILLS) { await ev(`P.x = depot.x + 1000; P.z = depot.z; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = P.vy = 0; P.yaw = Math.PI / 2; camState.yaw = P.yaw; recenter(P.x, P.z, true); true`); await sleep(1500); await shot("04_fell_1km_in"); }
ok(errors.length === 0, "7 no page error riding or walking" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));

// 8: the clock, past the Nordkinn's ferry hours (1.5 h steps: a bigger jump is a sleep to the roads)
errors.length = 0;
const h0 = await J("GS.hour");
for (let i = 0; i < 24; i++) { await ev("GS.hour += 1.5; GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 10); true"); await sleep(120); }
await sleep(800);
const clk = await J("({ h: GS.hour, state: STEAMER.state, jobs: GS.jobs.length, mail: GS.mail.length })");
const said2 = await J("window.__tsaw");
ok(clk.h - h0 >= 36 && errors.length === 0, "8 a day and a half passes with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
ok(clk.state === "away" && clk.jobs === 0 && !said2.some(t => /ferry|alongside|cast off/i.test(t)), "8 no ferry called and nothing was posted off one");
if (STILLS) { await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + 23; P.x = depot.x; P.z = depot.z + 6; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0; recenter(P.x, P.z, true); true`); await sleep(1500); await shot("05_landing_night"); }

// 9: save and reload
await ev("GS.cash = 4444; save(); true");
const sv = JSON.parse(await stored());
ok(sv.x.region === "proving" && Object.keys(sv.x.sys).length >= homeIds.length, "9 the save says proving and holds every system's state (" + Object.keys(sv.x.sys).length + ")");
errors.length = 0;
await reload(); await sleep(1500);
const b = await J(`({ rg: RG.id, region: TLX.region(), cash: GS.cash, sites: SITES.length })`);
ok(b.rg === "proving" && b.region === "proving" && b.cash === 4444 && b.sites === 1 && errors.length === 0, "9 reloaded: still the proving ground, the cash kept, no page error");

// 10: home again
const back = JSON.parse(await stored()); back.x.region = "nordkinn";
errors.length = 0;
await reload(back); await sleep(1500);
const fp = await J(FP);
const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
if (!good) console.log("  got", JSON.stringify(fp));
ok(good && fp.rg === "nordkinn" && fp.region === "nordkinn", "10 planted back to nordkinn: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
const s2 = await J(`({ on: TLX.systems.filter(d => d.on).length, n: TLX.systems.length, cash: GS.cash, mkt: GS.mkt.list.length, ferry: !!ferryInfo().c, garage: garageSite.x !== undefined, badge: placeBadge(depot.x, depot.z) })`);
ok(s2.on === s2.n && s2.cash === 4444 && s2.ferry && s2.garage && s2.badge === "KJØLLEFJORD" && errors.length === 0, "10 every system runs again (" + s2.on + " of " + s2.n + "), the ferry is on its timetable, the garage is back, the cash came home");

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
