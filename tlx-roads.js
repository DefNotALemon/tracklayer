// Tracklayer — roads (milestone 3.1 of the Four Seasons & Enterprise expansion, loop/EXPANSION.md).
//
// The Nordkinn gets its road network: Kjøllefjord to Dyfjord, up past the wind farm to Mehamn and on to Gamvik and the
// Slettnes lighthouse, a branch east to Skjånes, and south to Lebesby and over Ifjordfjellet to Ifjord. Static for now:
// the network is worked out at boot from the terrain (same map, same roads, every time; nothing is saved) and the
// winter state is fixed: the council keeps every road plowed except the fell road over Ifjordfjellet, which is shut
// for the winter (the game's old line about it), so it is a line of snow poles across the fell and nothing more.
// 3.2 makes the road snow live (storms fill it, the Map shows open / snowed in / closed).
//
// HOW A ROAD IS MADE. Each route is a list of waypoints (site ids, "@station" for a fuel station, which the road
// passes the way the stations were always placed: "on the side the road would come in"). Each leg between two
// waypoints is an A* search over a 16 m grid of the whole map: cost per metre grows with the grade (a road keeps under
// ~10%; 16 directions so a climb can wind), the sea is out (no cutting its corners either), houses, sheds, turbines and
// boulders are out (a leg with no other way squeezes past one and is pushed clear), lakes cost a lot, woods a little (it
// clears its own corridor), and cells an earlier road already uses are cheap, so routes share a trunk and branch at
// junctions instead of running side by side. The cell path is simplified, rounded with Chaikin passes and resampled
// every 6 m; a rounding that would cut into the sea or a house, or steepen a hairpin, is dropped for a plainer one.
// A switchback's tip then swings out round a loop (bulbs) and no bend is left under ROADS.minR (widen); bends are
// plowed wider (beta 0127: the pickup couldn't follow the old 6 m hairpins and bogged in the berm).
// A road stops at the edge of a village (a ring at 3/4 of its clear radius, on the side it comes in and leaves by) or
// beside a station's forecourt, and a street (the lanes' fine routing) threads between the houses from there.
//
// WHAT THE PLAYER GETS. A plowed road (the yard system's hard pack, a lane ROADS.half m either side of the centre,
// plowed ROADS.plow hard), trees cleared from the corridor, an orange snow pole every ROADS.poleGap m on both sides
// (what you steer by up here when the snow's flat and white), the streets in each village (a plowed lane from the
// road's end to every lit door, like Kjøllefjord's), and the roads drawn on the Map app and the minimap (the closed
// one dashed). The pickup (2.3) now has somewhere to drive.
//
// TLXR (window, for later slices and scenarios): routes [{ id, name, closed, pts: [[x, z], ...], len }], poles,
// near(x, z) -> { d, route } the distance to the nearest road centreline, onRoad(x, z), ms (boot cost).
(() => {
"use strict";
const ROADS = {
  grid: 16,                 // A* cell, m
  half: 3.2,                // plowed half-width, m (a 6.4 m road, plus the yard system's easing at the edges)
  plow: 0.9,                // how hard it's plowed: 1 = a house yard, so a road is a touch softer than the quay
  poleGap: 50, poleGapBend: 25, poleOff: 4.6, poleH: 2.3,   /* Statens vegvesen h111: in pairs, up to ~50 m apart on a straight, ~25 m in a bend under R 300 m */
  street: 1.5,              // village street lanes (Kjøllefjord's own lanes are 1.5)
  pad: 520,                 // how far a leg's search may stray outside the box round its two ends, m
  bed: 6.8,                 // the road bed: level across this far either side of the centre, m (road + shoulder)
  grade: 0.08,              // the steepest the bed is eased toward along the line
  bank: 14,                 // the widest the cut/fill bank eases back to the natural ground over, m
  cutMax: 8,                // the deepest cutting / highest embankment, m (a hairpin landing on a 40% hillside needs ~7)
  bulb: 16,                 // the loop a switchback turns on, m (radius; tried at minR + 0.5 where 16 does not fit)
  wide: 2.6, wideR: 26,     // bends tighter than wideR m are plowed wide m further out each side
  minR: 13,                 // the tightest bend an open road may turn, m (radius through points 12 m either side)
  pair: 18,                 // two roads closer than this share one bed height (hairpin legs, a branch off the trunk), m
  ease: 36,                 // how far from a road's end (a village edge, a forecourt) the bed eases back to the ground, m
  routes: [
    // convoy (3.5c1, tlx-convoy.js): a road over the fell with a barrier at each end; the names of its two ends
    // aim: a stop's way out is chosen on its ring toward the NEXT stop; `aim` pins that choice to a fixed point. Mehamn
    // moved to its bay (ART.md item 3) and its station with it: aimed at the station's new place the wind farm's ring
    // point flipped a notch, which re-laid the wind farm's junction and the Skjånes road's first kilometre for nothing.
    // The wind farm's way out stays aimed at where Mehamn's station stood.
    { id: "fv888", name: "Kjøllefjord–Mehamn road", via: ["depot", "@st_kjollefjord", "windfarm", "@st_mehamn", "mehamn"], convoy: ["Kjøllefjord", "Mehamn"], aim: { windfarm: [596.4, -3069.6] } },
    { id: "gamvik", name: "Gamvik road", via: ["mehamn", "gamvik", "relay"] },
    { id: "dyfjord", name: "Dyfjord road", via: ["depot", "dyfjord"] },
    { id: "skjanes", name: "Skjånes road", via: ["windfarm", "skjanes"] },
    { id: "lebesby", name: "Lebesby road", via: ["depot", "@st_lebesby", "lebesby"], convoy: ["Kjøllefjord", "Lebesby"] },
    { id: "ifjordfjellet", name: "Ifjordfjellet road", via: ["lebesby", "ifjord"], closed: true }
  ],
  mapCol: "#c4692e", mapClosed: "rgba(196,105,46,.75)",
  // road snow (3.2): each open road is cut into seg m stretches, each with its own snow (0 = plowed, 1 = drifted level
  // with the snowpack either side). A storm fills a stretch at fill per game hour at full strength, ramping in from
  // weather fillA to fillB (a grey drizzle under ~0.5 leaves the roads alone: beta 0141 #1); at shut and over the
  // stretch is snowed in (the Map paints it mapSnow). The council plow sets out
  // from the route's first end once the route has plowAt of snow and the weather there has eased under plowWx for
  // plowWait game hours (it works through light snow, only a real storm keeps it in), and works along at plowV m per
  // game hour, clearing each stretch as it reaches it. A jump of
  // more than skip game hours (a night's sleep, the summer skip, a trip) has the plow go round as you leave and
  // then walks the weather of its last hours (16.2d3b3, snowLong).
  seg: 400, fill: 0.16, fillA: 0.5, fillB: 0.95, shut: 0.35, plowAt: 0.12, plowWx: 0.6, plowWait: 0.75, plowV: 5000, skip: 2,
  mapSnow: "#6f9fd0"
};
let api = null;
const R = { routes: [], poles: 0, ms: 0, cleared: 0, bulbs: 0, wideN: 0, streets: 0, ready: false, ROADS };
window.TLXR = R;

function place(id, W) {
  if (id[0] === "@") { const t = W.STATIONS.find(s => s.id === id.slice(1)); return t && t.x !== undefined ? { x: t.x, z: t.z, st: t } : null; }
  const s = id === "depot" ? W.depot : W.SITES.find(q => q.id === id);
  return s && s.x !== undefined ? { x: s.x, z: s.z, site: s } : null;
}

// ---- the grid: one cell per 16 m across the whole map, attributes read lazily and kept for every leg
let G = null;
function grid(W) {
  const n = Math.ceil(W.size / ROADS.grid) + 1, o = W.origin();   /* the grid is the loaded square's: its origin is kept with it (16.3a3c) */
  G = { n, ox: o.x, oz: o.z, h: new Float32Array(n * n).fill(NaN), f: new Int8Array(n * n).fill(-1), used: new Uint8Array(n * n), near: [] };
}
const cx = (x, W) => Math.round((x - G.ox + W.half) / ROADS.grid), cz = (z, W) => Math.round((z - G.oz + W.half) / ROADS.grid), wx = (i, W) => i * ROADS.grid - W.half + G.ox, wz = (j, W) => j * ROADS.grid - W.half + G.oz;
// flags: 1 sea, 2 lake, 4 house/building near, 8 woods
function cellF(k, W) {
  let f = G.f[k]; if (f >= 0) return f;
  const x = wx(k % G.n, W), z = wz(Math.floor(k / G.n), W);
  f = 0;
  if (W.isSea(x, z)) f |= 1;
  else {
    if (W.isWater(x, z)) f |= 2;
    let trees = 0;
    for (const o of W.obstaclesNear(x, z, 16)) {
      const d = Math.hypot(o.x - x, o.z - z);
      if (o.tree !== undefined) { if (!o.down && d < 7) trees++; }
      else if (!o.log && o.top > 0.3 && d < (o.r || 0.5) + 9) f |= 4;
    }
    if (trees) f |= 8;
  }
  G.f[k] = f; return f;
}
function cellH(k, W) { let h = G.h[k]; if (h !== h) h = G.h[k] = W.groundAt(wx(k % G.n, W), wz(Math.floor(k / G.n), W)); return h; }
// 16 directions (the 8 neighbours and the knight's moves), so a climb can wind at 27 degrees as well as 45 and 90
const MOVES = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
// near a waypoint the search may touch the sea's edge
const exempt = (x, z, r = 34) => G.near.some(p => Math.hypot(x - p.x, z - p.z) < r);   // a quay may sit right on the sea's edge

function leg(a, b, W, soft) {
  const N = G.n, s = cz(a.z, W) * N + cx(a.x, W), t = cz(b.z, W) * N + cx(b.x, W);
  const pad = Math.ceil(ROADS.pad / ROADS.grid);
  const i0 = Math.max(0, Math.min(s % N, t % N) - pad), i1 = Math.min(N - 1, Math.max(s % N, t % N) + pad);
  const j0 = Math.max(0, Math.min(Math.floor(s / N), Math.floor(t / N)) - pad), j1 = Math.min(N - 1, Math.max(Math.floor(s / N), Math.floor(t / N)) + pad);
  const g = new Map(), from = new Map(), shut = new Set(), tx = t % N, tz = Math.floor(t / N);
  const hq = [], hk = [];
  const push = (f, k) => { let i = hq.length; hq.push(f); hk.push(k); while (i > 0) { const p = (i - 1) >> 1; if (hq[p] <= hq[i]) break; [hq[p], hq[i]] = [hq[i], hq[p]]; [hk[p], hk[i]] = [hk[i], hk[p]]; i = p; } };
  const pop = () => { const k = hk[0], lf = hq.pop(), lk = hk.pop(); if (hq.length) { hq[0] = lf; hk[0] = lk; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hq.length && hq[l] < hq[m]) m = l; if (r < hq.length && hq[r] < hq[m]) m = r; if (m === i) break; [hq[m], hq[i]] = [hq[i], hq[m]]; [hk[m], hk[i]] = [hk[i], hk[m]]; i = m; } } return k; };
  g.set(s, 0); push(0, s);
  while (hq.length) {
    const k = pop(); if (shut.has(k)) continue; shut.add(k); if (k === t) break;
    const ki = k % N, kj = Math.floor(k / N), hk0 = cellH(k, W), gk = g.get(k);
    const anc = []; for (let q = from.get(k), m = 0; q !== undefined && m < 16; q = from.get(q), m++) anc.push(q % N, Math.floor(q / N));   // the path's last 16 cells (see doubling back)
    for (const [di, dj] of MOVES) {
      const ni = ki + di, nj = kj + dj; if (ni < i0 || nj < j0 || ni > i1 || nj > j1) continue;
      const n = nj * N + ni; if (shut.has(n)) continue;
      const x = wx(ni, W), z = wz(nj, W), ex = exempt(x, z), f = cellF(n, W);
      if ((f & 1) && !ex) continue;                                   // no roads across the sea
      if ((f & 4) && !soft && n !== t) continue;                       // nor through anyone's house, turbine, shed or boulder
      if (!ex && (di && dj)) {                                        // no cutting a corner of the sea: the cells it passes over are land too
        let wet = false;
        if (Math.abs(di) + Math.abs(dj) === 3) for (const [a, b] of [[Math.trunc(di / 2), Math.trunc(dj / 2)], [Math.round(di / 2), Math.round(dj / 2)], [di - Math.trunc(di / 2), dj - Math.trunc(dj / 2)]]) { if (cellF((kj + b) * N + ki + a, W) & 1) wet = true; }
        else wet = !!(cellF(kj * N + ki + di, W) & 1) || !!(cellF((kj + dj) * N + ki, W) & 1);
        if (wet) continue;
      }
      const L = Math.hypot(di, dj) * ROADS.grid, gr = Math.abs(cellH(n, W) - hk0) / L;
      let c = L * (1 + (gr / 0.06) * (gr / 0.06));                     // the grade is what shapes a road: it winds to keep under ~10%
      if (gr > 0.11) c *= 8; if (gr > 0.16) c *= 12; if (gr > 0.22) c *= 30;
      if (!ex) { if (f & 2) c *= 25; if (f & 8) c *= 1.35; }
      if (f & 4) c *= 40;                                             // (soft: a squeeze past one, pushed clear by shove)
      if (G.used[n]) c *= 0.35;
      // no doubling back past itself: a cell next to one this path used 2-17 cells back (a V or a hairpin) costs 20 cells of road. Without
      // it a climb up a steep hillside zigzagged in legs 8-12 m apart and 3-5 m apart in height, which no road bed on
      // the 4 m ground grid can level (beta 0123); now a hairpin's legs stand at least two cells (32 m) apart
      for (let q = 0; q < anc.length; q += 2) if (Math.abs(anc[q] - ni) <= 1 && Math.abs(anc[q + 1] - nj) <= 1) { c += ROADS.grid * 20; break; }
      const ng = gk + c, og = g.get(n);
      if (og === undefined || ng < og) { g.set(n, ng); from.set(n, k); push(ng + 0.35 * ROADS.grid * Math.hypot(ni - tx, nj - tz), n); }
    }
  }
  if (!from.has(t)) return null;
  const cells = []; for (let k = t; k !== undefined; k = from.get(k)) { cells.unshift(k); if (k === s) break; }
  return cells;
}

