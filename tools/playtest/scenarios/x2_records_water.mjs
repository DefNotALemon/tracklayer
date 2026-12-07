// Beta fix 0556 #1 / #2 (milestone 2, tlx-vehicles.js `soundRecords`): a truck or a free sled trailer saved in the water.
// A truck saved in deep sea goes back to its last sound ground (the record's `safe`) when that is dry land, else to the
// garage forecourt; the land's very edge counts as off the land; a truck in the shallows of a shore, or on dry land, is
// left exactly where it was; a hitched trailer follows its truck; a boat stays afloat; a junk counter is dropped.
// Run: tools/playtest/run.sh <this>
import { boot, ev, sleep, done, reload, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clone = o => JSON.parse(JSON.stringify(o));
const st = () => J(`(() => { const s = TLX.state("vehicles"), g = SITES[1], w = (x, z) => ({ yard: yardAt(x, z), water: isWater(x, z), deep: isWater(x, z) ? wlvAt(x, z) - groundAt(x, z) : 0, dg: Math.hypot(x - g.x, z - g.z) });
  return { seq: s.seq, cur: s.cur === undefined ? null : s.cur,
    owned: s.owned.map(r => Object.assign({ uid: r.uid, id: r.id, x: r.x, z: r.z, yaw: r.yaw, safe: r.safe || null }, w(r.x, r.z))),
    haul: s.haul ? Object.assign({ on: s.haul.on, x: s.haul.x, z: s.haul.z }, w(s.haul.x, s.haul.z)) : null,
    p: Object.assign({ x: P.x, z: P.z }, w(P.x, P.z)),
    nan: [P.x, P.z, P.y, P.yaw, camera.position.x, camera.position.y, camera.position.z].some(v => !isFinite(v)) }; })()`);
const load = async sv => { await ev(`SLOT.lock = true; true`).catch(() => 0); await reload(sv); await ev(`tutSkip(); true`); await sleep(1500); return st(); };
const uniq = s => new Set(s.owned.map(r => r.uid)).size === s.owned.length && s.owned.every(r => typeof r.uid === "string" && r.uid);
const apart = s => { let m = 1e9; const a = s.owned.concat(s.haul ? [s.haul] : []); for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) m = Math.min(m, Math.hypot(a[i].x - a[j].x, a[i].z - a[j].z)); return m; };

