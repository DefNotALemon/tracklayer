// Beta (2.x vehicle records, tester 1): soundRecords edge cases the x2_records_sound scenario skips:
// a truck saved IN THE SEA but inside the land box, one exactly on the land's edge, string-number uids, uid "v-3", a huge seq.
// Run: tools/playtest/run.sh <this>
import { boot, ev, sleep, done, reload, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clone = o => JSON.parse(JSON.stringify(o));
const st = () => J(`(() => { const s = TLX.state("vehicles");
  return { seq: s.seq, size: window.__tl ? 0 : 0, lim: (typeof WORLD !== "undefined" && WORLD.size) || null, cur: s.cur === undefined ? null : s.cur,
    owned: s.owned.map(r => ({ uid: r.uid, id: r.id, x: r.x, z: r.z, sea: isSea(r.x, r.z), water: isWater(r.x, r.z) })),
    p: { x: P.x, z: P.z, sea: isSea(P.x, P.z) || isWater(P.x, P.z) },
    nan: [P.x, P.z, P.y, camera.position.x, camera.position.y].some(v => !isFinite(v)) }; })()`);
const load = async sv => { await reload(sv); await ev(`tutSkip(); true`); await sleep(1500); return st(); };
await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; GS.cash = 90000; TLXV.buy("pickup"); TLXV.buy("pickup"); true`); await sleep(500);
await ev(`save(); true`);
const sound = JSON.parse(await ev(`localStorage.getItem("tracklayer.save.v2")`));
const size = await J(`api_size = (typeof world !== "undefined" && world.size) || null`).catch(() => null);
console.log("  land size probe:", size);
// find a sea point inside the land
const sea = await J(`(() => { for (let r = 300; r < 4000; r += 100) for (let a = 0; a < 6.28; a += 0.4) { const x = Math.cos(a) * r, z = Math.sin(a) * r; if (isSea(x, z)) return { x, z }; } return null; })()`);
console.log("  sea point:", JSON.stringify(sea));
const cases = [
  ["in the sea inside the land", r => { r.x = sea.x; r.z = sea.z; }, true],
  ["on the land's edge 4096", r => { r.x = 4096; r.z = 0; }, false],
  ["just past the edge 4097", r => { r.x = 4097; r.z = 0; }, false],
  ["negative infinity-ish string", r => { r.x = "-Infinity"; r.z = 5; }, false],
  ["uid v-3 and huge seq", r => { r.uid = "v-3"; }, null],
  ["uid numeric string 5 twice", r => { r.uid = "5"; }, null],
];
for (const [name, f, seaBad] of cases) {
  const sv = clone(sound), v = sv.x.sys.vehicles.s;
  if (!v.owned[1]) { ok(false, name + ": no 2nd record"); continue; }
  f(v.owned[1]); if (name.includes("huge")) v.seq = 1e15; if (name.includes("twice")) v.owned[0].uid = "5";
  const s = await load(sv);
  const t = s.owned[1];
  console.log("  " + name + ":", JSON.stringify({ seq: s.seq, owned: s.owned }));
  ok(!s.nan, name + ": no NaN");
  ok(new Set(s.owned.map(r => r.uid)).size === s.owned.length && s.owned.every(r => typeof r.uid === "string" && r.uid), name + ": unique string uids");
  ok(s.owned.every(r => Number.isFinite(r.x) && Number.isFinite(r.z) && Math.abs(r.x) <= 4100 && Math.abs(r.z) <= 4100), name + ": positions finite and in the land");
  if (seaBad !== null && t) ok(!t.sea && !t.water, name + ": truck is not left standing in the sea (sea=" + t.sea + ")");
  ok(Number.isFinite(s.seq) && s.seq < 1e12, name + ": counter sane (" + s.seq + ")");
  await ev(`TLXV.buy("pickup"); true`); await sleep(300);
  const s2 = await st();
  ok(new Set(s2.owned.map(r => r.uid)).size === s2.owned.length, name + ": a new purchase still gets a fresh uid");
}
ok(errors.length === 0, "page errors: " + JSON.stringify(errors.slice(0, 3)));
console.log(fails ? "FAILED " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