// Douglas-Peucker on [x, z] points
function simplify(p, tol) {
  if (p.length < 3) return p.slice();
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const st = [[0, p.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const ux = p[b][0] - p[a][0], uz = p[b][1] - p[a][1], L = Math.hypot(ux, uz) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - p[a][0]) * uz - (p[i][1] - p[a][1]) * ux) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return p.filter((_, i) => keep[i]);
}
function chaikin(p, n) {
  for (let it = 0; it < n; it++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; q.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]); }
    q.push(p[p.length - 1]); p = q;
  }
  return p;
}
function resample(p, step) {
  const out = [p[0].slice()]; let carry = 0;
  for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az);
    let t = step - carry;
    while (t <= L) { out.push([ax + (bx - ax) * t / L, az + (bz - az) * t / L]); t += step; }
    carry = L - (t - step);
  }
  const e = p[p.length - 1], l = out[out.length - 1]; if (Math.hypot(e[0] - l[0], e[1] - l[1]) > 1) out.push(e.slice());
  return out;
}
// the 95th-percentile grade over 30 m along a resampled line
function steep(p, W) { const g = grades(p, W); if (!g.length) return 0; g.sort((a, b) => a - b); return g[Math.floor(g.length * 0.95)]; }
// the grade over each 30 m of road (by distance along it, so bunched points don't read as a wall)
function grades(p, W) {
  const g = []; let j = 0, s = 0; const cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  for (let i = 1; i < p.length; i++) { while (cum[i] - cum[j] > 30) j++; if (j > 0 && cum[i] - cum[j - 1] >= 30) { const k = j - 1; g.push(Math.abs(W.groundAt(p[i][0], p[i][1]) - W.groundAt(p[k][0], p[k][1])) / (cum[i] - cum[k])); } }
  return g;
}
R.grades = (p) => grades(p, api.world);
// a rounded line that keeps out of the sea and off houses (beyond the waypoints' own ground)
function lineOk(p, W) {
  for (const [x, z] of p) {
    if (!exempt(x, z) && W.isSea(x, z)) return false;
    for (const o of W.obstaclesNear(x, z, 8)) if (o.tree === undefined && !o.log && o.top > 0.3 && Math.hypot(o.x - x, o.z - z) < (o.r || 0.5) + ROADS.half + 0.6) return false;
  }
  return true;
}

