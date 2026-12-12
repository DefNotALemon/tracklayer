// Expansion 16.2d2: the audit of every expansion system against the lands. The table in loop/EXPANSION.md ("16.2d2 The
// audit table") says, system by system: which lands it runs in, whether it has weekly books and whether they settle in
// a land it is off in, and where its saved state holds a position. This scenario holds the game to that table: a new
// system, or one that grows a Monday or a saved position, fails here until its row is written (add it to TABLE below
// AND to the table in EXPANSION.md).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_sysaudit.mjs
//  1 the table: every registered system has a row and the row is true of it (lands, Monday, mondayAway + away())
//  2 at home: a save with a pickup, the sled trailer, a skiff and a photograph; every position in the save is found,
//    belongs to a system the table says holds one, and is on the Nordkinn's own ground
//  3 abroad: the systems on and off are the table's; every system that is off holds its state as it came; each
//    mondayAway system's Monday runs here (and no other off system's), with no error, building nothing; no Map layer
//    pins a point of home; the machines of home are filed under their land where they stood
//  4 home again: every position is where it was, on the ground, on its own land; the fingerprint
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const WANT = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, rg: RG.id };
})()`;

// The audit table (the same rows as EXPANSION.md's). land: "rider" = on in every land, "home" = the Nordkinn's.
// mon: has weekly books. mA: they settle in a land it is off in. pos: its saved state can hold a position.
// sea: that position may lie on the water (a boat on her berth).
const TABLE = {
  hud: { land: "rider" }, survival: { land: "rider" }, wounds: { land: "rider" }, gear: { land: "rider" }, guns: { land: "rider" },
  gunwheel: { land: "rider" }, seasons: { land: "rider" }, haptics: { land: "rider" }, paths: { land: "rider" },
  vehicles: { land: "rider", pos: 1, sea: 1 }, camera: { land: "rider", pos: 1, sea: 1 },
  boats: { land: "home" }, seafish: { land: "home" }, ferry: { land: "home" }, roads: { land: "home" }, cars: { land: "home" },
  traffic: { land: "home" }, convoy: { land: "home" }, news: { land: "home" }, folk: { land: "home" }, radio: { land: "home" }, gifts: { land: "home" },
  rig: { land: "home", pos: 1 }, armed: { land: "home", pos: 1 }, raids: { land: "home", pos: 1 }, gram: { land: "home", pos: 1, sea: 1 },
  lights: { land: "home", mon: 1 }, trails: { land: "home", mon: 1, pos: 1 },
  plow: { land: "home", mon: 1, mA: 1, pos: 1 }, police: { land: "home", mon: 1, mA: 1, pos: 1 },
  housing: { land: "home", mon: 1, mA: 1 }, staff: { land: "home", mon: 1, mA: 1 }, prop: { land: "home", mon: 1, mA: 1 }
};
const ids = o => Object.keys(o).sort().join(",");
const want = f => ids(Object.fromEntries(Object.entries(TABLE).filter(([, r]) => f(r))));

// every { x, z } in the saved state of every system: [{ sys, path, x, z }]
const POS = `(() => { const out = [], walk = (o, sys, p, d) => { if (!o || typeof o !== "object" || d > 8) return;
    if (typeof o.x === "number" && typeof o.z === "number") out.push({ sys, path: p, x: o.x, z: o.z });
    if (Array.isArray(o)) o.forEach((v, i) => walk(v, sys, p + "[" + i + "]", d + 1)); else for (const k in o) walk(o[k], sys, p + "." + k, d + 1); };
  const sys = TLX.dump().sys; for (const id in sys) walk(sys[id].s, id, "", 0);
  return out.map(q => Object.assign(q, { fin: Number.isFinite(q.x) && Number.isFinite(q.z), inside: Math.abs(q.x) <= HALF && Math.abs(q.z) <= HALF, sea: isSea(q.x, q.z), g: +groundAt(q.x, q.z).toFixed(2) })); })()`;
const key = q => q.sys + q.path;
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100;
  window.__cerr = []; const e0 = console.error; console.error = function () { try { window.__cerr.push([].map.call(arguments, a => a && a.message ? a.message : String(a)).join(" ").slice(0, 200)); } catch (e) { } return e0.apply(console, arguments); }; return true; })()`;

await boot();
await ev("tutSkip(); true"); await sleep(1500);
await ev(SETUP);

