// Beta (2.1, tester 1): a boat saved with a damaged position WHILE you are at her tiller (0516 gap #4).
// Run: tools/playtest/run.sh <this>
import { boot, ev, sleep, done, reload, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clone = o => JSON.parse(JSON.stringify(o));
const st = () => J(`(() => { const s = TLX.state("vehicles");
  return { cur: s.cur === undefined ? null : s.cur, foot: FOOT.on, kind: VEH.cur ? VEH.cur.id || VEH.cur.kind || String(VEH.cur) : null,
    owned: s.owned.map(r => ({ uid: r.uid, id: r.id, x: r.x, z: r.z, fuel: r.fuel, cond: r.cond, sea: isFinite(r.x) && isFinite(r.z) && (isSea(r.x, r.z) || isWater(r.x, r.z)) })),
    p: { x: P.x, z: P.z, y: P.y, sea: isSea(P.x, P.z) || isWater(P.x, P.z) },
    nan: [P.x, P.z, P.y, P.yaw, camera.position.x, camera.position.y, camera.position.z].some(v => !isFinite(v)) }; })()`);
const load = async sv => { await reload(sv); await ev(`tutSkip(); true`); await sleep(1800); return st(); };
await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; GS.cash = 40000; TLXV.buy("skiff"); true`); await sleep(600);
let s = await st();
const b0 = s.owned.find(r => r.id === "skiff");
ok(!!b0, "skiff bought (" + JSON.stringify(b0) + ")");
// board her
await ev(`(() => { const r = TLX.state("vehicles").owned.find(r => r.id === "skiff"); TLXV.swapTo(r.uid); if (TLXV.board) TLXV.board(r.uid); return true; })()`).catch(() => {});
await sleep(800); s = await st();
console.log("  boarded:", JSON.stringify({ cur: s.cur, foot: s.foot, kind: s.kind, p: s.p }));
await ev(`save(); true`);
const sound = JSON.parse(await ev(`localStorage.getItem("tracklayer.save.v2")`));
const bad = [
  ["x null, z text", { x: null, z: "abc" }], ["x 1e12", { x: 1e12, z: -1e12 }], ["text x/z", { x: "10", z: "20" }],
  ["NaN-ish object", { x: {}, z: [] }], ["fuel/cond text", { fuel: "lots", cond: null }], ["negative fuel", { fuel: -5, cond: 1e9 }],
];
for (const [name, patch] of bad) {
  const sv = clone(sound), v = sv.x.sys.vehicles.s;
  const r = v.owned.find(r => r.id === "skiff"); if (!r) { ok(false, name + ": skiff not in saved records"); continue; }
  Object.assign(r, patch); v.cur = r.uid;
  s = await load(sv);
  const b = s.owned.find(r => r.id === "skiff");
  console.log("  " + name + ":", JSON.stringify({ cur: s.cur, foot: s.foot, kind: s.kind, boat: b, p: s.p }));
  ok(!s.nan, name + ": no NaN in player or camera");
  ok(!!b, name + ": boat kept");
  ok(!!b && Math.abs(b.x) < 4096 && Math.abs(b.z) < 4096 && b.sea, name + ": boat on water inside the land");
  ok(!!b && typeof b.fuel === "number" && isFinite(b.fuel) && b.fuel >= 0 && (typeof b.cond === "number" && b.cond >= 0 && b.cond <= 100), name + ": fuel and condition are sane numbers (" + (b && b.fuel) + ", " + (b && b.cond) + ")");
  ok(Math.abs(s.p.x) < 4096 && Math.abs(s.p.z) < 4096 && (s.cur !== b.uid || s.p.sea), name + ": player is inside the land" + (s.cur === b.uid ? " and on the water at her tiller" : ""));
  await sleep(400);
  const n = await J(`[P.x, P.z, P.y].every(isFinite)`); ok(n, name + ": still finite after a moment");
}
ok(errors.length === 0, "page errors: " + JSON.stringify(errors.slice(0, 3)));
console.log(fails ? "FAILED " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
