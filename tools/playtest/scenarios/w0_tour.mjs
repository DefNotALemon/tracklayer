// W0 (art & world lane, loop/ART.md): the full-map tour. The same views every time, so a later pass can shoot a
// before and an after of any place and compare them. No asserts: this is a stills tool (pair it with sheet.py and
// imgstats.py). Weather pinned; date 120 days after a new game's start (March: a real day and a real night);
// pixel ratio forced to 1.5 with the frame governor off; the HUD hidden (PART=play keeps it: that set is the
// player's own screen, default camera).
//
//   PART=towns1|towns2|roads|nature|play   which set (each is one run of 3-6 min; default towns1)
//   CONDS=day,dusk,night,storm             which light/weather to shoot (default all four)
//   ONLY=<regex on the place tag>          one place only (e.g. ONLY=mehamn)
//   OUT=<dir> tools/playtest/run.sh tools/playtest/scenarios/w0_tour.mjs <dir>
//
// Stills are named <place>_<view>_<cond>.jpg; views.json in the out dir lists every still's camera and target (world
// x/z) and the draw calls/triangles of the frame, so a defect in ART.md can name where it stands.
//   place views: eye (1.7 m up, walking distance out, looking at the place), air (35 m up), door (1.7 m, 14 m from
//   the nearest lit door; day only). Road views: eye and air along the road at 1/4, 1/2, 3/4 of each route (day; the
//   half point in every condition). Nature: eye to N/E/S/W and air (day; eye N + air otherwise).
import fs from "node:fs";
import { boot, ev, shot, sleep, done, OUT } from "../lib.mjs";

const PART = process.env.PART || "towns1";
const CONDS = (process.env.CONDS || "day,dusk,night,storm").split(",");
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const views = [];

await boot();
if (PART === "play") {                                   // what a new player's own screen shows, before anything is touched
  await sleep(2500); await shot("play_00_newgame_asis");
}
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; camMode = 0; camState.init = false; true");
await ev("QG.on = false; QG.apply(0); renderer.setPixelRatio(1.5); if (window.TLXPOST && TLXPOST.resize) TLXPOST.resize(); true");
await ev(`(() => {
  if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; }
  const W = window.__w0 = { D: Math.floor(GS.hour / 24) + 120, dusk: 17 };
  W.land = (x, z) => Math.abs(x) < HALF - 80 && Math.abs(z) < HALF - 80 && !isSea(x, z) && !isWater(x, z);
  W.put = (x, z, yaw) => { crashCancel && CRASH.on && crashCancel(); FOOT.on = false; P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; if (yaw !== undefined) P.yaw = yaw; P.safe = { x, z, yaw: P.yaw }; CRASH.cool = 1; recenter(x, z, true); camState.init = false; };
  /* where to stand to look at (cx, cz) from d metres: on land, nothing within 3 m, the most of the sight line clear */
  W.stand = (cx, cz, d) => { let best = null, bs = -1; const ty = surf(cx, cz) + 1.5;
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (!W.land(x, z) || obNear(x, z, 3)) continue;
      const ey = surf(x, z) + 1.7; let s = 0;
      for (let t = 0.1; t < 0.95; t += 0.1) if (surf(x + (cx - x) * t, z + (cz - z) * t) < ey + (ty - ey) * t - 0.2) s++;
      s += Math.min(0.9, Math.max(0, ey - ty + 6) / 40);
      if (s > bs) { bs = s; best = { x, z }; } }
    return best || { x: cx + d, z: cz }; };
  W.cam = (x, z, h, lx, lz, lh) => { window.camOv = c => { c.position.set(x, surf(x, z) + h, z); c.lookAt(lx, surf(lx, lz) + lh, lz); }; };
  W.cond = k => { const D = W.D;
    if (k === "storm") { WX.at = () => 1; GS.storm = 1; GS.hour = D * 24 + 12; }
    else { WX.at = () => 0; GS.storm = 0; GS.hour = D * 24 + (k === "day" ? 12 : k === "dusk" ? W.dusk : 23); }
    GS.warmth = 100; updSky(); };   /* a cold rider frosts the visor: the edges of every later still smear */
  /* dusk: the hour the sun is 2 degrees up on the way down */
  WX.at = () => 0; GS.storm = 0;
  GS.hour = W.D * 24 + 12; for (let h = 12; h < 24; h += 0.1) if (sunEl(h) < 2) { W.dusk = +h.toFixed(1); break; }
  GS.hour = W.D * 24 + 12; updSky();
  const css = document.createElement("style"); css.id = "w0css"; css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
  return true; })()`);
