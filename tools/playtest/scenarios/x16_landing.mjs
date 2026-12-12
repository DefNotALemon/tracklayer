// Expansion 16.1b2c2: the landing's own look. The proving ground's landing was the Nordkinn's red depot shed with its
// fuel pump, 190 m up the fell from the water, and the boat kind's jetty stood out of sight down the hill.
// Now a landing stands on the shore: a small tarred hut with a door you can walk in by, a fuel drum on a trestle that
// fills a tank pulled up beside it, a seamark, a lamp, and a trodden path round the hut down to the jetty.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_landing.mjs  (NOSTILLS=1: no stills)
//  0 at home: the fingerprint; the quay is no landing (no drum, no hut door) and still fills a tank anywhere in its yard
//  1 the proving ground: the landing stands on the shore, the hut is the small one, the jetty is beside it and reaches water
//  2 the hut's door ring: the line names it, the ring takes you in, the room is clear to walk, warm with the sled far off, and lets you out
//  3 the drum: nothing fills in the yard away from it, a tank beside it fills to the brim for nothing, and the words say so
//  4 the path from the door to the jetty is trodden the whole way and never in the sea; a lamp at the jetty's root
//  5 stills at noon and at night
//  6 home again: the fingerprint, and the quay as it was
import { boot, reload, ev, raw, sleep, shot, done, down, up, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const WANT = { hg: "33b5a760", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4053 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, drum: !!depot.drum, door: !!depot.hutDoor, look: depot.look || null, beacons: INT.beacons.filter(b => b.cab && b.cab.id === "landinghut").length };
})()`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|undefined/i;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const poll = async (expr, ms = 15000, step = 200) => { for (let t = 0; t < ms; t += step) { if (await ev(expr)) return true; await sleep(step); } return false; };
const hint = () => ev(`(() => { const a = $("wnHint"), b = $("hint"); return ((a && !a.hidden ? a.textContent : "") + " | " + (b && !b.hidden ? b.textContent : "")).replace(/\\s+/g, " "); })()`);
// every toast shown since the last clear (a toast lives 4 s of wall time: read them as they come)
const toasts = () => J(`[...new Set((window.__tsaw || []).concat((TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))))]`);
const clearToasts = () => ev(`(() => { TOASTQ.length = 0; $("toasts").textContent = ""; window.__tsaw = [];
  if (!window.__tsawI) window.__tsawI = setInterval(() => { const a = window.__tsaw || (window.__tsaw = []); for (const m of (TOASTQ || []).map(t => t.msg).concat([...$("toasts").children].map(c => c.textContent))) if (!a.includes(m)) a.push(m); }, 80);
  return true; })()`);
// the sled parked at a spot, rider aboard, engine off the throttle
const parkAt = (x, z) => ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${x}; P.z = ${z}; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); GS.warmth = 100; GS.storm = 0; return true; })()`);
// a still camera at a world spot, a height over the snow there, looking at a world spot (the page's own hook: a reload drops lib's)
const cam = (px, pz, h, tx, tz, th) => ev(`(() => { if (!window.__camHk) { window.__camHk = 1; const _r = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.__cv && !INT.on) window.__cv(c); _r(s, c); }; }
  window.__cv = c => { const x = ${px}, z = ${pz}; c.position.set(x, Math.max(surf(x, z), 0) + ${h}, z); c.lookAt(${tx}, Math.max(groundAt(${tx}, ${tz}), 0) + ${th}, ${tz}); }; return true; })()`);
const camOff = () => ev("window.__cv = null; true");

await boot();
await ev("tutSkip(); true"); await sleep(1200);
await ev(`(() => { TUT.stage = 99; crashCancel(); FOOT.on = false; GS.cash = 30000; GS.delivered = 12; GS.warmth = 100; save(); return true; })()`);
await sleep(900);

// 0: at home
const fp0 = await J(FP);
console.log("0 home", JSON.stringify(fp0));
ok(fp0.hg === WANT.hg && fp0.hf === WANT.hf && fp0.hbio === WANT.hbio && fp0.sites === WANT.sites && fp0.yards === WANT.yards, "0 at home: the Nordkinn's fingerprint");
ok(!fp0.drum && !fp0.door && fp0.look === null && fp0.beacons === 0, "0 the quay is no landing: no drum, no hut door");
const quayFill = async tag => {
  await parkAt("depot.x + 9", "depot.z + 12"); await ev("GS.fuel = 3; true"); await sleep(2500);
  const q = await J("({ f: +GS.fuel.toFixed(2), near: GS.near && GS.near.id, d: +Math.hypot(P.x - depot.x, P.z - depot.z).toFixed(1) })");
  ok(q.near === "kjollefjord" || q.near === (await J("depot.id")), tag + " the sled is in the quay's yard (" + JSON.stringify(q) + ")");
  ok(q.f > 4, tag + " the quay fills a tank anywhere in its yard, as it always did (3 L -> " + q.f + " L, " + q.d + " m from the quay)");
};
await quayFill("0");
await ev("GS.fuel = GS.cap; save(); true"); await sleep(300);
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";