// one leg of open road between two points: the A* path, rounded as far as it safely can be
function roadLeg(a, b, W) {
  const cells = leg(a, b, W) || leg(a, b, W, true); if (!cells) return null;
  const raw = cells.map(k => [wx(k % G.n, W), wz(Math.floor(k / G.n), W)]);
  raw[0] = [a.x, a.z]; raw[raw.length - 1] = [b.x, b.z];
  // the roundest line that stays on land, off houses and no steeper than the search's own (rounding must not cut a
  // hairpin into a ramp); the bare cell path if none does
  const bare = resample(raw, 6), lim = steep(bare, W) + 0.02;
  const line = [resample(chaikin(simplify(raw, 5), 3), 6), resample(chaikin(raw, 2), 6), resample(chaikin(raw, 1), 6)].find(l => lineOk(l, W) && steep(l, W) <= lim);
  // (the last shove: a loop or a widened bend runs between checked points, and the 6 m resample can put one on a wall)
  return shove(widen(bulbs(line || shove(resample(shove(bare, W), 6), W), W), W), W);
}
// a switchback's turn, built the way a mountain road's is: the search climbs a hillside in V-shaped zigzags whose legs
// meet at a point, and rounding the V inside (drawing the tip back between the legs) cuts the climb short and steepens
// it (tried first: Lebesby lost 800 m of road and went to 18-24%). So each tip turning more than ~100 degrees gets a
// loop out past the point instead: a circle of ROADS.bulb m beyond the tip, joined to both legs where they leave it,
// the radius eased from the leg onto the circle and back. It adds road on the landing (which bed() levels, the legs
// standing side by side) and keeps the legs where the search put them. A loop that would reach the sea, a house or
// another stretch of the same road is tried smaller, then left to widen().
function bulbs(p, W) {
  const n = p.length, turn = new Float32Array(n);
  const dir = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dx / L, dz / L]; };
  for (let i = 3; i < n - 3; i++) { const u = dir(p[i - 3], p[i]), v = dir(p[i], p[i + 3]); turn[i] = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))); }
  const tips = [];
  for (let i = 6; i < n - 6; i++) if (turn[i] > 1.75 && turn[i] >= turn[i - 1] && turn[i] > turn[i + 1] && (!tips.length || i - tips[tips.length - 1] > 8)) tips.push(i);
  if (!tips.length) return p;
  const out = []; let from = 0;
  for (const i of tips) {
    if (i - 4 < from) continue;
    const T = p[i], ui = dir(p[i - 4], T), uo = dir(T, p[i + 4]);
    let bx = ui[0] - uo[0], bz = ui[1] - uo[1]; const bl = Math.hypot(bx, bz); if (bl < 0.3) continue; bx /= bl; bz /= bl;
    let arc = null, j1 = 0, j2 = 0;
    for (const [Rb, off] of [[ROADS.bulb, 0.7], [ROADS.minR + 0.5, 0.5]]) {
      const C = [T[0] + bx * Rb * off, T[1] + bz * Rb * off], dC = q => Math.hypot(q[0] - C[0], q[1] - C[1]);
      j1 = i; while (j1 > from + 1 && dC(p[j1]) < Rb + 4) j1--;
      j2 = i; while (j2 < n - 2 && dC(p[j2]) < Rb + 4) j2++;
      if (j1 <= from + 1 || j2 >= n - 2 || j2 - j1 > 40) continue;
      const a1 = Math.atan2(p[j1][1] - C[1], p[j1][0] - C[0]), a2 = Math.atan2(p[j2][1] - C[1], p[j2][0] - C[0]), ab = Math.atan2(bz, bx);
      // the way round that passes the outward side (the bisector beyond the tip)
      const norm = a => { while (a < 0) a += Math.PI * 2; while (a >= Math.PI * 2) a -= Math.PI * 2; return a; };
      const ccw = norm(a2 - a1), passes = norm(ab - a1) < ccw, sweep = passes ? ccw : ccw - Math.PI * 2;
      const r1 = dC(p[j1]), r2 = dC(p[j2]), m = Math.max(4, Math.ceil(Math.abs(sweep) * Rb / 6)), pts = [];
      for (let k = 1; k < m; k++) { const t = k / m, a = a1 + sweep * t, e = t < 0.25 ? t / 0.25 : t > 0.75 ? (1 - t) / 0.25 : 1, s = e * e * (3 - 2 * e), r = (t < 0.5 ? r1 : r2) + (Rb - (t < 0.5 ? r1 : r2)) * s;
        pts.push([C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]); }
      if (!lineOk(pts, W) || pts.some(q => W.isWater(q[0], q[1]))) continue;
      let clash = false;
      for (const q of pts) { for (let k = 0; k < n; k += 2) { if (k > j1 - 12 && k < j2 + 12) continue; if (Math.hypot(p[k][0] - q[0], p[k][1] - q[1]) < 14) { clash = true; break; } } if (clash) break; }
      if (clash) continue;
      arc = pts; break;
    }
    if (!arc) continue;
    for (let k = from; k <= j1; k++) out.push(p[k]);
    for (const q of arc) out.push(q);
    from = j2; R.bulbs++;
  }
  for (let k = from; k < n; k++) out.push(p[k]);
  return resample(out, 6);
}
// no bend tighter than ROADS.minR (beta 0127): the rounded A* line still turned its switchbacks on a 6 m radius,
// which a 3 m-wheelbase pickup can't follow at any speed, so it cut the inside onto unplowed snow and bogged. Each
// pass finds the points whose turning circle (through the points 2 back and 2 on, 12 m each way) is under the limit
// and draws them toward the chord's middle (their neighbours a little with them), a move dropped if it lands in the
// sea or on a house; then the line is resampled to 6 m again. A hairpin opens into a U as wide as its legs allow
// (the A* keeps the legs ~32 m apart), a bend becomes an arc; the ends (the village edge, the forecourt) stay put.
function turnR(p, i) {
  const a = p[i - 2], b = p[i], c = p[i + 2];
  const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ca = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const cr = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  return cr < 1e-6 ? 1e9 : ab * bc * ca / (2 * cr);
}
function widen(p, W) {
  const ok = (x, z) => lineOk([[x, z]], W);
  for (let it = 0; it < 80; it++) {
    let bad = 0;
    const q = p.map(v => v.slice());
    for (let i = 3; i < p.length - 3; i++) {
      if (turnR(p, i) >= ROADS.minR) continue;
      bad++;
      for (const [j, w] of [[i, 0.5], [i - 1, 0.25], [i + 1, 0.25]]) {
        const mx = (p[j - 2][0] + p[j + 2][0]) / 2, mz = (p[j - 2][1] + p[j + 2][1]) / 2;
        const nx = q[j][0] + (mx - q[j][0]) * w, nz = q[j][1] + (mz - q[j][1]) * w;
        if (ok(nx, nz)) { q[j][0] = nx; q[j][1] = nz; }
      }
    }
    if (!bad) break;
    p = resample(q, 6);
  }
  return p;
}
R.turnR = turnR;
// the bare cell path can still pass a corner of a shed between two cells: push those points out to the road's clearance
function shove(p, W) {
  p = p.map(q => q.slice());
  for (let it = 0; it < 4; it++) for (const q of p) {
    for (const o of W.obstaclesNear(q[0], q[1], 10)) {
      if (o.tree !== undefined || o.log || !(o.top > 0.3)) continue;
      const C = (o.r || 0.5) + ROADS.half + 0.8, dx = q[0] - o.x, dz = q[1] - o.z, d = Math.hypot(dx, dz);
      if (d < C && d > 1e-3) { const nx = o.x + dx / d * C, nz = o.z + dz / d * C; if (!W.isSea(nx, nz)) { q[0] = nx; q[1] = nz; } }
    }
  }
  return p;
}
// where a road meets a place: on a ring round it (3/4 of its clear radius, 20-90 m), clear of houses, nearest the way
// the road goes
function ring(p, toward, W) {
  const s = p.site, rr = Math.max(20, Math.min(90, ((s && s.clear) || 40) * 0.75));
  let best = null, bs = Infinity;
  for (let k = 0; k < 36; k++) {
    const a = k / 36 * Math.PI * 2, x = p.x + Math.cos(a) * rr, z = p.z + Math.sin(a) * rr;
    if (W.isSea(x, z) || W.isWater(x, z)) continue;
    if (W.obstaclesNear(x, z, 12).some(o => o.tree === undefined && !o.log && o.top > 0.3 && Math.hypot(o.x - x, o.z - z) < (o.r || 0.5) + 8)) continue;
    const d = Math.hypot(toward.x - x, toward.z - z); if (d < bs) { bs = d; best = { x, z }; }
  }
  return best || { x: p.x, z: p.z };
}

