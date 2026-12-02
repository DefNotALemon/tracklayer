// Beta fix 0459 #3 / #4 (milestone 2, tlx-vehicles.js `soundRecords`): what a damaged save's truck records load as.
// A sound save loads exactly as it was saved. Two records with one uid get a name each (the first keeps it). A truck,
// a boat or a free sled trailer saved off the land, or with a position that is no number, stands somewhere real.
// Run: tools/playtest/run.sh <this> [outdir]
import { boot, ev, sleep, done, reload, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const st = () => J(`(() => { const s = TLX.state("vehicles"), g = TLXV.state && SITES[1], w = (x, z) => ({ yard: yardAt(x, z), water: isWater(x, z), sea: isSea(x, z), dg: Math.hypot(x - g.x, z - g.z) });
  return { seq: s.seq, cur: s.cur === undefined ? null : s.cur, cash: GS.cash, foot: FOOT.on,
    owned: s.owned.map(r => Object.assign({ uid: r.uid, id: r.id, x: r.x, z: r.z, yaw: r.yaw, tu: typeof r.uid }, w(r.x, r.z))),
    haul: s.haul ? Object.assign({ on: s.haul.on, x: s.haul.x, z: s.haul.z, yaw: s.haul.yaw }, w(s.haul.x, s.haul.z)) : null,
    p: Object.assign({ x: P.x, z: P.z, y: P.y }, w(P.x, P.z)),
    nan: [P.x, P.z, P.y, P.yaw, camera.position.x, camera.position.y, camera.position.z].some(v => !isFinite(v)) }; })()`);
const planted = async () => { await ev(`save(); true`); return JSON.parse(await ev(`localStorage.getItem("tracklayer.save.v2")`)); };
const load = async sv => { await reload(sv); await ev(`tutSkip(); true`); await sleep(1500); return st(); };
const uniq = s => new Set(s.owned.map(r => r.uid)).size === s.owned.length && s.owned.every(r => r.tu === "string" && r.uid);
const apart = s => { let m = 1e9; const a = s.owned.concat(s.haul ? [s.haul] : []); for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) m = Math.min(m, Math.hypot(a[i].x - a[j].x, a[i].z - a[j].z)); return m; };
const top = s => Math.max(0, ...s.owned.map(r => { const m = /^v(\d+)$/.exec(r.uid); return m ? +m[1] : 0; }));
const clone = o => JSON.parse(JSON.stringify(o));

