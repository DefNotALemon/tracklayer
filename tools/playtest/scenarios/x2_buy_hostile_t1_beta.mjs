// Beta break test for 2.1 (first truck, garage Trucks tab): buying short of cash, double click, then hostile saved records
// (NaN position, duplicate uid, string fuel, unknown model id). Run: tools/playtest/run.sh <this> [outdir]
import { boot, ev, sleep, done, reload, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const st = () => J(`({ n: TLX.state("vehicles").owned.length, cash: GS.cash, cur: TLX.state("vehicles").cur, owned: TLX.state("vehicles").owned.map(r => ({ uid: r.uid, id: r.id, fuel: r.fuel, x: r.x, z: r.z })), nan: [P.x, P.z, P.y, camera.position.x, camera.position.y].some(v => !isFinite(v)), rows: [...document.querySelectorAll("#garageBody .row")].length })`);
const planted = () => ev(`localStorage.getItem("tracklayer.save.v2")`).then(s => JSON.parse(s));
await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; GS.cash = 500; garageTab = "trucks"; openGarage(); true`); await sleep(500);
let s = await st(); console.log("  rows", s.rows);
await ev(`document.querySelector("#garageBody .row").click(); true`); await sleep(400);
s = await st();
ok(s.n === 0 && s.cash === 500, "short of cash: nothing bought, cash untouched (n " + s.n + " cash " + s.cash + ")");
await ev(`closeGarage(); GS.cash = 20000; openGarage(); true`); await sleep(400);
await ev(`for (let i = 0; i < 3; i++) document.querySelector("#garageBody .row").click(); true`); await sleep(600);
s = await st();
console.log("  three fresh-node clicks bought", s.n, "cash", s.cash);
ok(s.n >= 1 && s.cash === 20000 - 4200 * s.n, "each click charged exactly one price (n " + s.n + ")");

await ev(`closeGarage(); true`);
// hostile save
await ev(`save(); true`); let sv = await planted();
console.log("  save x:", JSON.stringify(sv.x ? Object.keys(sv.x) : null), JSON.stringify(sv.x && sv.x.sys ? Object.keys(sv.x.sys) : null));
const r0 = sv.x.sys.vehicles.s.owned[0];
ok(!!r0, "truck is in the save");
if (r0) {
  const a = { ...r0, uid: "v1", x: null, z: "abc", fuel: "lots" };
  const b = { ...r0, uid: "v1", x: 1e12, z: -1e12, fuel: -50 };
  const c = { ...r0, uid: "v7", id: "nosuchtruck", x: 10, z: 10, fuel: 20 };
  sv.x.sys.vehicles.s.owned = [a, b, c]; sv.x.sys.vehicles.s.cur = null;
  await reload(sv); await ev(`tutSkip(); true`); await sleep(1500);
  s = await st(); console.log("  hostile load:", JSON.stringify(s.owned), "cur", s.cur);
  ok(!s.nan, "hostile save: no NaN in player/camera");
  ok(s.owned.every(r => Number.isFinite(+r.x) && Number.isFinite(+r.z) && Math.abs(r.x) < 1e6 && Math.abs(r.z) < 1e6), "hostile save: every parked truck has a sane position");
  ok(s.owned.every(r => typeof r.fuel === "number" && r.fuel >= 0), "hostile save: fuel numeric and >= 0");
  ok(new Set(s.owned.map(r => r.uid)).size === s.owned.length, "hostile save: uids unique");
  ok(s.owned.every(r => r.id !== "nosuchtruck"), "hostile save: unknown model dropped");
  await ev(`GS.cash = 20000; garageTab = "trucks"; openGarage(); true`); await sleep(500);
  await ev(`document.querySelector("#garageBody .row").click(); true`); await sleep(600);
  s = await st(); console.log("  after buy:", JSON.stringify(s.owned.map(r => r.uid + ":" + r.x + "," + r.z)));
ok(new Set(s.owned.map(r => r.uid)).size === s.owned.length, "buying after hostile load: uids still unique");
}
ok(errors.length === 0, "page errors: " + JSON.stringify(errors.slice(0, 3)));
await done(fails ? 1 : 0);