// 1: the landing stands on the shore
errors.length = 0;
await reload(plant); await sleep(2500);
ok((await J("RG.id")) === "proving" && errors.length === 0, "1 the proving ground boots, no page error" + errs());
await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + 12; GS.storm = 0; GS.warmth = 100; GS.cash = 30000; WX.at = () => 0; $("toasts").style.visibility = "hidden"; true`); await sleep(500);
const G = await J(`(() => { const d = depot, D = window.TLXB && TLXB.DOCKS[0], h = d.hutDoor || null, bx = d.x - 11, bz = d.z;
  let shore = null; for (let x = d.x; x > -HALF; x -= 1) if (isSea(x, d.z)) { shore = +(d.x - x).toFixed(0); break; }
  const e = D && TLXB.dockEnd(D), lamps = (KIT.lamps || []).map(l => [l.x, l.z]);
  return { rg: RG.id, look: d.look || null, d: [Math.round(d.x), Math.round(d.z), +d.y.toFixed(1)], shore, slope: +slopeAt(d.x, d.z, 6).toFixed(3), bio: bioAt(d.x, d.z),
    drum: d.drum || null, door: h, seamark: d.seamark || null, spawnDrum: d.drum ? +Math.hypot(SPAWN.x - d.drum.x, SPAWN.z - d.drum.z).toFixed(1) : null, reach: typeof DRUM_REACH === "undefined" ? null : DRUM_REACH,
    beacons: INT.beacons.map(b => b.cab && b.cab.id), lamps: lamps.length, yards: YARDS.length, sites: SITES.map(s => s.id),
    freeWhereTheShedStood: !obNear(bx + 3.5, bz + 4.5, 0.4), wallThere: obNear(bx, bz, 0.4), chimney: !!d.chimney,
    dock: D ? { x: +D.x.toFixed(1), z: +D.z.toFixed(1), len: D.len, name: D.name } : null, dd: D ? +Math.hypot(D.x - d.x, D.z - d.z).toFixed(0) : null,
    endSea: e ? isSea(e.x, e.z) : false, endDepth: e ? +TLXB.depthAt(e.x, e.z).toFixed(1) : null, jetty: d.jetty || null,
    lampAtRoot: D ? Math.min(...lamps.map(l => Math.hypot(l[0] - D.x, l[1] - D.z)), 1e9) : null, near: GS.near && GS.near.id, P: [Math.round(P.x), Math.round(P.z)], py: +(P.y - surf(P.x, P.z)).toFixed(2) }; })()`);
console.log("1", JSON.stringify(G));
ok(G.look === "landing" && G.sites.length === 1 && G.sites[0] === "landing" && G.near === "landing", "1 one place, the landing, and you start at it");
ok(G.shore !== null && G.shore >= 45 && G.shore <= 125, "1 the landing stands on the shore (" + G.shore + " m from the tideline; it stood 227 m up the fell)");
ok(G.bio === 0 && G.d[2] >= 2.2 && G.slope < 0.14, "1 on dry open ground (" + G.d[2] + " m over the sea, slope " + G.slope + ")");
ok(G.wallThere && G.freeWhereTheShedStood && G.chimney, "1 the hut is the landing's small one: the ground the depot's shed covered is free");
ok(G.dock && G.dd !== null && G.dd <= 130, "1 the jetty is at the landing (" + G.dd + " m from it; it was 202 m away, out of sight)");
ok(G.endSea && G.endDepth >= 1.6, "1 and it reaches water: " + G.endDepth + " m of sea off its end");
ok(G.drum && G.seamark && G.spawnDrum !== null && G.spawnDrum < G.reach, "1 a fuel drum and a seamark stand at it, and the sled's own spot is within the drum's reach (" + G.spawnDrum + " m of " + G.reach + ")");
ok(G.beacons.length === 1 && G.beacons[0] === "landinghut" && G.door, "1 one door ring: the hut's");
ok(G.lamps === 2 && G.lampAtRoot < 8, "1 two lamps: one by the hut, one at the jetty's root (" + (G.lampAtRoot === null ? "-" : G.lampAtRoot.toFixed(1)) + " m from it)");
ok(Math.hypot(G.P[0] - G.d[0], G.P[1] - G.d[1]) < 30 && Math.abs(G.py) < 1.5, "1 the sled starts at the landing, on the snow");
// the shore climbs 4 in a hundred: without the bench a sled left idling here ran 49 m toward the water in 19 s
await ev(`(() => { crashCancel(); FOOT.on = false; P.x = SPAWN.x; P.z = SPAWN.z; P.yaw = SPAWN.yaw; P.y = surf(P.x, P.z) + 0.1; P.vx = P.vz = 0; window.__c0 = gameClock; return true; })()`);
await poll("gameClock - window.__c0 >= 12", 60000, 300);
const hold = await J(`({ t: +(gameClock - window.__c0).toFixed(1), d: +Math.hypot(P.x - SPAWN.x, P.z - SPAWN.z).toFixed(2), v: +Math.hypot(P.vx, P.vz).toFixed(2), slope: +slopeAt(SPAWN.x, SPAWN.z, 6).toFixed(3), hut: +slopeAt(depot.x - 11, depot.z, 6).toFixed(3), stakes: depot.stakes || 0 })`);
ok(hold.slope < 0.015 && hold.hut < 0.015, "1 the landing is a level bench (slope " + hold.slope + " at the sled's spot, " + hold.hut + " under the hut)");
ok(hold.t >= 12 && hold.d < 1 && hold.v < 0.3, "1 a sled left idling at its spot stays there (" + hold.d + " m in " + hold.t + " s of game clock)");
ok(hold.stakes >= 3, "1 snow stakes mark the way down to the jetty (" + hold.stakes + ")");

// 2: the hut's door
if (G.door) {
  errors.length = 0; await clearToasts();
  await ev(`(() => { crashCancel(); FOOT.on = true; FOOT.x = ${G.door.x} + 3; FOOT.z = ${G.door.z} + 0.6; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.sp = 0; return true; })()`); await sleep(900);
  const h2 = await hint();
  ok(/hut's door/i.test(h2) && !BAD.test(h2), "2 three metres from the door the line names it (\"" + h2.trim() + "\")");
  await ev(`FOOT.x = ${G.door.x}; FOOT.z = ${G.door.z}; FOOT.y = surf(FOOT.x, FOOT.z); true`);
  const inside = await poll("INT.on", 9000, 150); await sleep(500);
  const R = await J(`(() => { const R = INT.room; if (!R) return null; const lim = 0.34, hits = [];
    const pts = { exit: [R.exit.x, R.exit.z], spawn: [R.exit.x, R.exit.z + 0.95], mid: [R.exit.x, R.exit.z + 0.47] };
    for (const k in pts) { const [x, z] = pts[k]; for (const c of R.cols) if (x > c.x0 - lim && x < c.x1 + lim && z > c.z0 - lim && z < c.z1 + lim) hits.push(k); if (Math.abs(x) > R.hx - lim || Math.abs(z) > R.hz - lim) hits.push(k + ":wall"); }
    return { id: INT.cab.id, hx: R.hx, hz: R.hz, cols: R.cols.length, hits, fire: !!R.fire, px: +INT.px.toFixed(2), pz: +INT.pz.toFixed(2) }; })()`);
  console.log("2 room", JSON.stringify(R));
  ok(inside && R && R.id === "landinghut", "2 the ring takes you in");
  const ts2 = await toasts();
  ok(ts2.some(t => /landing hut/i.test(t)) && !ts2.some(t => BAD.test(t)), "2 and says where you are (" + JSON.stringify(ts2) + ")");
  ok(R && R.hits.length === 0 && R.cols >= 5 && R.fire, "2 the room is furnished (" + (R && R.cols) + " things to walk round, a stove) and the way out is clear");
  await down("KeyW"); await poll(`INT.pz > ${R ? R.pz + 0.6 : 0}`, 6000, 100); await up("KeyW"); await sleep(300);
  const w2 = await J("({ pz: +INT.pz.toFixed(2), px: +INT.px.toFixed(2), on: INT.on })");
  ok(R && w2.on && w2.pz > R.pz + 0.5, "2 you can walk in it (" + (R && R.pz) + " -> " + w2.pz + " m in)");
  if (STILLS) { await sleep(400); await shot("06_hut_inside"); }
  // the sled a long way off: only the stove keeps you warm
  await ev(`P.x = depot.x + 420; P.z = depot.z; P.y = surf(P.x, P.z) + 0.2; GS.warmth = 40; GS.coldWarned = true; true`); await sleep(3500);
  const w3 = await J("({ w: +GS.warmth.toFixed(1), near: GS.near && GS.near.id, on: INT.on })");
  ok(w3.on && w3.near === null && w3.w > 41, "2 inside you warm up with the sled 420 m off (warmth 40 -> " + w3.w + ")");
  await ev(`INT.px = INT.room.exit.x; INT.pz = INT.room.exit.z; true`);
  const out = await poll("!INT.on && !INT.ph", 9000, 150); await sleep(400);
  const o2 = await J(`({ on: INT.on, d: +Math.hypot(FOOT.x - ${G.door.x}, FOOT.z - ${G.door.z}).toFixed(1), fin: isFinite(FOOT.x + FOOT.y + FOOT.z + camera.position.x + camera.position.y), up: +(FOOT.y - surf(FOOT.x, FOOT.z)).toFixed(2), inWall: Math.abs(FOOT.x - ${G.door.bx}) < ${G.door.hw} && Math.abs(FOOT.z - ${G.door.bz}) < ${G.door.hd} })`);
  ok(out && !o2.on && o2.d < 3.5 && o2.fin && !o2.inWall && Math.abs(o2.up) < 0.6, "2 the doorway lets you out in front of the door (" + JSON.stringify(o2) + ")");
  ok(errors.length === 0, "2 no page error" + errs());
} else for (const m of ["the line names the door", "the ring takes you in", "the room", "walk in it", "warm inside", "out again"]) ok(false, "2 " + m + ": there is no hut door");

// 3: the drum
errors.length = 0;
const cash3 = await J("GS.cash");
await parkAt("depot.x + 400", "depot.z + 40"); await sleep(900); await clearToasts();
await parkAt("depot.x + 6", "depot.z - 12"); await ev("GS.fuel = 4; true"); await sleep(3200);
const d3 = await J(`({ f: +GS.fuel.toFixed(2), near: GS.near && GS.near.id, toDrum: depot.drum ? +Math.hypot(P.x - depot.drum.x, P.z - depot.drum.z).toFixed(1) : null, sub: $("jobSub").textContent, title: $("jobTitle").textContent })`);
const ts3 = await toasts();
console.log("3", JSON.stringify(d3), JSON.stringify(ts3));
ok(d3.near === "landing" && d3.toDrum > 10 && d3.f <= 4.02, "3 in the yard, " + d3.toDrum + " m from the drum, nothing fills (4 L -> " + d3.f + " L)");
ok(ts3.some(t => /drum/i.test(t)) && !ts3.some(t => BAD.test(t) || /refuel/i.test(t)), "3 riding in, the landing's line says where the fuel is (" + JSON.stringify(ts3) + ")");
ok(/drum/i.test(d3.sub) && !BAD.test(d3.sub + d3.title), "3 and so does the panel (\"" + d3.title + " / " + d3.sub + "\")");
if (G.drum) {
  await clearToasts();
  await parkAt(G.drum.x - 0.3, G.drum.z + 3); await ev("GS.fuel = 4; true");
  const full = await poll("GS.fuel >= GS.cap - 0.03", 40000, 250); await sleep(600);
  const f3 = await J("({ f: +GS.fuel.toFixed(2), cap: GS.cap, cash: GS.cash, near: GS.near && GS.near.id })"), ts = await toasts();
  ok(full && f3.cash === cash3, "3 pulled up beside the drum the tank fills to the brim for nothing (" + f3.f + " of " + f3.cap + " L, cash " + f3.cash + ")");
  ok(ts.some(t => /tap is open/i.test(t)) && ts.some(t => /Tank full/i.test(t)) && !ts.some(t => BAD.test(t)), "3 a line when it starts and a line when it is full (" + JSON.stringify(ts) + ")");
  await clearToasts(); await sleep(2500);
  ok((await toasts()).length === 0, "3 and no more lines while you stand there full");
  await ev("GS.fuel = GS.cap * 0.1; GS.lowWarned = false; true"); await parkAt("depot.x + 6", "depot.z - 12"); await ev("GS.fuel = GS.cap * 0.1; GS.lowWarned = false; true"); await sleep(1500);
  const lw = await toasts();
  ok(lw.some(t => /Fuel low/i.test(t) && /drum/i.test(t)) && !lw.some(t => /pumps|packed trail/i.test(t)), "3 low on fuel in the yard, the warning points at the drum (" + JSON.stringify(lw) + ")");
} else for (const m of ["fills beside the drum", "its lines", "quiet when full", "the low warning"]) ok(false, "3 " + m + ": there is no drum");
ok(errors.length === 0, "3 no page error" + errs());

// 4: the path
const path = await J(`(() => { const d = depot, h = d.hutDoor, D = window.TLXB && TLXB.DOCKS[0]; if (!h || !D) return null;
  const legs = YARDS.filter(Y => Y.x2 !== Y.x || Y.z2 !== Y.z); let n = 0, on = 0, sea = 0, inHut = 0, len = 0;
  for (const Y of legs) { const L = Math.hypot(Y.x2 - Y.x, Y.z2 - Y.z); len += L; for (let t = 0; t <= 1.0001; t += 1 / Math.max(2, Math.ceil(L))) { const x = Y.x + (Y.x2 - Y.x) * t, z = Y.z + (Y.z2 - Y.z) * t; n++; if (yardAt(x, z) > 0.2) on++; if (isSea(x, z)) sea++; if (Math.abs(x - h.bx) < h.hw + 0.3 && Math.abs(z - h.bz) < h.hd + 0.3) inHut++; } }
  const a = legs[0], b = legs[legs.length - 1];
  return { legs: legs.length, n, on, sea, inHut, len: Math.round(len), fromDoor: a ? +Math.hypot(a.x - h.x, a.z - h.z).toFixed(1) : null, toRoot: b ? +Math.hypot(b.x2 - D.x, b.z2 - D.z).toFixed(1) : null,
    packDoor: +(1 - depthAt(Math.round((h.x + HALF) / CELL), Math.round((h.z + HALF) / CELL)) / Math.max(0.01, freshAt(Math.round((h.x + HALF) / CELL), Math.round((h.z + HALF) / CELL)))).toFixed(2) }; })()`);
console.log("4", JSON.stringify(path));
ok(path && path.legs === 3 && path.fromDoor < 1.5 && path.toRoot < 2.5, "4 a path of three legs from the door to the jetty's root (" + (path && path.len) + " m)");
ok(path && path.n > 20 && path.on === path.n && path.sea === 0 && path.inHut === 0, "4 trodden the whole way, never in the sea, never through the hut (" + (path && path.on) + " of " + (path && path.n) + " samples)");

// 5: stills
if (STILLS && G.door && G.dock) {
  const dx = G.drum.x, dz = G.drum.z, hx = G.door.bx, hz = G.door.bz, jx = G.dock.x, jz = G.dock.z;
  await parkAt(dx + 0.2, dz + 3.2); await ev(`P.yaw = -1.2; QG.on = false; renderer.setPixelRatio(1.5); true`);
  const shoot = async tag => {
    await cam(hx + 15, hz + 12, 2.6, hx + 1, hz + 0.5, 1.6); await sleep(700); await shot(tag + "1_hut_drum");
    await cam(dx + 3.4, dz + 3.6, 1.5, dx + 0.3, dz, 0.9); await sleep(600); await shot(tag + "2_drum_close");
    await cam(hx + 26, hz + (jz >= hz ? -22 : 22), 9, (hx + jx) / 2, (hz + jz) / 2, 1); await sleep(700); await shot(tag + "3_landing_wide");
    await cam(jx - 16, jz + (jz >= hz ? 9 : -9), 3.2, (hx + jx) / 2, (hz + jz) / 2, 3); await sleep(700); await shot(tag + "4_from_the_water");
  };
  await ev("GS.hour = Math.floor(GS.hour / 24) * 24 + 12; true"); await sleep(1800); await shoot("0");
  await cam(hx - 5, hz + (jz >= hz ? -5 : 5), 4.5, (hx + jx) / 2, (hz + jz) / 2, 0.5); await sleep(700); await shot("07_way_to_the_jetty");
  await cam(hx + 6, hz, 3, hx + 600, hz, 60); await sleep(700); await shot("05_fell_skyline");
  await ev("GS.hour = Math.floor(GS.hour / 24) * 24 + 23; true"); await sleep(2800); await shoot("1");
  await camOff();
}

// 6: home again
errors.length = 0;
await reload(home); await sleep(2000);
const fp6 = await J(FP);
if (fp6.hg !== WANT.hg) console.log("  got", JSON.stringify(fp6));
ok(fp6.rg === "nordkinn" && fp6.hg === WANT.hg && fp6.hf === WANT.hf && fp6.hbio === WANT.hbio && fp6.sites === WANT.sites && fp6.yards === WANT.yards, "6 home again: the Nordkinn's fingerprint (ground " + fp6.hg + ", fresh " + fp6.hf + ", bio " + fp6.hbio + ", " + fp6.sites + " sites, " + fp6.yards + " yards)");
ok(!fp6.drum && !fp6.door && fp6.beacons === 0, "6 the quay is the quay: no drum, no hut door");
await quayFill("6");
ok(errors.length === 0, "6 no page error" + errs());

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