await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); FOOT.on = false; GS.cash = 90000; TLXV.buy("pickup"); TLXV.buy("pickup"); true`); await sleep(500);
await ev(`(() => { const r = TLX.state("vehicles").owned[1]; r.x = 1500.25; r.z = -900.5; r.yaw = 1.25; })(); save(); true`);
const sound = JSON.parse(await ev(`localStorage.getItem("tracklayer.save.v2")`));
const R0 = clone(sound.x.sys.vehicles.s.owned[0]);
// the spots: deep sea well inside the land, the shallows of a shore (water, bed under 0.25 m down), dry open ground
const spots = await J(`(() => { let deep = null, shal = null, dry = null;
  for (let r = 300; r < 3900 && !(deep && shal && dry); r += 20) for (let a = 0; a < 6.28; a += 0.05) { const x = Math.cos(a) * r, z = Math.sin(a) * r, wl = wlvAt(x, z);
    if (wl !== null) { const d = wl - groundAt(x, z); if (!deep && d > 2) deep = { x, z, d }; if (!shal && d >= 0 && d < 0.25) shal = { x, z, d }; }
    else if (!dry && r > 600 && !obNear(x, z, 12) && slopeAt(x, z, 8) < 0.08 && !isWater(x + 14, z) && !isWater(x - 14, z) && !isWater(x, z + 14) && !isWater(x, z - 14)) dry = { x, z }; }
  return { deep, shal, dry, size: WORLD }; })()`);
console.log("  spots:", JSON.stringify(spots));
ok(!!spots.deep && !!spots.dry, "setup: a deep-sea spot and a dry spot found inside the land");
const lim = spots.size / 2;
const show = s => JSON.stringify(s.owned.map(r => [r.uid, r.id, Math.round(r.x), Math.round(r.z), +r.dg.toFixed(1), r.water, +r.deep.toFixed(2)]));

// ---- 1. deep sea, no safe spot: the forecourt. The other truck, on dry land, exactly as saved.
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s; v.cur = null;
  Object.assign(v.owned[1], { x: spots.deep.x, z: spots.deep.z, yaw: 0.7 }); delete v.owned[1].safe;
  const o0 = clone(v.owned[0]);
  const s = await load(sv); console.log("  1:", show(s));
  ok(!s.owned[1].water && s.owned[1].dg < 45 && s.owned[1].yard >= 0.5, "1 a truck saved in " + spots.deep.d.toFixed(1) + " m of sea stands on the garage forecourt (" + s.owned[1].dg.toFixed(1) + " m from the garage)");
  ok(s.owned[0].x === o0.x && s.owned[0].z === o0.z && s.owned[0].yaw === o0.yaw, "1 the truck on dry land is exactly where it was saved");
  ok(apart(s) >= 6.9 && uniq(s) && !s.nan, "1 not on top of the other (" + apart(s).toFixed(1) + " m), a name each, no NaN");
  const pose = await J(`(() => { const p = TLXV.pose(${JSON.stringify(s.owned[1].uid)}); return p ? { x: p.x, z: p.z } : null; })()`);
  ok(!!pose && Math.hypot(pose.x - s.owned[1].x, pose.z - s.owned[1].z) < 1, "1 the truck drawn is at its record's new place");
  // and it holds: save, load again, nobody moves
  await ev(`save(); true`); const again = JSON.parse(await ev(`localStorage.getItem("tracklayer.save.v2")`));
  const s3 = await load(again);
  ok(s3.owned.every((r, i) => r.uid === s.owned[i].uid && Math.abs(r.x - s.owned[i].x) < 1e-6 && Math.abs(r.z - s.owned[i].z) < 1e-6), "1 saved and loaded again: nobody moves");
}

// ---- 2. deep sea with a sound `safe`: back to that ground, not the forecourt. A `safe` that is itself water, or off the land, is not used.
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s; v.cur = null;
  Object.assign(v.owned[1], { x: spots.deep.x, z: spots.deep.z, safe: { x: spots.dry.x, z: spots.dry.z, yaw: 2.1 } });
  let s = await load(sv); console.log("  2a:", show(s));
  ok(Math.abs(s.owned[1].x - spots.dry.x) < 1e-6 && Math.abs(s.owned[1].z - spots.dry.z) < 1e-6 && Math.abs(s.owned[1].yaw - 2.1) < 1e-6 && !s.owned[1].water, "2a with a last sound spot on dry land the truck stands there, facing as it did");
  for (const [name, sf] of [["in the sea", { x: spots.deep.x, z: spots.deep.z, yaw: 0 }], ["off the land", { x: 9000, z: 0, yaw: 0 }], ["no numbers", { x: "a", z: null }], ["a string", "there"]]) {
    const sv2 = clone(sound), v2 = sv2.x.sys.vehicles.s; v2.cur = null;
    Object.assign(v2.owned[1], { x: spots.deep.x, z: spots.deep.z, safe: sf });
    s = await load(sv2);
    ok(!s.owned[1].water && s.owned[1].dg < 45 && !s.nan, "2b a last spot that is " + name + " is not used: the forecourt (" + s.owned[1].dg.toFixed(1) + " m)");
  }
  // the safe spot is taken by the other truck: the forecourt
  const sv3 = clone(sound), v3 = sv3.x.sys.vehicles.s; v3.cur = null;
  Object.assign(v3.owned[0], { x: spots.dry.x + 2, z: spots.dry.z });
  Object.assign(v3.owned[1], { x: spots.deep.x, z: spots.deep.z, safe: { x: spots.dry.x, z: spots.dry.z, yaw: 0 } });
  s = await load(sv3);
  ok(apart(s) >= 6.9 && !s.owned[1].water && s.owned[1].dg < 45, "2c a last spot with another truck standing on it is not used (nearest pair " + apart(s).toFixed(1) + " m)");
}

// ---- 3. you were at the wheel of the one in the sea
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s;
  Object.assign(v.owned[1], { x: spots.deep.x, z: spots.deep.z }); delete v.owned[1].safe; v.cur = v.owned[1].uid;
  v.sled = { x: R0.x + 9, z: R0.z, yaw: 0, y: 0, fuel: 20, load: [] };
  const s = await load(sv); console.log("  3:", show(s), "cur", s.cur, "P", Math.round(s.p.x), Math.round(s.p.z));
  ok(s.cur === v.owned[1].uid, "3 you are still in that truck (" + s.cur + ")");
  const me = s.owned.find(r => r.uid === s.cur) || s.owned[1];
  ok(!s.nan && !me.water && me.dg < 45, "3 the truck you were in is on the forecourt, not in the sea");
  ok(Math.hypot(s.p.x - me.x, s.p.z - me.z) < 3 && !s.p.water, "3 and you sit in it there (P " + Math.round(s.p.x) + ", " + Math.round(s.p.z) + ")");
}

// ---- 4. the edge and the shallows
{
  for (const [name, x, z] of [["x = +edge", lim, 0], ["z = -edge", 10, -lim], ["x = -edge", -lim, 5]]) {
    const sv = clone(sound), v = sv.x.sys.vehicles.s; v.cur = null; Object.assign(v.owned[1], { x, z });
    const s = await load(sv);
    ok(!s.owned[1].water && s.owned[1].dg < 45, "4 a truck saved at " + name + " (" + lim + ") goes to the forecourt");
  }
  if (spots.shal) {
    const sv = clone(sound), v = sv.x.sys.vehicles.s; v.cur = null; Object.assign(v.owned[1], { x: spots.shal.x, z: spots.shal.z, yaw: 0.4 });
    const s = await load(sv);
    ok(s.owned[1].x === spots.shal.x && s.owned[1].z === spots.shal.z && s.owned[1].yaw === 0.4, "4 a truck in " + (spots.shal.d * 100).toFixed(0) + " cm of water at a shore is left where it was");
  } else console.log("  4: no shallow spot found (skipped)");
}

// ---- 5. the sled trailer: free in the sea -> by the garage; hitched to a truck -> left to its truck
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s; v.cur = null; v.owned = [clone(R0)];
  v.haul = { on: null, x: spots.deep.x, z: spots.deep.z, yaw: 0, ramp: 0, cond: 100, strap: null };
  let s = await load(sv); console.log("  5a haul:", JSON.stringify(s.haul && [s.haul.on, Math.round(s.haul.x), Math.round(s.haul.z), +s.haul.dg.toFixed(1), s.haul.water]));
  ok(!!s.haul && !s.haul.water && s.haul.dg < 45, "5a a free sled trailer saved in the sea stands by the garage (" + (s.haul ? s.haul.dg.toFixed(1) : "none") + " m)");
  ok(apart(s) >= 6.9 && s.owned[0].x === R0.x && s.owned[0].z === R0.z, "5a clear of the truck, which has not moved");
  const sv2 = clone(sound), v2 = sv2.x.sys.vehicles.s; v2.cur = null; v2.owned = [clone(R0)];
  v2.haul = { on: null, x: spots.dry.x, z: spots.dry.z, yaw: 0.3, ramp: 0, cond: 100, strap: null };
  s = await load(sv2);
  ok(!!s.haul && s.haul.x === spots.dry.x && s.haul.z === spots.dry.z, "5b a free sled trailer on dry land is exactly where it was saved");
}

// ---- 6. a boat in deep water is left alone; a junk counter
{
  const sv = clone(sound), v = sv.x.sys.vehicles.s; v.cur = null;
  v.owned = [clone(R0), { uid: "v8", id: "skiff", x: spots.deep.x, z: spots.deep.z, yaw: 0.2, fuel: 10, cond: 100, load: [] }]; v.seq = 1e15;
  const s = await load(sv);
  const b = s.owned.find(r => r.id === "skiff");
  ok(!!b && b.x === spots.deep.x && b.z === spots.deep.z, "6 a boat saved on deep water stays on it");
  ok(s.seq === 8, "6 a counter of 1e15 is dropped for the highest number in use (" + s.seq + ")");
  await ev(`GS.cash = 90000; TLXV.buy("pickup"); true`); await sleep(300);
  const s2 = await st();
  ok(uniq(s2) && s2.owned.some(r => r.uid === "v9"), "6 the next truck bought is v9 (" + s2.owned.map(r => r.uid).join(" ") + ")");
  for (const [q, want] of [[-4, 8], ["12", 8], [2.5, 8], [999999999, 999999999]]) {
    const sv2 = clone(sv); sv2.x.sys.vehicles.s.seq = q; const s4 = await load(sv2);
    ok(s4.seq === want, "6 a saved counter of " + JSON.stringify(q) + " loads as " + want + " (" + s4.seq + ")");
  }
}

ok(errors.length === 0, "page errors: " + JSON.stringify(errors.slice(0, 3)));
console.log(fails ? "FAILED " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