// 1: the table
const sysNow = await J(`TLX.systems.map(d => ({ id: d.id, here: TLX.here(d), regions: d.regions || null, mon: typeof d.monday === "function", mA: !!d.mondayAway, away: typeof d.away === "function" }))`);
console.log("1 systems", sysNow.length, sysNow.map(d => d.id).join(","));
{
  const missing = sysNow.filter(d => !TABLE[d.id]).map(d => d.id), gone = Object.keys(TABLE).filter(id => !sysNow.some(d => d.id === id));
  ok(missing.length === 0, "1 every registered system has a row in the audit table" + (missing.length ? " (NO ROW: " + missing.join(", ") + ": write it in EXPANSION.md's 16.2d2 table and in TABLE here)" : " (" + sysNow.length + " systems)"));
  ok(gone.length === 0, "1 every row is a system this build has" + (gone.length ? " (gone: " + gone.join(", ") + ")" : ""));
  const known = sysNow.filter(d => TABLE[d.id]);
  const badMon = known.filter(d => d.mon !== !!TABLE[d.id].mon).map(d => d.id), badMA = known.filter(d => d.mA !== !!TABLE[d.id].mA).map(d => d.id);
  ok(badMon.length === 0, "1 the systems with weekly books are the table's: " + want(r => r.mon) + (badMon.length ? " (differs: " + badMon.join(", ") + ")" : ""));
  ok(badMA.length === 0, "1 the systems whose Monday settles abroad are the table's: " + want(r => r.mA) + (badMA.length ? " (differs: " + badMA.join(", ") + ")" : ""));
  const noAway = known.filter(d => d.mA && !d.away).map(d => d.id), awayOnly = known.filter(d => d.away && !d.mA).map(d => d.id), mAnoMon = known.filter(d => d.mA && !d.mon).map(d => d.id);
  ok(noAway.length === 0 && awayOnly.length === 0 && mAnoMon.length === 0, "1 each of them has a Monday and an away() to take the api with, and no other system has an away()" + (noAway.length || awayOnly.length || mAnoMon.length ? " (no away: " + noAway + "; away without mondayAway: " + awayOnly + "; mondayAway without a Monday: " + mAnoMon + ")" : ""));
  ok(known.every(d => d.here), "1 at home every system is on");
}

// 2: at home, the save and its positions
const made = await J(`(() => { GS.cash = 60000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false);
  GS.fuel = 11; TLXV.buy("pickup"); TLXV.buyHaul(); TLXB.buy();
  const s = TLXV.state(), t = s.owned.find(r => r.id === "pickup"), b = s.owned.find(r => r.id === TLXB.ROW.id);
  const c = TLX.state("camera"); c.n = (c.n | 0) + 1; c.roll.push({ id: c.n, t: GS.hour, kind: "view", name: "The view", pose: "", dist: 0, score: 10, stars: 1, parts: {}, x: Math.round(P.x), z: Math.round(P.z), zoom: 1, img: "" }); c.taken = (c.taken | 0) + 1;
  save(); return { t: t && { uid: t.uid, x: t.x, z: t.z }, b: b && { uid: b.uid, x: b.x, z: b.z }, haul: !!s.haul, land: s.land, photo: c.roll.length }; })()`);
console.log("2", JSON.stringify(made));
ok(made.t && made.b && made.haul && made.photo === 1, "2 the save: a pickup, the sled trailer, a skiff and one photograph on the roll");
await sleep(600); await ev("save(); true");
const home = JSON.parse(await stored());
const P0 = await J(POS);
const by = P0.reduce((m, q) => { (m[q.sys] = m[q.sys] || []).push(q); return m; }, {});
for (const id in by) console.log("2 positions", id, by[id].length, [...new Set(by[id].map(q => q.path.replace(/\[\d+\]/g, "[]").replace(/\.[a-z]+\d+\w*/g, ".#")))].slice(0, 8).join(" "));
{
  const extra = Object.keys(by).filter(id => !TABLE[id] || !TABLE[id].pos);
  ok(extra.length === 0, "2 every position in the save belongs to a system the table says holds one (" + ids(by) + ")" + (extra.length ? " (NOT in the table: " + extra.join(", ") + ")" : ""));
  ok(by.vehicles && by.vehicles.length >= 3 && by.camera && by.camera.length === 1, "2 the machines and the photograph are among them (" + (by.vehicles || []).length + " of vehicles, " + (by.camera || []).length + " of camera)");
  const bad = P0.filter(q => !q.fin || !q.inside);
  ok(P0.length > 0 && bad.length === 0, "2 all " + P0.length + " are finite and inside the Nordkinn's square" + (bad.length ? " (not: " + bad.slice(0, 4).map(key).join(", ") + ")" : ""));
  const wet = P0.filter(q => q.sea && !(TABLE[q.sys] || {}).sea);
  ok(wet.length === 0, "2 every one of a system that stands on land is on land (" + P0.filter(q => !q.sea).length + " on land, " + P0.filter(q => q.sea).length + " afloat or a picture of the sea)" + (wet.length ? " (in the sea: " + wet.slice(0, 4).map(q => key(q) + " " + q.x + "," + q.z).join("; ") + ")" : ""));
  const boat = P0.find(q => q.sys === "vehicles" && Math.abs(q.x - made.b.x) < 0.01 && Math.abs(q.z - made.b.z) < 0.01), truck = P0.find(q => q.sys === "vehicles" && Math.abs(q.x - made.t.x) < 0.01 && Math.abs(q.z - made.t.z) < 0.01);
  ok(boat && truck && !truck.sea, "2 the pickup stands on land (ground " + (truck && truck.g) + " m) and the skiff is found at her berth");
}

