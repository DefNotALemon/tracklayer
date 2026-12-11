// w1_roadfit (art & world lane, loop/ART.md item 1): the road model lies ON plowed ground everywhere, and no snow stands up
// through it.
//
// What was wrong (W0 stills 82_play_street_*): pale flat slabs lay on the street either side of the sled. They were the
// fine snow patch showing through the road kit's surface. The kit (tlx-roadkit.js) drapes its ribbon on surf(), but the
// plow only cleared a capsule of the street's nominal half width (tracklayer.js addLane, r 2.4): a free end's turning
// place (half width 4.4 m + shoulder), a junction's corner fillets and a flared mouth are wider than that, so their
// asphalt climbed 0.6 m onto the unplowed snow beside the lane, and between two ribbon columns the snow's rounded ramp
// stood above the ribbon's flat triangle: a white wedge with ruler edges, on the road.
//
// Measured over EVERY road chunk and junction patch on the map (TLXRK.fillAll first), in winter, for the hard surface
// (asphalt + shoulder; stretches drawn as snowed in are skipped, the shader discards them):
//   poke   m² of hard surface with the snow more than POKE (5 cm) above it (triangle centroid and edge midpoints)
//   bare   m² of ASPHALT lying on ground the plow has not cleared (yardAt < 0.45)
// Asserts: unplowed asphalt <= BARE_MAX m² on the whole map (v342: 116.5; with the kit's clearing 2.4); none of either at
// the place the W0 tour stood (the west end of Kaigata: v342 poke 40.9 m², bare 31.3 m²); the kit's clearing follows a
// stretch's road snow (a leg's plow strength drops with it and comes back); and a ratchet on the
// whole map's poke area (v342: 346 m²; now ~219, of which ~103 on asphalt). What is left is not the plow's: the Gamvik
// road's causeway (the 4 m ground grid's facets stand through the ribbon's shoulder, 1484 -2832), the junction on the
// quay's edge (-1302 -428) and 6-14 cm swells of packed snow between two rings on plain stretches. ART.md lists the
// first two as their own items. The worst 15 chunks are printed with where they are.
//
//   tools/playtest/run.sh tools/playtest/scenarios/w1_roadfit.mjs <outdir>     NOSTILLS=1 skips the two stills
import { boot, ev, shot, sleep, done } from "../lib.mjs";
const POKE_MAX = +(process.env.POKE_MAX || 250), BARE_MAX = +(process.env.BARE_MAX || 8);
let fails = 0; const FAIL = m => { fails++; console.log("FAIL", m); }, OK = m => console.log("ok  ", m);
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev("tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; QG.on = false; QG.apply && QG.apply(0); true");
await sleep(1200);
await ev(`(() => {
  window.__fit = (near) => { const RK = TLXRK, NC = 19, POKE = 0.05; RK.fillAll();
    const out = { chunks: 0, hard: 0, poke: 0, pokeA: 0, bare: 0, asph: 0, worst: [], yards: YARDS.length, ends: RK.stats.ends, nodes: RK.nodes.filter(n => !n.dead).length };
    for (const ch of RK.chunks) { if (!ch.mesh.visible) continue; if (near && Math.hypot(ch.x - near.x, ch.z - near.z) > near.r) continue;
      const g = ch.mesh.geometry, p = g.attributes.position.array, rd = g.attributes.aRd.array, ix = g.index.array, V = ch.node ? ch.node.tpl.V : null;
      const ciOf = vi => { if (!V) return Math.abs(vi % NC - 9); const v = V[vi]; return v.t === "fringe" ? 3 + v.q : v.t === "chord" ? Math.abs(v.c - 9) : 3; };
      let cp = 0, cb = 0, cpa = 0, wp = 0, wx = 0, wz = 0; out.chunks++;
      for (let t = 0; t < ix.length; t += 3) { const a = ix[t], b = ix[t + 1], c = ix[t + 2], ca = ciOf(a), cb2 = ciOf(b), cc = ciOf(c), cm = Math.max(ca, cb2, cc);
        if (cm > 5) continue; if (Math.max(rd[a * 4 + 2], rd[b * 4 + 2], rd[c * 4 + 2]) >= 0.8) continue;
        const ax = p[a * 3], ay = p[a * 3 + 1], az = p[a * 3 + 2], bx = p[b * 3], by = p[b * 3 + 1], bz = p[b * 3 + 2], cx = p[c * 3], cy = p[c * 3 + 1], cz = p[c * 3 + 2];
        const A = Math.abs((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) / 2; if (A < 1e-4) continue; out.hard += A;
        let pk = -9; for (const [u, v, w] of [[1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]]) { const x = ax * u + bx * v + cx * w, z = az * u + bz * v + cz * w, y = ay * u + by * v + cy * w; pk = Math.max(pk, surf(x, z) - y); }
        if (pk > POKE) { out.poke += A; cp += A; if (cm <= 3) { out.pokeA += A; cpa += A; } if (pk > wp) { wp = pk; wx = (ax + bx + cx) / 3; wz = (az + bz + cz) / 3; } }
        if (cm <= 3) { out.asph += A; if (yardAt((ax + bx + cx) / 3, (az + bz + cz) / 3) < 0.45) { out.bare += A; cb += A; if (!wp) { wx = (ax + bx + cx) / 3; wz = (az + bz + cz) / 3; } } }
      }
      if (cp > 0.05 || cb > 0.3) out.worst.push({ id: ch.node ? "node" : ch.sp.road.id, ends: ch.node ? ch.node.arms.length + " arms" : ch.sp.ends.map(e => e ? e.type : "-").join("/"), poke: +cp.toFixed(2), pokeA: +cpa.toFixed(2), bare: +cb.toFixed(1), max: +wp.toFixed(2), x: Math.round(wx), z: Math.round(wz) });
    }
    out.worst.sort((a, b) => b.pokeA * 8 + b.poke + b.bare - a.pokeA * 8 - a.poke - a.bare); out.nWorst = out.worst.length; out.worst = out.worst.slice(0, 15);
    for (const k of ["hard", "poke", "pokeA", "bare", "asph"]) out[k] = +out[k].toFixed(1); return out; };
  return true; })()`);
