// Expansion 16.1a: the region table, with only the Nordkinn in it. A pure refactor, so the test is that nothing moved:
// the Nordkinn generates to the bit as it did before the table existed (the fingerprint written into
// loop/EXPANSION.md "Design notes for 16" on 1 Dec, measured on main at feec608).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_region.mjs
//  1 a fresh game: the fingerprint (ground, fresh snow, biome arrays, 20 sites, the depot, 3,965 yards), the region
//    is nordkinn on TLX, on the api and on the booted row, and the row holds the Nordkinn's own tables by reference
//  2 a save from before the expansion (no x): the same fingerprint
//  3 a save whose x.region this build does not know ("mars", and names that are properties of every object): boots
//    the Nordkinn, says nothing, plays as nordkinn, and writes the same name back untouched
//  4 a save with x.region = "nordkinn" round-trips
//  5 the cost of generating the world (genWorld, median of 3) and the scene's size, against main's when a baseline
//    is given: X16_WRITE=<file> on a `git archive origin/main` copy (TL_SRC) writes it, X16_BASE=<file> compares
//    (genWorld within 10%, scene children within 25: the count 1.5 s into a fresh game scatters by about 15 between runs, and a reloaded save has fewer). Without a baseline the numbers are logged only.
import fs from "node:fs";
import { boot, reload, ev, raw, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const WANT = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -99691.685, depot: [-1300, -385], yards: 4079 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const rg = typeof RG === "undefined" ? null : RG;
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, kids: scene.children.length,
    region: TLX.region(), saved: TLX.regionSaved ? TLX.regionSaved() : null, dumpRegion: TLX.dump().region, apiId: TLX.api.world.id, rg: rg && rg.id,
    spawn: [P.x === undefined ? null : 1, FOOT.on], mode: TT.mode };
})()`;
const same = (a, tag) => {
  const good = a.hg === WANT.hg && a.hf === WANT.hf && a.hbio === WANT.hbio && a.sites === WANT.sites && Math.abs(a.siteSum - WANT.siteSum) < 0.0015
    && a.depot[0] === WANT.depot[0] && a.depot[1] === WANT.depot[1] && a.yards === WANT.yards;
  if (!good) console.log("  got", JSON.stringify(a), "want", JSON.stringify(WANT));
  ok(good, tag + ": the Nordkinn's fingerprint (ground " + a.hg + ", fresh " + a.hf + ", bio " + a.hbio + ", " + a.sites + " sites sum " + a.siteSum + ", " + a.yards + " yards)");
};
// toasts as they appear (a toast lives 4.2 s of wall time: read them from a recorder, not after the fact)
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;

const t0 = Date.now();
await boot();
const bootWall = Date.now() - t0;
await ev("tutSkip(); true");
await sleep(1500);

// 1: a fresh game
let a = await J(FP);
console.log("1", JSON.stringify(a), "boot wall ms", bootWall);
if (process.env.X16_WRITE) {                       // the baseline run on main's copy: numbers only
  const gw = await J(`(() => { const t = []; for (let i = 0; i < 3; i++) { const s = performance.now(); genWorld(); t.push(performance.now() - s); } t.sort((p, q) => p - q); return t; })()`);
  fs.writeFileSync(process.env.X16_WRITE, JSON.stringify({ fp: a, genWorld: gw, bootWall }));
  console.log("baseline written", JSON.stringify(gw));
  await done(0);
}
same(a, "fresh game");
ok(a.region === "nordkinn" && a.apiId === "nordkinn" && a.rg === "nordkinn" && a.saved === "nordkinn" && a.dumpRegion === "nordkinn", "the region is nordkinn on TLX, on the api's world and on the booted row");
const row = await J(`(() => { const r = REGIONS.nordkinn, ids = Object.keys(REGIONS); return { ids, tlxIds: TLX.regionIds, same: RG === r, lobes: r.lobes === LOBES, fjord: r.fjord === FJORD, bays: r.bays === BAYS, shelf: r.shelf === SHELF,
  lakes: r.lakes === LAKES && TLX.api.world.LAKES === LAKES, land: r.land === landF, base: r.base === baseH, sites: r.sites === computeSites, stream: r.stream, extent: r.extent, half: HALF, lat: r.lat, calLat: CAL_LAT,
  wild: [r.wild(0, 0), r.wild(4000, 4000)], build: r.build, landing: [r.landing.x, r.landing.z], peek: [TLX.peekRegion(null), TLX.peekRegion({ region: "nordkinn" }), TLX.peekRegion({ region: "mars" }), TLX.peekRegion({ region: 5 }), TLX.peekRegion("junk"), TLX.peekRegion({ region: "constructor" })] }; })()`);
console.log("1 row", JSON.stringify(row));
ok(row.ids.length === 2 && row.ids[0] === "nordkinn" && row.ids[1] === "proving" && row.tlxIds.length === 2 && row.tlxIds[0] === "nordkinn" && row.same, "the table has two rows, the Nordkinn and the proving ground (16.1b), and the Nordkinn is the one booted");
ok(row.lobes && row.fjord && row.bays && row.shelf && row.lakes && row.land && row.base && row.sites, "the row is the Nordkinn's own tables and functions by reference (nothing copied)");
ok(row.stream === false && row.extent === row.half && row.lat === row.calLat && row.wild[0] === 0 && row.wild[1] === 0, "not streamed, its extent is the square, its latitude is the calendar's, nowhere on it is wild");
ok(Object.keys(row.build).length === 14 && Object.values(row.build).every(v => v === true), "the Nordkinn wants every builder (" + Object.keys(row.build).join(", ") + ")");
ok(row.peek.every(p => p === "nordkinn"), "peekRegion: no x, nordkinn, an unknown name, a number, junk and an object's own property name all boot the Nordkinn");
const kids0 = a.kids;

// 2: a save from before the expansion
await ev(`GS.cash = 4321; GS.delivered = 9; TUT.stage = 99; save(); true`);
const cur = JSON.parse(await stored());
ok(cur && cur.x && cur.x.region === "nordkinn", "save() writes x.region = nordkinn");
const old = JSON.parse(JSON.stringify(cur)); delete old.x;
await reload(old); await sleep(800);
a = await J(FP);
same(a, "old save (no x)");
ok(a.region === "nordkinn" && a.rg === "nordkinn" && (await J("GS.cash")) === 4321, "the old save loads as nordkinn with its cash");

// 3: regions this build does not know
for (const name of ["mars", "constructor", "__proto__"]) {
  const b = JSON.parse(JSON.stringify(cur)); b.x.region = name; b.cash = 777;
  await reload(b); await ev(REC); await sleep(1500);
  a = await J(FP);
  same(a, `x.region = "${name}"`);
  const said = await J("window.__tsaw");
  ok(a.region === "nordkinn" && a.rg === "nordkinn" && a.apiId === "nordkinn" && (await J("GS.cash")) === 777, `"${name}": boots and plays as nordkinn, the save's cash loaded`);
  ok(!said.some(t => /region|mars|constructor|proto|unknown/i.test(t)), `"${name}": says nothing about it (${said.length} toasts: ${JSON.stringify(said).slice(0, 160)})`);
  await ev("save(); true");
  const back = JSON.parse(await stored());
  ok(a.saved === name && a.dumpRegion === name && back.x && back.x.region === name, `"${name}": the name is written back untouched (a newer build's save is not damaged)`);
}

