// Tracklayer — boats (expansion slices 14.1-14.4b3, loop/EXPANSION.md milestone 14; the handline is tlx-seafish.js, through TLXB.addOn). Loaded after tlx-vehicles.js, before tracklayer.js.
//
// WHAT IT IS. A 4.6 m aluminium skiff with a 20 hp tiller outboard, bought at the garage (Boats tab) and moored at a timber
// jetty on piles (the småbåthavn) off the lowest bit of shore near the quay: the concrete quay stands ~9 m above the water,
// and nobody climbs into a skiff from that. The skiff is a vehicle like the pickup: tlx-vehicles.js owns the records, the
// swap of P, the save, the nearest-vehicle rule and the mount key; this file plugs in through TLXV.addKind with the parts
// that differ (model, water physics, getting in and out). It saves nothing of its own: the boat is a record in x.vehicles.
//
// THE WATER. Displacement hull with a planing hump: thrust is power-limited (20 hp through a prop, ~55% of it), drag ~ k v^2
// plus a hump round 4-5 m/s, so it struggles onto the plane and tops out near 10-11 m/s with one aboard. The keel kills most
// sideways slip; the tiller needs flow (thrust or way on) to turn the boat; reverse is 40%. Waves come from the weather
// (GS.storm, WX): the hull heaves, pitches and rolls over the swell and slams at speed in a sea. The shallows ground it
// (the draft, 0.32 m, against the depth at the bow / stern): it stops with a scrape, dents above 2.5 m/s, and backs off
// in reverse. Land and lake ice are land. If anything (a reset, a bad save) leaves it out of the water, it goes back to
// the last water it floated on.
//
// GETTING IN AND OUT. From the jetty's planks or any low shore (dry, unblocked ground within ~1.1 m of the gunwale, no
// more than 1.4 m above the water): walk to the gunwale, step down in with one foot, weight across (the boat heels),
// the other foot, turn and sit at the tiller. Getting out is the same backwards onto the nearest such spot.
//
// THE BOATS APP AND THE TOW HOME (14.4a). Once you own a boat the tablet has a Boats app: each boat's hull, fuel, cargo and
// where she lies, a marker for the Map, the jetties by sea, and a tow back to her berth at the quay jetty by the harbour
// boat for a fee by the distance by sea. An empty tank at sea calls the same tow with the help control.
//
// THE BOATYARD (14.4b1). A slip and a red shed beside the quay jetty (Kjøllefjord Båt & Motor). Dents from groundings are
// mended there for so much a point of hull, with the boat at the quay jetty and nobody in her: from the Boats app's
// Boatyard card, or on foot at the shed's side door with the use control.
//
// THE HAUL-OUT AND STORM WEAR (14.4b3). A boat left afloat in a blow chafes (option `stormwear`); for a fee the yard
// lifts her out onto the cradle by the shed, where nothing wears her, and launches her again when asked (the Boats
// app's card, or the Yard tab at the yard's counter). Its own small system `x.sys.boats` runs the wear by the clock.
//
// tracklayer.js hooks for this file: VEH.floor (the jetty planks in walkFloor and past the sea wall in footStep) and the
// "B" pin on the Map. Place comes from api.world (depot, sea mask, ground), never a Nordkinn constant.
(() => {
"use strict";

const ROW = { id: "skiff", name: "Fjordsnekka 460", kind: "skiff", boat: true, year: 2021, cost: 2600,
  blurb: "A 4.6 m welded aluminium skiff with a 20 hp tiller outboard. Open to the weather, light, quick on flat water.",
  mass: 330, power: 14700, fmax: 1500, top: 10.8, fuel: 25, burn: 1, slots: 4, cold: 1.25,
  len: 4.6, wid: 1.72, draft: 0.32, hitchKg: 0, hitchZ: 0,
  eye: [-0.22, 1.08, -1.42], seat: { x: -0.22, z: -1.55, y: 0.30 },
  hb: 0.85, hl: 2.3, floor: -0.14, plant: { x: 0.42, z0: -1.1, z1: 1.2 },
  spec: "4.6 m welded aluminium · 20 hp tiller outboard",
  how: "Fast on flat water, wet and cold in a blow; the fjords never freeze, the lakes do. Mind the shallows: she draws 32 cm." };
const HB = 0.85, HL = 2.3;                                                     // half beam, half length (m): the skiff's, and the BERTH BOX every jetty, berth and the yard are sited for (no hull may be bigger)
const FLOOR = -0.14, GUN = 0.48;                                               // the skiff's floor inside and her gunwale amidships (boat frame, waterline = 0)
const MAX_BOATS = 2;
/* ---------------- more than one hull (14.5b1) ----------------
   HULLS is the table of boats this file can sell, float and berth; the skiff is its first row and was once the only
   one (`ROW` everywhere). A row carries what differs from boat to boat: the vehicle numbers tlx-vehicles.js reads
   (id, name, kind, cost, mass, fuel, slots, cold, eye), the water numbers (power, fmax, top, draft, burn), her box
   (hb half beam, hl half length, floor, bw(z) the half beam along her, seat, plant: where a boot lands inside) and
   the garage's words (spec, how, blurb). Every hull is a tlx-vehicles kind of its own (TLXV.addKind per row) sharing
   one implementation; a record's hull is defOf(r), a runtime's is R.def. What is the PLACE's stays one size: the
   berths, the jetties' piles and the yard's slip are sited once at boot for the berth box above, MAX_BOATS counts
   all your boats together, and the tow, the yard, the haul-out, storm wear and the crossing take any hull.
   TLXB.addHull(row) adds a row (missing fields are the skiff's); the færing (14.5b2) is the first to use it. */
const HULLS = [ROW];
const hullById = id => HULLS.find(h => h.id === id) || null;
const isBoat = r => !!r && !!hullById(r.id);
const defOf = r => (r && hullById(r.id)) || ROW;
// things you do from the boat that live in their own file (14.3: tlx-seafish.js, the handline) plug in with TLXB.addOn:
// { init(api, kit), tick(R, r, isCur, dt), use(R), useLabel(R), useHint(R), grab(R, thr, brk), stop(R), pose(R, fig) }
const ADDONS = [];
function addon(fn, ...a) { for (const o of ADDONS) if (o[fn]) { const v = o[fn](...a); if (v) return v; } return null; }

let api = null, T = null;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrapA = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
const S = () => TLXV.state();

/* ---------------- docks: the jetty you walk out on and moor at ----------------
   { x, z (root on the shore), yaw (out to sea), len, wid, y (deck height), gy (ground at the root) }. Built at boot from the
   world (same terrain, same jetty): nothing saved. */
const DOCKS = [];
/* The land's own words and places (16.1b2b3b). This kind goes with the rider, so its init runs in every land, and it
   asks the land thing by thing (api.world.has): the first jetty stands at the land's depot wherever the shore allows,
   the village jetties only where there are villages, the boatyard (its counter, its Yard tab, repairs, the haul-out)
   only in the town. Nothing here names the quay by itself: homeJ() is the first jetty's own name ("quay jetty" on the
   Nordkinn, "jetty" at a landing), and what is the yard's says where the yard is ("... a crossing away"). A boat
   hauled out at the yard stays on the yard's hard while you are in another land: her record is not touched there. */
function landHas(k) { return !api || !api.world.has || api.world.has(k); }
function homeJ() { return DOCKS[0] ? DOCKS[0].name : "jetty"; }
function yardHere() { return landHas("town"); }
function atName() { return (api && api.world.at) || "the quay"; }
function towB() { return yardHere() ? "the harbour boat" : "the boat from " + atName(); }   /* who tows in a land with no harbour (16.1b2b3b (b), decided in 16.2b2b1): the landing's own boat, same rates */
function TowB() { const t = towB(); return t[0].toUpperCase() + t.slice(1); }
const YARD_AWAY = "Kjøllefjord Båt & Motor mends hulls and hauls boats out on its slip in Kjøllefjord, a crossing away.";
const ROOT_BACK = 2.5;                                                         // the deck starts this far up the shore
function dockLocal(D, x, z) { const fx = Math.sin(D.yaw), fz = Math.cos(D.yaw), dx = x - D.x, dz = z - D.z; return { v: dx * fz - dz * fx, u: dx * fx + dz * fz }; }
function dockWorld(D, u, v) { const fx = Math.sin(D.yaw), fz = Math.cos(D.yaw); return [D.x + fz * v + fx * u, D.z - fx * v + fz * u]; }
// the root is a gangway from the shore (the coast here stands 1-4 m above the water) down to the level deck, about 1:3
function rampEnd(D) { return Math.max(2, (D.gy - D.y) * 3.2 - ROOT_BACK); }
function deckY(D, u) { const e = rampEnd(D); return u < e ? lerp(D.gy + 0.04, D.y, sstep(-ROOT_BACK, e, u)) : D.y; }
function floorAt(x, z) {                                                       // VEH.floor: jetty planks here, or null
  for (const D of DOCKS) { const q = dockLocal(D, x, z); if (q.u > -ROOT_BACK && q.u < D.len && Math.abs(q.v) < D.wid / 2) return deckY(D, q.u); }
  if (BY && BY.walk) { const q = dockLocal(BY.D, x, z), k = BY.walk; if (q.u > k.u0 && q.u < k.u1 && q.v > k.v0 && q.v < k.v1) return k.y; }   // the walk across to the boatyard's door (14.4b1)
  return null;
}
function depthAt(x, z) {                                                       // water under a point: m, or -1 on land / ice
  const w = api.world, wl = w.wlvAt(x, z); if (wl === null) return -1;
  return wl - w.groundAt(x, z);
}
function shoreNormal(x, z) {                                                   // unit vector toward the sea from (x, z)
  const w = api.world; let sx = 0, sz = 0;
  for (let k = 0; k < 16; k++) { const b = k * Math.PI / 8, cx = Math.sin(b), cz = Math.cos(b); for (const r of [3, 6]) if (w.isSea(x + cx * r, z + cz * r)) { sx += cx; sz += cz; } }
  const l = Math.hypot(sx, sz); return l < 1e-6 ? null : [sx / l, sz / l];
}
function siteDock(cx, cz, avoid, r0 = 30, r1 = 260) {                           // the best jetty near (cx, cz): low shore, deep water close in
  const w = api.world; let best = null, bs = 1e9;
  for (let r = r0; r <= r1; r += 4) for (let a = 0; a < 6.283; a += 0.05) {
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (w.isSea(x, z) || w.isWater(x, z)) continue;
    const g = w.groundAt(x, z); if (g < 0.25 || g > 4.5) continue;
    const n = shoreNormal(x, z); if (!n) continue;
    if (w.obNear(x, z, 2.5)) continue;
    if (avoid.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2])) continue;
    // run out to sea along n: a straight line of sea, deep enough at the end
    const yaw = Math.atan2(n[0], n[1]); let len = 0, ok = true;
    for (let u = 1; u <= 30; u += 1) {
      const px = x + n[0] * u, pz = z + n[1] * u;
      if (!w.isSea(px, pz)) { if (u > 4) { ok = false; break; } continue; }
      if (u >= Math.max(9, rampEnd({ gy: g, y: 0.95 }) + 6) && depthAt(px, pz) >= 1.6) { len = u; break; }
    }
    if (!ok || !len) continue;
    const D = { x, z, yaw, len: len + 1, wid: 2.0, y: 0.95, gy: g };
    // a berth each side of the outer end: the whole hull in deep enough water
    let berths = 0; for (const sd of [-1, 1]) if (berthOK(D, sd)) berths++;
    if (berths < 2) continue;
    const sc = r + len * 3 + Math.abs(g - 1) * 12;
    if (sc < bs) { bs = sc; best = D; }
  }
  return best;
}
function berthPose(D, side) { const v = side * (D.wid / 2 + HB + 0.25), u = D.len - HL - 0.8, p = dockWorld(D, u, v); return { x: p[0], z: p[1], yaw: D.yaw }; }
function berthOK(D, side) {
  const b = berthPose(D, side), fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
  for (const lz of [-HL, 0, HL]) for (const lx of [-HB, HB]) { const x = b.x + fz * lx + fx * lz, z = b.z - fx * lx + fz * lz; if (!api.world.isSea(x, z) || depthAt(x, z) < 0.9) return false; }
  return true;
}
function buildDock(D) {
  const g = new T.Group(); g.position.set(D.x, 0, D.z); g.rotation.y = D.yaw;
  const plank = new T.MeshStandardMaterial({ color: 0x6b5a48, roughness: 0.92 }), pile = new T.MeshStandardMaterial({ color: 0x3b332b, roughness: 0.95 });
  const snow = new T.MeshStandardMaterial({ color: 0xeef3f8, roughness: 0.95 }), steel = new T.MeshStandardMaterial({ color: 0x2c3034, roughness: 0.6, metalness: 0.4 });
  const fender = new T.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.8 });
  const add = (geo, mat, x, y, z, rx = 0, sh = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };
  // the deck in 1.2 m bays: the root ones slope up from the shore, the rest level
  for (let u = -ROOT_BACK; u < D.len - 0.01; u += 1.2) {
    const u1 = Math.min(D.len, u + 1.2), y0 = deckY(D, u), y1 = deckY(D, u1), L = Math.hypot(u1 - u, y1 - y0);
    add(new T.BoxGeometry(D.wid, 0.08, L + 0.02), plank, 0, (y0 + y1) / 2 - 0.04, (u + u1) / 2, -Math.atan2(y1 - y0, u1 - u));
    for (const sd of [-1, 1]) add(new T.BoxGeometry(0.18, 0.05, L), snow, sd * (D.wid / 2 - 0.12), (y0 + y1) / 2 + 0.01, (u + u1) / 2, -Math.atan2(y1 - y0, u1 - u), false);   // what the boots left on the edges
    if (u < rampEnd(D) + 0.6) for (const sd of [-1, 1]) {                        // the gangway's handrail: a post each bay, a rail along the slope
      add(new T.BoxGeometry(0.05, 0.05, L + 0.02), steel, sd * (D.wid / 2 - 0.04), (y0 + y1) / 2 + 0.92, (u + u1) / 2, -Math.atan2(y1 - y0, u1 - u), false);
      add(new T.BoxGeometry(0.05, 0.92, 0.05), steel, sd * (D.wid / 2 - 0.04), y0 + 0.46, u, 0, false);
    }
  }
  // stringers under the deck and piles down to the sea bed
  { const e = Math.max(1.5, rampEnd(D)); for (const sd of [-1, 1]) add(new T.BoxGeometry(0.16, 0.22, D.len - e), pile, sd * (D.wid / 2 - 0.1), D.y - 0.19, (D.len + e) / 2, 0, false); }
  for (let u = 1.5; u <= D.len; u += 3) for (const sd of [-1, 1]) {
    const p = dockWorld(D, u, sd * (D.wid / 2 + 0.05)), dy = deckY(D, u), bed = Math.min(api.world.groundAt(p[0], p[1]), dy - 0.6), h = dy + 0.25 - bed;
    add(new T.CylinderGeometry(0.13, 0.15, h, 8), pile, sd * (D.wid / 2 + 0.05), bed + h / 2, u);
    if (u > D.len - 7) add(new T.CylinderGeometry(0.12, 0.12, 0.5, 8), fender, sd * (D.wid / 2 + 0.2), 0.45, u, 0, false);     // tyres on the berth piles
  }
  for (const sd of [-1, 1]) for (const u of [D.len - 1.2, D.len - 5.4]) add(new T.CylinderGeometry(0.07, 0.09, 0.22, 8), steel, sd * (D.wid / 2 - 0.25), D.y + 0.11, u);   // cleats
  api.scene.add(g); D.mesh = g;
}
// the skiff pushes off the jetty: its piles are a wall
function dockPush(P, vx, vz, d = ROW) {
  const HB = d.hb, HL = d.hl;                                                   // this boat's own box (14.5b1)
  for (const D of DOCKS) {
    const q = dockLocal(D, P.x, P.z), hw = D.wid / 2 + HB * 0.92, fx = Math.sin(D.yaw), fz = Math.cos(D.yaw);
    if (q.u < -1 || q.u > D.len + HL * 0.6 || Math.abs(q.v) >= hw) continue;
    const ox = hw - Math.abs(q.v), oz = D.len + HL * 0.6 - q.u;
    if (ox < oz) { const s = Math.sign(q.v || 1), nv = s * hw, p = dockWorld(D, q.u, nv); P.x = p[0]; P.z = p[1]; const nX = fz * s, nZ = -fx * s, into = vx * nX + vz * nZ; if (into < 0) { vx -= into * nX * 1.3; vz -= into * nZ * 1.3; } }
    else { const p = dockWorld(D, D.len + HL * 0.6, q.v); P.x = p[0]; P.z = p[1]; const into = vx * fx + vz * fz; if (into < 0) { vx -= into * fx * 1.3; vz -= into * fz * 1.3; } }
    return [vx, vz, true];
  }
  return [vx, vz, false];
}
// which water joins which: one flood fill of the sea from the quay jetty's end (16 m cells, 4-connected), so a village
// jetty is only built where the skiff can actually get to it
const SEA_C = 16;
let SEA = null;
function seaFill(x0, z0) {
  const w = api.world, H = w.half, O = w.origin() /* the fill is of the square as it stands now (16.3a3c): a moved window fills again */, N = Math.ceil(w.size / SEA_C), seen = new Uint8Array(N * N), q = new Int32Array(N * N);
  const cell = (x, z) => { const i = Math.floor((x - O.x + H) / SEA_C), j = Math.floor((z - O.z + H) / SEA_C); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
  const wet = k => { const i = k % N, j = (k / N) | 0; return w.isSea(O.x - H + (i + 0.5) * SEA_C, O.z - H + (j + 0.5) * SEA_C); };
  const s = cell(x0, z0); if (s < 0) return null;
  let h = 0, t = 0; seen[s] = 1; q[t++] = s;
  while (h < t) {
    const k = q[h++], i = k % N, j = (k / N) | 0;
    for (const n of [i > 0 ? k - 1 : -1, i < N - 1 ? k + 1 : -1, j > 0 ? k - N : -1, j < N - 1 ? k + N : -1]) if (n >= 0 && !seen[n]) { seen[n] = 2; if (wet(n)) { seen[n] = 1; q[t++] = n; } }
  }
  return { seen, cell, cells: t, N };
}
function dockEnd(D) { const p = dockWorld(D, D.len + 2, 0); return { x: p[0], z: p[1] }; }
function seaLinked(x, z) {
  if (!SEA) return true;
  for (const [dx, dz] of [[0, 0], [SEA_C, 0], [-SEA_C, 0], [0, SEA_C], [0, -SEA_C]]) { const k = SEA.cell(x + dx, z + dz); if (k >= 0 && SEA.seen[k] === 1) return true; }
  return false;
}
// the jetties of the villages and the lighthouse: the same jetty the quay has, sited the same way
function siteVillageDocks() {
  const W = api.world, quay = DOCKS[0]; if (!quay) return;
  const e = dockEnd(quay); SEA = seaFill(e.x, e.z);
  if (!landHas("villages")) return;
  for (const s of W.SITES) {
    if (!(s.kind === "village" || s.type === "relay") || s.x === undefined) continue;
    const avoid = DOCKS.map(D => [D.x, D.z, 60]);
    const D = siteDock(s.x, s.z, avoid) || siteDock(s.x, s.z, avoid, 264, 520);
    if (!D || !seaLinked(dockEnd(D).x, dockEnd(D).z)) continue;
    D.site = s; D.name = shortSite(s) + " jetty"; DOCKS.push(D); buildDock(D);
  }
}
function shortSite(s) { return s.type === "relay" ? "Slettnes" : s.type === "depot" ? "Quay" : String(s.name).split(" ")[0]; }
function dockFor(site) { return DOCKS.find(D => D.site === site) || null; }
// alongside a jetty: from its root to 4 m past the end, within ~4 m of the planks
function dockAt(x, z) {
  for (const D of DOCKS) { const q = dockLocal(D, x, z); if (q.u > -1 && q.u < D.len + 4 && Math.abs(q.v) < D.wid / 2 + 2 * HB + 1.6) return D; }
  return null;
}
// where the compass points for a site when you're in the boat: the outer end of its jetty
function aimFor(site) { const D = site && dockFor(site); return D ? dockEnd(D) : null; }
// tied up (or idling) alongside a jetty, the jetty works as its village: parcels for it hand over, pickups there load
function dockWork(R) {
  const P = api.P, GS = api.GS, v = Math.hypot(P.vx, P.vz);
  const D = v < 2.5 && !api.busy() ? dockAt(P.x, P.z) : null, site = D ? D.site : null;
  if (site !== R.atSite) {
    const first = R.atSite === undefined; R.atSite = site;
    if (site && !first && !GS.load.some(j => j.dest === site) && !GS.claims.some(j => (j.from || api.world.depot) === site)) api.toast(`${D.name[0].toUpperCase() + D.name.slice(1)}. ${site.type === "depot" ? (landHas("quay") ? "The quay's hose reaches down here" : "The fuel at " + atName() + " reaches down here") + ": she fills while she's tied up." : `${site.name} is up the shore: you warm up while she's tied up.`}`);
  }
  if (!site) return;
  if (GS.load.some(j => j.dest === site)) api.deliver(site);
  if (GS.claims.length) api.collectClaims(site);
}
// tied up at a jetty you have its place's warmth (and the quay's fuel hose at the quay jetty): the site, or null. Seated
// alongside it, or stood on its planks with her moored there.
function shoreSite(R) {
  const FOOT = api.FOOT, P = api.P;
  if (!FOOT.on) return (!api.MNT.on && !api.DMT.on && R.atSite) || null;
  if (floorAt(FOOT.x, FOOT.z) === null) return null;
  const D = dockAt(P.x, P.z); return D ? D.site : null;
}

/* ---------------- sea jobs (14.2b): freight between jetties, for the skiff only ----------------
   Once you own a skiff the Parcels board carries up to two sea jobs (`j.sea`): fish boxes, crab pots, an outboard for the
   workshop, from one jetty to another. They wait at the jetty, not in the village: they load only into the boat, tied up
   alongside (`collectClaims` in tracklayer.js skips them unless the current vehicle floats), and hand over the same way
   at the destination's jetty. Pay goes by the distance by sea (a flood-fill count from jetty to jetty, not the crow's
   line), and when the road between the two places is snowed in or shut for the winter at the moment the job is posted the
   sender pays 35% more ("ROAD SHUT +35%"): the boat is then the only way. The first job on a board leaves from the jetty
   nearest your boat. Nothing of its own is saved: posted jobs and claims are session state like every parcel, and a sea
   parcel aboard is saved with the boat's load by tlx-vehicles.js. */
const SEA_CARGO = [["Fish boxes on ice", 1, false], ["Coils of longline", 0.95, false], ["Crab pots", 0.9, false], ["An outboard for the workshop", 1.15, true],
  ["A drum of marine diesel", 1.05, false], ["Tubs of salmon smolt", 1.25, true], ["Net floats and rope", 0.85, false], ["Bales of klippfisk", 1, false], ["Lamp glass for the lighthouse", 1.2, true]];
const SEA_MAX = 2, SEA_GAP = 90, SEA_SHUT = 1.35;                              // posted at once; game seconds between postings; the road-shut premium
let seaT = 4, seaSaid = false; const seaKeep = [];
function seaCell(D) {                                                          // the cell of the quay's sea at this jetty's end
  const e = dockEnd(D);
  for (const [dx, dz] of [[0, 0], [SEA_C, 0], [-SEA_C, 0], [0, SEA_C], [0, -SEA_C]]) { const k = SEA.cell(e.x + dx, e.z + dz); if (k >= 0 && SEA.seen[k] === 1) return k; }
  return -1;
}
function seaKm(A, B) {                                                         // jetty to jetty by water, km (about: 4-connected steps, eased for the diagonals)
  const crow = Math.hypot(A.x - B.x, A.z - B.z) / 1000;
  if (A === B) return 0;
  if (!SEA) return crow * 1.3;
  const k = seaCell(B), n = k >= 0 ? seaField(A)[k] : -1;
  return n < 0 ? crow * 1.3 : Math.max(crow, n * SEA_C * 0.8 / 1000);
}
function seaField(A) {                                                         // steps over the quay's sea from this jetty's end to every cell (-1: not joined)
  if (!A.sd) {
    const N = SEA.N, sd = A.sd = new Int32Array(N * N).fill(-1), q = new Int32Array(N * N), s = seaCell(A);
    let h = 0, t = 0; if (s >= 0) { sd[s] = 0; q[t++] = s; }
    while (h < t) { const k = q[h++], i = k % N, j = (k / N) | 0; for (const n of [i > 0 ? k - 1 : -1, i < N - 1 ? k + 1 : -1, j > 0 ? k - N : -1, j < N - 1 ? k + N : -1]) if (n >= 0 && sd[n] < 0 && SEA.seen[n] === 1) { sd[n] = sd[k] + 1; q[t++] = n; } }
  }
  return A.sd;
}
function seaKmAt(A, x, z) {                                                    // from a jetty to any point of the sea, km by water
  const e = dockEnd(A), crow = Math.hypot(e.x - x, e.z - z) / 1000;
  if (!SEA) return crow * 1.3;
  let k = -1; for (const [dx, dz] of [[0, 0], [SEA_C, 0], [-SEA_C, 0], [0, SEA_C], [0, -SEA_C]]) { const c = SEA.cell(x + dx, z + dz); if (c >= 0 && SEA.seen[c] === 1) { k = c; break; } }
  const n = k >= 0 ? seaField(A)[k] : -1;
  return n < 0 ? crow * 1.3 : Math.max(crow, n * SEA_C * 0.8 / 1000);
}
function seaJobs() { const GS = api.GS; return (GS.jobs || []).concat(GS.claims || []).filter(j => j && j.sea); }
function seaPost() {
  const GS = api.GS, P = api.P, s = S(), boat = boats()[0];
  if (!boat || DOCKS.length < 2 || !Array.isArray(GS.jobs)) return null;
  const bx = s.cur === boat.uid ? P.x : boat.x, bz = s.cur === boat.uid ? P.z : boat.z, have = seaJobs();
  let home = DOCKS[0], hd = 1e9; for (const D of DOCKS) { const d = Math.hypot(D.x - bx, D.z - bz); if (d < hd) { hd = d; home = D; } }
  const pairs = []; for (const A of DOCKS) for (const B of DOCKS) if (A !== B && !have.some(j => j.from === A.site && j.dest === B.site)) pairs.push([A, B]);
  if (!pairs.length) return null;
  const fromHome = pairs.filter(p => p[0] === home), pool = fromHome.length && !have.some(j => j.from === home.site) ? fromHome : pairs;
  const [A, B] = pool[(Math.random() * pool.length) | 0];
  const cgs = SEA_CARGO.filter(c => !have.some(j => j.cargo === c[0]) && (c[0].indexOf("lighthouse") < 0 || B.site.type === "relay")), cg = cgs[(Math.random() * cgs.length) | 0] || SEA_CARGO[0];
  const km = seaKm(A, B), shut = (window.TLXR && TLXR.tripWarn && TLXR.tripWarn(A.site.x, A.site.z, B.site)) || "";
  const j = { dest: B.site, from: A.site, cargo: cg[0], fragile: cg[2], sea: true, seaKm: +km.toFixed(1), due: null,
    pay: Math.round((45 + km * 130) * cg[1] * (shut ? SEA_SHUT : 1) / 5) * 5 };
  if (shut) j.shut = shut;
  GS.jobs.push(j); seaKeep.push(j);
  return j;
}
function seaBoard(dt) {
  const GS = api.GS;
  if (!api.started() || api.busy() || api.tutHidden() || GS.dead || !Array.isArray(GS.jobs)) return;
  // the board is rebuilt wholesale (a new day, a drop-off while roaming, the ferry's freight): sea jobs not yet taken go back on
  for (let i = seaKeep.length - 1; i >= 0; i--) { const j = seaKeep[i]; if (j.hits !== undefined) seaKeep.splice(i, 1); else if (!GS.jobs.includes(j) && !GS.claims.includes(j)) { GS.jobs.push(j); api.TABLET.refresh("parcels"); } }
  seaT -= dt; if (seaT > 0) return;
  seaT = 2;
  const posted = GS.jobs.filter(j => j.sea).length;
  const afl = boats().filter(b => !b.hard);
  if (posted >= SEA_MAX || !afl.length || seaJobs().length >= Math.max(...afl.map(b => defOf(b).slots))) return;   // nothing new while every boat is on the hard (14.4b3); no more than your roomiest boat afloat carries (14.5b1)
  const j = seaPost(); if (!j) return;
  seaT = SEA_GAP; api.TABLET.refresh("parcels");
  if (!seaSaid) { seaSaid = true; api.TABLET.notify({ app: "parcels", title: `Sea freight for the ${defOf(boats()[0]).kind}`, body: `${j.cargo}, ${shortSite(j.from).toLowerCase() === "quay" ? "quay jetty" : shortSite(j.from) + " jetty"} to ${shortSite(j.dest)}: ${api.fmtCash(j.pay)}. Jobs marked BY BOAT load and hand over at the jetties.`, ttl: 9 }); }
}

/* ---------------- the model: a lofted V hull, thwarts, floorboards, the outboard and its tiller ---------------- */
function bw(z) { return z > -0.5 ? HB * (1 - Math.pow((z + 0.5) / 2.8, 2)) : HB - 0.07 * ((-0.5 - z) / 1.8); }   // half beam at the gunwale
function sheer(z) { return GUN + 0.3 * Math.pow(sstep(-0.2, HL, z), 1.6); }
function keelY(z) { return -0.28 + 0.6 * Math.pow(sstep(0.4, HL, z), 1.8); }
ROW.bw = bw;                                                                   // the skiff's own lines; a hull row brings its own bw (14.5b1)
function chine(z) { return [bw(z) * 0.78, lerp(-0.13, 0.5, Math.pow(sstep(0.6, HL, z), 1.5))]; }
function hullGeo() {
  const st = []; for (let i = 0; i <= 22; i++) st.push(-HL + (2 * HL) * i / 22);
  const pos = [], col = [];
  const C1 = [0.62, 0.66, 0.69], C2 = [0.16, 0.3, 0.42];                       // bare aluminium; a painted topside band
  const tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(...k); };
  const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
  for (let i = 0; i < st.length - 1; i++) {
    const z0 = st[i], z1 = st[i + 1];
    for (const sd of [-1, 1]) {
      const k0 = [0, keelY(z0), z0], k1 = [0, keelY(z1), z1];
      const c0 = chine(z0), c1 = chine(z1), ch0 = [sd * c0[0], c0[1], z0], ch1 = [sd * c1[0], c1[1], z1];
      const m0 = [sd * bw(z0) * 0.97, lerp(c0[1], sheer(z0), 0.55), z0], m1 = [sd * bw(z1) * 0.97, lerp(c1[1], sheer(z1), 0.55), z1];
      const g0 = [sd * bw(z0), sheer(z0), z0], g1 = [sd * bw(z1), sheer(z1), z1];
      quad(k0, k1, ch1, ch0, C1); quad(ch0, ch1, m1, m0, C1); quad(m0, m1, g1, g0, C2);
    }
  }
  // the transom
  const z = -HL, c = chine(z), k = [0, keelY(z), z];
  for (const sd of [-1, 1]) { const ch = [sd * c[0], c[1], z], g = [sd * bw(z), sheer(z), z]; tri(k, ch, [0, sheer(z), z], C1); tri(ch, g, [0, sheer(z), z], C1); }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals(); return geo;
}
let MAT = null, HULL = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    hull: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.35, side: T.DoubleSide }),
    wood: new T.MeshStandardMaterial({ color: 0x8a6d4c, roughness: 0.85 }), rail: new T.MeshStandardMaterial({ color: 0x9aa2a8, roughness: 0.35, metalness: 0.5 }),
    motor: new T.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.45, metalness: 0.2 }), red: new T.MeshStandardMaterial({ color: 0xb2271f, roughness: 0.5 }),
    navR: new T.MeshBasicMaterial({ color: 0xff3020 }), navG: new T.MeshBasicMaterial({ color: 0x20ff60 }), navW: new T.MeshBasicMaterial({ color: 0xfff6dd }),
    parcel: new T.MeshStandardMaterial({ color: 0xa47c4e, roughness: 0.85 })
  };
  return MAT;
}
function runtime(r, d) {
  d = d || defOf(r);
  if (d.build) { const R = d.build(r, d, { T, api, mats, RTS }); R.def = d; if (!RTS.has(r.uid)) RTS.set(r.uid, R); return R; }   // a hull with a model of its own (14.5b1; the færing, 14.5b2)
  const M = mats(); if (!HULL) HULL = hullGeo();
  const grp = new T.Group(); grp.rotation.order = "YXZ"; grp.visible = false;
  const body = new T.Group(); grp.add(body);
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, par = body, sh = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = sh; m.receiveShadow = true; par.add(m); return m; };
  add(HULL, M.hull, 0, 0, 0);
  // gunwale rails along the sheer, thwarts, floorboards, a bow cap
  for (let i = 0; i < 10; i++) {
    const z0 = -HL + i * 0.45, z1 = Math.min(HL - 0.25, z0 + 0.45); if (z0 >= HL - 0.25) break;
    for (const sd of [-1, 1]) { const x0 = sd * bw(z0), x1 = sd * bw(z1), y0 = sheer(z0), y1 = sheer(z1), L = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
      const m = add(new T.BoxGeometry(0.05, 0.045, L + 0.02), M.rail, (x0 + x1) / 2, (y0 + y1) / 2 + 0.02, (z0 + z1) / 2); m.rotation.set(-Math.atan2(y1 - y0, z1 - z0), Math.atan2(x1 - x0, z1 - z0), 0, "YXZ"); }
  }
  for (const [z, w] of [[-1.55, 0.3], [0.05, 0.26], [1.25, 0.24]]) add(new T.BoxGeometry(bw(z) * 2 - 0.06, 0.045, w), M.wood, 0, 0.24, z);
  add(new T.BoxGeometry(0.8, 0.03, 3.4), M.wood, 0, FLOOR + 0.02, -0.45);
  add(new T.BoxGeometry(bw(-HL) * 2 - 0.04, 0.05, 0.08), M.wood, 0, sheer(-HL) - 0.02, -HL + 0.05);   // transom cap
  // the outboard: clamp bracket on the transom, a pivot that turns with the tiller, cowling, leg, cavitation plate, prop
  const om = R0.om = new T.Group(); om.position.set(0, sheer(-HL), -HL - 0.08); body.add(om);
  add(new T.BoxGeometry(0.16, 0.2, 0.12), M.motor, 0, -0.05, 0.04, 0, 0, 0, om);
  add(new T.BoxGeometry(0.34, 0.36, 0.5), M.motor, 0, 0.22, -0.12, 0, 0, 0, om);
  add(new T.BoxGeometry(0.35, 0.05, 0.51), M.red, 0, 0.1, -0.12, 0, 0, 0, om, false);
  add(new T.CylinderGeometry(0.05, 0.06, 0.82, 8), M.motor, 0, -0.45, -0.06, 0, 0, 0, om);
  add(new T.BoxGeometry(0.3, 0.02, 0.32), M.motor, 0, -0.66, -0.1, 0, 0, 0, om, false);
  add(new T.BoxGeometry(0.1, 0.14, 0.3), M.motor, 0, -0.84, -0.08, 0, 0, 0, om);
  const prop = R0.prop = add(new T.BoxGeometry(0.34, 0.06, 0.02), M.motor, 0, -0.84, -0.25, 0, 0, 0, om, false);
  // the tiller arm reaches forward from the cowling to the helmsman's hand
  const ta = R0.tiller = new T.Group(); ta.position.set(0, 0.12, 0.12); om.add(ta);
  add(new T.BoxGeometry(0.06, 0.05, 0.62), M.motor, 0, 0.04, 0.3, -0.12, 0, 0, ta);
  add(new T.CylinderGeometry(0.03, 0.03, 0.16, 8), M.red, 0, 0.08, 0.62, Math.PI / 2 - 0.12, 0, 0, ta, false);
  // nav lights: red to port (+x here is the boat's left), green to starboard, a white stern light on a short pole
  R0.nav = [add(new T.SphereGeometry(0.035, 8, 6), M.navR, 0.12, sheer(HL - 0.3) + 0.05, HL - 0.3, 0, 0, 0, body, false), add(new T.SphereGeometry(0.035, 8, 6), M.navG, -0.12, sheer(HL - 0.3) + 0.05, HL - 0.3, 0, 0, 0, body, false)];
  add(new T.CylinderGeometry(0.015, 0.015, 0.7, 6), M.rail, 0.55, sheer(-HL) + 0.35, -HL + 0.12);
  R0.nav.push(add(new T.SphereGeometry(0.04, 8, 6), M.navW, 0.55, sheer(-HL) + 0.72, -HL + 0.12, 0, 0, 0, body, false));
  // the helmsman: a walker figure, posed seated at the tiller each frame (built lazily: no figures from init)
  const R = Object.assign({ grp, body, om: R0.om, prop: R0.prop, tillerG: R0.tiller, nav: R0.nav, drvBody: new T.Group(), drvArms: new T.Object3D(),
    yr: 0, til: 0, heave: 0, hv: 0, pitch: 0, pv: 0, roll: 0, rv: 0, A: null, aground: 0, warnT: 0, lastW: null, spray: 0, parcels: -1, pbox: null, cond: r.cond, def: d }, {});
  R.drvBody.visible = false; body.add(R.drvBody);
  api.scene.add(grp); RTS.set(r.uid, R);
  return R;
}
const R0 = {}, RTS = new Map();                                                // uid -> the boat's runtime (the tow needs the current boat's)
function driverFig(R) {
  if (R.fig) return R.fig;
  const g = api.newWalker(); R.drvBody.add(g); R.fig = g;
  return g;
}
function poseSeated(R) {
  const g = driverFig(R), U = g.userData, d = R.def || ROW;
  if (addon("pose", R, g)) return;                                              // working a handline over the side (tlx-seafish.js)
  g.position.set(d.seat.x, d.seat.y - 0.93, d.seat.z); g.rotation.set(0, 0.35, 0);   // turned a little toward the tiller
  U.torso.rotation.set(0.12, 0, 0); U.torso.position.y = 0.93; U.head.rotation.set(-0.06, -0.3, 0);
  for (let i = 0; i < 2; i++) { U.legs[i].rotation.set(-1.42, 0, (i ? 1 : -1) * 0.1); U.legs[i].position.set(i ? 0.1 : -0.1, 0.93, 0); U.shins[i].rotation.x = 1.38; U.ank[i].rotation.x = 0.05; }
  // left hand (arms[1]) on the tiller grip, which swings with the motor; right hand on the knee
  const t = R.til;
  U.arms[1].rotation.set(0.25 - 0.1 * t, 0, 0.35 + 0.55 * t); U.fore[1].rotation.x = -0.9;
  U.arms[0].rotation.set(-0.5, 0, -0.08); U.fore[0].rotation.x = -0.75;
}