const all = await J("__fit()");
console.log(`roads: ${all.chunks} chunks, ${all.nodes} junctions, ${all.ends} free ends, ${all.yards} plow legs; hard surface ${all.hard} m², asphalt ${all.asph} m²`);
console.log(`snow through the road: ${all.poke} m² (asphalt ${all.pokeA} m², the rest shoulder); asphalt on unplowed ground: ${all.bare} m²; chunks with either: ${all.nWorst}`);
console.log("the kit's own clearing:", await ev("JSON.stringify(TLXRK.fit ? { legs: TLXRK.fit.legs.length, rings: TLXRK.fit.rings, nodes: TLXRK.fit.nodes, err: TLXRK.fit.err || null, buildMs: TLXRK.stats.ms } : null)"));
for (const w of all.worst) console.log("   ", JSON.stringify(w));
all.poke <= POKE_MAX ? OK(`snow through the road surface, whole map: ${all.poke} m² <= ${POKE_MAX} (v342: 346)`) : FAIL(`snow stands through the road surface: ${all.poke} m² > ${POKE_MAX}`);
all.yards === (+process.env.YARDS || all.yards) ? OK(`the kit's clearing is not listed as lanes (YARDS ${all.yards})`) : FAIL(`YARDS ${all.yards}`);
all.bare <= BARE_MAX ? OK(`the asphalt lies on plowed ground (${all.bare} m² off it <= ${BARE_MAX})`) : FAIL(`asphalt on unplowed ground: ${all.bare} m² > ${BARE_MAX}`);
const spots = await J(`(() => { const st = TOWNG.lines.find(l => l[4] === "Kaigata") || TOWNG.lines[1], r = TLXR.routes[0], p = r.pts[Math.floor(r.pts.length * 0.3)]; return [{ n: "Kaigata's west end", x: st[0], z: st[1], r: 30 }, { n: "fv888 at 30 %", x: p[0], z: p[1], r: 60 }]; })()`);
{ const s = spots[0], f = await J(`__fit(${JSON.stringify(s)})`); f.poke <= 1 && f.bare <= 1.5 ? OK(`${s.n}: poke ${f.poke} m², unplowed asphalt ${f.bare} m² (${f.chunks} chunks)`) : FAIL(`${s.n}: poke ${f.poke} m², unplowed asphalt ${f.bare} m² ${JSON.stringify(f.worst.slice(0, 3))}`);
  const g = await J(`__fit(${JSON.stringify(spots[1])})`); console.log(`    ${spots[1].n} (not asserted): poke ${g.poke} m² (asphalt ${g.pokeA}), unplowed asphalt ${g.bare} m²`); }