function build(W) {
  const t0 = performance.now();
  grid(W);
  const waypoints = [];
  for (const r of ROADS.routes) for (const id of r.via) { const p = place(id, W); if (p) waypoints.push(p); }
  G.near = waypoints;
  for (const r of ROADS.routes) {
    const segs = [], stops = r.via.map(id => { const p = place(id, W); if (p) p.via = id; return p; }).filter(Boolean);
    // a fuel station: the road runs along the side of its forecourt (24 x 15 m, long axis back at the village), not
    // through the pumps; the side nearer the stops either way
    stops.forEach((p, i) => { if (!p.st) return; const t = p.st, c = Math.cos(t.ry), s = Math.sin(t.ry), A = stops[i - 1] || p, B = stops[i + 1] || p;
      const side = [12.5, -12.5].map(lz => ({ x: t.x + lz * s, z: t.z + lz * c })).filter(q => !W.isSea(q.x, q.z));
      side.sort((a, b) => Math.hypot(a.x - A.x, a.z - A.z) + Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - A.x, b.z - A.z) - Math.hypot(b.x - B.x, b.z - B.z));
      const q = side[0] || p; p.in = p.out = { x: q.x, z: q.z }; });
    // a village, the quay, the wind farm, the lighthouse: the road stops at the edge, on the side it comes in (and leaves
    // by), and a street threads between the houses to the middle (or across, to where the road goes on)
    // a planned village (tracklayer.js KIT.plan, site.vplan: ART.md item 3) has its own streets: the road comes in by
    // the GATE (the far end) of the street nearest the way it comes from, and that street is the road's last leg
    const gate = (p, toward) => { const V = p.site && p.site.vplan; if (!V || !V.gates.length) return null; let b = null, bd = 1e9;
      for (const a of V.gates) { const e = a.pts[a.pts.length - 1], d = Math.hypot(e[0] - toward.x, e[1] - toward.z); if (d < bd) { bd = d; b = a; } }
      const e = b.pts[b.pts.length - 1]; return { x: e[0], z: e[1], arm: b }; };
    stops.forEach((p, i) => { if (p.st) return; const A = stops[i - 1], B = stops[i + 1];
      const aim = r.aim && r.aim[p.via];   /* where a stop's way out was first aimed (see ROADS.routes) */
      p.in = A ? gate(p, A) || ring(p, A, W) : null; p.out = B ? gate(p, B) || ring(p, aim ? { x: aim[0], z: aim[1] } : B, W) : null; });
    const street = (a, b) => { if (Math.hypot(b.x - a.x, b.z - a.z) > 2) segs.push({ street: true, pts: resample(W.laneRoute(a.x, a.z, b.x, b.z), 6) }); };
    // the planned village's leg: in by one street to the square, out by another; the road that ENDS here runs on down
    // the quay street to the water (one road only: the first)
    const planned = (p, V) => { let pts = [];
      if (p.in && p.in.arm) pts = p.in.arm.pts.map(q => q.slice()).reverse();
      const c = pts.length - 1;                                        /* the square, when the road came in by a street */
      /* a road that ENDS in a village whose shore street has two halves (Dyfjord: ART.md item 3) comes in by one half
         and runs on along the other to its end, as the village's main street; the quay street is then a street of
         its own off the square, as in a village the road runs through (one road only: the first) */
      const A = V.arms, oa = p.out && p.out.arm ? p.out.arm : !p.out && p.in && p.in.arm && A.west && A.west.len >= 12 && (p.in.arm === A.shore || p.in.arm === A.west) && (!V.mainBy || V.mainBy === r.id) ? (V.mainBy = r.id, p.in.arm === A.shore ? A.west : A.shore) : null;
      if (oa) pts = pts.concat(oa.pts.slice(pts.length ? 1 : 0).map(q => q.slice()));
      /* a road THROUGH the village (Gamvik: in by one half of the shore street, out by the other) bends at the square
         when the halves are not in line: the corner is rounded over 12 m either side, not a kink in the asphalt */
      if (p.in && p.in.arm && oa && c >= 2 && pts.length - 1 - c >= 2) { const a = pts[c - 2], m = pts[c], b = pts[c + 2];
        const cr = ((m[0] - a[0]) * (b[1] - m[1]) - (m[1] - a[1]) * (b[0] - m[0])) / 144;
        if (Math.abs(cr) > 0.1) for (const [k, t] of [[c - 1, 0.25], [c, 0.5], [c + 1, 0.75]]) pts[k] = [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]];
        V.thru = pts[c].slice(); }   /* where the road now crosses the square: the quay street leaves from here (tracklayer.js villageDrives) */
      else if (!p.out && pts.length && V.arms.quay && V.arms.quay.len >= 12 && (!V.quayBy || V.quayBy === r.id)) { V.quayBy = r.id; pts = pts.concat(V.arms.quay.pts.slice(1).map(q => q.slice())); }
      if (pts.length > 1) segs.push({ street: true, plan: p.site.id, pts }); return pts.length > 1; };
    for (let i = 0; i < stops.length; i++) {
      const p = stops[i];
      if (i > 0) {
        const a = stops[i - 1].out, b = p.in;
        if (Math.hypot(b.x - a.x, b.z - a.z) < 200) street(a, b);    // a short hop (the quay's edge to the town's fuel station) is a street too
        else { const line = roadLeg(a, b, W); if (line) segs.push({ street: false, pts: line }); }
      }
      if (!p.st && !(p.site && p.site.vplan && planned(p, p.site.vplan))) { if (i === 0) street(p, p.out); else if (i === stops.length - 1) street(p.in, p); else street(p.in, p.out); }
    }
    for (const sg of segs) for (const [x, z] of sg.pts) G.used[cz(z, W) * G.n + cx(x, W)] = 1;   // later routes share this one's trunk
    const pts = []; for (const sg of segs) { for (const q of sg.pts) { const l = pts[pts.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.5) pts.push(q); } }
    if (pts.length < 2 || !segs.some(sg => !sg.street)) continue;
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    R.routes.push({ id: r.id, name: r.name, closed: !!r.closed, convoy: !!r.convoy, pts, segs, len, ends: [r.via[0], r.via[r.via.length - 1]] });
  }
  index();
  bed(W);
  // the corridor: trees out, snow plowed (not on a closed road; a village's streets are plowed whatever the road does)
  for (const rt of R.routes) {
    // road snow (3.2): the open road's plowed legs are filed by stretch (distance along the route), so a stretch's snow
    // can set how hard its legs are plowed; the map draws each stretch's own runs
    rt.seg = [];
    const segOf = d => { const i = Math.max(0, Math.floor(d / ROADS.seg)); while (rt.seg.length <= i) rt.seg.push({ i: rt.seg.length, a: rt.seg.length * ROADS.seg, legs: [], runs: [], q: 0, shut: false }); return rt.seg[i]; };
    let acc = 0, last = null;
    for (const sg of rt.segs) {
      const cum = sg.pts.map(q => { if (last) acc += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; return acc; });
      if (sg.street) { W.addLane(sg.pts, ROADS.street); continue; }
      for (const [x, z] of sg.pts) for (const o of W.obstaclesNear(x, z, ROADS.half + 3)) if (o.tree !== undefined && !o.down && Math.hypot(o.x - x, o.z - z) < ROADS.half + 1.6 + (o.r || 0)) { if (W.clearTree(o)) R.cleared++; }
      if (!rt.closed) {
        const legs = W.addLane(sg.pts, ROADS.half, ROADS.plow) || [];
        legs.forEach((Y, k) => segOf((cum[k] + cum[k + 1]) / 2).legs.push(Y));
        let cur = null, run = null;
        for (let k = 1; k < sg.pts.length; k++) { const g = segOf((cum[k - 1] + cum[k]) / 2); if (g !== cur) { cur = g; g.runs.push(run = [sg.pts[k - 1]]); } run.push(sg.pts[k]); }
      }
      // a bend is plowed wider, the way a plow swings round a hairpin: a driver who runs a little wide or cuts in on a
      // switchback's loop stays on hard pack instead of dropping a wheel into the berm (beta 0127 #2/#4)
      const p = sg.pts;
      for (let i = 2; i < p.length - 2; i++) {
        if (turnR(p, i) >= ROADS.wideR) continue;
        for (const o of W.obstaclesNear(p[i][0], p[i][1], ROADS.half + ROADS.wide + 3)) if (o.tree !== undefined && !o.down && Math.hypot(o.x - p[i][0], o.z - p[i][1]) < ROADS.half + ROADS.wide + 1.2 + (o.r || 0)) { if (W.clearTree(o)) R.cleared++; }
        if (!rt.closed) { segOf(cum[i]).legs.push(...(W.addLane([p[i - 1], p[i], p[i + 1]], ROADS.half + ROADS.wide, ROADS.plow) || [])); R.wideN++; }
      }
    }
    for (const g of rt.seg) { const r0 = g.runs[Math.floor(g.runs.length / 2)] || [[rt.pts[0][0], rt.pts[0][1]]], m = r0[Math.floor(r0.length / 2)]; g.mx = m[0]; g.mz = m[1]; }
  }
  streets(W);
  poles(W);
  kit(W);
  paintMap(W);
  R.ms = Math.round(performance.now() - t0); R.ready = true;
}

// ---- the road bed: cut into the hillside and built up over the dips, level across, the grade eased along.
// The route search keeps a road under ~10% over its 16 m cells, but the ground between (the 110 m swells and the
// sidehills a contour-hugging road runs along) still tipped it 20-40% in places and the pickup sat there (beta 0123).
// A real road is graded: each open stretch's height is smoothed along the line (±30 m, three passes), its grade relaxed
// toward ROADS.grade, and the 4 m ground grid set to that height out to ROADS.bed either side, easing back to the
// natural ground over a bank ~1:1.6 (up to ROADS.bank). Never more than ROADS.cutMax of cut or fill; not under lake ice
// or the sea; the ground under a house, shed, turbine or boulder stays put (the bank fades out round it); the last
// ROADS.ease m into a village or a forecourt eases back to the ground it was built on. Trees the bank would bury or
// leave on a pedestal go with the corridor. The far terrain is re-read after; the near snow patch is built after boot.
function bed(W) {
  const T = W.terrain; if (!T) return;
  const { ground, bio, res, n } = T, O = W.origin(), Hx = W.half - O.x, Hz = W.half - O.z /* a 4 m node's column is (x + Hx) / res: the square's origin taken off (16.3a3c) */, Rf = ROADS.bed, Rb = Rf + ROADS.bank;
  const best = new Map(), trees = new Map(), S = [];
  for (const rt of R.routes) for (const sg of rt.segs) {
    if (sg.street || sg.pts.length < 3) continue;
    const p = sg.pts, N = p.length, h0 = p.map(([x, z]) => W.groundAt(x, z)), cum = [0];
    for (let i = 1; i < N; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const h = h0.slice();
    for (let it = 0; it < 3; it++) { const o = h.slice(); for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let k = Math.max(0, i - 5); k <= Math.min(N - 1, i + 5); k++) { s += o[k]; c++; } h[i] = s / c; } }
    S.push({ p, N, h0, h, cum });
  }
  // two stretches of road side by side (the legs of a hairpin, a branch leaving the trunk) share one bed: each point is
  // pulled toward the height of the other road within ROADS.pair m, so a hairpin's turn is a level landing instead of a
  // 3-5 m step between legs 10 m apart; the grade is relaxed along each line in between
  const PB = new Map(), pk = (x, z) => Math.floor(z / 16) * 100000 + Math.floor(x / 16);
  S.forEach((s, si) => s.p.forEach(([x, z], i) => { const k = pk(x, z); let a = PB.get(k); if (!a) PB.set(k, a = []); a.push(si, i); }));
  const pair = S.map((s, si) => s.p.map(([x, z], i) => {
    const out = [], cx = Math.floor(x / 16), cz = Math.floor(z / 16);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const a = PB.get((cz + dz) * 100000 + cx + dx); if (a) for (let q = 0; q < a.length; q += 2) {
      const sj = a[q], j = a[q + 1], o = S[sj].p[j]; if (Math.hypot(o[0] - x, o[1] - z) > ROADS.pair) continue;
      if (sj === si && Math.abs(s.cum[j] - s.cum[i]) < ROADS.pair * 2) continue; out.push(sj, j); } }
    return out.length ? out : null;
  }));
  const relax = () => { for (const s of S) for (let it = 0; it < 8; it++) for (let i = 1; i < s.N; i++) {
    const lim = ROADS.grade * (s.cum[i] - s.cum[i - 1]), df = s.h[i] - s.h[i - 1];
    if (Math.abs(df) > lim) { const e = (Math.abs(df) - lim) / 2 * Math.sign(df); s.h[i] -= e; s.h[i - 1] += e; } } };
  relax();
  for (let it = 0; it < 30; it++) {
    const nh = S.map(s => s.h.slice());
    S.forEach((s, si) => { for (let i = 0; i < s.N; i++) { const pr = pair[si][i]; if (!pr) continue; let m = 0, c = 0; for (let q = 0; q < pr.length; q += 2) { m += S[pr[q]].h[pr[q + 1]]; c++; } nh[si][i] = s.h[i] * 0.4 + (m / c) * 0.6; } });
    S.forEach((s, si) => { for (let i = 0; i < s.N; i++) s.h[i] = nh[si][i]; });
    relax();
  }
  for (const { p, N, h0, h, cum } of S) {
    for (let i = 0; i < N; i++) {
      const e = Math.min(cum[i], cum[N - 1] - cum[i]), t = e >= ROADS.ease ? 1 : (e / ROADS.ease) * (e / ROADS.ease) * (3 - 2 * e / ROADS.ease);
      h[i] = h0[i] + Math.max(-ROADS.cutMax, Math.min(ROADS.cutMax, h[i] - h0[i])) * t;
    }
    for (let i = 1; i < N; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], ux = bx - ax, uz = bz - az, uu = ux * ux + uz * uz || 1;
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - Rb + Hx) / res)), i1 = Math.min(n - 1, Math.ceil((Math.max(ax, bx) + Rb + Hx) / res));
      const j0 = Math.max(0, Math.floor((Math.min(az, bz) - Rb + Hz) / res)), j1 = Math.min(n - 1, Math.ceil((Math.max(az, bz) + Rb + Hz) / res));
      for (let jj = j0; jj <= j1; jj++) for (let ii = i0; ii <= i1; ii++) {
        const x = ii * res - Hx, z = jj * res - Hz, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / uu));
        const d = Math.hypot(x - ax - ux * t, z - az - uz * t); if (d > Rb) continue;
        const k = jj * n + ii, b = best.get(k); if (!b || d < b[0]) best.set(k, [d, h[i - 1] + (h[i] - h[i - 1]) * t]);
      }
      for (const o of W.obstaclesNear(bx, bz, Rb + 2)) if (o.tree !== undefined && !o.down && !trees.has(o) && Math.hypot(o.x - bx, o.z - bz) < Rb + 2) trees.set(o, W.groundAt(o.x, o.z));
    }
  }
  let moved = 0, deep = 0;
  for (const [k, [d, tg]] of best) {
    if (bio[k] === 1 || bio[k] === 3) continue;
    const x = (k % n) * res - Hx, z = Math.floor(k / n) * res - Hz, g0 = ground[k], dh = tg - g0;
    if (Math.abs(dh) < 0.02) continue;
    const bank = Math.min(ROADS.bank, 2 + Math.abs(dh) * 1.6);
    let w = d <= Rf ? 1 : d >= Rf + bank ? 0 : 1 - (d - Rf) / bank;
    if (w > 0 && w < 1) w = w * w * (3 - 2 * w);
    if (w <= 0) continue;
    for (const o of W.obstaclesNear(x, z, 16)) {
      if (o.tree !== undefined || o.log || !(o.top > 0.3)) continue;
      const r = o.r || 0.5, od = Math.hypot(o.x - x, o.z - z), r0 = Math.max(r + 1.5, 5.7), f = od <= r0 ? 0 : od >= r0 + 5 ? 1 : (od - r0) / 5; if (f < w) w = f;
    }
    if (w <= 0) continue;
    ground[k] = g0 + dh * w; moved++; if (Math.abs(dh * w) > 2) deep++;
  }
  for (const [o, g] of trees) if (Math.abs(W.groundAt(o.x, o.z) - g) > 0.3 && W.clearTree(o)) R.cleared++;
  R.bed = { nodes: moved, deep };
  T.refresh();
}