/* ---------------- waves ---------------- */
function waveAmp() { const GS = api.GS; return 0.05 + 0.3 * clamp(GS.storm || 0, 0, 1); }
function waveAt(x, z, t) {
  const A = waveAmp();
  return A * (Math.sin(0.21 * x + 0.13 * z - 1.3 * t) + 0.55 * Math.sin(-0.11 * x + 0.29 * z - 1.9 * t + 1.7) + 0.3 * Math.sin(0.37 * x - 0.31 * z - 2.6 * t + 0.4));
}
// heave / pitch / roll the hull wants over the swell at (x, z, yaw)
function swell(x, z, yaw, t, out) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  const b = waveAt(x + fx * 1.8, z + fz * 1.8, t), s = waveAt(x - fx * 1.8, z - fz * 1.8, t), l = waveAt(x + fz * 0.8, z - fx * 0.8, t), r = waveAt(x - fz * 0.8, z + fx * 0.8, t);
  out[0] = (b + s + l + r) / 4; out[1] = Math.atan2(b - s, 3.6); out[2] = Math.atan2(l - r, 1.6);
  return out;
}
const _sw = [0, 0, 0];

/* ---------------- the water physics (VEH.cur.core) ---------------- */
const RHO_K = 7.0;                                                            // N per (m/s)^2: 20 hp through the prop tops out ~10.8 m/s
function load(R) { const L = api.GS.load || []; return L.filter(j => j && !j.big).length; }
function core(R, dt) {
  const P = api.P, input = api.input, FOOT = api.FOOT, GS = api.GS, HELP = api.HELP, w = api.world, d = R.def || ROW, HL = d.hl, t = api.now();
  if (HELP.on && HELP.kind === "sea") { P.vx = P.vz = P.vy = 0; P.y = Math.max(w.rideSurf(P.x, P.z), P.wl - 0.5); P.gnd = true; P.wet = true; return; }
  let dep = depthAt(P.x, P.z);
  if (dep < 0.12) { relaunch(R); dep = depthAt(P.x, P.z); }
  const wl = w.wlvAt(P.x, P.z); if (wl !== null) P.wl = wl;
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), lx = fz, lz = -fx;
  let vf = P.vx * fx + P.vz * fz, vl = P.vx * lx + P.vz * lz;
  const parked = FOOT.on || GS.dead || api.MNT.on || api.DMT.on || !!R.fishing || !!R.towing, fuel = GS.fuel > 0 && !GS.dead;
  const n = load(R), M = d.mass + 90 + 6 * n;
  const thr = fuel && !parked ? input.thr : 0, rev = fuel && !parked && input.brk > 0 && !(input.thr > 0);
  const pw = d.power * 0.55 * (0.75 + 0.25 * (R.rec.cond == null ? 1 : R.rec.cond / 100));
  let F = 0;
  if (thr > 0) F = thr * Math.min(d.fmax, pw / Math.max(0.5, vf));
  else if (rev) F = -0.4 * input.brk * Math.min(d.fmax, pw / Math.max(0.5, -vf));
  const storm = clamp(GS.storm || 0, 0, 1);
  const hump = 330 * Math.exp(-Math.pow((Math.abs(vf) - 4.6) / 1.7, 2));       // climbing over the bow wave onto the plane
  const drag = (RHO_K * (1 + 0.5 * storm) * vf * vf + hump + 45 * Math.abs(vf)) * Math.sign(vf) * (vf < 0 ? 2.2 : 1);   // a transom going backwards ships water and drags
  vf += (F - drag) / M * dt;
  if (Math.abs(vf) < 0.02 && !thr && !rev) vf = 0;
  vl *= Math.exp(-(1.4 + 0.25 * Math.abs(vf)) * dt);                          // the keel and the chines bite
  // the tiller: the outboard swings opposite the way you want to go; it turns the boat with thrust or with way on
  R.til += (input.steer * (parked ? 0 : 1) - R.til) * (1 - Math.exp(-6 * dt));
  const flow = Math.min(1, 0.11 * Math.abs(vf) + 0.85 * Math.abs(F) / d.fmax), dir = vf < -0.3 || (F < 0 && vf < 0.3) ? -1 : 1;
  const yrT = -R.til * (0.9 - 0.25 * sstep(6, 11, Math.abs(vf))) * flow * dir;
  R.yr += (yrT - R.yr) * (1 - Math.exp(-2.6 * dt));
  const dyaw = R.yr * dt; P.yaw = wrapA(P.yaw + dyaw); P.yr = R.yr;
  vl -= vf * dyaw * 0.15;                                                       // a hard turn at speed skids a little
  // the wind pushes an open boat about (a storm, off the weather's direction if there is one)
  const fx2 = Math.sin(P.yaw), fz2 = Math.cos(P.yaw), lx2 = fz2, lz2 = -fx2;
  let vx = fx2 * vf + lx2 * vl, vz = fz2 * vf + lz2 * vl;
  const wa = (api.WX && api.WX.windA !== undefined) ? api.WX.windA : 0.7; vx += Math.sin(wa) * storm * 0.25 * dt; vz += Math.cos(wa) * storm * 0.25 * dt;
  // the shallows: depth under the bow (or the stern going astern) against the draft
  const ahead = vf >= 0 ? HL - 0.2 : -HL + 0.1, nx = P.x + vx * dt, nz = P.z + vz * dt;
  const dAhead = depthAt(nx + fx2 * ahead, nz + fz2 * ahead), dMid = depthAt(nx, nz);
  if (dAhead < d.draft || dMid < d.draft * 0.8) {
    const imp = Math.abs(vf);
    if (imp > 0.6 && R.aground <= 0) {
      api.thud(Math.min(1, imp / 6)); P.shake = Math.max(P.shake || 0, Math.min(0.7, imp / 8));
      if (imp > 2.5) { R.rec.cond = Math.max(0, (R.rec.cond == null ? 100 : R.rec.cond) - Math.min(25, (imp - 2.5) * 5)); if (api.cargoHit) api.cargoHit(imp * 0.5); }
      if (R.warnT <= 0) { api.toast(imp > 2.5 ? "Aground, hard: the hull's dented. Back off in reverse. " + (yardHere() ? "The boatyard by the " + homeJ() + " mends dents." : "The boatyard that mends dents is in Kjøllefjord, a crossing away.") : `Aground in the shallows. ${api.btn("brake")} backs her off.`, imp > 2.5 ? "bad" : "warn"); R.warnT = 8; }
    }
    R.aground = 0.6;
    vx = vz = 0; vf = 0;                                                        // she sits on the bottom; reverse (or forward) the other way frees her
    if (rev && dMid >= d.draft * 0.8) { const st = depthAt(P.x - fx2 * (HL - 0.1), P.z - fz2 * (HL - 0.1)); if (st >= d.draft) { vx = -fx2 * 0.6; vz = -fz2 * 0.6; } }
  } else R.aground = Math.max(0, R.aground - dt);
  R.warnT = Math.max(0, R.warnT - dt);
  [vx, vz] = dockPush(P, vx, vz, d);
  [vx, vz] = yardPush(P, vx, vz, d);
  P.x += vx * dt; P.z += vz * dt;
  P.x = w.clampX(P.x, 30); P.z = w.clampZ(P.z, 30);
  P.vx = vx; P.vz = vz; P.vy = 0; P.gnd = true; P.wet = false; P.sink = 0; P.airT = 0;
  // the hull on the water: heave, pitch and roll chase the swell on springs; squat and bow-up over the hump; slams at speed
  const spd = Math.hypot(vx, vz);
  swell(P.x, P.z, P.yaw, t, _sw);
  const trim = 0.075 * Math.exp(-Math.pow((spd - 4.6) / 2, 2)) + 0.025 * sstep(5, 9, spd) - (thr ? 0 : 0.01);
  const sink = 0.012 * n;
  R.hv += ((_sw[0] - sink - R.heave) * 60 - 7 * R.hv) * dt; R.heave += R.hv * dt;
  R.pv += ((_sw[1] * (1 - 0.4 * sstep(4, 9, spd)) + trim - R.pitch) * 40 - 6 * R.pv) * dt; R.pitch += R.pv * dt;
  R.rv += ((_sw[2] - R.yr * spd * 0.012 - R.roll) * 30 - 3.5 * R.rv) * dt; R.roll += R.rv * dt;
  R.roll = clamp(R.roll, -0.45, 0.45);
  if (spd > 5 && storm > 0.2 && R.pv < -0.25 && Math.random() < dt * spd * storm * 0.6) { P.shake = Math.max(P.shake || 0, 0.15 + storm * 0.3); api.thud(0.25 + storm * 0.3); }
  P.y = (wl === null ? P.y : wl) + R.heave;
  P.pitch = R.pitch; P.roll = R.roll;
  if (dep >= d.draft + 0.15 && !R.aground) R.lastW = { x: P.x, z: P.z, yaw: P.yaw };
  // fuel: idle, and the throttle
  if (api.started() && !GS.dead && !parked) GS.fuel = Math.max(0, GS.fuel - (0.0007 + Math.abs(F) / d.fmax * 0.0115) * d.burn * dt);
  api.LOG.m += spd * dt; P.odo += Math.abs(vf) * dt; P.dist += spd * dt;
  // white water: the bow wave and the wake
  if (spd > 1.5) {
    R.spray += spd * dt * (1.2 + storm * 2);
    while (R.spray > 1) { R.spray -= 1; const sd = Math.random() < 0.5 ? -1 : 1;
      api.emit(P.x + fx2 * 1.2 + lx2 * sd * 0.75, P.y + 0.05, P.z + fz2 * 1.2 + lz2 * sd * 0.75, lx2 * sd * 1.6 + vx * 0.3, 0.8 + spd * 0.12, lz2 * sd * 1.6 + vz * 0.3, 0.6, 0.8);
      api.emit(P.x - fx2 * 2.5, P.y - 0.05, P.z - fz2 * 2.5, -fx2 * 1.2, 0.4, -fz2 * 1.2, 0.8, 1.2); }
  }
  if (R.prop) R.prop.rotation.z += (F / d.fmax) * 40 * dt;
  R.brake = rev ? 1 : 0;
}
// out of the water (a reset to the last safe spot on land, a damaged save): back to the last water she floated on
function relaunch(R) {
  const P = api.P; let p = R.lastW;
  if (!p || depthAt(p.x, p.z) < (R.def || ROW).draft + 0.1) p = nearestWater(P.x, P.z);
  if (!p) return;
  P.x = p.x; P.z = p.z; if (p.yaw !== undefined) P.yaw = p.yaw; P.vx = P.vz = 0; R.yr = 0;
}
function nearestWater(x, z) {
  for (let r = 4; r <= 400; r += 4) for (let a = 0; a < 6.283; a += 4 / r) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (depthAt(px, pz) >= 1.2 && api.world.isSea(px, pz)) return { x: px, z: pz, yaw: Math.atan2(px - x, pz - z) }; }
  return null;
}

