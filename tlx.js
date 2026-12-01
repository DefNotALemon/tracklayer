// Tracklayer — the expansion core (TLX). Loaded by index.html before tracklayer.js, like icefish.js.
//
// The Four Seasons & Enterprise expansion (loop/EXPANSION.md) adds many big systems: vehicles, roads, plowing,
// staff, properties, seasons, boats, aircraft, new regions. Each one lives in its own file (tlx-<system>.js), not
// in tracklayer.js, and plugs in here. This file is the socket they plug into and holds no gameplay of its own.
//
// A system file does, at load:
//
//   TLX.register({
//     id: "vehicles",                 // also its key in the save
//     v: 1,                           // version of its saved state
//     state0: () => ({ ... }),        // a brand-new game's state (plain JSON)
//     migrate(st, fromV) { ... },     // optional: bring an older saved state up to v (returns the state)
//     init(api) { ... },              // once, at boot, after the world is built and the save is loaded
//     tick(dt) { ... },               // optional: every frame while the game is running
//     save() { ... },                 // optional: just before the state is written out, bring it up to date
//     monday(week) { ... },           // optional: the weekly settle-up, with the rent and fuel bills
//     regions: ["nordkinn"] | "*",    // optional (16.1b): the lands it runs in; none = the home region only ("*" for
//                                     // a system that goes with the rider; the RIDER table below names those today)
//     mondayAway: true,               // optional: its monday still runs in a land it is switched off in (wages and
//                                     // rent do not stop because you are abroad); it may not touch the scene then
//     away(api) { ... }               // optional, with mondayAway: called instead of init in a land it is off in.
//                                     // Takes the api and cleans its books; builds nothing, registers no app
//   });
//   TLX.option({ id: "ships", name: "Passing ships", hint: "...", sys: "lights" });   // a suggested addition
//
// and reads its state with TLX.state("vehicles"), an option with TLX.on("ships").
//
// THE SAVE. Everything here rides in tracklayer.save.v2 under one key, x:
//   x: { v: 1, region: "nordkinn", opt: { ships: false }, sys: { vehicles: { v: 1, s: {...} } } }
// A save from before the expansion has no x: every system starts from state0 and every option is on. Only options
// the player has switched are stored. State for a system this build doesn't know (a save from a newer build, or a
// system that was switched off) is kept as it came and written back untouched, so no build can eat another's data.
// load() never throws: a broken x, or one broken system, falls back to state0 for that part alone.
//
// REGIONS. The Nordkinn is one region of three (Greenland and the Maine-style county come last). A system must not
// read Nordkinn-only constants: it asks the api for the world (ground, snow, sea, sites, latitude) and keys anything
// tied to a place by TLX.region(), so the same code runs in every region.
// A system away from its lands (TLX.here(d) false) gets no init, no tick and no save() call; its state stays in
// `live` exactly as it was loaded and is written back by dump(), so a trip abroad cannot damage it. d.on says which.
// The one exception is a system that says mondayAway: its weekly books (wages paid, rent banked) move while you are
// abroad, through away(api) and monday(week) alone.
(() => {
"use strict";
const SAVE_V = 1, HOME = "nordkinn";
const SYS = [], BY = {}, OPTS = [], OPT_BY = {};
let api = null, booted = false;
let region = HOME, optSaved = {}, live = {}, kept = {};      // kept: saved state of systems this build doesn't have
// the systems that go with the rider into every region (16.1b), unless the system names its own `regions`: what you
// wear, carry, ride and read your state from. Everything else belongs to the home region until it says otherwise.
const RIDER = { hud: 1, survival: 1, wounds: 1, vehicles: 1, gear: 1, guns: 1, gunwheel: 1, seasons: 1, haptics: 1, camera: 1, paths: 1 };

const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
const clone = o => JSON.parse(JSON.stringify(o));
function fresh(d) { try { const s = d.state0 ? d.state0() : {}; return isObj(s) ? s : {}; } catch (e) { return {}; } }
// one system's state out of the save: migrated if it's older, state0 if it's missing or broken, and any field
// state0 has that the save lacks is filled in (so a system can grow its state without writing a migration)
function adopt(d, raw) {
  const base = fresh(d);
  if (!isObj(raw) || !isObj(raw.s)) return base;
  let s = raw.s;
  try {
    const from = raw.v | 0;
    if (from < d.v && d.migrate) { const m = d.migrate(clone(s), from); if (isObj(m)) s = m; }
  } catch (e) { return base; }
  return Object.assign(base, s);
}

// one system's start at boot: init in its own lands; away from them, a system whose Monday still runs (mondayAway)
// gets away(api) instead, the part of init that builds nothing: it takes the api and checks its books (16.1b2a)
function start(d) {
  d.on = TLX.here(d);
  if (d.on) { if (d.init) try { d.init(api); } catch (e) { console.error("TLX " + d.id + " init", e); } }
  else if (d.mondayAway && d.away) try { d.away(api); } catch (e) { console.error("TLX " + d.id + " away", e); }
}

const TLX = {
  SAVE_V, HOME,
  systems: SYS, options: OPTS,
  get api() { return api; },

  register(d) {
    if (!d || typeof d.id !== "string" || BY[d.id]) return null;
    d.v = d.v | 0 || 1;
    SYS.push(d); BY[d.id] = d;
    // a system that registers after the save was read (lazy files, tests) still gets its saved state
    live[d.id] = adopt(d, kept[d.id]); delete kept[d.id];
    if (booted) start(d);
    return d;
  },
  // Does this system run in the region the page booted (16.1b)? A system names the lands it belongs to in `regions`
  // (a list of ids, or "*" for one that goes with the rider); with none it is the home region's. Away from its lands
  // a system gets no init and no tick, and its state rides in the save untouched.
  here(d) {
    if (typeof d === "string") d = BY[d];
    if (!d) return false;
    const r = d.regions || (RIDER[d.id] ? "*" : null), at = TLX.region();
    return r === "*" ? true : Array.isArray(r) ? r.indexOf(at) >= 0 || r.indexOf("*") >= 0 : at === HOME;
  },
  state: id => live[id] || null,

  // suggested additions: each a switch on the Settings options page, on unless the player turned it off
  option(o) {
    if (!o || typeof o.id !== "string" || OPT_BY[o.id]) return null;
    o.def = o.def !== false;
    OPTS.push(o); OPT_BY[o.id] = o;
    return o;
  },
  on(id) { const o = OPT_BY[id]; if (!o) return false; return id in optSaved ? !!optSaved[id] : o.def; },
  setOn(id, v) {
    const o = OPT_BY[id]; if (!o) return;
    v = !!v; const was = TLX.on(id);
    if (v === o.def) delete optSaved[id]; else optSaved[id] = v;
    if (was !== v && o.change) try { o.change(v); } catch (e) { console.error("TLX option " + id, e); }
  },

  // The region the game is IN: always one this build has a world for. A save that names a region this build
  // doesn't know (a newer build's save) plays on the home region; regionSaved() still holds the name as it came and
  // dump() writes that back untouched, so an older build never eats a newer one's place. tracklayer.js fills
  // regionIds from its REGIONS table before anything is loaded.
  regionIds: [HOME],
  region: () => TLX.regionIds.indexOf(region) >= 0 ? region : HOME,
  regionSaved: () => region,
  setRegion(id) { if (typeof id === "string" && id) region = id; },
  // read-only: which region a save's x would boot, without loading anything. Never throws; unknown or broken = home.
  peekRegion(x) { try { return isObj(x) && typeof x.region === "string" && TLX.regionIds.indexOf(x.region) >= 0 ? x.region : HOME; } catch (e) { return HOME; } },

  // x from the save (or nothing, for a new game or an old save). Never throws.
  load(x) {
    region = HOME; optSaved = {}; kept = {}; live = {};
    try {
      if (isObj(x)) {
        if (typeof x.region === "string" && x.region) region = x.region;
        if (isObj(x.opt)) for (const k in x.opt) if (typeof x.opt[k] === "boolean") optSaved[k] = x.opt[k];
        if (isObj(x.sys)) for (const k in x.sys) kept[k] = x.sys[k];
      }
    } catch (e) { region = HOME; optSaved = {}; kept = {}; }
    for (const d of SYS) { live[d.id] = adopt(d, kept[d.id]); delete kept[d.id]; }
  },
  // what goes back into the save
  dump() {
    const sys = {};
    for (const k in kept) sys[k] = kept[k];
    for (const d of SYS) { if (d.save && d.on !== false) try { d.save(); } catch (e) { console.error("TLX " + d.id + " save", e); } sys[d.id] = { v: d.v, s: live[d.id] }; }
    return { v: SAVE_V, region, opt: optSaved, sys };
  },

  boot(a) {
    api = a; booted = true;
    for (const d of SYS) start(d);
  },
  tick(dt) { for (let i = 0; i < SYS.length; i++) { const d = SYS[i]; if (d.tick && d.on !== false) d.tick(dt); } },
  // a system away from its lands still settles its Monday if it says mondayAway (wages and rent do not stop because
  // you are abroad); such a monday may not touch the scene
  monday(week) { for (const d of SYS) if (d.monday && (d.on !== false || d.mondayAway)) try { d.monday(week); } catch (e) { console.error("TLX " + d.id + " monday", e); } }
};
window.TLX = TLX;
})();