// ---- nearest road: segments bucketed on a 64 m grid
const BK = 64; let BKT = null;
function index() {
  BKT = new Map();
  for (const rt of R.routes) { rt.cum = [0]; for (let i = 1; i < rt.pts.length; i++) rt.cum.push(rt.cum[i - 1] + Math.hypot(rt.pts[i][0] - rt.pts[i - 1][0], rt.pts[i][1] - rt.pts[i - 1][1])); }
  for (const rt of R.routes) for (let i = 1; i < rt.pts.length; i++) {
    const [ax, az] = rt.pts[i - 1], [bx, bz] = rt.pts[i];
    for (const [x, z] of [[ax, az], [bx, bz]]) { const k = Math.floor(z / BK) * 100000 + Math.floor(x / BK); let a = BKT.get(k); if (!a) BKT.set(k, a = []); if (!a.length || a[a.length - 1].i !== i || a[a.length - 1].rt !== rt) a.push({ rt, i }); }
  }
}
R.near = (x, z) => {
  let best = { d: Infinity, route: null };
  if (!BKT) return best;
  const i0 = Math.floor(x / BK), j0 = Math.floor(z / BK);
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
    const a = BKT.get(j * 100000 + i); if (!a) continue;
    for (const { rt, i: s } of a) {
      const [ax, az] = rt.pts[s - 1], [bx, bz] = rt.pts[s], ux = bx - ax, uz = bz - az, uu = ux * ux + uz * uz;
      const t = uu ? Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / uu)) : 0, d = Math.hypot(x - ax - ux * t, z - az - uz * t);
      if (d < best.d) best = { d, route: rt, s: rt.cum[s - 1] + t * Math.sqrt(uu) };   // s: metres along the route
    }
  }
  return best;
};
R.onRoad = (x, z) => R.near(x, z).d <= ROADS.half;

// ---- village streets: a plowed lane from the road's end in each village to every lit door (Kjøllefjord has its own)
function streets(W) {
  // a planned village's doors stand on its streets: each gets a short drive straight out to its point on the street
  for (const D of W.doors) if (D.vst) { W.addLane([[D.vst[0], D.vst[1]], [D.x + D.nx * (D.d / 2 + 5), D.z + D.nz * (D.d / 2 + 5)]], ROADS.street); R.streets++; }
  for (const s of W.SITES) {
    if (s.kind !== "village" || s.x === undefined) continue;
    for (const D of W.doors) {
      if (D.vst) continue;
      if (Math.hypot(D.x - s.x, D.z - s.z) > (s.clear || 70) + 30) continue;
      W.addLane(W.laneRoute(s.x, s.z, D.x + D.nx * (D.d / 2 + 5), D.z + D.nz * (D.d / 2 + 5)), ROADS.street); R.streets++;
    }
  }
}

// ---- RD1: the road model. Every route becomes road-kit roads (tlx-roadkit.js): runs of the route's own legs, the road
// legs as a fylkesvei (6.2 m asphalt) and its village-street legs as a narrower street, the street legs inside
// Kjøllefjord's own street grid left to the town (those 3 m lanes cut diagonally across house lots; the town streets
// are townRoads()). Snow state per stretch drives the surface (ROADS.seg stretches), and R.rk lets snowApply touch the
// chunks over a stretch that changed. The kit builds once townRoads() has added the town's streets.
function kit(W) {
  const K = window.TLXRK; if (!K) return; K.init(api);
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const l of W.streets || []) { x0 = Math.min(x0, l[0], l[2]); x1 = Math.max(x1, l[0], l[2]); z0 = Math.min(z0, l[1], l[3]); z1 = Math.max(z1, l[1], l[3]); }
  const inTown = (x, z) => x > x0 - 14 && x < x1 + 14 && z > z0 - 14 && z < z1 + 14;
  R.rk = [];
  for (const rt of R.routes) {
    // points of the route in order, each tagged with its leg's kind; runs split where a street leg enters Kjøllefjord's grid
    const pts = []; let acc = 0, last = null;
    for (const sg of rt.segs) for (const q of sg.pts) {
      if (last) acc += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q;
      const l = pts[pts.length - 1]; if (l && Math.hypot(q[0] - l.x, q[1] - l.z) < 0.5) continue;
      pts.push({ x: q[0], z: q[1], street: !!sg.street, s: acc, out: !!sg.street && inTown(q[0], q[1]) });
    }
    let run = [], k = 0;
    const flush = () => {
      if (run.length >= 4) {
        const off = run[0].s, pp = run.map(q => [q.x, q.z]), segs = []; let cur = null;
        run.forEach(q => { if (cur === null || q.street !== cur) { cur = q.street; segs.push({ s0: q.s - off, hw: q.street ? 2.3 : 3.1, mark: q.street ? 0 : 3, street: q.street }); } });
        const bend = pp.map((_, i) => i >= 2 && i < pp.length - 2 && turnR(pp, i) < 70);
        const rcum = run.map(q => q.s - off), bendAt = s => { let i = 0; while (i < rcum.length - 1 && rcum[i + 1] < s) i++; return bend[i] || bend[Math.min(rcum.length - 1, i + 1)]; };
        const id = rt.id + ":" + (k++), closed = rt.closed;
        const snow = s => {
          if (closed) return 1;
          let i = 0; while (i < segs.length - 1 && segs[i + 1].s0 <= s) i++; if (segs[i].street) return 0.25;
          const st = rt.st; if (!st) return 0; const si = Math.min(st.s.length - 1, Math.max(0, Math.floor((off + s) / ROADS.seg))); return st.s[si] || 0;
        };
        /* how hard the road's own lane is plowed at s, for the kit's clearing of what it paves wider than the lane (TLXRK plowFit): the numbers snowApply gives the legs */
        const plow = s => {
          if (closed) return 0;
          let i = 0; while (i < segs.length - 1 && segs[i + 1].s0 <= s) i++; if (segs[i].street) return 1;
          const st = rt.st; if (!st) return ROADS.plow; const si = Math.min(st.s.length - 1, Math.max(0, Math.floor((off + s) / ROADS.seg))); return ROADS.plow * (1 - Math.round((st.s[si] || 0) * 20) / 20);
        };
        const r = K.add({ id, kind: "fv", pts: pp, segs: segs.map(g => Object.assign(g, { mark: g.mark })), snow, plow, meta: { route: rt.id, closed } });
        if (r) { r.markAt = s => { let m = segs[0].mark; for (let i = 1; i < segs.length; i++) if (s >= segs[i].s0) m = segs[i].mark; return m === 3 && bendAt(s) ? 4 : m; }; R.rk.push({ id, rt, off, len: run[run.length - 1].s - off }); }
      }
      run = [];
    };
    for (const q of pts) { if (q.out) flush(); else run.push(q); }
    flush();
  }
}
// a stretch's snow changed: the chunks of the road over it are re-draped and re-lit
R.touchKit = (rt, a, b) => { const K = window.TLXRK; if (!K || !R.rk) return; for (const e of R.rk) if (e.rt === rt) K.touch(e.id, a - e.off, b - e.off); };