/* ---------------- placing it each frame (current or parked) ---------------- */
function place(R, P, isCur) {
  const grp = R.grp; grp.visible = true;
  grp.position.set(P.x, P.y, P.z);
  grp.rotation.set(-(isCur ? R.pitch : P.pitch), P.yaw, (isCur ? R.roll : P.roll));
  if (R.om) R.om.rotation.y = -R.til * 0.55;                                    // the motor swings against the tiller
  const night = 1 - api.dayFactor(); for (const m of R.nav || []) m.visible = night > 0.35;
}
const tmpP = { x: 0, z: 0, yaw: 0, y: 0, pitch: 0, roll: 0 };
function parkedTick(R, r, dt) {
  const t = api.now(), wl = api.world.wlvAt(r.x, r.z);
  swell(r.x, r.z, r.yaw, t, _sw);
  R.heave += (_sw[0] - R.heave) * (1 - Math.exp(-3 * dt)); R.pitch += (_sw[1] - R.pitch) * (1 - Math.exp(-3 * dt)); R.roll += (_sw[2] - R.roll) * (1 - Math.exp(-2 * dt));
  R.rv *= Math.exp(-2 * dt); R.roll += R.rv * dt;
  tmpP.x = r.x; tmpP.z = r.z; tmpP.yaw = r.yaw; tmpP.y = (wl === null ? 0 : wl) + R.heave; tmpP.pitch = R.pitch; tmpP.roll = R.roll;
  R.til *= Math.exp(-3 * dt);
  place(R, tmpP, false);
}
function parcels(R, n) {                                                       // parcels on the floor between the thwarts
  if (R.parcels === n) return; R.parcels = n;
  if (R.pbox) { R.body.remove(R.pbox); R.pbox = null; }
  if (!n) return;
  const g = new T.Group(), M = mats(), FLOOR = (R.def || ROW).floor;
  for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.BoxGeometry(0.38, 0.26, 0.32), M.parcel); m.position.set((i % 2 ? -0.22 : 0.22), FLOOR + 0.16 + Math.floor(i / 4) * 0.27, 0.55 + ((i >> 1) % 2) * 0.36); m.rotation.y = (i * 0.37) % 0.3; m.castShadow = true; g.add(m); }
  R.body.add(g); R.pbox = g;
}
function tick(R, r, isCur, dt) {
  const FOOT = api.FOOT, P = api.P;
  if (r.hard && isCur) delete r.hard;                                           // you are in her: she is not on the hard (a damaged save)
  if (r.hard) { hardTick(R, r); parcels(R, 0); if (r === boats()[0]) seaBoard(dt); return; }
  if (isCur) {
    if (!api.MNT.on && !api.DMT.on && R.A) R.A = null;
    if (FOOT.on && !api.MNT.on && !api.DMT.on) {                                 // you got out: she rides the swell where you left her
      const t = api.now(); swell(P.x, P.z, P.yaw, t, _sw);
      R.heave += (_sw[0] - R.heave) * (1 - Math.exp(-3 * dt)); R.pitch += (_sw[1] - R.pitch) * (1 - Math.exp(-3 * dt));
      R.rv += (( _sw[2] - R.roll) * 30 - 3 * R.rv) * dt; R.roll += R.rv * dt;
      const wl = api.world.wlvAt(P.x, P.z); if (wl !== null) P.y = wl + R.heave;
      R.til *= Math.exp(-3 * dt);
    }
    place(R, P, true);
    const seated = !FOOT.on && !api.MNT.on && !api.DMT.on;
    R.drvBody.visible = seated && !api.fp();
    if (R.drvBody.visible) poseSeated(R);
    if (seated) dockWork(R); else R.atSite = undefined;
    const ST = api.ST(); if (ST) ST.coldMul = seated ? R.baseCold * (R.def || ROW).cold : R.baseCold;
    if (R.tillerG) R.tillerG.rotation.y = 0;
  } else { R.drvBody.visible = false; parkedTick(R, r, dt); }
  parcels(R, isCur ? load(R) : (r.load || []).filter(j => j && !j.big).length);
  if (r === boats()[0]) seaBoard(dt);
  for (const o of ADDONS) if (o.tick) o.tick(R, r, isCur, dt);
}