if (PART === "play") await ev("document.getElementById('w0css').remove(); true");
// the guide pillars (a 1 km column of light over the place a rider is sent to: `beaconMat`) are the HUD's, not the world's:
// out of the art stills, as the rest of the HUD is (beta 0633 #4 took the depot's for a defect); PART=play keeps them
else await ev("(() => { for (const s of SITES) if (s.beacon && s.beacon.material) s.beacon.material.visible = false; return true; })()");
console.log("w0", PART, "dusk hour", await ev("__w0.dusk"), "glId", await ev("renderer.domElement.id"));
await sleep(1500);

const info = () => J("{ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, fog: +scene.fog.density.toFixed(5), sunEl: +sunEl(GS.hour % 24).toFixed(1) }");
const snap = async (name, cam, look) => { await ev(`__w0.cam(${cam.x}, ${cam.z}, ${cam.h}, ${look.x}, ${look.z}, ${look.h}); true`); await sleep(650); await shot(name); views.push({ name, cam, look, ...(await info()) }); };
// one place: put the sled there once, then every condition, then every view
const place = async (tag, sledAt, list) => {
  if (ONLY && !ONLY.test(tag)) return;
  await ev(`__w0.put(${sledAt.x}, ${sledAt.z}, ${sledAt.yaw ?? 0}); true`); await sleep(2600);
  for (const c of CONDS) {
    await ev(`__w0.cond("${c}"); true`); await sleep(1700);
    for (const v of list) if (c === "day" || !v.dayOnly) await snap(`${tag}_${v.n}_${c}`, v.cam, v.look);
  }
};

if (PART === "towns1" || PART === "towns2") {
  const all = await J(`SITES.filter(s => s.x !== undefined).map(s => ({ id: s.id, x: s.x, z: s.z, clear: s.clear || 40, type: s.type, kind: s.kind || "" }))
    .concat(STATIONS.filter(s => s.x !== undefined).map(s => ({ id: s.id, x: s.x, z: s.z, clear: 40, type: "station", kind: "" })))`);
  const first = ["depot", "garage", "dyfjord", "mehamn", "gamvik", "skjanes", "lebesby"];
  const homes = ["strandbu", "fjellstua", "neset"];                         // three of the eight homes: shore, hill, far out
  const pick = all.filter(s => PART === "towns1" ? first.includes(s.id) : !first.includes(s.id) && (s.kind !== "home" || homes.includes(s.id)));
  let n = PART === "towns1" ? 0 : 20;
  for (const s of pick) {
    const d = Math.max(28, Math.min(70, s.clear * 0.7)), tag = String(++n).padStart(2, "0") + "_" + s.id;
    const g = await J(`(() => { const e = __w0.stand(${s.x}, ${s.z}, ${d}), a = __w0.stand(${s.x}, ${s.z}, ${Math.max(60, Math.min(150, s.clear * 1.15))});
      let dr = null, bd = 1e9; for (const q of KIT.doors) { const D = Math.hypot(q.x - ${s.x}, q.z - ${s.z}); if (D < bd) { bd = D; dr = q; } }
      const ds = dr && bd < ${s.clear + 40} ? Object.assign(__w0.stand(dr.x, dr.z, 14), { lx: dr.x, lz: dr.z }) : null;
      const L = Math.hypot(e.x - ${s.x}, e.z - ${s.z}) || 1, bx = e.x + (e.x - ${s.x}) / L * 9, bz = e.z + (e.z - ${s.z}) / L * 9;
      return { e, a, ds, sled: __w0.land(bx, bz) ? { x: bx, z: bz } : e }; })()`);
    const list = [{ n: "eye", cam: { x: g.e.x, z: g.e.z, h: 1.7 }, look: { x: s.x, z: s.z, h: 2 } }, { n: "air", cam: { x: g.a.x, z: g.a.z, h: 35 }, look: { x: s.x, z: s.z, h: 1 } }];
    if (g.ds) list.push({ n: "door", dayOnly: true, cam: { x: g.ds.x, z: g.ds.z, h: 1.7 }, look: { x: g.ds.lx, z: g.ds.lz, h: 1.6 } });
    await place(tag, g.sled, list);
  }
}