// ---- snow poles (brøytestikker): orange, a reflector band near the top, leaning a little, both sides of the road
function poles(W) {
  const T = api.THREE, list = [], hash = new Set(), near = (x, z) => W.SITES.some(s => s.x !== undefined && Math.hypot(x - s.x, z - s.z) < Math.max(28, (s.clear || 0) * 0.5)) || W.STATIONS.some(t => t.x !== undefined && Math.hypot(x - t.x, z - t.z) < 26);
  let rnd = 9127; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  for (const rt of R.routes) for (const sg of rt.segs) {
    if (sg.street) continue;                                          // none in the villages
    let acc = ROADS.poleGap * 0.5;
    for (let i = 1; i < sg.pts.length; i++) {
      const [ax, az] = sg.pts[i - 1], [bx, bz] = sg.pts[i], L = Math.hypot(bx - ax, bz - az); acc += L;
      if (acc < (i >= 2 && i < sg.pts.length - 2 && turnR(sg.pts, i) < 300 ? ROADS.poleGapBend : ROADS.poleGap)) continue; acc = 0;
      const nx = -(bz - az) / L, nz = (bx - ax) / L;
      for (const sd of [-1, 1]) {
        const x = bx + nx * ROADS.poleOff * sd, z = bz + nz * ROADS.poleOff * sd, k = Math.round(x / 9) * 100000 + Math.round(z / 9);
        if (hash.has(k) || near(x, z) || W.isSea(x, z) || W.isWater(x, z)) continue;
        if (R.near(x, z).d < ROADS.poleOff - 0.8) continue;           // a pole that would stand in another road at a junction
        hash.add(k); list.push([x, z, rand() * 6.28, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.08]);
      }
    }
  }
  const mesh = window.TLXRK ? (TLXRK.init(api), TLXRK.poles(list, ROADS.poleH)) : null;      // RD1: the road kit makes the poles (shaft, reflector band that catches the headlight)
  R.poles = list.length; R.poleList = list; R.poleMesh = mesh;
}

// ---- the chart: roads painted onto the relief under the Map app and the minimap. The dark casing goes on once and a
// copy of the chart is kept; the road colours are drawn over that copy again whenever a stretch snows in or is plowed
// (3.2): open roads orange, snowed-in stretches ice blue, the shut fell road dashed.
function paintMap(W) {
  const cv = W.map && W.map.canvas; if (!cv) return;
  const g = cv.getContext("2d"), k = W.map.scale;
  g.save(); g.lineCap = g.lineJoin = "round"; g.strokeStyle = "rgba(20,30,40,.35)"; g.lineWidth = 3.2;
  for (const rt of R.routes) for (const sg of rt.segs) if (!(rt.closed && !sg.street)) line(g, sg.pts, W.map);
  g.restore();
  R.mapBase = document.createElement("canvas"); R.mapBase.width = cv.width; R.mapBase.height = cv.height;
  R.mapBase.getContext("2d").drawImage(cv, 0, 0);
  paintRoads();
}
function line(g, pts, M) { g.beginPath(); pts.forEach(([x, z], i) => { const px = M.u(x), pz = M.v(z);   /* the canvas's own pixel for a place (16.3a3c) */ if (i) g.lineTo(px, pz); else g.moveTo(px, pz); }); g.stroke(); }
function paintRoads() {
  const W = api && api.world, cv = W && W.map && W.map.canvas; if (!cv || !R.mapBase) return;
  const g = cv.getContext("2d"), k = W.map.scale, h = W.half, M = W.map;
  g.save(); g.globalCompositeOperation = "copy"; g.drawImage(R.mapBase, 0, 0); g.restore();
  g.save(); g.lineCap = g.lineJoin = "round"; g.lineWidth = 1.7;
  for (const rt of R.routes) {
    for (const sg of rt.segs) {
      if (rt.closed && !sg.street) { g.strokeStyle = ROADS.mapClosed; g.setLineDash([4, 3]); line(g, sg.pts, M); g.setLineDash([]); }
      else if (sg.street || rt.closed) { g.strokeStyle = ROADS.mapCol; line(g, sg.pts, M); }
    }
    if (!rt.closed) for (const s of rt.seg) { g.strokeStyle = s.shut ? ROADS.mapSnow : ROADS.mapCol; for (const r of s.runs) line(g, r, M); }
  }
  g.restore();
  for (const f of R.paintX) { try { f(g, k, h, M); } catch (e) { /* a later system's marks never stop the roads being drawn */ } }
  R.paints = (R.paints || 0) + 1;
}
// 3.5c1: later systems draw their own marks over the roads (f(ctx, px per m, half the world, map): a place's pixel is map.u(x), map.v(z), never a sum with the half (16.3a3c)) and ask for a repaint when
// what a trip meets has changed (the trip cache is keyed by R.paints)
R.paintX = []; R.repaint = () => paintRoads();

/* ---- road snow (3.2): storms fill the roads, the council plow clears them, saved.
   State (save key x.sys.roads): { r: { routeId: { s: [snow per stretch 0..1], p: plow metres along the route or -1,
   w: hours the plow has been waiting for the weather } }, h: the game hour last settled, warned }. Each open road's
   stretch (ROADS.seg m) sets how hard its legs are plowed: k = ROADS.plow x (1 - snow), in steps of 0.05 so the snow
   field is re-read only when it has moved; the yard system then lets the snow drift back in (refill, at the storm's
   rate) or cuts it down at once when the plow comes through. Village streets, house yards and the quay stay plowed
   (they are separate legs, and the plow map takes the hardest plow over a cell). Nothing here touches the closed fell
   road. TLXR.status(id) -> "open" | "snowed in" | "closed"; TLXR.setSnow(id, v[, i]) for tests. */
const RS = () => TLX.state("roads");
function snowInit() {
  const st = RS(); if (!st) return;
  if (!st.r || typeof st.r !== "object") st.r = {};
  for (const rt of R.routes) {
    if (rt.closed) continue;
    let o = st.r[rt.id]; if (!o || typeof o !== "object" || !Array.isArray(o.s)) o = st.r[rt.id] = { s: [], p: -1, w: 0 };
    o.s = rt.seg.map((g, i) => Math.max(0, Math.min(1, +o.s[i] || 0)));     // a build with different stretches: pad / trim
    const t0 = Array.isArray(o.t) ? o.t : []; o.t = rt.seg.map((g, i) => (typeof t0[i] === "number" && isFinite(t0[i]) ? t0[i] : -1e6));   // 3.2b2: hour each stretch was last plowed (older saves: never)
    if (!(o.p >= 0 && o.p < rt.len)) o.p = -1; o.w = +o.w || 0;
    rt.st = o;
  }
  if (typeof st.h !== "number" || !isFinite(st.h)) st.h = -1;
  snowApply(true);
}
function snowStep(dh, HW) {                                                      /* HW (16.2d3b3): the hour being walked in a catch-up; the weather is that hour's, not today's */
  const WX = api.WX;
  for (const rt of R.routes) {
    const o = rt.st; if (!o) continue;
    let max = 0;
    rt.seg.forEach((g, i) => { if (!g.legs.length) return; const w = WX.at(g.mx, g.mz, HW); o.s[i] = Math.min(1, o.s[i] + dh * ROADS.fill * api.sstep(ROADS.fillA, ROADS.fillB, w)); if (o.s[i] > max) max = o.s[i]; });
    if (o.p < 0) {
      /* 4.2a: a road the player holds the plow contract for (tlx-plow.js sets R.hold) is left to the player */
      if (R.hold && R.hold(rt.id)) o.w = 0;
      else if (max >= ROADS.plowAt && WX.at(rt.pts[0][0], rt.pts[0][1], HW) < ROADS.plowWx) { o.w += dh; if (o.w >= ROADS.plowWait) { o.p = 0; o.w = 0; rt.outH = RS().h; } }   // outH: the hour it last set out (3.5c2a, not saved)
      else o.w = 0;
    }
    if (o.p >= 0) {
      const p0 = o.p; o.p += dh * ROADS.plowV;
      const H = RS().h, CVX = window.TLXCV;
      // 3.5c2a: between the lowered barriers of a convoy road the snow is left for the plow truck that leads the convoy
      rt.seg.forEach((g, i) => { if (g.a >= p0 - 1e-6 && g.a < o.p && !(CVX && CVX.keeps && CVX.keeps(rt.id, g.a))) { o.s[i] = 0; o.t[i] = H; } });
      if (o.p >= rt.len) o.p = -1;
    }
  }
}
function snowApply(all) {
  const legs = []; let paint = !!all;
  for (const rt of R.routes) {
    const o = rt.st; if (!o) continue;
    rt.seg.forEach((g, i) => {
      const q = Math.round(o.s[i] * 20) / 20;
      if (q !== g.q || (all && q > 0)) { g.q = q; const k = ROADS.plow * (1 - q); for (const Y of g.legs) Y.k = k; legs.push(...g.legs); R.touchKit(rt, g.a, g.a + ROADS.seg); }
      const shut = g.legs.length > 0 && o.s[i] >= ROADS.shut; if (shut !== g.shut) { g.shut = shut; paint = true; }
    });
  }
  if (legs.length) R.replowed = (R.replowed || 0) + api.world.replow(legs);
  if (paint) paintRoads();
  // a word when the roads drift shut, and when the plow has opened them again
  const st = RS(), shutR = R.routes.filter(rt => rt.seg.some(g => g.shut));
  if (R.noted) for (const [id, why] of R.noted) if (why === "convoy" ? shutR.some(rt => rt.id === id) || !(window.TLXCV && TLXCV.barOn && TLXCV.barOn(id)) : why !== "closed" && !shutR.some(rt => rt.id === id)) R.noted.delete(id);   // open again: the next storm warns afresh
  if (!all && api.started() && !R.mute) {
    if (shutR.length && !st.warned) { st.warned = true; api.toast("The " + shutR[0].name + (shutR.length > 1 ? " and others are" : " is") + (shutR.every(rt => R.hold && R.hold(rt.id)) ? " drifting shut. It is on your plow contract." : " drifting shut. The council plow goes out once the storm eases.")); }
    else if (!shutR.length && st.warned && R.routes.every(rt => !rt.st || rt.st.p < 0)) { st.warned = false; api.toast("The plow's been round: the roads are open again."); }
  } else if (all) st.warned = shutR.length > 0;
}
function snowTick() {
  const st = RS(); if (!R.ready || !st || !st.r) return;
  const H = api.GS.hour;
  if (!Number.isFinite(st.h) || st.h < 0 || H < st.h) { st.h = H; return; }      /* (a damaged clock stepped the snow by NaN) */
  const dh = H - st.h; if (dh < 0.02) return;
  st.h = H;
  if (dh > ROADS.skip) snowLong(dh, H);
  else snowStep(dh);
  snowApply(false);
}
/* ---- 16.2d3b3: a jump of the clock (a night's sleep, the summer skip, a trip to another land).
   It was: every road open, every stretch that had snow "plowed an hour ago". So a return in the middle of a storm found
   bare roads (and scraped ones, on any cold day, after a month away), and a contract road never had snow waiting.
   Now: the council's plow went round as you left (every stretch clear, cut at the START of what is walked), and the
   last ROADS.walk hours of the jump (all of a shorter one) are walked ROADS.walkStep at a time by each hour's own
   weather: a storm in them fills the roads, the plow sets out when it eases and works along, and a road you hold the
   plow contract for is left to you, as at home. Road snow has a short memory (the plow clears a road within hours of
   a storm easing), so three days are enough: a longer walk ends in the same roads. R.long = the last jump, for tests. */