/* ---------------- getting in and out ---------------- */
function toW(P, lx, lz) { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); return [P.x + fz * lx + fx * lz, P.z - fx * lx + fz * lz]; }
function toL(P, x, z) { const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), dx = x - P.x, dz = z - P.z; return [dx * fz - dz * fx, dx * fx + dz * fz]; }
function hullDist(px, pz, yaw, x, z, d = ROW) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), dx = x - px, dz = z - pz, lx = dx * fz - dz * fx, lz = dx * fx + dz * fz;
  return Math.hypot(Math.max(0, Math.abs(lx) - d.hb), Math.max(0, Math.abs(lz) - d.hl));
}
function standY(x, z) { const f = floorAt(x, z); return f !== null ? f : api.world.surf(x, z); }
function standable(x, z, wl) {                                                  // can a boot stand here to step in or out?
  const w = api.world, f = floorAt(x, z);
  if (f !== null) return f <= wl + 1.45;
  if (w.isSea(x, z) || w.isWater(x, z) || w.obNear(x, z, 0.35)) return false;
  const y = w.surf(x, z); return y <= wl + 1.4 && y >= wl - 0.2;
}
// where to stand: the nearest standable spot within reach of the gunwale (sides and bow), or null
function landSpot(P, d = ROW) {
  const wl = api.world.wlvAt(P.x, P.z) ?? P.y; let best = null, bd = 1e9;
  const cands = [], bw = d.bw || ROW.bw, HL = d.hl, kz = HL / ROW.hl;           // the skiff's stations, scaled to this hull's length (14.5b1)
  for (const sd of [-1, 1]) for (const lz of [-0.9 * kz, -0.3 * kz, 0.3 * kz, 0.9 * kz, -1.5 * kz, 1.4 * kz]) for (let off = 0.35; off <= 1.15; off += 0.2) cands.push([sd * (bw(lz) + off), lz, off]);
  for (let off = 0.25; off <= 1.0; off += 0.25) for (const lx of [0, -0.3, 0.3]) cands.push([lx, HL + off, off + 0.3]);
  for (const [lx, lz, off] of cands) { const [x, z] = toW(P, lx, lz); if (!standable(x, z, wl)) continue; const s = off + Math.abs(lz) * 0.08; if (s < bd) { bd = s; best = { x, z, lx, lz }; } }
  return best;
}
// keyframes for stepping in (u 0 -> 1); getting out runs them backwards. base "S": hip height over the spot you stand on;
// "B": over the boat's waterline. at: where the hips are between the stand spot (0), the plant point inside (1) and the seat (2).
const kfOf = d => d._kf || (d._kf = [
  { u: 0.00, base: "S", h: 0.93, at: 0.0, yaw: 0, tor: 0.06, th: [0, 0], kn: [0.06, 0.06], an: [0, 0], ar: [-0.15, -0.15], az: [0.1, 0.1], fo: [-0.25, -0.25] },
  { u: 0.18, base: "S", h: 0.86, at: 0.08, yaw: 0, tor: 0.35, th: [-0.85, 0.12], kn: [1.25, 0.35], an: [0.2, 0.1], ar: [-0.85, -0.7], az: [0.3, 0.3], fo: [-0.6, -0.6] },
  { u: 0.38, base: "S", h: 0.62, at: 0.55, yaw: 0, tor: 0.55, th: [-0.55, 0.45], kn: [0.85, 0.75], an: [0.2, 0.3], ar: [-1.1, -1.0], az: [0.35, 0.35], fo: [-0.5, -0.5] },
  { u: 0.56, base: "B", h: d.floor + 0.78, at: 1.0, yaw: 0.2, tor: 0.6, th: [-0.25, -1.25], kn: [0.7, 1.7], an: [0.25, 0.4], ar: [-1.15, -0.95], az: [0.25, 0.3], fo: [-0.45, -0.6] },
  { u: 0.74, base: "B", h: d.floor + 0.74, at: 1.35, yaw: 1.4, tor: 0.5, th: [-0.7, -0.7], kn: [1.2, 1.2], an: [0.3, 0.3], ar: [-0.9, -0.9], az: [0.2, 0.2], fo: [-0.6, -0.6] },
  { u: 0.88, base: "B", h: d.seat.y + 0.12, at: 1.85, yaw: 2.6, tor: 0.3, th: [-1.2, -1.2], kn: [1.45, 1.45], an: [0.15, 0.15], ar: [-0.4, -0.4], az: [0.2, 0.2], fo: [-0.7, -0.7] },
  { u: 1.00, base: "B", h: d.seat.y, at: 2.0, yaw: 3.0, tor: 0.12, th: [-1.42, -1.42], kn: [1.38, 1.38], an: [0.05, 0.05], ar: [0.25, -0.5], az: [0.35, -0.08], fo: [-0.9, -0.75] }
]);                                                                            // per hull (14.5b1): her floor and her seat set the heights
const _k = { base: "S", h: 0, at: 0, yaw: 0, tor: 0, th: [0, 0], kn: [0, 0], an: [0, 0], ar: [0, 0], az: [0, 0], fo: [0, 0] };
function keyAt(u, d = ROW) {
  const KF = kfOf(d);
  u = clamp(u, 0, 1); let i = 0; while (i < KF.length - 2 && u > KF[i + 1].u) i++;
  const a = KF[i], b = KF[i + 1], e = api.sm((u - a.u) / (b.u - a.u)), o = _k;
  for (const f of ["at", "yaw", "tor"]) o[f] = lerp(a[f], b[f], e);
  o.hA = a.h; o.hB = b.h; o.bA = a.base; o.bB = b.base; o.e = e;
  for (const f of ["th", "kn", "an", "ar", "az", "fo"]) for (let j = 0; j < 2; j++) o[f][j] = lerp(a[f][j], b[f][j], e);
  return o;
}
// pose the walker for key k: hips along stand spot -> plant point -> seat, facing from "toward the boat" round to the bow
function poseStep(R, k) {
  const FOOT = api.FOOT, P = api.P, A = R.A, g = FOOT.g, U = g.userData;
  const [plx, plz] = A.plant, sx = A.sx, sz = A.sz;
  const [px, pz] = toW(P, plx, plz), [cx, cz] = toW(P, (R.def || ROW).seat.x, (R.def || ROW).seat.z);
  let x, z;
  if (k.at <= 1) { x = lerp(sx, px, k.at); z = lerp(sz, pz, k.at); } else { x = lerp(px, cx, k.at - 1); z = lerp(pz, cz, k.at - 1); }
  const hy = b => b === "S" ? A.sy : P.y;
  const hip = lerp(hy(k.bA) + k.hA, hy(k.bB) + k.hB, k.e);
  const face = Math.atan2(px - sx, pz - sz), yaw = face + wrapA(P.yaw - face) * clamp(k.yaw / 3.0, 0, 1);
  FOOT.x = x; FOOT.z = z; FOOT.yaw = yaw; FOOT.y = hip - 0.93;
  g.visible = true; g.position.set(x, FOOT.y, z); g.rotation.set(0, yaw, 0, "YXZ");
  U.torso.rotation.set(k.tor, 0, 0); U.torso.position.y = 0.93; U.head.rotation.x = -k.tor * 0.5; U.head.rotation.y = 0;
  for (let i = 0; i < 2; i++) {
    U.legs[i].rotation.set(k.th[i], 0, (i ? 1 : -1) * 0.05); U.legs[i].position.set(i ? 0.1 : -0.1, 0.93, 0); U.shins[i].rotation.x = k.kn[i]; U.ank[i].rotation.x = k.an[i];
    U.arms[i].rotation.set(k.ar[i], 0, (i ? 1 : -1) * k.az[i]); U.fore[i].rotation.x = k.fo[i];
  }
}
function walkStep(dt, tx, tz, spd) {                                           // one gait step toward a point, on the planks or the shore
  const FOOT = api.FOOT, g = FOOT.g, dx = tx - FOOT.x, dz = tz - FOOT.z, dist = Math.hypot(dx, dz), st = Math.min(dist, spd * dt);
  if (dist > 1e-4) { FOOT.x += dx / dist * st; FOOT.z += dz / dist * st; const want = Math.atan2(dx, dz); FOOT.yaw += wrapA(want - FOOT.yaw) * (1 - Math.exp(-9 * dt)); }
  FOOT.sp = FOOT.go = st / dt; FOOT.crouch = 0; FOOT.strain = 0.35; FOOT.turn = 0; FOOT.tired = 0; FOOT.step += FOOT.sp * dt * 3.2;
  FOOT.y = standY(FOOT.x, FOOT.z); g.visible = true;
  const bob = api.poseWalker(g, dt); g.position.set(FOOT.x, FOOT.y + bob, FOOT.z); g.rotation.y = FOOT.yaw;
  return dist - st;
}
function plantFor(P, sx, sz, d = ROW) {                                        // the floor spot inside nearest where you stand
  const [lx, lz] = toL(P, sx, sz), q = d.plant || ROW.plant; return [clamp(lx, -q.x, q.x), clamp(lz, q.z0, q.z1)];
}
function nearMount(R) { const F = api.FOOT, P = api.P; return hullDist(P.x, P.z, P.yaw, F.x, F.z, R.def) < 2.0; }
function doMount(R) {
  const F = api.FOOT, P = api.P, MNT = api.MNT, d = R.def || ROW;
  const hd = hullDist(P.x, P.z, P.yaw, F.x, F.z, d);
  if (hd > 2.4) { api.toast("Get back to the boat first.", "warn"); return; }
  if (Math.hypot(P.vx, P.vz) > 0.8) { api.toast("She's drifting off: wait for her to come back alongside.", "warn"); return; }
  // stand at the gunwale: the reachable spot nearest you, or where you are if that's already close enough
  const ls = landSpot(P, d); let sx = F.x, sz = F.z;
  if (ls && Math.hypot(ls.x - F.x, ls.z - F.z) < 3.5) { sx = ls.x; sz = ls.z; }
  else if (hd > 1.15) { api.toast("Too far to step across. Bring her alongside the jetty or nose her into a low bit of shore.", "warn"); return; }
  MNT.on = true; MNT.t = 0; MNT.stepped = false; MNT.dur = 99; F.ski = false; F.dig = false; F.fwd = F.turn = F.sp = 0;
  R.A = { dir: "in", ph: 0, t: 0, sx, sz, sy: standY(sx, sz), plant: plantFor(P, sx, sz, d), heeled: false };
}
function doDismount(R) {
  const F = api.FOOT, P = api.P, DMT = api.DMT, d = R.def || ROW;
  if (Math.hypot(P.vx, P.vz) > 0.8) { api.toast("Stop the boat first.", "warn"); return; }
  const ls = landSpot(P, d);
  if (!ls) { api.toast("Nowhere to step out here. Bring her alongside the jetty or nose her into a low bit of shore.", "warn"); return; }
  for (const o of ADDONS) if (o.stop) o.stop(R);                                // the handline comes in before you step out
  DMT.on = true; DMT.t = 0; DMT.stepped = false; DMT.dur = 99;
  F.dig = false; F.sp = F.fwd = F.turn = F.go = 0; F.crouch = 0; F.ski = false; F.shoe = false; F.on = true;
  F.g.userData.shoes && F.g.userData.shoes.forEach(s => s.visible = false);
  P.vx = P.vz = 0; api.camState.init = false;
  R.A = { dir: "out", ph: 0, t: 0, sx: ls.x, sz: ls.z, sy: standY(ls.x, ls.z), plant: plantFor(P, ls.x, ls.z, d), heeled: false };
  R.drvBody.visible = false;
  poseStep(R, keyAt(1, d));
}
const T_STEP = 2.2;
function mountTick(R, dt) {
  const F = api.FOOT, MNT = api.MNT, P = api.P, A = R.A;
  if (!A || A.dir !== "in") { MNT.on = false; return; }
  A.t += dt; MNT.t = A.t;
  if (A.ph === 0) {                                                             // walk to the gunwale
    const left = walkStep(dt, A.sx, A.sz, 1.6);
    if (left < 0.04) { A.ph = 1; A.t = 0; A.sy = standY(A.sx, A.sz); A.plant = plantFor(P, A.sx, A.sz, R.def); }
    return;
  }
  const u = clamp(A.t / T_STEP, 0, 1);
  poseStep(R, keyAt(u, R.def));
  if (!A.heeled && u > 0.42) { A.heeled = true; const [lx] = A.plant; R.rv += (lx >= 0 ? 1 : -1) * 0.9; R.hv -= 0.35; api.thud(0.2); }   // weight onto the gunwale side: she heels and dips
  if (u >= 1) {
    MNT.on = false; F.on = false; F.dig = false; F.crouch = 0; F.g.visible = false; R.A = null;
    R.drvBody.visible = true; api.camState.init = false; api.camState.yaw = P.yaw;
  }
}
function dismountTick(R, dt) {
  const F = api.FOOT, DMT = api.DMT, P = api.P, A = R.A;
  if (!A || A.dir !== "out") { DMT.on = false; return; }
  A.t += dt; DMT.t = A.t;
  const u = clamp(A.t / (T_STEP * 0.9), 0, 1);
  poseStep(R, keyAt(1 - u, R.def));
  if (!A.heeled && u > 0.5) { A.heeled = true; const [lx] = A.plant; R.rv += (lx >= 0 ? 1 : -1) * 0.8; R.hv += 0.25; api.thud(0.2); }
  if (u >= 1) {
    F.x = A.sx; F.z = A.sz; F.y = standY(A.sx, A.sz); F.crouch = 0; F.step = 0; F.sp = 0; DMT.on = false; R.A = null;
    api.camState.init = false;
  }
}