// 3: abroad
const away = JSON.parse(JSON.stringify(home)); away.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(away); await ev(SETUP); await sleep(1500);
const a3 = await J(`({ rg: RG.id, on: TLX.systems.filter(d => d.on).map(d => d.id), off: TLX.systems.filter(d => d.on === false).map(d => d.id), sys: TLX.dump().sys })`);
ok(a3.rg === "proving" && errors.length === 0, "3 the save boots in the proving ground with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
ok(a3.on.slice().sort().join(",") === want(r => r.land === "rider") && a3.off.slice().sort().join(",") === want(r => r.land === "home"), "3 on here: the " + a3.on.length + " that go with the rider; off: the Nordkinn's " + a3.off.length + ", as the table says" + (a3.on.slice().sort().join(",") === want(r => r.land === "rider") ? "" : " (on: " + a3.on.join(",") + ")"));
{
  const diff = a3.off.filter(id => JSON.stringify(a3.sys[id]) !== JSON.stringify(home.x.sys[id]));
  ok(diff.length === 0, "3 every system that is off holds its saved state exactly as it came" + (diff.length ? " (changed at boot: " + diff.join(", ") + ")" : ""));
  const v = a3.sys.vehicles.s, set = v.lands && v.lands.nordkinn, t = set && set.owned.find(r => r.uid === made.t.uid), b = set && set.owned.find(r => r.uid === made.b.uid);
  ok(v.land === "proving" && v.owned.length === 0 && t && b && t.x === made.t.x && t.z === made.t.z && b.x === made.b.x && b.z === made.b.z, "3 the machines of home are filed under the Nordkinn where they stood; none is of this land");
  ok(a3.sys.camera.s.roll.length === 1 && JSON.stringify(a3.sys.camera.s.roll[0]) === JSON.stringify(home.x.sys.camera.s.roll[0]), "3 the photograph came along as it was");
}
// the Monday of each: run TLX.monday once here, with every system's own monday watched
const m3 = await J(`(() => { const ran = [], threw = []; window.__cerr.length = 0;
  const kids = scene.children.length, apps = TABLET.apps.length, c0 = GS.cash;
  for (const d of TLX.systems) if (typeof d.monday === "function" && !d.__aud) { const f = d.monday; d.__aud = 1; d.monday = function (w) { ran.push(d.id); try { return f.call(d, w); } catch (e) { threw.push(d.id + ": " + e.message); throw e; } }; }
  TLX.monday(CAL.now());
  return { ran, threw, cerr: window.__cerr.slice(0, 5), kids: scene.children.length - kids, apps: TABLET.apps.length - apps, cash: GS.cash, c0, fin: Number.isFinite(GS.cash), sys: TLX.dump().sys }; })()`);
console.log("3 monday", JSON.stringify({ ran: m3.ran, threw: m3.threw, cerr: m3.cerr, kids: m3.kids, apps: m3.apps, cash: [m3.c0, m3.cash] }));
ok(m3.ran.slice().sort().join(",") === want(r => r.mA), "3 a Monday here runs the books of " + want(r => r.mA) + ": each of the mondayAway systems once, and none of the systems that wait (" + want(r => r.mon && !r.mA) + ")" + (m3.ran.slice().sort().join(",") === want(r => r.mA) ? "" : " (ran: " + m3.ran.join(",") + ")"));
ok(m3.threw.length === 0 && m3.cerr.length === 0 && errors.length === 0, "3 none of them throws or logs an error abroad" + (m3.threw.length || m3.cerr.length ? ": " + m3.threw.concat(m3.cerr).join(" | ").slice(0, 400) : ""));
ok(m3.kids === 0 && m3.apps === 0 && m3.fin, "3 and none builds anything: the scene and the tablet's apps are as they were, the cash is a number ($" + m3.c0 + " -> $" + m3.cash + ")");
{
  const still = a3.off.filter(id => !TABLE[id].mA), diff = still.filter(id => JSON.stringify(m3.sys[id]) !== JSON.stringify(home.x.sys[id]));
  ok(diff.length === 0, "3 the " + still.length + " off systems with no Monday abroad are untouched by it" + (diff.length ? " (changed: " + diff.join(", ") + ")" : ""));
}
// nothing of home on this land's map; what is live here is on this land
await sleep(800);
const map3 = await J(`(() => { const out = []; for (const id in TABLET.layers) for (const p of TABLET.layerPts(id)) if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) out.push({ id, x: p.x, z: p.z, name: p.name || "" }); return out; })()`);
{
  const homeLand = P0.filter(q => q.sys !== "camera");
  const hit = map3.filter(p => homeLand.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 1));
  ok(hit.length === 0, "3 no Map layer here pins a point out of the Nordkinn's saved state (" + map3.length + " pins on " + [...new Set(map3.map(p => p.id))].join(", ") + ")" + (hit.length ? " (pinned: " + hit.slice(0, 4).map(p => p.id + " " + p.name).join("; ") + ")" : ""));
}
// a few minutes of play and a save abroad, then home
for (let i = 0; i < 6; i++) { await ev("(() => { GS.hour += 0.2; GS.warmth = 100; CRASH.cool = 1; return true; })()"); await sleep(250); }
ok(errors.length === 0 && (await J("window.__cerr.length")) === 0, "3 an hour of the clock abroad with no page error and no logged error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
await ev("save(); true");
const back = JSON.parse(await stored());
{
  const diff = a3.off.filter(id => !TABLE[id].mA).filter(id => JSON.stringify(back.x.sys[id]) !== JSON.stringify(home.x.sys[id]));
  ok(back.x.region === "proving" && diff.length === 0, "3 the save written abroad carries them untouched too" + (diff.length ? " (changed: " + diff.join(", ") + ")" : ""));
}

// 4: home again
back.x.region = "nordkinn";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(back); await ev(SETUP); await sleep(400);
const P1 = await J(POS), fp = await J(FP);
ok(fp.rg === "nordkinn" && fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && errors.length === 0, "4 home again: the Nordkinn's fingerprint (ground " + fp.hg + ", snow " + fp.hf + "), no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
{
  const m1 = new Map(P1.map(q => [key(q), q]));
  // what must be exactly where it was: the machines, the rig's trailers, the raid sites, the photograph (the day's job offers and the gram's pictures are re-dealt by their own clocks)
  const fixed = P0.filter(q => q.sys === "vehicles" || q.sys === "rig" || q.sys === "raids" || q.sys === "camera");
  const moved = fixed.filter(q => { const n = m1.get(key(q)); return !n || n.x !== q.x || n.z !== q.z; });
  ok(fixed.length >= 4 && moved.length === 0, "4 every machine, trailer, site and photograph is where it was left (" + fixed.length + " positions of " + [...new Set(fixed.map(q => q.sys))].join(", ") + ")" + (moved.length ? " (moved or gone: " + moved.slice(0, 5).map(key).join(", ") + ")" : ""));
  const extra = [...new Set(P1.map(q => q.sys))].filter(id => !TABLE[id] || !TABLE[id].pos);
  const bad = P1.filter(q => !q.fin || !q.inside), wet = P1.filter(q => q.sea && !(TABLE[q.sys] || {}).sea);
  ok(extra.length === 0 && P1.length > 0 && bad.length === 0 && wet.length === 0, "4 all " + P1.length + " positions in the state after out and back are of the table's systems, inside the Nordkinn and on its ground" + (extra.length || bad.length || wet.length ? " (not in the table: " + extra + "; outside: " + bad.slice(0, 3).map(key) + "; in the sea: " + wet.slice(0, 3).map(key) + ")" : ""));
  const g = P0.filter(q => q.sys === "vehicles" || q.sys === "rig").filter(q => { const n = m1.get(key(q)); return !n || Math.abs(n.g - q.g) > 0.01; });
  ok(g.length === 0, "4 the ground under each machine is the ground it was parked on (the same height to a centimetre)" + (g.length ? " (differs: " + g.slice(0, 4).map(key).join(", ") + ")" : ""));
}
const v4 = await J(`(() => { const s = TLXV.state(); return { land: s.land, n: s.owned.length, lands: Object.keys(s.lands || {}), on: TLX.systems.every(d => d.on), pins: TABLET.layerPts("vehicles").length }; })()`);
ok(v4.land === "nordkinn" && v4.n === 2 && v4.on && v4.pins >= 1, "4 the pickup and the skiff are the live set again, every system is on, the Map pins them (" + v4.pins + ")");
await sleep(2500);
ok(errors.length === 0 && (await J("window.__cerr.length")) === 0, "4 the first seconds at home with no page error and no logged error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : "") + " " + JSON.stringify(await J("window.__cerr.slice(0, 3)")));

console.log(fails ? `${fails} FAILED` : "ALL PASSED");
await done(fails ? 1 : 0);