if (PART === "roads") {
  const rts = await J(`TLXR.routes.map(r => ({ id: r.id, n: r.pts.length, len: Math.round(r.len || 0), closed: r.closed }))`);
  console.log("routes", JSON.stringify(rts));
  let n = 40;
  for (const r of rts) for (const [fi, f] of [[1, 0.25], [2, 0.5], [3, 0.75]]) {
    const tag = String(++n).padStart(2, "0") + "_rd_" + r.id + "_" + fi;
    const g = await J(`(() => { const r = TLXR.routes.find(q => q.id === "${r.id}"), p = r.pts, i = Math.floor(p.length * ${f});
      const at = d => { let k = i, acc = 0; const s = d < 0 ? -1 : 1; while (k + s >= 0 && k + s < p.length && acc < Math.abs(d)) { acc += Math.hypot(p[k + s][0] - p[k][0], p[k + s][1] - p[k][1]); k += s; } return { x: p[k][0], z: p[k][1] }; };
      const c = at(0), f = at(60), b = at(-14), bb = at(-45), f2 = at(25);
      return { c, f, b, bb, f2, yaw: Math.atan2(f.x - c.x, f.z - c.z) }; })()`);
    await place(tag, { x: g.b.x, z: g.b.z, yaw: g.yaw }, [
      { n: "eye", dayOnly: fi !== 2, cam: { x: g.c.x, z: g.c.z, h: 1.7 }, look: { x: g.f.x, z: g.f.z, h: 1.2 } },
      { n: "air", dayOnly: fi !== 2, cam: { x: g.bb.x, z: g.bb.z, h: 30 }, look: { x: g.f2.x, z: g.f2.z, h: 0 } }]);
  }
}

if (PART === "nature") {
  const spots = await J(`(() => { const out = [], roadPts = []; for (const r of TLXR.routes) for (let i = 0; i < r.pts.length; i += 8) roadPts.push(r.pts[i]);
    const fnear = (x, z) => SITES.every(s => s.x === undefined || Math.hypot(s.x - x, s.z - z) > 450) && roadPts.every(p => Math.abs(p[0] - x) + Math.abs(p[1] - z) > 200);
    let top = null, th = -1e9, forest = null, fs = -1, birch = null, shore = null, lake = null, valley = null, vh = 1e9;
    for (let x = -HALF + 300; x < HALF - 300; x += 48) for (let z = -HALF + 300; z < HALF - 300; z += 48) {
      if (isSea(x, z)) continue; if (isWater(x, z) && bioAt(x, z) !== 1) continue;
      const h = groundAt(x, z), b = bioAt(x, z);
      if (h > th && fnear(x, z)) { th = h; top = { x, z }; }
      if (b !== 0 && fnear(x, z)) { let c = 0; for (const [u, v] of [[30, 0], [-30, 0], [0, 30], [0, -30], [60, 60], [-60, -60]]) if (bioAt(x + u, z + v) === b) c++; if (b === 2 && c > fs && !obNear(x, z, 2.5)) { fs = c; forest = { x, z }; } if (b === 1 && c >= 6 && !birch) birch = { x, z }; }
      if (!shore && Math.abs(x) < HALF - 700 && Math.abs(z) < HALF - 700 && fnear(x, z) && slopeAt(x, z, 8) < 0.25 && [[40, 0], [-40, 0], [0, 40], [0, -40]].some(([u, v]) => isSea(x + u, z + v)) && !obNear(x, z, 3)) shore = { x, z };
      if (b === 0 && h < vh && h > 40 && fnear(x, z) && slopeAt(x, z, 20) < 0.05) { vh = h; valley = { x, z }; }
    }
    const jq = (() => { for (let r = 10; r < 140; r += 6) for (let a = 0; a < 6.28; a += 0.2) { const x = depot.x + Math.cos(a) * r, z = depot.z + Math.sin(a) * r; if (__w0.land(x, z) && !obNear(x, z, 3) && isSea(x + Math.cos(a) * 14, z + Math.sin(a) * 14)) return { x, z }; } return null; })();
    for (const [n, p] of [["felltop", top], ["forest", forest], ["lakeice", birch], ["shore", shore], ["openfell", valley], ["quayedge", jq]]) if (p) out.push({ n, x: Math.round(p.x), z: Math.round(p.z), h: Math.round(groundAt(p.x, p.z)), bio: bioAt(p.x, p.z) });
    return out; })()`);
  console.log("spots", JSON.stringify(spots));
  let n = 60;
  for (const s of spots) {
    const tag = String(++n).padStart(2, "0") + "_" + s.n, list = [];
    for (const [d, dx, dz] of [["n", 0, -1], ["e", 1, 0], ["s", 0, 1], ["w", -1, 0]]) list.push({ n: "eye" + d, dayOnly: d !== "n", cam: { x: s.x, z: s.z, h: 1.7 }, look: { x: s.x + dx * 60, z: s.z + dz * 60, h: 1.7 } });
    list.push({ n: "air", cam: { x: s.x + 50, z: s.z + 50, h: 38 }, look: { x: s.x, z: s.z, h: 0 } });
    const sl = await J(`(() => { for (const [u, v] of [[0, 9], [9, 0], [-9, 0], [0, -9]]) if (__w0.land(${s.x} + u, ${s.z} + v)) return { x: ${s.x} + u, z: ${s.z} + v }; return { x: ${s.x}, z: ${s.z} }; })()`);
    await place(tag, sl, list);
  }
}