/* ---------------- the VEH.cur driver ---------------- */
function driver(R) {
  return {
    pin: "boat", floats: true,                                                  // the game's drown test leaves P alone (beta 0178 #1)
    shore: () => shoreSite(R),                                                  // tied up at a jetty: its place's warmth, the quay's fuel (14.2b)
    // the use control in the boat (14.3): what it would do, do it, its hint; grab = it takes the gas / brake while it's on
    // an empty tank at sea (14.4a): the help control calls the harbour boat's tow instead of a fuel sled; what the warning says
    help: () => helpTow(R), helpText: () => `for a tow to the ${homeJ()} (${api.fmtCash(towFee(R.rec))})`,
    use: () => !!addon("use", R), useLabel: () => addon("useLabel", R), useHint: () => addon("useHint", R) || "", grab: (thr, brk) => !!addon("grab", R, thr, brk),
    get mass() { return (R.def || ROW).mass + 90; },
    core: dt => core(R, dt),
    restat(ST) {
      const ROW = R.def || HULLS[0];                                            // this boat's own row (14.5b1)
      R.baseCold = ST.coldMul;
      ST.fuel = ROW.fuel; ST.slots = ROW.slots; ST.bays = 0; ST.winch = 0; ST.camp = 0; ST.campCap = 0; ST.burn = ROW.burn; ST.power = 1; ST.light = Math.max(ST.light, 1);
      ST.coldMul = R.baseCold * ROW.cold; ST.cool = 0; ST.groom = 0;
    },
    visual() { place(R, api.P, true); },
    eye(v) { const e = (R.def || ROW).eye; R.grp.updateMatrixWorld(true); return R.grp.localToWorld(v.set(e[0], e[1], e[2])); },
    mount: () => doMount(R), dismount: () => doDismount(R),
    mountTick: dt => mountTick(R, dt), dismountTick: dt => dismountTick(R, dt),
    nearMount: () => nearMount(R)
  };
}
// after a swap or a reload puts P on the boat: float her where she is
function reset(R) {
  const P = api.P, wl = api.world.wlvAt(P.x, P.z);
  if (depthAt(P.x, P.z) < 0.12) relaunch(R);
  P.y = (api.world.wlvAt(P.x, P.z) ?? wl ?? 0) + R.heave; P.vy = 0; P.gnd = true; P.wet = false; P.sink = 0; R.yr = 0; R.A = null;
  if (R.baseCold === undefined) R.baseCold = 1;
}

/* ---------------- buying: the garage's Boats tab ---------------- */
function boats() { return S().owned.filter(isBoat); }                           // every hull of yours in this land (14.5b1)
function farBoats() { return (window.TLXV && TLXV.far ? TLXV.far() : []).filter(f => isBoat(f.r)); }   // in other lands (16.2b1): listed, never drawn, towed or launched from here
function freeBerth(skip) {
  const s = S(), P = api.P, taken = [];
  for (const r of s.owned) { if (r === skip) continue; const cur = s.cur === r.uid; taken.push(cur ? [P.x, P.z] : [r.x, r.z]); }
  for (const D of DOCKS) for (const sd of [-1, 1]) { if (D.site !== api.world.depot || !berthOK(D, sd)) continue; const b = berthPose(D, sd); if (taken.every(([x, z]) => Math.hypot(x - b.x, z - b.z) > 3)) return b; }
  return null;
}
function buy(id) {
  const s = S(), GS = api.GS, ROW = hullById(id) || HULLS[0];                   // which hull (14.5b1): the skiff when none is named
  if (api.tutHidden()) { api.toast("Collect your first sled first.", "warn"); return; }
  if (boats().length >= MAX_BOATS) { api.toast(`The jetty has room for ${MAX_BOATS} of your boats.`, "warn"); return; }
  if (GS.cash < ROW.cost) { api.toast(`The ${ROW.name} is ${api.fmtCash(ROW.cost)}. You have ${api.fmtCash(GS.cash)}.`, "warn"); return; }
  const b = freeBerth(); if (!b) { api.toast("No free berth at the jetty: move a boat first.", "warn"); return; }
  GS.cash -= ROW.cost;
  s.seq = (s.seq || 0) + 1;
  s.owned.push({ uid: "v" + s.seq, id: ROW.id, x: b.x, z: b.z, yaw: b.yaw, fuel: ROW.fuel, cond: 100, load: [] });
  api.toast(`Bought the ${ROW.name}. She's moored at the ${landHas("quay") ? "jetty below the quay" : "jetty at " + atName()} with a full tank: walk out along it and step in.`, "good");
  api.save(); api.garageRefresh();
}
function garageRows(body, row) {
  const GS = api.GS, all = boats(), full = all.length >= MAX_BOATS;
  for (const ROW of HULLS) {                                                    // a row per hull on sale (14.5b1)
    const n = all.filter(r => r.id === ROW.id).length;
    const spec = `${ROW.year} · ${ROW.spec} · ${ROW.fuel} L tank · carries ${ROW.slots} parcels · open boat`;
    const how = `Moored at the ${landHas("quay") ? "jetty below the quay" : "jetty at " + atName()}. ${ROW.how}`;
    row(ROW.name, `${spec}\n<span style="color:#9fd8a8">${how}</span>\n${ROW.blurb}`, n ? `Owned ×${n} · $${ROW.cost}` : "$" + ROW.cost, full || GS.cash < ROW.cost ? "locked" : "", () => buy(ROW.id), String(ROW.year));
  }
  for (const r of all) {
    const ROW = defOf(r);
    const e = document.createElement("div"); e.className = "bfoot";
    let D = DOCKS[0], dd = 1e9; for (const Q of DOCKS) { const d = Math.hypot(r.x - Q.x, r.z - Q.z); if (d < dd) { dd = d; D = Q; } }
    dd = Math.round(dd);
    e.textContent = `${ROW.name}: ${Math.round(r.cond)}% hull, ${Number(r.fuel).toFixed(0)} of ${ROW.fuel} L, ${r.hard ? (yardHere() ? "hauled out at the boatyard" : "hauled out at the boatyard in Kjøllefjord, a crossing away") : !D ? "afloat" : dd < 40 ? "at the " + D.name : dd + " m from the " + D.name}.`;
    body.appendChild(e);
  }
  for (const f of farBoats()) {                                                 /* 16.2b1: a boat lies in the land you left her in */
    const e = document.createElement("div"); e.className = "bfoot";
    e.textContent = `${defOf(f.r).name}: ${Math.round(clamp(Number(f.r.cond == null ? 100 : f.r.cond) || 0, 0, 100))}% hull, ${f.r.hard ? "hauled out" : "afloat"} ${f.on}, a crossing away.`;
    body.appendChild(e);
  }
  const note = document.createElement("div"); note.className = "bfoot"; note.textContent = `Walk out along the jetty and get in. Step out at any jetty or onto a low bit of shore. ${DOCKS.length > 1 ? `${DOCKS.length - 1} villages have a jetty of their own: tie up alongside and their parcels hand over there. ` : ""}${yardHere() ? `Dents from the shallows are mended at the boatyard beside the ${homeJ()}, ${api.fmtCash(YARD.perPt)} a point of hull.` : YARD_AWAY}`;
  body.appendChild(note);
}

/* ---------------- the Boats app and the tow home (14.4a) ----------------
   The tablet's Boats app (hidden until you own a boat): a card per boat with her hull, fuel and the range that gives, the
   parcels aboard and where she lies (aboard / moored at a jetty / afloat so far off the nearest one), MARK ON MAP (the
   Map's marker, which the compass follows when nothing else is tracked) and TOW HOME; under them every jetty with its
   distance by sea from your boat and the sea jobs waiting on it.
   The tow: the harbour boat fetches her to a free berth at the quay jetty for TOW.base + TOW.perKm per km by sea (the
   same flood-fill distance the sea jobs pay by), half as much again in a blow. Parcels aboard stay aboard. If you're
   aboard you ride along: the screen fades and the clock moves on by the time a tow at TOW.kmh takes. An empty tank at
   sea turns the help control into the same tow, and nobody is left out there for want of cash (it takes what you have).
   Nothing new is saved: the boat's place is her record in x.vehicles. */