await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; GS.cash = 40000; TLXV.buy("pickup"); TLXV.buy("pickup"); TLXV.buyHaul && 0; true`); await sleep(500);
let s = await st();
ok(s.owned.length === 2 && uniq(s), "two pickups bought, a name each (" + s.owned.map(r => r.uid).join(" ") + ")");

// ---- 1. a sound save loads exactly as saved (one truck parked far out, well inside the land)
await ev(`(() => { const r = TLX.state("vehicles").owned[1]; r.x = 1500.25; r.z = -900.5; r.yaw = 1.25; })(); true`);
const sound = await planted();
const V0 = clone(sound.x.sys.vehicles.s);
s = await load(clone(sound));
ok(s.owned.length === 2 && s.owned.every((r, i) => r.uid === V0.owned[i].uid && r.x === V0.owned[i].x && r.z === V0.owned[i].z && r.yaw === V0.owned[i].yaw), "1 sound save: both trucks keep their uid, x, z and yaw to the digit");
ok(s.seq === V0.seq, "1 sound save: the counter is as saved (" + s.seq + ")");
ok(!s.nan && errors.length === 0, "1 sound save: no NaN, no page error");
const R0 = V0.owned[0];

// ---- 2. one uid twice, no uid, a number for a uid; positions null / text / 1e12 / just off the land; the counter wound back
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s;
  v.owned = [
    { ...R0, uid: "v1", x: null, z: "abc" },
    { ...R0, uid: "v1", x: 1e12, z: -1e12, yaw: "north" },
    { ...R0, x: 1200, z: -700, yaw: 0.5 },
    { ...R0, uid: 7, x: 5000, z: 10 },
    { ...R0, uid: "v9", x: 1300, z: -650, yaw: -0.5 },
  ];
  delete v.owned[2].uid; v.cur = null; v.sled = null; v.seq = 0;
  s = await load(sv);
  console.log("  2 loaded:", JSON.stringify(s.owned.map(r => [r.uid, Math.round(r.x), Math.round(r.z), +r.dg.toFixed(1), +r.yard.toFixed(2)])), "seq", s.seq);
  ok(s.owned.length === 5, "2 nothing thrown away (" + s.owned.length + " of 5)");
  ok(uniq(s), "2 every record has its own uid, a string");
  ok(s.owned[0].uid === "v1" && s.owned[4].uid === "v9", "2 the first holder of v1 keeps it, v9 is untouched");
  ok(s.seq >= top(s) && s.seq >= 9, "2 the counter is past every number in use (seq " + s.seq + ", top " + top(s) + ")");
  for (const i of [0, 1, 3]) ok(s.owned[i].dg < 45 && s.owned[i].yard >= 0.5 && !s.owned[i].water && !s.owned[i].sea, "2 record " + i + " stands on the garage forecourt (" + s.owned[i].dg.toFixed(1) + " m from the garage, plowed " + s.owned[i].yard.toFixed(2) + ")");
  ok(s.owned[2].x === 1200 && s.owned[2].z === -700 && s.owned[2].yaw === 0.5 && s.owned[4].x === 1300 && s.owned[4].z === -650, "2 the two sound positions are exactly as saved");
  ok(s.owned.every(r => typeof r.yaw === "number" && isFinite(r.yaw)), "2 every yaw is a number");
  ok(apart(s) >= 6.9, "2 no two stand on each other (nearest pair " + apart(s).toFixed(1) + " m)");
  ok(!s.nan, "2 no NaN in the player or the camera");
  const tp = await J(`TLX.state("vehicles").owned.map(r => { const p = TLXV.pose(r.uid); return !!p && isFinite(p.x) && isFinite(p.z); })`);
  ok(tp.every(Boolean), "2 every uid finds its own truck (TLXV.pose)");
  await ev(`GS.cash = 40000; for (const i of [4, 3, 2]) TLXV.remove(TLX.state("vehicles").owned[i].uid); TLXV.buy("pickup"); true`); await sleep(400);
  const s2 = await st();
  ok(s2.owned.length === 3 && uniq(s2) && s2.owned[2].uid === "v" + (s.seq + 1), "2 a truck bought after that load has the next uid (" + (s2.owned[2] && s2.owned[2].uid) + ", three of the five sold first: the forecourt holds three)");
  // and the load holds: save it, load it again, nothing moves
  const again = await planted(); const s3 = await load(again);
  ok(s3.owned.every((r, i) => r.uid === s2.owned[i].uid && Math.abs(r.x - s2.owned[i].x) < 1e-6 && Math.abs(r.z - s2.owned[i].z) < 1e-6), "2 saved and loaded again: nobody moves, nobody is renamed");
}

// ---- 3. you were at the wheel of the one saved off the land, and its twin carries the same uid
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s;
  v.owned = [{ ...R0, uid: "v1", x: 1e12, z: -1e12, safe: { x: 1e12, z: -1e12, yaw: 0 } }, { ...R0, uid: "v1", x: 1250, z: -720 }];
  v.cur = "v1"; v.sled = { x: sound.x.sys.vehicles.s.owned[0].x + 9, z: sound.x.sys.vehicles.s.owned[0].z, yaw: 0, y: 0, fuel: 20, load: [] };
  s = await load(sv);
  console.log("  3 loaded:", JSON.stringify(s.owned.map(r => [r.uid, Math.round(r.x), Math.round(r.z)])), "cur", s.cur, "P", Math.round(s.p.x), Math.round(s.p.z), "dg", s.p.dg.toFixed(1));
  ok(!s.nan, "3 no NaN in the player or the camera");
  ok(s.cur === "v1" && s.owned[0].uid === "v1" && s.owned[1].uid !== "v1", "3 you are in the first v1, the twin has a new uid (" + s.owned[1].uid + ")");
  ok(s.p.dg < 45 && Math.abs(s.p.x) < 4096 && Math.abs(s.p.z) < 4096, "3 the truck you are in is on the garage forecourt (" + s.p.dg.toFixed(1) + " m), not 1e12 m out");
  ok(s.owned[1].x === 1250 && s.owned[1].z === -720, "3 the twin stands where it was saved");
  const y = await J(`({ y: P.y, surf: surf(P.x, P.z) })`);
  ok(Math.abs(y.y - y.surf) < 3, "3 it stands on the ground (" + (y.y - y.surf).toFixed(2) + " m off the snow)");
}

// ---- 4. the sled trailer: standing free off the land, and hitched to a truck with its own position gone
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s;
  v.owned = [{ ...R0, uid: "v1" }]; v.cur = null; v.sled = null;
  v.haul = { on: null, x: -1e12, z: null, yaw: "x", ramp: 0, cond: 100, strap: null };
  s = await load(sv);
  console.log("  4a haul:", JSON.stringify(s.haul && [s.haul.on, Math.round(s.haul.x), Math.round(s.haul.z), +s.haul.dg.toFixed(1), s.haul.yaw]));
  ok(!!s.haul && s.haul.dg < 45 && !s.haul.water && isFinite(s.haul.yaw), "4a a free sled trailer saved off the land stands by the garage (" + (s.haul ? s.haul.dg.toFixed(1) : "none") + " m)");
  ok(apart(s) >= 6.9, "4a clear of the truck (" + apart(s).toFixed(1) + " m)");
  ok(s.owned[0].x === R0.x && s.owned[0].z === R0.z, "4a the truck is where it was saved");
  const sv2 = clone(sound), v2 = sv2.x.sys.vehicles.s;
  v2.owned = [{ ...R0, uid: "v1" }]; v2.cur = null; v2.sled = null;
  v2.haul = { on: "v1", x: 1e12, z: 1e12, yaw: 0, ramp: 0, cond: 100, strap: null };
  s = await load(sv2); await sleep(600); s = await st();
  const dt = s.haul ? Math.hypot(s.haul.x - s.owned[0].x, s.haul.z - s.owned[0].z) : -1;
  console.log("  4b haul:", JSON.stringify(s.haul && [s.haul.on, Math.round(s.haul.x), Math.round(s.haul.z)]), "from its truck", dt.toFixed(1));
  ok(!!s.haul && dt >= 0 && dt < 12, "4b a hitched trailer with its position gone is behind its truck (" + dt.toFixed(1) + " m)");
  ok(!s.nan && s.owned[0].x === R0.x, "4b no NaN, the truck is where it was saved");
}

// ---- 5. a boat saved off the land floats where her kind puts her
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s;
  v.owned = [{ ...R0, uid: "v1" }, { uid: "v1", id: "skiff", x: 1e12, z: null, yaw: 0, fuel: 10, cond: 100, load: [] }]; v.cur = null; v.sled = null; v.haul = null;
  s = await load(sv);
  const b = s.owned.find(r => r.id === "skiff");
  console.log("  5 boat:", JSON.stringify(b && [b.uid, Math.round(b.x), Math.round(b.z), b.sea, b.water]));
  ok(!!b && b.uid !== "v1" && uniq(s), "5 the boat has her own uid (" + (b && b.uid) + ")");
  ok(!!b && Math.abs(b.x) < 4096 && Math.abs(b.z) < 4096 && (b.sea || b.water), "5 she lies on water inside the land");
  ok(!s.nan, "5 no NaN");
}

ok(errors.length === 0, "page errors: " + JSON.stringify(errors.slice(0, 3)));
console.log(fails ? "FAILED " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