ROADS.walk = 72; ROADS.walkStep = 0.25;
function snowLong(dh, H) {
  const st = RS(), W = Math.max(0, Math.min(dh, +ROADS.walk || 0)), H0 = H - W, t0 = performance.now();
  for (const rt of R.routes) if (rt.st) { rt.st.s.forEach((v, i) => { if (v > 0.02) rt.st.t[i] = H0; }); rt.st.s.fill(0); rt.st.p = -1; rt.st.w = 0; }
  let n = 0;
  try { for (let h = H0; h < H - 1e-6 && n < 2000;) { const d = Math.min(Math.max(0.05, +ROADS.walkStep || 0.25), H - h); h += d; st.h = h; snowStep(d, h); n++; } }
  finally { st.h = H; }
  R.long = { dh, w: W, n, h: H, ms: Math.round((performance.now() - t0) * 10) / 10 };
}
R.snowTick = () => snowTick();
R.status = id => { const rt = R.routes.find(r => r.id === id); return !rt ? null : rt.closed ? "closed" : rt.seg.some(g => g.shut) ? "snowed in" : "open"; };
R.setSnow = (id, v, i) => { for (const rt of R.routes) if (rt.st && (id === null || rt.id === id)) rt.st.s.forEach((_, j) => { if (i === undefined || i === j) rt.st.s[j] = Math.max(0, Math.min(1, v)); }); snowApply(false); };
// 3.5c2a: a plow truck's blade reaches the stretch at s m along the route: cut down at once. Returns the snow it found.
// quiet (4.1a2, the player's own blade): the "plow's been round" line is not said, the caller says its own.
R.plowSeg = (id, s, quiet) => {
  const rt = R.routes.find(r => r.id === id); if (!rt || !rt.st) return 0;
  const i = Math.floor(s / ROADS.seg); if (!(i >= 0 && i < rt.st.s.length)) return 0;
  const was = rt.st.s[i];
  if (was > 0.02) { rt.st.s[i] = 0; rt.st.t[i] = api.GS.hour; R.mute = !!quiet; try { snowApply(false); } finally { R.mute = false; } if (quiet) RS().warned = R.routes.some(r => r.seg.some(g => g.shut)); }
  return was;
};
R.snowAt = (x, z) => { const n = R.near(x, z); if (!n.route || !n.route.st) return n.route && n.route.closed ? 1 : 0; let b = 0, bd = Infinity; n.route.seg.forEach((g, i) => { if (!g.legs.length) return; const d = Math.hypot(g.mx - x, g.mz - z); if (d < bd) { bd = d; b = i; } }); return n.route.st.s[b]; };

/* ---- 3.2b2: a scraped road. The council plow's blade cuts a road down to the hard ice, and in a cold snap the traffic
   polishes the wheel tracks bare: two lanes, wheel tracks ROADS.scrTr m either side of the crown, about 0.3 m wide each,
   while the snow between the ruts and the shoulders stays hard pack. A stretch is scraped while the cut is fresh (plowed under
   ROADS.scrFresh game hours ago, gone by ROADS.scrGone), still clear of new snow (fading out by ROADS.scrSnow) and the air
   is cold (month temperature + 3 x the weather there, as the Weather app reads it: nothing at -3 degrees, full at -7, so a clear November day (-4) barely scrapes and December
   to March (-8 to -11 clear) do. A storm fills the stretch long before it warms it). TLXR.scrapeF(x, z) -> 0..1 for the stretch there (fresh x clear x cold);
   TLXR.scraped(x, z, lx, lz) -> 0..1 under a sled with left unit vector (lx, lz): track 0.5 + each ski 0.25, each by how
   squarely it sits in a wheel track. Saved: x.sys.roads.r[id].t = the game hour each stretch was last plowed (older saves:
   never, so nothing is scraped until the plow next goes out). The sled's drag, ski sparks, the scrape in the hiss and the
   "Scraped road" line live in tracklayer.js (P.scr). TLXR.setPlowed(id, hoursAgo) for tests. */
ROADS.scrTr = [0.8, 2.4]; ROADS.scrIn = 0.12; ROADS.scrOut = 0.28; ROADS.scrFresh = 8; ROADS.scrGone = 20; ROADS.scrSnow = 0.1;
ROADS.scrCold = [-3, -7]; ROADS.scrSki = 0.55;
let SCRC = { t: -1, v: 0 };
function scrCold() {
  const now = api.GS.hour; if (Math.abs(now - SCRC.t) < 0.02) return SCRC.v;   // re-read about once a game minute
  const WX = api.WX, m = api.CAL.now().m, P = api.P, t = WX.temp(m) + 3 * WX.at(P.x, P.z);
  SCRC = { t: now, v: api.sstep(ROADS.scrCold[0], ROADS.scrCold[1], t), temp: t }; return SCRC.v;
}
function scrStretch(n) {
  const rt = n.route; if (!rt || rt.closed || !rt.st || !rt.st.t) return 0;
  const i = Math.min(rt.seg.length - 1, Math.max(0, Math.floor(n.s / ROADS.seg))), st = rt.st, H = api.GS.hour;
  if (!rt.seg[i].legs.length) return 0;
  const age = H - st.t[i]; if (!(age >= -0.01)) return 0;
  return (1 - api.sstep(ROADS.scrFresh, ROADS.scrGone, age)) * (1 - api.sstep(0.02, ROADS.scrSnow, st.s[i]));
}
const scrBand = d => { let b = 0; for (const c of ROADS.scrTr) b = Math.max(b, 1 - api.sstep(ROADS.scrIn, ROADS.scrOut, Math.abs(d - c))); return b; };
R.scrapeF = (x, z) => { if (!R.ready) return 0; const n = R.near(x, z); if (!n.route || n.d > ROADS.half + 1.5) return 0; const f = scrStretch(n); return f > 0 ? f * scrCold() : 0; };
R.scraped = (x, z, lx, lz) => {
  if (!R.ready) return 0;
  const n = R.near(x, z); if (!n.route || n.d > ROADS.half + 1.5) return 0;
  const f = scrStretch(n); if (f <= 0) return 0;
  const c = scrCold(); if (c <= 0) return 0;
  const k = ROADS.scrSki, a = R.near(x + lx * k, z + lz * k), b = R.near(x - lx * k, z - lz * k);
  return f * c * (0.5 * scrBand(n.d) + 0.25 * scrBand(a.d) + 0.25 * scrBand(b.d));
};
R.scrTemp = () => (scrCold(), SCRC.temp);
R.setPlowed = (id, ago) => { const H = api.GS.hour; for (const rt of R.routes) if (rt.st && (id === null || rt.id === id)) { rt.st.s.fill(0); rt.st.t.fill(H - ago); } snowApply(false); };

/* ---- 3.2b: what the roads mean for a trip. The road graph is the routes' waypoints (villages, the quay, the stations)
   joined by each route's stretch between them. A trip anchors each end to a waypoint within ROADS.node m (in a village,
   at a station), else to the road it stands on (within ROADS.anchor m, at its distance along that road), else to the
   nearest waypoint within ROADS.reach m (a farm off a village's street); anything
   further out is sled country and the roads don't come into it. The shortest way through the graph is checked stretch by
   stretch: a snowed-in stretch on it, or the shut fell road, is what the compass and the Jobs app warn about.
   TLXR.trip(x0, z0, tgt) -> { route, why: "snowed in" | "closed" } or null; TLXR.tripWarn(...) -> the short text.
   TLXR.drift(x, z) -> the pickup's stuck line when it sits on a drifted (or shut) road, else "". */