const TOW = { base: 40, perKm: 30, storm: 1.5, kmh: 11 };
const aboardOf = r => S().cur === r.uid && !api.FOOT.on;
const posOf = r => S().cur === r.uid ? api.P : r;
const fuelOf = r => S().cur === r.uid ? api.GS.fuel : Number(r.fuel) || 0;
const loadOf = r => ((S().cur === r.uid ? api.GS.load : r.load) || []).filter(j => j && !j.big).length;
function nearDock(x, z) { let D = null, dd = 1e9; for (const Q of DOCKS) { const e = dockEnd(Q), d = Math.hypot(x - e.x, z - e.z); if (d < dd) { dd = d; D = Q; } } return D ? { D, d: dd } : null; }
function whereOf(r) {
  if (r.hard && !yardHere()) return { at: null, hard: true, text: "hauled out at the boatyard in Kjøllefjord, a crossing away" };
  if (r.hard) return { at: null, hard: true, text: r.hard === 2 ? "hauled out, in the boatyard's shed" : "hauled out, on the cradle at the boatyard's slip" };
  const p = posOf(r), at = dockAt(p.x, p.z), n = nearDock(p.x, p.z);
  if (at) return { at, text: `at the ${at.name}` };
  if (!n) return { at: null, text: "afloat" };
  if (n.d < 15) return { at: null, text: `afloat, just off the ${n.D.name}` };   /* 16.2b2b1: lying off the jetty's end read "afloat, 0 m off the jetty" */
  return { at: null, text: `afloat, ${n.d < 950 ? Math.round(n.d / 10) * 10 + " m" : (n.d / 1000).toFixed(1) + " km"} off the ${n.D.name}` };
}
function towKm(r) { const p = posOf(r); return DOCKS[0] ? seaKmAt(DOCKS[0], p.x, p.z) : 0; }
function towFee(r) { const rough = clamp(api.GS.storm || 0, 0, 1) > 0.5; return Math.round((TOW.base + TOW.perKm * towKm(r)) * (rough ? TOW.storm : 1) / 5) * 5; }
// why she can't be towed just now ("" = she can). lenient: the empty-tank call, which never refuses for want of cash
function towBlock(r, lenient) {
  const GS = api.GS, cur = S().cur === r.uid, R = RTS.get(r.uid);
  if (!DOCKS[0]) return "There is no jetty to tow her to.";
  if (r.hard) return "She's hauled out at the boatyard: have the yard launch her.";
  if (R && R.towing) return `${TowB()} has her already.`;
  if (GS.dead || api.busy() || api.HELP.on || (cur && (api.MNT.on || api.DMT.on))) return "Not just now.";
  const p = posOf(r); if (dockAt(p.x, p.z) === DOCKS[0]) return `She's at the ${homeJ()} already.`;
  if (!freeBerth(r)) return `No free berth at the ${homeJ()}: move your other boat off it first.`;
  const fee = towFee(r); if (!lenient && GS.cash < fee) return `The tow is ${api.fmtCash(fee)}. You have ${api.fmtCash(GS.cash)}.`;
  return "";
}
let FADE = null;
function fade(fn) {                                                            // dark, do it, light again
  if (!FADE) { FADE = document.createElement("div"); FADE.id = "tlxbFade"; FADE.style.cssText = "position:fixed;inset:0;z-index:5;background:#05070a;opacity:0;pointer-events:none;transition:opacity .5s linear"; document.body.appendChild(FADE); }
  FADE.style.opacity = "1";
  setTimeout(() => { try { fn(); } finally { setTimeout(() => { FADE.style.opacity = "0"; }, 450); } }, 560);
}
function tow(uid, lenient) {
  const s = S(), GS = api.GS, P = api.P, r = s.owned.find(q => q.uid === uid && isBoat(q)); if (!r) return false;
  const why = towBlock(r, lenient); if (why) { api.toast(why, "warn"); return false; }
  const km = towKm(r), fee = Math.min(towFee(r), Math.max(0, GS.cash)), short = fee < towFee(r), b = freeBerth(r), cur = s.cur === r.uid, aboard = aboardOf(r), R = RTS.get(r.uid);
  const dry = fuelOf(r) <= 0;
  GS.cash -= fee;
  const go = () => {
    r.x = b.x; r.z = b.z; r.yaw = b.yaw;
    if (cur) {
      P.x = b.x; P.z = b.z; P.yaw = b.yaw; P.vx = P.vz = 0; P.yr = 0;
      if (R) { R.yr = 0; R.aground = 0; R.lastW = { x: b.x, z: b.z, yaw: b.yaw }; R.atSite = undefined; }
      if (aboard) { GS.hour += km / TOW.kmh; api.recenter(P.x, P.z, true); api.camState.init = false; api.camState.yaw = P.yaw; }
    }
    if (R) R.towing = false;
    api.toast(aboard ? `${TowB()} towed you in: ${km.toFixed(1)} km by sea, ${api.fmtCash(fee)}${short ? " (all you had on you)" : ""}. She's on her berth at the ${homeJ()}${dry ? `, and ${landHas("quay") ? "the quay's hose" : "the fuel at " + atName()} reaches down here: she fills while she's tied up` : ""}.`
      : `${TowB()} fetched her: ${km.toFixed(1)} km by sea, ${api.fmtCash(fee)}. She's on her berth at the ${homeJ()}. You make your own way there.`, "good");
    api.save(); api.TABLET.refresh("boats");
  };
  if (aboard) {
    for (const o of ADDONS) if (o.stop) o.stop(R);                              // the handline comes in first
    if (R) R.towing = true; P.vx = P.vz = 0; api.TABLET.close(); fade(go);
  } else go();
  return true;
}
function helpTow(R) { if (!R.towing) tow(R.rec.uid, true); return true; }
// how far a tank takes her flat out, km (the burn in core at the speed the drag settles on)
function rangeKm(fuel, d = ROW) { const pw = d.power * 0.55, v = d.top, f = Math.min(1, pw / v / d.fmax); return fuel / ((0.0007 + f * 0.0115) * d.burn) * v / 1000; }
function mark(uid) {
  const r = S().owned.find(q => q.uid === uid); if (!r) return;
  const p = posOf(r); api.mark(p.x, p.z);
  api.toast("Marker set on your boat: it shows on the Map, and the compass leads to it when you have nothing else on.", "info"); api.ui.ping("note");
}
const B_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14h18l-2.6 4.6H6z"/><path d="M12 14V4l5.5 7H12"/><path d="M2.5 21.2c1.6-1 3.2-1 4.8 0s3.2 1 4.8 0 3.2-1 4.8 0 3.2 1 4.6 0"/></svg>';
function appRender(el) {
  const U = api.ui, GS = api.GS, bs = boats(), money = api.fmtCash;
  let h = U.tabHead("BOATS · YOUR MOORINGS", "Boats", money(GS.cash));
  h += `<div class="tsub">${bs.length} of ${MAX_BOATS} berths taken at the ${homeJ()} · ${towB()} tows for ${money(TOW.base)} and ${money(TOW.perKm)} a kilometre by sea${clamp(GS.storm || 0, 0, 1) > 0.5 ? " " + U.chip("HEAVY WEATHER RATE", "due") : ""}</div>`;
  bs.forEach((r, i) => {
    const ROW = defOf(r);                                                       // this boat's own row (14.5b1)
    const w = whereOf(r), aboard = aboardOf(r), f = fuelOf(r), c = clamp(Number(r.cond == null ? 100 : r.cond), 0, 100), n = loadOf(r), km = towKm(r), why = towBlock(r), home = w.at === DOCKS[0] || !!w.hard;
    const chips = (aboard ? U.chip("ABOARD", "ok") : w.hard ? U.chip("HAULED OUT", "ok") : w.at ? U.chip("MOORED", "ok") : U.chip("AFLOAT")) + (f <= 0 ? U.chip("NO FUEL", "due") : f < ROW.fuel * 0.2 ? U.chip("LOW FUEL", "due") : "") + (c < 99.5 ? U.chip(`HULL ${Math.round(c)}%`, c < 60 ? "due" : "") : "");
    const extra = aboard ? "" : `<button type="button" class="tbtn ghost" data-tf="btm:${r.uid}" data-act="btm:${r.uid}">MARK ON MAP</button>`;
    h += U.tabCard({ tf: "btc:" + r.uid, title: ROW.name + (bs.length > 1 ? " · no. " + (i + 1) : ""), chips,
      meta: `${w.text[0].toUpperCase() + w.text.slice(1)}${home ? "" : ` · ${km.toFixed(1)} km by sea from the ${homeJ()}`}`,
      note: `Fuel ${f.toFixed(0)} of ${ROW.fuel} L${f > 0 ? `: about ${Math.round(rangeKm(f, ROW))} km flat out, further at an easy pace` : ": the tank is dry"}. `
        + (c < 99.5 ? `Hull ${Math.round(c)}%: the dents cost her ${Math.round(25 * (1 - c / 100))}% of her power. ` : "Hull sound. ")
        + `${n ? `${n} of ${ROW.slots} parcels aboard` : "Nothing aboard"}.`
        + (home ? "" : ` ${aboard ? "A tow takes you along with her" : "A tow brings her home without you"}; what's aboard stays aboard.`),
      pay: home ? "" : money(towFee(r)), act: home ? "" : "btw:" + r.uid, actLabel: "TOW HOME", blocked: !!why })
      .replace(home ? "\u0000" : `data-act="btw:${r.uid}">TOW HOME</button>`, `data-act="btw:${r.uid}">TOW HOME</button>${extra}`)
      .replace(home && extra ? `</div></div>` : "\u0000", `<div class="tca"><span class="tpay"></span>${extra}</div></div></div>`);
    if (c < 99.5 && !yardHere()) h += `<p class="tnote2">${U.esc(YARD_AWAY)}</p>`;   // no yard in this land (16.1b2b3b)
    else if (c < 99.5) {                                                        // the boatyard's card under a dented boat (14.4b1)
      const near = atYard(r), whyR = repairBlock(r);
      h += U.tabCard({ tf: "byc:" + r.uid, title: "Boatyard · hull repair", chips: near ? U.chip("AT THE SLIP", "ok") : U.chip("NOT HERE"),
        meta: near ? `The yard hauls her up the slip beside the ${homeJ()}` : `Bring her to the ${homeJ()}: the boatyard's slip is beside it`,
        note: `Dents knocked out and the seams welded, ${Math.round(c)}% back to 100%: ${money(YARD.perPt)} a point of hull.${near && whyR ? " " + U.esc(whyR) : ""}`,
        pay: money(repairCost(r)), act: "bry:" + r.uid, actLabel: "REPAIR HULL", blocked: !!whyR });
    }
    if (r.hard && !yardHere()) h += `<p class="tnote2">She waits on the hard there till you are back: no storm wears her.</p>`;
    if (BY && BY.hard) {                                                        // the haul-out's card (14.4b3): out for the winter, or back in
      if (r.hard) { const whyL = launchBlock(r);
        h += U.tabCard({ tf: "bhc:" + r.uid, title: "On the hard", chips: U.chip("OUT OF THE WEATHER", "ok"),
          meta: r.hard === 2 ? "Stood on trestles inside the yard's shed" : "Stood on the cradle at the head of the slip",
          note: `Storms don't wear her while she's out, and nobody takes her anywhere. The launch is paid for: down the slip and round to a berth at the ${homeJ()}.${whyL ? " " + U.esc(whyL) : ""}`,
          pay: "paid", act: "bhl:" + r.uid, actLabel: "LAUNCH", blocked: !!whyL });
      } else { const near = atYard(r), whyH = haulBlock(r);
        h += U.tabCard({ tf: "bhc:" + r.uid, title: "Winter haul-out", chips: near ? U.chip("AT THE SLIP", "ok") : U.chip("NOT HERE"),
          meta: near ? "The yard lifts her out and stands her on the cradle" : `Bring her to the ${homeJ()}: the yard's slip is beside it`,
          note: `Out of the water no storm wears her. ${money(HARD.fee)} covers the lift, the storage and the launch when you want her back.${wearOn() ? ` Left afloat in a blow she chafes: about a point of hull every ${Math.round(1 / WEAR.berth)} hours on a berth in a full storm, ${Math.round(WEAR.adrift / WEAR.berth)} times as fast lying off.` : ""}${near && whyH ? " " + U.esc(whyH) : ""}`,
          pay: money(HARD.fee), act: "bho:" + r.uid, actLabel: "HAUL OUT", blocked: !!whyH });
      }
    }
  });
  for (const o of ADDONS) if (o.appCard && bs.length) h += o.appCard(U) || "";  // cards from the add-ons (the handline's tackle, 14.4b2)
  { const fb = farBoats();                                                      /* 16.2b1: the boats you left in another land */
    if (fb.length) { h += U.sec("In other lands", "where you left them");
      h += `<div class="tsml2">${fb.map(f => { const c = clamp(Number(f.r.cond == null ? 100 : f.r.cond) || 0, 0, 100);
        return `<div class="tsm2" style="grid-template-columns:minmax(0,8.5em) minmax(0,1fr) auto"><b>${U.esc(defOf(f.r).name)}</b><span>${f.r.hard ? "Hauled out" : "Afloat"} ${U.esc(f.on)}, a crossing away.</span>${c < 99.5 ? U.chip(`HULL ${Math.round(c)}%`, c < 60 ? "due" : "") : ""}</div>`; }).join("")}</div>`; } }
  if (DOCKS.length) {
    const b0 = bs[0] && posOf(bs[0]);
    h += U.sec("Jetties", b0 ? "by sea from your boat" : "");
    h += `<div class="tsml2">${DOCKS.map(D => { const e = dockEnd(D), km = b0 ? seaKmAt(D, b0.x, b0.z) : 0, here = b0 && dockAt(b0.x, b0.z) === D, jobs = seaJobs().filter(j => j.from === D.site && !(GS.load || []).includes(j)).length;
      return `<div class="tsm2" style="grid-template-columns:minmax(0,8.5em) minmax(0,1fr) auto"><b>${U.esc(D.name[0].toUpperCase() + D.name.slice(1))}</b><span>${here ? "she's here" : km.toFixed(1) + " km"}${D.site === api.world.depot ? " · fuel, your berths" + (BY ? ", the boatyard" : "") : " · warmth"}${jobs ? ` · ${jobs} sea job${jobs > 1 ? "s" : ""} from here` : ""}</span>${here ? U.chip("HERE", "ok") : ""}</div>`; }).join("")}</div>`;
  }
  h += `<p class="tnote2">Out of fuel at sea? ${api.btn("help")} calls ${towB()} for the same tow. She fills up tied alongside the ${homeJ()}.</p>`;
  el.innerHTML = `<div class="tapp">${h}</div>`;
  for (const b of el.querySelectorAll("[data-act^='btw:']")) b.addEventListener("click", () => { tow(b.dataset.act.slice(4)); api.TABLET.refresh("boats"); });
  for (const b of el.querySelectorAll("[data-act^='btm:']")) b.addEventListener("click", () => mark(b.dataset.act.slice(4)));
  for (const b of el.querySelectorAll("[data-act^='bry:']")) b.addEventListener("click", () => { repair(b.dataset.act.slice(4)); api.TABLET.refresh("boats"); });
  for (const b of el.querySelectorAll("[data-act^='bho:']")) b.addEventListener("click", () => { haulOut(b.dataset.act.slice(4)); api.TABLET.refresh("boats"); });
  for (const b of el.querySelectorAll("[data-act^='bhl:']")) b.addEventListener("click", () => { launch(b.dataset.act.slice(4)); api.TABLET.refresh("boats"); });
  for (const o of ADDONS) if (o.appBind) o.appBind(el);
}

/* ---------------- the boatyard (14.4b1): a slip and a shed beside the quay jetty, hull repairs ----------------
   Kjøllefjord Båt & Motor's yard. Sited at boot from the world like the jetties (nothing saved). The shore here is a bank
   several metres high, so the yard is a naust on piles over the water's edge: a strip parallel to the quay jetty, 9.5 m
   or more to one side of it, the shed's floor a step above the jetty's deck, starting where the bank has dropped clear
   of it. From its double doors two rails on timber bents run down at YARD.slope to 0.8 m under water, a cradle on them.
   A plank walk on piles crosses from the jetty's deck to the shed's side door (walkable: floorAt), landward of the
   berths. The skiff is kept out of the shed, the head of the slip and the walk (yardPush, in the jetty's frame).
   Repairs: YARD.perPt a point of hull, back to 100%, with the boat within YARD.reach of the slip's foot (on a quay-jetty
   berth, or nosed in beside it) and nobody sat in her. Ordered from the Boats app's "Boatyard" card under a dented boat,
   or on foot at the shed's side door with the use control (an api.footx provider, so keyboard, pad L3 and the touch
   button all have it and the hint line names it). Without a place for the yard (no water fits) repairs are taken at
   the quay jetty's end instead. */
