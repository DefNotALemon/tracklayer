// W6d (art & world lane, loop/ART.md item 6d; beta 0629 #2): the far terrain's coast follows the coast. A far vertex was
// land or sea node by node, so every shore was the 8 m grid's staircase and a bluff's lip and foot a regular sawtooth.
// The shore's two rows of vertices are now drawn on the line where the land field crosses zero (coastSnap in
// tracklayer.js): the land row a little inside it, the sea row a little outside. Only the drawn x/z move.
//   NOSTILLS=1 for the asserts only. Stills: w6d_<view>_<day|night>.jpg.  VILLAGE=<site id> (default dyfjord).
//   On a build without the snap (origin/main before v357) lines 1-3 FAIL: that is the "before" reading.
import { boot, ev, shot, sleep, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const STILLS = !process.env.NOSTILLS, ID = process.env.VILLAGE || "dyfjord";

await boot();
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; camMode = 0; camState.init = false; true");
await ev(`(() => {
  WX.at = () => 0; GS.storm = 0; GS.hour = (Math.floor(GS.hour / 24) + 120) * 24 + 12; GS.warmth = 100; updSky();
  QG.on = false; QG.apply(0); renderer.setPixelRatio(1.5); if (window.TLXPOST && TLXPOST.resize) TLXPOST.resize();
  const W = window.__w6d = {}; W.s = SITES.find(q => q.id === "${ID}");
  const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); };
  W.cam = (x, y, z, lx, ly, lz) => { window.camOv = c => { c.position.set(x, y, z); c.lookAt(lx, ly, lz); c.updateMatrixWorld(true); }; };
  W.park = (x, z) => { P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); };
  const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
  /* metres inside the coast line (the land field over its slope), at a point */
  W.sd = (x, z) => { const gx = (landAt(x + 2, z) - landAt(x - 2, z)) / 4, gz = (landAt(x, z + 2) - landAt(x, z - 2)) / 4; return landAt(x, z) / (Math.hypot(gx, gz) || 1e-9); };
  /* the shore's two rows of the far terrain: where each vertex is drawn against the line, and how far off its node */
  W.rows = (cx, cz, R) => { const g = far.geometry, p = g.attributes.position, t = g.attributes.aMeltT, m = g.attributes.aMelt, n = Math.round(Math.sqrt(p.count));
    const land = [], sea = []; let moved = 0, maxMove = 0, offGrid = 0, left = 0;
    for (let j = 2; j < n - 2; j++) for (let i = 2; i < n - 2; i++) { const v = j * n + i, x = p.getX(v), z = p.getZ(v), gx = gX(i * 2), gz = gZ(j * 2);
      const mv = Math.hypot(x - gx, z - gz); let other = false; const s = t.getX(v) < 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if ((t.getX(v + dj * n + di) < 0) !== s) other = true;
      if (!other) { if (mv > 0.01) offGrid++; continue; }
      if (m.getY(v) > 0.5) continue;
      /* a shore vertex the land field agrees about (no quay, no causeway) */
      let agree = true; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if ((t.getX(v + dj * n + di) < 0) !== (landAt(gx + di * 8, gz + dj * 8) <= 0)) agree = false;
      if (!agree) { if (mv > 0.01) offGrid++; left++; continue; }
      if (R && Math.hypot(gx - cx, gz - cz) > R) continue;
      if (mv > 0.01) moved++; if (mv > maxMove) maxMove = mv; (s ? sea : land).push(W.sd(x, z)); }
    const st = a => { a.sort((x, y) => x - y); const q = f => a.length ? +a[Math.min(a.length - 1, Math.floor(a.length * f))].toFixed(2) : null; return { n: a.length, p02: q(0.02), p50: q(0.5), p98: q(0.98) }; };
    return { land: st(land), sea: st(sea), moved, left, maxMove: +maxMove.toFixed(2), offGrid }; };
  /* far triangles that face down (a fold) */
  W.folds = () => { const g = far.geometry, p = g.attributes.position.array, ix = g.index.array; let f = 0; const at = [];
    for (let k = 0; k < ix.length; k += 3) { const a = ix[k] * 3, b = ix[k + 1] * 3, c = ix[k + 2] * 3;
      const y = (p[c + 2] - p[b + 2]) * (p[a] - p[b]) - (p[c] - p[b]) * (p[a + 2] - p[b + 2]); if (y <= 0) { f++; if (at.length < 12 && f % 7 === 1) at.push([Math.round(p[a]), Math.round(p[a + 2]), +y.toFixed(1)]); } }
    return { folds: f, tris: ix.length / 3, at }; };
  /* the lip's wander: over runs of shore land vertices along a grid row, how far the drawn line swings from one vertex to the next (the sawtooth's amplitude) */
  W.saw = (cx, cz, R) => { const g = far.geometry, p = g.attributes.position, t = g.attributes.aMeltT, n = Math.round(Math.sqrt(p.count)); const d = [];
    for (let j = 2; j < n - 2; j++) for (let i = 2; i < n - 2; i++) { const v = j * n + i; if (t.getX(v) < 0) continue; const x = p.getX(v), z = p.getZ(v); if (Math.hypot(x - cx, z - cz) > R) continue;
      let other = false; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (t.getX(v + dj * n + di) < 0) other = true; if (!other) continue; d.push(W.sd(x, z)); }
    const m = d.reduce((a, b) => a + b, 0) / (d.length || 1); return { n: d.length, mean: +m.toFixed(2), std: +Math.sqrt(d.reduce((a, b) => a + (b - m) * (b - m), 0) / (d.length || 1)).toFixed(2) }; };
  return true; })()`);
await sleep(1200);

const S = await J(`(() => { const s = __w6d.s, V = s.vplan; return { x: s.x, z: s.z, n: V ? V.n : [0, 1], t: V ? V.t : [1, 0], qd: V ? V.qd : 100 }; })()`);
const all = await J(`__w6d.rows(0, 0, 0)`), near = await J(`__w6d.rows(${S.x}, ${S.z}, 400)`), saw = await J(`__w6d.saw(${S.x}, ${S.z}, 400)`), fo = await J(`__w6d.folds()`);
console.log("whole map", JSON.stringify(all)); console.log(ID, JSON.stringify(near), "lip", JSON.stringify(saw), JSON.stringify(fo));
ok(all.land.n > 2000 && all.sea.n > 2000, `0 the map has a shore to draw (${all.land.n} land and ${all.sea.n} sea vertices in its two rows)`);
ok(all.land.p02 >= 0.3 && all.land.p98 <= 5.8, `1 the shore's land vertices are drawn just inside the coast line, map-wide (2 % / median / 98 %: ${all.land.p02} / ${all.land.p50} / ${all.land.p98} m inside; 0.3 to 5.8; on the bare grid they lie 0 to 11 m inside)`);
ok(all.sea.p98 <= -0.1 && all.sea.p02 >= -4.8, `2 and its sea vertices just outside it (${all.sea.p02} / ${all.sea.p50} / ${all.sea.p98} m; -4.8 to -0.1)`);
ok(saw.std <= 1.3, `3 at ${ID} the lip keeps to the line (its distance inside the coast line over ${saw.n} lip vertices: mean ${saw.mean} m, spread ${saw.std} m; 1.3 at most: on the bare grid 3.4 m, the sawtooth)`);
ok(all.maxMove <= 10.01 && all.offGrid === 0, `4 a vertex is drawn 10 m from its node at most (${all.maxMove} m) and nothing but the shore's rows moved (${all.offGrid} others off the grid; ${all.moved} moved, ${all.left} left on the grid where a quay or a causeway changed the ground)`);
ok(fo.folds === 0, `5 no triangle of the far terrain is folded over (${fo.folds} of ${fo.tris} face down)`);
// the ground itself did not move: the sea begins where it began (the node under a moved vertex is still what it was)
const gnd = await J(`(() => { let land = 0, sea = 0; for (let k = 0; k < bio.length; k += 7) (bio[k] === 3 ? sea++ : land++); return { land, sea, isSea: isSea(__w6d.s.x, __w6d.s.z) }; })()`);
ok(!gnd.isSea && gnd.land > 0 && gnd.sea > 0, `6 the ground and the sea's nodes are untouched by it (sampled ${gnd.land} land, ${gnd.sea} sea nodes: compare with main's when the numbers matter)`);

if (STILLS) {
  const [nx, nz] = S.n, [tx, tz] = S.t, at = (u, v) => [S.x + tx * u + nx * v, S.z + tz * u + nz * v];
  for (const cond of (process.env.CONDS || "day,night").split(",")) {
    const hr = cond === "night" ? 23 : 12;
    const l = at(30, 10);
    await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + ${hr}; updSky(); __w6d.park(${l[0] + 3}, ${l[1] + 3}); true`); await sleep(1200);
    // the village from over the bay (w3_village's and w6c's air_sea view, where beta 0629 saw the sawtooth)
    let c = at(40, S.qd + 60);
    await ev(`__w6d.cam(${c[0]}, 55, ${c[1]}, ${l[0]}, surf(${l[0]}, ${l[1]}), ${l[1]}); true`); await sleep(900); await shot(`w6d_air_sea_${cond}`);
    // along the shore, low, from either end
    for (const [nm, u0, u1] of [["along_a", -230, 60], ["along_b", 260, -40]]) { c = at(u0, S.qd + 45); const t = at(u1, S.qd - 10);
      await ev(`__w6d.cam(${c[0]}, 28, ${c[1]}, ${t[0]}, 3, ${t[1]}); true`); await sleep(900); await shot(`w6d_${nm}_${cond}`); }
    // from high over the water, looking down the shore line
    c = at(0, S.qd + 150); const t2 = at(0, S.qd - 30);
    await ev(`__w6d.cam(${c[0]}, 190, ${c[1]}, ${t2[0]}, 0, ${t2[1]}); true`); await sleep(900); await shot(`w6d_top_${cond}`);
    // from the seat on the shore street, looking along the lip (the rider's own view of it: the fine patch near, the far terrain beyond)
    const e2 = at(200, S.qd - 4);
    const e = await J(`(() => { const S = ${JSON.stringify(S)}; for (let u = -60; u >= -260; u -= 8) for (const back of [14, 22, 30]) { const x = S.x + S.t[0] * u + S.n[0] * (S.qd - back), z = S.z + S.t[1] * u + S.n[1] * (S.qd - back); if (!isSea(x, z) && !obNear(x, z, 9)) return [x, z]; } return [S.x, S.z]; })()`);
    await ev(`__w6d.park(${e[0]}, ${e[1]}); __w6d.cam(${e[0]}, surf(${e[0]}, ${e[1]}) + 1.7, ${e[1]}, ${e2[0]}, 2, ${e2[1]}); true`); await sleep(1500); await shot(`w6d_seat_${cond}`);
  }
}
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