// the clearing follows the road snow: a leg on a network road whose stretch snows in to 0.6 is plowed 0.4 as hard, and comes back
{ const r = await J(`(() => { const RK = TLXRK, L = RK.fit.legs.find(q => q.road.plow && q.road.meta && q.road.meta.route && Math.abs(q.k - 0.9) < 1e-3 && q.x !== q.x2); if (!L) return null;
    const rt = TLXR.routes.find(q => q.id === L.road.meta.route);
    const mx = (L.x + L.x2) / 2, mz = (L.z + L.z2) / 2, k0 = L.k, y0 = yardAt(mx, mz);
    /* which stretch the leg reads: find it by trying each (the stretch length is tlx-roads' own number) */
    let hit = -1; for (let i = 0; i < rt.st.s.length && hit < 0; i++) { const w = rt.st.s[i]; rt.st.s[i] = 0.6; if (Math.abs(L.road.plow(L.s) - 0.9 * 0.4) < 1e-6) hit = i; rt.st.s[i] = w; }
    if (hit < 0) return { none: 1, id: L.road.id };
    const w = rt.st.s[hit]; rt.st.s[hit] = 0.6; RK.touch(L.road.id, L.s - 1, L.s + 1); const k1 = L.k, y1 = yardAt(mx, mz);
    rt.st.s[hit] = w; RK.touch(L.road.id, L.s - 1, L.s + 1); const k2 = L.k, y2 = yardAt(mx, mz);
    return { id: L.road.id, s: Math.round(L.s), k0, k1, k2, y0: +y0.toFixed(2), y1: +y1.toFixed(2), y2: +y2.toFixed(2), legs: RK.fit.legs.filter(q => q.road.plow).length }; })()`);
  if (!r) console.log("    (no clearing leg on a network road: the snow-follow check is skipped)");
  else if (r.none) FAIL("no stretch of " + r.id + " drives its clearing leg's plow number");
  else Math.abs(r.k1 - 0.36) < 0.01 && Math.abs(r.k2 - r.k0) < 1e-6 && r.y1 <= r.y0 + 1e-6 && Math.abs(r.y2 - r.y0) < 0.02 ? OK(`the clearing follows the road snow (${r.id} at ${r.s} m: k ${r.k0} -> ${r.k1} -> ${r.k2}, plowed ${r.y0} -> ${r.y1} -> ${r.y2}; ${r.legs} such legs)`) : FAIL("the clearing does not follow the road snow: " + JSON.stringify(r)); }
if (!process.env.NOSTILLS) {
  const s = spots[0];
  await ev(`(() => { P.x = ${s.x}; P.z = ${s.z}; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0; P.yaw = Math.PI / 2; CRASH.cool = 1; recenter(P.x, P.z, true); camState.init = false; return true; })()`);
  await sleep(3500); await ev("TLXRK.fillAll(); true"); await sleep(800); await shot("w1_kaigata_west_chase");
}
if (fails) console.log("FAILS", fails);
await done(fails ? 1 : 0);