const YARD = { perPt: 8, min: 20, reach: 45, door: 2.6, W: 6.4, L: 9.6, H: 3.1, rise: 1.7, slope: 0.25, gauge: 1.5, name: "Kjøllefjord Båt & Motor", store: "boat" };
let BY = null;
function siteYard(D) {
  const w = api.world, c = D.y + 0.25, e = rampEnd(D), stern = D.len - 2 * HL - 0.8; let best = null, bs = 1e9;
  for (const sd of [1, -1]) for (const v of [9.5, 11, 12.5]) {
    const gAt = (u, dv) => { const p = dockWorld(D, u, sd * (v + dv)); return w.groundAt(p[0], p[1]); };
    // the shed stands on piles from where the bank has dropped clear of its floor (and the jetty's deck has levelled)
    let u0 = e - 0.7;
    for (let u = e - 0.7; u <= e + 8; u += 0.8) for (const dv of [-YARD.W / 2, 0, YARD.W / 2]) if (gAt(u, dv) > c - 0.4) u0 = u + 0.8;
    let clear = true; for (let u = u0; u <= u0 + YARD.L && clear; u += 0.8) for (const dv of [-YARD.W / 2, 0, YARD.W / 2]) if (gAt(u, dv) > c - 0.4) clear = false;
    if (!clear) continue;
    // the rails from its doors to 0.8 m under water: nothing of the sea bed in their way, a metre of water at the foot
    const uT = u0 + YARD.L + 0.6, uF = uT + (c + 0.8) / YARD.slope;
    let okS = true; for (let u = uT; u <= uF; u += 0.5) if (gAt(u, 0) + 0.2 > c - YARD.slope * (u - uT)) okS = false;
    const pf = dockWorld(D, uF, sd * v); if (!okS || !w.isSea(pf[0], pf[1]) || depthAt(pf[0], pf[1]) < 1.0) continue;
    const ud = u0 + 1.3, sc = v + (u0 - (e - 0.7)) * 0.5 + Math.max(0, ud + 0.6 - (stern - 0.3)) * 5;   // the walk across must not lie over a berth
    if (sc < bs) { bs = sc; best = { D, sd, v, u0, uT, uF, ud, c }; }
  }
  return best;
}
function buildYard(B) {
  const w = api.world, D = B.D, o = dockWorld(D, B.uT, B.sd * B.v), g = new T.Group(); g.position.set(o[0], 0, o[1]); g.rotation.y = D.yaw;
  const toW = (x, z) => dockWorld(D, B.uT + z, B.sd * B.v + x);                // the group's frame: x across, z down the slip, y = world height
  const std = (col, r = 0.9, m = 0) => new T.MeshStandardMaterial({ color: col, roughness: r, metalness: m });
  const red = std(0x7a2a22, 0.92), redD = std(0x5c1f1a, 0.92), white = std(0xe9e6dc, 0.85), tim = std(0x4a3f33, 0.95), plank = std(0x6b5a48, 0.92);
  const steel = std(0x33373b, 0.55, 0.5), snow = std(0xeef3f8, 0.95), roofM = std(0x2b2d30, 0.8), green = std(0x24463a, 0.8);
  const glow = new T.MeshStandardMaterial({ color: 0x191713, roughness: 0.4, emissive: 0xffbd6b, emissiveIntensity: 0 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, par = g, sh = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = sh; m.receiveShadow = true; par.add(m); return m; };
  const { W, L, H, rise, slope, gauge } = YARD, c = B.c, Ls = B.uF - B.uT, ang = Math.atan(slope), yAt = z => c - slope * z, zs = -0.6 - L / 2, sx = -B.sd;
  const pile = (x, z, top, r = 0.13) => { const p = toW(x, z), bed = Math.min(w.groundAt(p[0], p[1]), top - 0.5) - 0.3, h = top - bed; add(new T.CylinderGeometry(r - 0.02, r, h, 8), tim, x, bed + h / 2, z); };
  // ---- the slip: stringers, rails, sleepers, bents down to the sea bed, the snow lying on it above the tide
  const Lr = Ls / Math.cos(ang);
  for (const s of [-1, 1]) {
    add(new T.BoxGeometry(0.2, 0.26, Lr), tim, s * gauge / 2, yAt(Ls / 2) - 0.19, Ls / 2, ang);
    add(new T.BoxGeometry(0.07, 0.08, Lr), steel, s * gauge / 2, yAt(Ls / 2) - 0.02, Ls / 2, ang, 0, 0, g, false);
  }
  for (let z = 0.4; z < Ls; z += 1.1) add(new T.BoxGeometry(gauge + 0.7, 0.12, 0.2), tim, 0, yAt(z) - 0.38, z, ang, 0, 0, g, false);
  for (let z = 1.2; z < Ls; z += 2.2) {
    const top = yAt(z) - 0.44;
    for (const s of [-1, 1]) pile(s * (gauge / 2 + 0.25), z, top + 0.3);
    add(new T.BoxGeometry(gauge + 1.0, 0.16, 0.18), tim, 0, top - 0.02, z, 0, 0, 0, g, false);
  }
  { const zn = Math.max(0, (c - 0.75) / slope); if (zn > 0.8) add(new T.BoxGeometry(gauge - 0.2, 0.1, zn / Math.cos(ang)), snow, 0, yAt(zn / 2) - 0.25, zn / 2, ang, 0, 0, g, false); }
  add(new T.BoxGeometry(gauge + 1.2, 0.14, 0.75), tim, 0, c - 0.09, -0.3);                                        // the apron at the doors
  // ---- the cradle on the rails with a hull on it, held on its wire
  const zc = clamp(Ls * 0.34, 2.4, 3.6), cg = new T.Group(); cg.position.set(0, yAt(zc), zc); cg.rotation.x = ang; g.add(cg);
  for (const s of [-1, 1]) {
    add(new T.BoxGeometry(0.14, 0.16, 4.2), tim, s * gauge / 2, 0.3, 0, 0, 0, 0, cg);
    for (const e of [-1, 1]) {
      add(new T.CylinderGeometry(0.13, 0.13, 0.08, 10), steel, s * gauge / 2, 0.13, e * 1.6, 0, 0, Math.PI / 2, cg);
      add(new T.BoxGeometry(0.12, 0.7, 0.14), tim, s * 0.9, 0.8, e * 1.25, 0, 0, -s * 0.2, cg);                    // the bunks she sits between
    }
  }
  for (const z of [-1.7, 0, 1.7]) add(new T.BoxGeometry(gauge + 0.5, 0.14, 0.16), tim, 0, 0.44, z, 0, 0, 0, cg);
  if (!HULL) HULL = hullGeo();
  B.scen = add(HULL, mats().hull, 0, 0.8, 0.1, 0, Math.PI, 0, cg);                                                // bow to the shed, keel on the cross beams (the yard's own hull: it makes way for one of yours, 14.4b3)
  { g.updateMatrixWorld(true); const hv = cg.localToWorld(new T.Vector3(0, 0.8, 0.1)), sp = toW(0, zs);           // where a hauled-out boat of yours stands: on the cradle, and a second one inside the shed
    B.hard = [{ x: hv.x, y: hv.y, z: hv.z, yaw: wrapA(D.yaw + Math.PI), pitch: ang, show: true }, { x: sp[0], y: c + 0.5, z: sp[1], yaw: wrapA(D.yaw + Math.PI), pitch: 0, show: false }]; }
  add(new T.BoxGeometry(0.025, 0.025, 0.9), steel, 0, 0.5, -2.5, 0, 0, 0, cg, false);
  // ---- the shed on its piles over the water's edge: plank floor, red boarded walls, white corner boards, gables, a snowed roof
  const fy = c;
  add(new T.BoxGeometry(W + 0.3, 0.22, L + 0.3), plank, 0, fy - 0.11, zs);
  for (const x of [-W / 2 + 0.1, 0, W / 2 - 0.1]) for (let k = 0; k < 5; k++) pile(x, zs - L / 2 + 0.2 + k * (L - 0.4) / 4, fy - 0.2, 0.15);
  for (const s of [-1, 1]) add(new T.BoxGeometry(0.14, H, L), red, s * W / 2, fy + H / 2, zs);
  for (const e of [-1, 1]) add(new T.BoxGeometry(W, H, 0.14), red, 0, fy + H / 2, zs + e * L / 2);
  for (const s of [-1, 1]) for (const e of [-1, 1]) add(new T.BoxGeometry(0.2, H, 0.2), white, s * W / 2, fy + H / 2, zs + e * L / 2, 0, 0, 0, g, false);
  const gg = new T.BufferGeometry(); gg.setAttribute("position", new T.Float32BufferAttribute([-W / 2, 0, 0, W / 2, 0, 0, 0, rise, 0], 3)); gg.computeVertexNormals();
  const redDS = red.clone(); redDS.side = T.DoubleSide;
  for (const e of [-1, 1]) add(gg, redDS, 0, fy + H, zs + e * (L / 2 + 0.05));
  const over = 0.45, ra = Math.atan2(rise, W / 2), sl = (W / 2 + over) / Math.cos(ra);
  for (const s of [-1, 1]) {
    const mx = s * (W / 2 + over) / 2, my = fy + H + rise - Math.tan(ra) * (W / 2 + over) / 2;
    add(new T.BoxGeometry(sl, 0.1, L + 0.8), roofM, mx, my + 0.05, zs, 0, 0, -s * ra);
    add(new T.BoxGeometry(sl - 0.12, 0.2, L + 0.7), snow, mx + s * 0.08, my + 0.2, zs, 0, 0, -s * ra, g, false);
  }
  add(new T.BoxGeometry(0.6, 0.2, L + 0.7), snow, 0, fy + H + rise + 0.14, zs, 0, 0, 0, g, false);
  add(new T.CylinderGeometry(0.11, 0.11, 1.3, 8), steel, -sx * 1.4, fy + H + rise - 0.1, zs + 2.6);                  // the stove pipe
  // the double doors on the rails, their frame and braces, the sign over them
  const zf = -0.6;
  for (const s of [-1, 1]) {
    add(new T.BoxGeometry(1.56, 2.6, 0.07), redD, s * 0.8, fy + 1.32, zf + 0.1, 0, 0, 0, g, false);
    add(new T.BoxGeometry(0.14, 2.74, 0.09), white, s * 1.68, fy + 1.37, zf + 0.1, 0, 0, 0, g, false);
    add(new T.BoxGeometry(0.1, 2.85, 0.03), white, s * 0.8, fy + 1.32, zf + 0.15, 0, 0, s * 0.5, g, false);
  }
  add(new T.BoxGeometry(3.5, 0.14, 0.09), white, 0, fy + 2.7, zf + 0.1, 0, 0, 0, g, false);
  { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 72; const x = cv.getContext("2d");
    x.fillStyle = "#e9e6dc"; x.fillRect(0, 0, 512, 72); x.fillStyle = "#1d2a33"; x.font = "bold 40px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("BÅT & MOTOR · SLIPP", 256, 38);
    const tx = new T.CanvasTexture(cv); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    add(new T.PlaneGeometry(3.3, 0.46), new T.MeshStandardMaterial({ map: tx, roughness: 0.85 }), 0, fy + H + 0.2, zf + 0.13, 0, 0, 0, g, false); }
  // the side door on the jetty side, a window and a lamp that come on as the day goes
  const zd = B.ud - B.uT, wx = sx * W / 2;
  add(new T.BoxGeometry(0.1, 2.2, 1.1), white, wx + sx * 0.04, fy + 1.1, zd, 0, 0, 0, g, false);
  add(new T.BoxGeometry(0.06, 2.0, 0.9), green, wx + sx * 0.09, fy + 1.02, zd, 0, 0, 0, g, false);
  add(new T.BoxGeometry(0.1, 1.0, 1.3), white, wx + sx * 0.04, fy + 1.75, zd + 3.2, 0, 0, 0, g, false);
  const glass = add(new T.BoxGeometry(0.06, 0.8, 1.1), glow, wx + sx * 0.08, fy + 1.75, zd + 3.2, 0, 0, 0, g, false);
  add(new T.BoxGeometry(0.16, 0.05, 0.05), steel, wx + sx * 0.12, fy + 2.5, zd, 0, 0, 0, g, false);
  add(new T.BoxGeometry(0.14, 0.14, 0.2), glow, wx + sx * 0.24, fy + 2.44, zd, 0, 0, 0, g, false);
  glass.onBeforeRender = () => { glow.emissiveIntensity = 0.12 + 1.7 * (1 - api.dayFactor()); };
  // the walk across from the jetty's deck to that door: planks on piles, a rail each side, a step up at the sill
  const gapX = B.v - W / 2 - D.wid / 2, xm = sx * (W / 2 + gapX / 2), dy = D.y;
  add(new T.BoxGeometry(gapX + 0.1, 0.08, 1.2), plank, xm, dy - 0.04, zd);
  add(new T.BoxGeometry(0.55, c - dy, 1.1), plank, wx + sx * 0.3, dy + (c - dy) / 2, zd);
  for (const e of [-1, 1]) {
    add(new T.BoxGeometry(gapX - 0.3, 0.05, 0.05), steel, xm, dy + 0.95, zd + e * 0.56, 0, 0, 0, g, false);
    add(new T.BoxGeometry(gapX + 0.1, 0.05, 0.16), snow, xm, dy + 0.02, zd + e * 0.5, 0, 0, 0, g, false);
    for (const k of [0.12, 0.5, 0.88]) { const x = sx * (W / 2 + gapX * k); add(new T.BoxGeometry(0.05, 0.95, 0.05), steel, x, dy + 0.47, zd + e * 0.56, 0, 0, 0, g, false); pile(x, zd + e * 0.5, dy - 0.08, 0.11); }
  }
  api.scene.add(g);
  // where the walker may stand (floorAt) and what the skiff must keep out of (yardPush), in the jetty's own frame
  const vs = B.sd * B.v, lo = (a, b) => Math.min(a, b), hi = (a, b) => Math.max(a, b), vj = B.sd * D.wid / 2, vw = B.sd * (B.v - W / 2);
  B.walk = { u0: B.ud - 0.6, u1: B.ud + 0.6, v0: lo(vj, vw), v1: hi(vj, vw), y: dy };
  B.rects = [{ u0: B.u0, u1: B.uT - 0.6, v0: vs - W / 2, v1: vs + W / 2 }, { u0: B.uT - 0.6, u1: B.uT + (c + 0.35) / slope, v0: vs - gauge / 2 - 0.35, v1: vs + gauge / 2 + 0.35 }, { u0: B.ud - 0.6, u1: B.ud + 0.6, v0: lo(vj, vw), v1: hi(vj, vw) }];
  const pd = toW(sx * (W / 2 + 0.95), zd), pf = toW(0, Ls), ps = toW(0, zs);
  Object.assign(B, { mesh: g, floor: fy, door: { x: pd[0], z: pd[1] }, foot: { x: pf[0], z: pf[1] }, shed: { x: ps[0], z: ps[1] } });
}
// the skiff can't run through the shed, the head of the slip or the walk across: pushed out the nearest way, like the jetty's piles
function yardPush(P, vx, vz, d = ROW) {
  if (!BY || !BY.rects) return [vx, vz];
  const D = BY.D, q = dockLocal(D, P.x, P.z), fx = Math.sin(D.yaw), fz = Math.cos(D.yaw), m = d.hb * 0.95;
  for (const r of BY.rects) {
    const a = q.v - (r.v0 - m), b = (r.v1 + m) - q.v, e = q.u - (r.u0 - m), d = (r.u1 + m) - q.u;
    if (a <= 0 || b <= 0 || e <= 0 || d <= 0) continue;
    const mn = Math.min(a, b, e, d); let nu = 0, nv = 0;
    if (mn === a) { q.v = r.v0 - m; nv = -1; } else if (mn === b) { q.v = r.v1 + m; nv = 1; } else if (mn === e) { q.u = r.u0 - m; nu = -1; } else { q.u = r.u1 + m; nu = 1; }
    const p = dockWorld(D, q.u, q.v); P.x = p[0]; P.z = p[1];
    const nX = fz * nv + fx * nu, nZ = -fx * nv + fz * nu, into = vx * nX + vz * nZ; if (into < 0) { vx -= into * nX * 1.3; vz -= into * nZ * 1.3; }
  }
  return [vx, vz];
}
const condOf = r => { const c = Number(r.cond == null ? 100 : r.cond); return Number.isFinite(c) ? clamp(c, 0, 100) : 100; };
function yardPt() { return BY ? BY.foot : DOCKS[0] ? dockEnd(DOCKS[0]) : null; }
function atYard(r) { if (!yardHere()) return false; const p = posOf(r), y = yardPt(); return !!y && Math.hypot(p.x - y.x, p.z - y.z) <= YARD.reach; }
function repairCost(r) { const c = condOf(r); return c >= 99.5 ? 0 : Math.max(YARD.min, Math.round((100 - c) * YARD.perPt / 5) * 5); }
// why the yard can't mend her just now ("" = it can)
function repairBlock(r) {
  const GS = api.GS, cur = S().cur === r.uid, R = RTS.get(r.uid);
  if (condOf(r) >= 99.5) return "Her hull is sound: nothing for the yard to do.";
  if (!yardHere()) return YARD_AWAY;
  if (R && R.towing) return `${TowB()} has her.`;
  if (GS.dead || api.busy() || api.HELP.on || (cur && (api.MNT.on || api.DMT.on))) return "Not just now.";
  if (!atYard(r)) return `Bring her to the ${homeJ()} first: the boatyard's slip is beside it.`;
  if (aboardOf(r)) return "Step ashore first: the yard can't haul her out with you sat in her.";
  const c = repairCost(r); if (GS.cash < c) return `The yard wants ${api.fmtCash(c)} for that hull. You have ${api.fmtCash(GS.cash)}.`;
  return "";
}
function repair(uid) {
  const GS = api.GS, r = S().owned.find(q => q.uid === uid && isBoat(q)); if (!r) return false;
  const why = repairBlock(r); if (why) { api.toast(why, "warn"); return false; }
  const c = repairCost(r), was = Math.round(condOf(r));
  GS.cash -= c; r.cond = 100;
  api.thud(0.35); setTimeout(() => api.thud(0.25), 260); setTimeout(() => api.thud(0.3), 520);
  api.toast(`The yard had her up the slip: dents knocked out and the seams welded, ${was}% to 100%, ${api.fmtCash(c)}. ${r.hard ? "She stays on the hard till you have her launched." : "She's back on the water."}`, "good");
  api.save(); api.TABLET.refresh("boats");
  return true;
}
/* ---------------- winter haul-out and storm wear (14.4b3) ----------------
   STORM WEAR (option `stormwear`, on by default). A boat left afloat while it blows (GS.storm over WEAR.from) chafes:
   WEAR.berth points of hull an hour on a berth at a jetty in a full storm (fenders, piles, her lines), WEAR.adrift lying
   off one, scaled by how hard it blows, never under WEAR.floor (a storm scuffs and dents her; only the rocks wreck
   her). Not while you are sat in her: then you are handling her. It is reckoned by the game clock from the system
   tick below (`x.sys.boats`, which saves only the hour it was last reckoned), so it goes on while you are inland; a
   jump of the clock (a night's sleep, a tow) counts for WEAR.maxH hours at most, at the weather you wake to. Once a
   blow, when it has cost a boat a full point, the tablet says so and names the haul-out.
   THE HAUL-OUT. For HARD.fee the yard lifts a boat lying at the slip (the same reach and rules as a repair, and
   nothing aboard) out of the water: the first stands on the cradle at the head of the slip, where the yard's own hull
   makes way for her, a second goes inside the shed. The record carries `hard` (1 cradle, 2 shed; saved with the
   boat in x.vehicles) and her place is the cradle's. On the hard she takes no storm wear, cannot be boarded, towed or
   swapped to (dist is out of reach), and can still be mended. The launch is in the fee: back onto a free berth at
   the quay jetty. Both are ordered from the Boats app's card under the boat, or at the yard's counter (the door's use
   control opens the shop panel; its Yard tab has a card per boat), so keyboard, pad and touch all reach them. */
const HARD = { fee: 120 };
const WEAR = { from: 0.5, full: 0.9, berth: 0.5, adrift: 1.5, floor: 30, maxH: 6, quiet: 0.3 };
const wearOn = () => !!(window.TLX && TLX.on && TLX.on("stormwear"));
let wearSum = 0, wearSaid = false;
function hardPose(r) { return BY && BY.hard ? BY.hard[r.hard === 2 ? 1 : 0] : null; }
function hardTick(R, r) {
  const h = hardPose(r);
  if (!h && !yardHere()) { R.grp.visible = false; R.drvBody.visible = false; R.atSite = undefined; return; }   // on the hard at the yard, a crossing away (16.1b2b3b)
  if (!h) { const b = freeBerth(r) || (DOCKS[0] ? berthPose(DOCKS[0], 1) : null); delete r.hard; if (b) { r.x = b.x; r.z = b.z; r.yaw = b.yaw; } return; }   // no yard in this world: she is afloat
  r.x = h.x; r.z = h.z; r.yaw = h.yaw;
  R.drvBody.visible = false; R.til = 0; R.heave = R.hv = R.pitch = R.pv = R.roll = R.rv = 0; R.atSite = undefined;
  tmpP.x = h.x; tmpP.z = h.z; tmpP.yaw = h.yaw; tmpP.y = h.y; tmpP.pitch = h.pitch; tmpP.roll = 0;
  place(R, tmpP, false); R.grp.visible = h.show;
}
// the system tick: the yard's own hull makes way, and the wear of a blow on every boat left afloat
function yardTick() {
  if (!api) return;
  const bs = boats(), GS = api.GS, st = (window.TLX && TLX.state("boats")) || {};
  { let one = false; for (const r of bs) if (r.hard) { if (r.hard === 2) continue; if (one) r.hard = 2; else { r.hard = 1; one = true; } } }   // a damaged save: one on the cradle, the other in the shed
  if (BY && BY.scen) BY.scen.visible = !bs.some(r => r.hard === 1);
  const hr = GS.hour, storm = clamp(GS.storm || 0, 0, 1);
  const dh = Number.isFinite(st.wh) ? clamp(hr - st.wh, 0, WEAR.maxH) : 0; st.wh = hr;
  if (storm < WEAR.quiet) { wearSum = 0; wearSaid = false; }
  if (!(dh > 0) || !bs.length || !api.started() || api.tutHidden() || GS.dead || !wearOn()) return;
  const k = sstep(WEAR.from, WEAR.full, storm); if (k <= 0) return;
  for (const r of bs) {
    if (r.hard) continue;
    const cur = S().cur === r.uid; if (cur && (!api.FOOT.on || api.MNT.on || api.DMT.on)) continue;   // you are in her
    const c = condOf(r); if (c <= WEAR.floor) continue;
    const p = posOf(r), loss = Math.min(c - WEAR.floor, (dockAt(p.x, p.z) ? WEAR.berth : WEAR.adrift) * k * dh);
    r.cond = c - loss; wearSum += loss;
    if (!wearSaid && wearSum >= 1) {
      wearSaid = true;
      try { api.TABLET.notify({ app: "boats", kind: "warn", ttl: 10, title: "The blow is wearing your boat", body: `${dockAt(p.x, p.z) ? "She's working against the jetty's piles" : "She's taking it lying off"}: hull ${Math.round(r.cond)}%. ${BY && BY.hard ? `The boatyard hauls her out for ${api.fmtCash(HARD.fee)} and no storm touches her there` : "A berth at a jetty is easier on her than lying off"}; dents are mended at ${api.fmtCash(YARD.perPt)} a point.` }); } catch (e) { }
      api.TABLET.refresh("boats");
    }
  }
}
// why the yard can't haul her out just now ("" = it can)
function haulBlock(r) {
  const GS = api.GS, cur = S().cur === r.uid, R = RTS.get(r.uid);
  if (r.hard) return "She's hauled out already.";
  if (!yardHere()) return YARD_AWAY;
  if (!BY || !BY.hard) return "There is no slip here to haul her out on.";
  if (R && R.towing) return `${TowB()} has her.`;
  if (GS.dead || api.busy() || api.HELP.on || (cur && (api.MNT.on || api.DMT.on))) return "Not just now.";
  if (!atYard(r)) return `Bring her to the ${homeJ()} first: the boatyard's slip is beside it.`;
  if (aboardOf(r)) return "Step ashore first: the yard can't lift her out with you sat in her.";
  if (loadOf(r)) return "Unload her first: the yard won't lift her with parcels aboard.";
  if (GS.cash < HARD.fee) return `The haul-out is ${api.fmtCash(HARD.fee)}. You have ${api.fmtCash(GS.cash)}.`;
  return "";
}
function haulOut(uid) {
  const GS = api.GS, r = S().owned.find(q => q.uid === uid && isBoat(q)); if (!r) return false;
  const why = haulBlock(r); if (why) { api.toast(why, "warn"); return false; }
  if (S().cur === r.uid) TLXV.swapTo(null);                                     // she was the one you last stepped out of: your sled is your machine again
  if (S().cur === r.uid) { api.toast("Not just now.", "warn"); return false; }
  const R = RTS.get(r.uid); if (R) for (const o of ADDONS) if (o.stop) o.stop(R);
  GS.cash -= HARD.fee;
  r.hard = boats().some(b => b !== r && b.hard === 1) ? 2 : 1;
  const h = hardPose(r); r.x = h.x; r.z = h.z; r.yaw = h.yaw;
  api.thud(0.3); setTimeout(() => api.thud(0.2), 320);
  api.toast(`The yard winched her up the slip: ${r.hard === 2 ? "she's on trestles inside the shed" : "she stands on the cradle by the shed"}, out of the weather, ${api.fmtCash(HARD.fee)}. The launch is paid for: ask at the yard or in the Boats app when you want her back.`, "good");
  api.save(); api.TABLET.refresh("boats");
  return true;
}
function launchBlock(r) {
  const GS = api.GS;
  if (!r.hard) return "She's afloat already.";
  if (!yardHere()) return "She stands on the hard at the boatyard in Kjøllefjord, a crossing away.";
  if (GS.dead || api.busy() || api.HELP.on) return "Not just now.";
  if (!freeBerth(r)) return `No free berth at the ${homeJ()}: move your other boat off it first.`;
  return "";
}
function launch(uid) {
  const r = S().owned.find(q => q.uid === uid && isBoat(q)); if (!r) return false;
  const why = launchBlock(r); if (why) { api.toast(why, "warn"); return false; }
  const b = freeBerth(r), R = RTS.get(r.uid);
  delete r.hard; r.x = b.x; r.z = b.z; r.yaw = b.yaw;
  if (R) { R.lastW = { x: b.x, z: b.z, yaw: b.yaw }; R.yr = 0; R.aground = 0; }
  api.thud(0.25);
  api.toast(`Down the slip and afloat: the yard has put her on a berth at the ${homeJ()}.`, "good");
  api.save(); api.TABLET.refresh("boats");
  return true;
}
// the yard's own tab at its counter (the shop panel the door opens): a card per boat, haul out or launch
const yEsc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const yardTab = {
  id: "by_yard", label: "Yard", stores: [YARD.store],
  get note() { return `The yard lifts a boat lying at the slip out of the water and stands her on the cradle: ${api.fmtCash(HARD.fee)} for the lift, the storage and the launch.${wearOn() ? " A boat left afloat in a blow chafes against the jetty; one on the hard doesn't." : ""}`; },
  render() {
    const bs = boats();
    return bs.map((r, i) => {
      const why = r.hard ? launchBlock(r) : haulBlock(r), w = whereOf(r), c = condOf(r);
      const chips = `<span class="ifchip${r.hard ? " ok" : ""}">${r.hard ? "on the hard" : yEsc(w.text)}</span><span class="ifchip${c < 60 ? " bad" : ""}">hull ${Math.round(c)}%</span>`;
      return `<div class="ifit${r.hard ? " on" : ""}"><div class="ifhd"><span class="ifnm">${yEsc(defOf(r).name + (bs.length > 1 ? " · no. " + (i + 1) : ""))}</span><span class="ifpr">${r.hard ? "launch paid for" : api.fmtCash(HARD.fee)}</span></div>
        <p class="ifnote">${yEsc(r.hard ? "Out of the weather on the yard's hard. Launching puts her back on a berth at the " + homeJ() + "." : "Afloat. Hauled out she takes no wear from storms, and nobody can take her out.")}${why ? " " + yEsc(why) : ""}</p><div class="ifchips">${chips}</div>
        <button type="button" data-byh="${yEsc(r.uid)}" ${why ? "disabled" : ""}>${r.hard ? "Launch her" : "Haul her out · " + api.fmtCash(HARD.fee)}</button></div>`;
    }).join("");
  },
  bind(root, rerender) { root.querySelectorAll("button[data-byh]").forEach(b => b.onclick = () => { const r = S().owned.find(q => q.uid === b.dataset.byh); if (r && (r.hard ? launch(r.uid) : haulOut(r.uid))) rerender(); }); }
};
if (window.TLX) {
  if (TLX.register) TLX.register({ id: "boats", v: 1, state0: () => ({ wh: null }), migrate: st => st, tick: () => yardTick() });
  if (TLX.option) TLX.option({ id: "stormwear", name: "Storm wear on boats", hint: "A boat left afloat while it blows loses hull: slowly on a berth at a jetty, three times as fast lying off one. Never while you're aboard, never on the boatyard's hard. Off = storms don't wear boats." });
}

// at the shed's side door, on foot: the use control (keyboard, pad L3, the touch button)
const YPROV = {
  use() {
    const F = api.FOOT; if (!BY || !F.on || api.MNT.on || api.DMT.on || (api.INT && api.INT.on) || (api.shopOpen && api.shopOpen()) || (api.tablet && api.tablet())) return null;   /* beta 0332 #5 / 0336 #2: not under the tablet */
    if (Math.hypot(F.x - BY.door.x, F.z - BY.door.z) > YARD.door) return null;
    const dent = boats().filter(r => condOf(r) < 99.5), here = dent.find(r => atYard(r));
    if (here) return { label: "REPAIR", hint: () => api.keyHint("use", `have the yard mend the ${defOf(here).name}'s hull (${api.fmtCash(repairCost(here))})`), act: () => repair(here.uid) };
    // the counter (14.4b2): with a boat of yours the door also opens the yard's shop panel (the handline's tackle, tlx-seafish.js)
    const counter = boats().length && api.shop && window.TLX && TLX.stores && TLX.stores[YARD.store];
    return { label: "BOATYARD", hint: () => api.keyHint("use", "ask at the boatyard" + (counter ? " · hull repairs, handline tackle, the haul-out" : "")), act: () => { api.toast(
      dent.length ? `${YARD.name}: bring her round to the ${homeJ()} and they'll have her up the slip. About ${api.fmtCash(repairCost(dent[0]))} for her hull as it is.`
      : boats().length ? `${YARD.name}: her hull is sound, nothing for the yard to do. Dents from the shallows are mended here, ${api.fmtCash(YARD.perPt)} a point.`
      : `${YARD.name}: the yard mends hulls on the slip here. Their ${ROW.name} is sold from the garage's Boats tab.`, "info");
      if (counter) api.shop(YARD.store); } };
  }
};

function init(a) {
  if (api) return;                                                              // one set-up however many hulls are kinds (14.5b1)
  api = a; T = a.THREE;
  const D = siteDock(a.world.depot.x, a.world.depot.z, []);
  if (D) { D.site = a.world.depot; D.name = a.world.has && !a.world.has("quay") ? "jetty" : "quay jetty"; DOCKS.push(D); buildDock(D); siteVillageDocks(); }
  /* 16.3b2a: a moved window fills the sea again from the first jetty's end (the fill is a picture of the loaded square); each jetty's distance field with it */
  if (a.world.onWindow) a.world.onWindow(() => { if (!DOCKS[0]) return; const e = dockEnd(DOCKS[0]); SEA = seaFill(e.x, e.z); for (const d of DOCKS) d.sd = null; });
  if (D && yardHere()) try { BY = siteYard(D); if (BY) buildYard(BY); } catch (e) { console.error("TLX boatyard", e); BY = null; }
  if (a.footx && !a.footx.includes(YPROV)) a.footx.push(YPROV);
  a.veh.floor = floorAt;
  a.TABLET.register({ id: "boats", name: "Boats", icon: B_ICON, order: 8.6, live: 4,
    hidden: () => !boats().length && !farBoats().length, badge: () => boats().some(r => fuelOf(r) <= 0) ? "!" : "", render: appRender });
  a.TABLET.addLayer("docks", () => DOCKS.map(D => { const e = dockEnd(D); return { x: e.x, z: e.z, name: D.name, kind: "dock" }; }));
  for (const o of ADDONS) if (o.init) o.init(a, { ROW, HULLS, defOf, isBoat, HB, HL, FLOOR, GUN, DOCKS, bw, sheer, depthAt, shortSite, boats, landHas, yardHere, homeJ });
  if (BY && BY.hard && window.TLX && !(TLX.shopTabs || []).includes(yardTab)) TLX.shopTabs = (TLX.shopTabs || []).concat([yardTab]);   // after the tackle's tabs: the counter still opens on Lines
}
/* ---------------- the boat you steer aboard crosses with you (16.2b2b1) ----------------
   tlx-vehicles.js carries the record from the land you leave to the land you reach (its block comment "the truck you
   drive aboard crosses with you"); this kind says the three things only a boat knows. why(r): not under tow. spot():
   where she floats in this land, asked after init has built its jetties: a free berth at the first jetty (the same
   berths a bought boat gets), else lying off the jetty's end in half a metre of water or more, clear of your other
   boats; null in a land with no jetty (she then stays where you left her). line(spot): the arrival's words, from the
   land's own names. The sled stands at the landing as after any crossing. */
function crossWhy(r) {
  const R = RTS.get(r.uid);
  if (R && R.towing) return `${TowB()} has her: not just now.`;
  if (r.hard) return "She's hauled out: get out first.";
  return "";
}
function crossSpot() {
  const D = DOCKS[0]; if (!D) return null;
  const b = freeBerth(); if (b) return { x: b.x, z: b.z, yaw: b.yaw, at: "berth" };
  const s = S();
  for (let u = D.len + HL + 3; u <= D.len + 43; u += 5) {
    const p = dockWorld(D, u, 0);
    if (depthAt(p[0], p[1]) >= 0.5 && s.owned.every(r => Math.hypot((Number(r.x) || 0) - p[0], (Number(r.z) || 0) - p[1]) > 5)) return { x: p[0], z: p[1], yaw: D.yaw, at: "off" };
  }
  return null;
}
function crossLine(n, d = ROW) {
  const k = d.kind;
  return n && n.at === "off" ? `The ${k} came across with you: the berths at the ${homeJ()} are taken, so she lies off its end. Your sled stands at ${atName()}.`
    : `The ${k} came across with you: she is on a berth at the ${homeJ()}, and your sled stands at ${atName()}.`;
}
// tlx-vehicles.js calls init first thing in its own init (a reload may put you straight back in the boat), and adds the tab
const BTAB = { id: "boats", name: "Boats", render: garageRows };               // one Boats tab for every hull
function implOf(d) {
  return { init, runtime, driver, tick, reset, cross: { why: crossWhy, spot: crossSpot, line: n => crossLine(n, d) },
    dist: (r, x, z, yaw) => r.hard ? 1e9 : hullDist(x, z, yaw, api.FOOT.x, api.FOOT.z, defOf(r)) - 0.6, tab: BTAB };
}
// another hull (14.5b1): a row like the skiff's, whatever it leaves out being the skiff's; no bigger than the berth box
function addHull(row) {
  if (!row || !row.id || hullById(row.id)) return hullById(row && row.id);
  const d = Object.assign({}, ROW, { build: null, _kf: null }, row, { boat: true });
  d.hb = Math.min(d.hb, HB); d.hl = Math.min(d.hl, HL);
  if (!row.bw) d.bw = z => ROW.bw(z * ROW.hl / d.hl) * d.hb / ROW.hb;           // the skiff's lines, scaled to her box
  HULLS.push(d); TLXV.addKind(d, implOf(d));
  return d;
}
TLXV.addKind(ROW, implOf(ROW));
window.TLXB = { YARD, HARD, WEAR, homeJ, yardHere, haulOut, haulBlock, launch, launchBlock, hardPose, yardTick, yardScen: () => BY && BY.scen, rt: uid => RTS.get(uid), yard: () => BY && { x: BY.shed.x, z: BY.shed.z, door: BY.door, foot: BY.foot, floor: BY.floor, side: BY.sd, off: BY.v, len: BY.uF - BY.uT, u0: BY.u0, ud: BY.ud, yaw: BY.D.yaw, walk: BY.walk, rects: BY.rects, mesh: BY.mesh }, repair, repairCost, repairBlock, atYard,
  addOn: o => { ADDONS.push(o); }, ROW, HULLS, addHull, defOf, isBoat, boats, MAX_BOATS, plantFor, DOCKS, seaKm, seaKmAt, tow, towFee, towKm, towBlock, whereOf, rangeKm, mark, TOW, seaPost, seaJobs, seaHold: t => { seaT = t; }, siteDock: (x, z) => siteDock(x, z, []), dockFor, dockAt, aimFor, dockEnd, seaLinked, sea: () => SEA, shoreNormal, floorAt, depthAt, landSpot: () => { const c = S().owned.find(r => r.uid === S().cur); return landSpot(api.P, defOf(c)); }, crossSpot, berthPose, berthOK, buy, hullDist, waveAt, keyAt };
})();