ROADS.anchor = 60; ROADS.reach = 350; ROADS.node = 150;
let RG = null;
function roadGraph() {
  if (RG) return RG;
  const W = api.world, E = [], nodes = new Map();
  for (const r of ROADS.routes) {
    const rt = R.routes.find(q => q.id === r.id); if (!rt || !rt.cum) continue;
    const st = [];
    for (const id of r.via) {
      const p = place(id, W); if (!p) continue;
      let bi = 0, bd = Infinity; rt.pts.forEach((q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < bd) { bd = d; bi = i; } });
      st.push({ id, s: rt.cum[bi] }); if (!nodes.has(id)) nodes.set(id, { x: p.x, z: p.z });
    }
    for (let i = 1; i < st.length; i++) E.push({ u: st[i - 1].id, v: st[i].id, rt, s0: st[i - 1].s, s1: st[i].s });
  }
  return RG = { E, nodes };
}
function anchor(x, z, id) {
  const g = roadGraph();
  if (id && g.nodes.has(id)) return { node: id };
  let best = null, bd = ROADS.reach; for (const [k, p] of g.nodes) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = k; } }
  if (best && bd <= ROADS.node) return { node: best };                    // in a village (or at a station): its waypoint
  const n = R.near(x, z); if (n.route && n.d <= ROADS.anchor) return { rt: n.route, s: n.s };
  return best ? { node: best } : null;
}
function tripPath(A, B) {
  const g = roadGraph(), E = g.E.slice(), key = (a, nm) => a.node || nm;
  const ka = key(A, "@A"), kb = key(B, "@B");
  if (ka === kb) return [];
  const on = (e, a) => a.rt === e.rt && a.s >= Math.min(e.s0, e.s1) - 1 && a.s <= Math.max(e.s0, e.s1) + 1;
  for (const [a, k] of [[A, ka], [B, kb]]) if (!a.node) for (const e of g.E) if (on(e, a)) { E.push({ u: k, v: e.u, rt: e.rt, s0: a.s, s1: e.s0 }, { u: k, v: e.v, rt: e.rt, s0: a.s, s1: e.s1 }); }
  if (!A.node && !B.node && A.rt === B.rt && g.E.some(e => on(e, A) && on(e, B))) E.push({ u: ka, v: kb, rt: A.rt, s0: A.s, s1: B.s });
  const dist = new Map([[ka, 0]]), prev = new Map(), done = new Set();
  for (;;) {
    let u = null, du = Infinity; for (const [k, d] of dist) if (!done.has(k) && d < du) { du = d; u = k; }
    if (u === null) return null; if (u === kb) break; done.add(u);
    for (const e of E) { const w = e.u === u ? e.v : e.v === u ? e.u : null; if (w === null || done.has(w)) continue; const d = du + Math.abs(e.s1 - e.s0); if (d < (dist.has(w) ? dist.get(w) : Infinity)) { dist.set(w, d); prev.set(w, e); } }
  }
  const out = []; for (let k = kb; k !== ka;) { const e = prev.get(k); out.push(e); k = e.u === k ? e.v : e.u; }
  return out.reverse();
}
const TRIPC = new Map();
R.trip = (x0, z0, tgt) => {
  if (!R.ready || !tgt || tgt.x === undefined) return null;
  const k = Math.round(x0 / 30) + "," + Math.round(z0 / 30) + "|" + Math.round(tgt.x) + "," + Math.round(tgt.z) + "|" + (R.paints || 0);
  if (TRIPC.has(k)) return TRIPC.get(k);
  if (TRIPC.size > 64) TRIPC.clear();
  let res = null;
  const A = anchor(x0, z0), B = anchor(tgt.x, tgt.z, tgt.id === undefined ? null : tgt === api.world.depot ? "depot" : tgt.id);
  const path = A && B ? tripPath(A, B) : null;
  let cur = A && (A.node || "@A");
  if (path) for (const e of path) {
    const fwd = e.u === cur, sa = fwd ? e.s0 : e.s1, sb = fwd ? e.s1 : e.s0; cur = fwd ? e.v : e.u;   // the way this trip drives the stretch
    if (e.rt.closed) { res = { route: e.rt, why: "closed" }; break; }
    const lo = Math.min(e.s0, e.s1), hi = Math.max(e.s0, e.s1);
    if (e.rt.seg.some(g => g.shut && g.a < hi && g.a + ROADS.seg > lo)) { res = { route: e.rt, why: "snowed in" }; break; }
    const cvn = window.TLXCV && TLXCV.barOn ? TLXCV.barOn(e.rt.id, sa, sb) : "";   // 3.5c1: plowed, but the way in is past a barrier still down for the convoy
    if (cvn) { res = { route: e.rt, why: "convoy", note: cvn }; break; }
  }
  TRIPC.set(k, res); return res;
};
// 3.5b3a: metres by road between two points (each anchored as above), or null when the roads don't join them
R.tripDist = (x0, z0, x1, z1) => {
  if (!R.ready) return null;
  const A = anchor(x0, z0), B = anchor(x1, z1), path = A && B ? tripPath(A, B) : null; if (!path) return null;
  let d = 0; for (const e of path) d += Math.abs(e.s1 - e.s0); return d;
};
// 5.4b2b: the line driven by road between two points (each anchored as above), as the routes' own points [[x, z], ...]:
// [] when both ends share a waypoint, null when the roads don't join them
R.tripLine = (x0, z0, x1, z1) => {
  if (!R.ready) return null;
  const A = anchor(x0, z0), B = anchor(x1, z1), path = A && B ? tripPath(A, B) : null; if (!path) return null;
  const out = []; let cur = A.node || "@A";
  for (const e of path) {
    const fwd = e.u === cur, sa = fwd ? e.s0 : e.s1, sb = fwd ? e.s1 : e.s0; cur = fwd ? e.v : e.u;
    const c = e.rt.cum, p = e.rt.pts, n = p.length;
    const at = s => { let i = 0; while (i < n - 2 && c[i + 1] <= s) i++; const L = (c[i + 1] - c[i]) || 1, t = Math.max(0, Math.min(1, (s - c[i]) / L)); return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]; };
    out.push(at(sa));
    if (sb > sa) { for (let i = 0; i < n; i++) if (c[i] > sa + 0.5 && c[i] < sb - 0.5) out.push([p[i][0], p[i][1]]); }
    else for (let i = n - 1; i >= 0; i--) if (c[i] < sa - 0.5 && c[i] > sb + 0.5) out.push([p[i][0], p[i][1]]);
    out.push(at(sb));
  }
  return out;
};
R.tripWarn = (x0, z0, tgt) => { if (tgt && tgt.isSnow) return ""; /* 4.2a: the target IS the snowed-in stretch (a plow contract) */ const t = R.trip(x0, z0, tgt); return !t ? "" : t.why === "closed" ? `${t.route.name} shut for the winter` : t.why === "convoy" ? `${t.route.name}: ${t.note}` : `${t.route.name} snowed in`; };
// beta 0149 #1: the minimalist HUD hides the old compass row, so a job whose way runs over a snowed-in stretch also gets a
// toast, once per road per storm (the note clears when that road is open again; the fell road's once per session).
// updGameHud calls this with job = true only when the target is a real job (not the idle "quay" arrow).
R.noted = new Map();
R.tripNote = (x0, z0, tgt, job) => {
  if (tgt && tgt.isSnow) return "";
  const t = R.trip(x0, z0, tgt); if (!t) return "";
  const w = t.why === "closed" ? `${t.route.name} shut for the winter` : t.why === "convoy" ? `${t.route.name}: ${t.note}` : `${t.route.name} snowed in`;
  if (job && api.started() && !R.noted.has(t.route.id)) {
    R.noted.set(t.route.id, t.why);
    const to = tgt.name && typeof tgt.name === "string" ? ` on the way to ${tgt.name}` : " on your way";
    api.toast(t.why === "convoy" ? `Heads up: the barrier is down on the ${t.route.name}${to}: ${t.note}. A sled goes round it.` : t.why === "closed" ? `The ${t.route.name}${to} is shut for the winter. Take the sled.` : `Heads up: the ${t.route.name} is snowed in${to}. A pickup won't get through till the plow's been; a sled will.`);
  }
  return w;
};
R.drift = (x, z) => {
  const n = R.near(x, z); if (!n.route || n.d > ROADS.half + 2.5) return "";
  if (n.route.closed) return `The ${n.route.name} is shut for the winter and nobody plows it. Take the sled.`;
  const st = n.route.st, i = Math.min(n.route.seg.length - 1, Math.max(0, Math.floor(n.s / ROADS.seg)));
  return st && st.s[i] >= ROADS.shut ? "The road's drifted shut. Wait for the plow or take the sled." : "";
};
// the Map app's road legend: the three road colours, with how many roads are snowed in right now
R.legend = () => {
  if (!R.ready || !R.routes.length) return "";
  const n = R.routes.filter(rt => !rt.closed && rt.seg.some(g => g.shut)).length;
  const sw = (st, dash) => `<i class="trl" style="border-top:3px ${dash ? "dashed" : "solid"} ${st}"></i>`;
  return `<span>Roads</span><em>${sw(ROADS.mapCol)}open</em><em>${sw(ROADS.mapSnow)}snowed in${n ? ` <b>${n}</b>` : ""}</em><em>${sw(ROADS.mapClosed, 1)}closed</em>` + (window.TLXCV && TLXCV.legend ? TLXCV.legend() : "");
};

TLX.register({
  id: "roads", v: 3,
  state0: () => ({ r: {}, h: -1, warned: false }),
  migrate: st => Object.assign({ r: {}, h: -1, warned: false }, st || {}),
  init(a) { api = a; try { build(a.world); snowInit(); } catch (e) { console.error("TLX roads", e); R.err = String(e); } },
  tick(dt) { try { if (window.TLXRK) { TLXRK.tick(dt); TLXRK.headTick(); } } catch (e) { if (!R.kitErr) console.error("TLX roadkit tick", e); R.kitErr = String(e); } try { snowTick(); } catch (e) { if (!R.tickErr) console.error("TLX roads tick", e); R.tickErr = String(e); } },
  save() { const st = RS(); if (st && st.r) for (const k in st.r) { const o = st.r[k]; if (o && Array.isArray(o.s)) o.s = o.s.map(v => Math.round(v * 1000) / 1000); if (o && Array.isArray(o.t)) o.t = o.t.map(v => v < -1e5 ? -1e6 : Math.round(v * 100) / 100); if (o && o.p >= 0) o.p = Math.round(o.p); } if (st && st.h >= 0) st.h = Math.round(st.h * 1000) / 1000; }
});
})();