if (PART === "play") {
  // the default chase camera and first person, HUD on, at the places a first session sees: the quay, a town street,
  // the road out, open fell. Then the low preset's picture is not shot here (a reload): see ART.md.
  const stops = await J(`(() => { const o = []; const st = YARDS.filter(Y => Y.x2 !== undefined && Math.hypot(Y.x - depot.x, Y.z - depot.z) < TOWN_R && Math.hypot(Y.x - depot.x, Y.z - depot.z) > 35 && Y.r > 2.2 && Y.r < 5).sort((a, b) => Math.hypot(b.x2 - b.x, b.z2 - b.z) - Math.hypot(a.x2 - a.x, a.z2 - a.z))[0];
    o.push({ n: "quay", x: depot.x + 6, z: depot.z + 6, yaw: P.yaw });
    if (st) o.push({ n: "street", x: st.x, z: st.z, yaw: Math.atan2(st.x2 - st.x, st.z2 - st.z) });
    const r = TLXR.routes[0], i = Math.floor(r.pts.length * 0.3), p = r.pts[i], q = r.pts[i + 3]; o.push({ n: "road", x: p[0], z: p[1], yaw: Math.atan2(q[0] - p[0], q[1] - p[1]) });
    return o; })()`).catch(e => { console.log("stops fallback", String(e).slice(0, 200)); return [{ n: "quay", x: -1294, z: -379, yaw: 0 }]; });
  let n = 80;
  for (const s of stops) {
    const tag = String(++n).padStart(2, "0") + "_play_" + s.n;
    if (ONLY && !ONLY.test(tag)) continue;
    await ev(`window.camOv = null; __w0.put(${s.x}, ${s.z}, ${s.yaw}); true`); await sleep(2600);
    for (const c of CONDS) {
      await ev(`__w0.cond("${c}"); camMode = 0; camState.init = false; true`); await sleep(2200);
      await shot(`${tag}_chase_${c}`); views.push({ name: `${tag}_chase_${c}`, cam: { x: s.x, z: s.z, h: 0 }, look: { x: s.x, z: s.z, h: 0 }, ...(await info()) });
      if (c === "day" || c === "night") { await ev("camMode = 1; camState.init = false; true"); await sleep(1500); await shot(`${tag}_fp_${c}`); await ev("camMode = 0; camState.init = false; true"); }
    }
  }
  // interiors (day): the first cabin, a tlx room, the last beacon
  const nb = await ev("INT.beacons.length");
  for (const [k, i] of [...new Set([0, Math.floor(nb / 2), nb - 1])].entries()) {
    await ev(`(() => { __w0.cond("day"); const b = INT.beacons[${i}]; P.x = b.x + 8; P.z = b.z + 8; recenter(P.x, P.z, true); FOOT.on = true; FOOT.x = b.x + Math.sin(b.ry); FOOT.z = b.z + Math.cos(b.ry); FOOT.y = surf(FOOT.x, FOOT.z); intEnter(b); return true; })()`);
    await sleep(3800); await shot(`9${k}_interior_${i}_day`);
    console.log("interior", i, await ev(`JSON.stringify({ on: INT.on, name: (INT.cab && (INT.cab.name || INT.cab.id)) || "" })`));
    await ev("INT.on && intGoOut(); FOOT.on = false; true"); await sleep(900);
  }
}

await ev("window.camOv = null; true");
fs.writeFileSync(`${OUT}/views_${PART}.json`, JSON.stringify(views, null, 1));
console.log("w0 stills", views.length);
await done();