// 4: nordkinn round-trips
await reload(cur); await sleep(800);
a = await J(FP);
same(a, "x.region = nordkinn");
await ev("save(); true");
ok(JSON.parse(await stored()).x.region === "nordkinn" && a.region === "nordkinn", "nordkinn is written back as nordkinn");

// 5: cost, last (genWorld run again writes over the roads' bed: nothing after this reads the ground)
const gw = await J(`(() => { const t = []; for (let i = 0; i < 3; i++) { const s = performance.now(); genWorld(); t.push(performance.now() - s); } t.sort((p, q) => p - q); return t; })()`);
console.log("5 genWorld ms", JSON.stringify(gw.map(v => +v.toFixed(0))), "scene children", kids0);
if (process.env.X16_BASE) {
  const base = JSON.parse(fs.readFileSync(process.env.X16_BASE, "utf8"));
  console.log("5 main's", JSON.stringify(base.genWorld.map(v => +v.toFixed(0))), "children", base.fp.kids, "boot wall", base.bootWall, "vs", bootWall);
  ok(gw[1] <= base.genWorld[1] * 1.1, "genWorld costs what main's does (median " + gw[1].toFixed(0) + " ms against " + base.genWorld[1].toFixed(0) + " ms, limit +10%)");
  ok(Math.abs(kids0 - base.fp.kids) <= 25, "the scene has main's size (" + kids0 + " children against " + base.fp.kids + "; a fresh game 1.5 s in scatters by about 15 between runs)");
  ok(base.fp.hg === WANT.hg && base.fp.yards === WANT.yards, "main's own fingerprint is still the recorded one (the reference has not drifted)");
} else ok(kids0 > 1500 && kids0 < 1750, "scene children in the usual range (" + kids0 + "; no baseline given: X16_BASE compares against main)");

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
