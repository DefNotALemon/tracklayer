// Expansion 16.3b3a: rocks by chunk. In a streamed land (the proving ground) the rocks are not one scatter round the
// window as it booted: each 2048 m chunk the window covers has its own seeded rocks, built when the window takes the
// chunk in (one chunk a frame) and dropped when it lets it go. The same rocks on every visit, every boot, and
// whichever way the window came. The Nordkinn keeps its own scatters, to the bit.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_props.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0 and the boots always run).
//   BASE=1: print the Nordkinn's rock numbers and stop (run on origin/main with TL_SRC to read the constants below).
//  0 at home: the fingerprint, no chunk record, the rock obstacles are main's (count and hash)
//  1 the proving ground boots with the window's 16 chunks: every rock inside its chunk less the margin, none
//    outside the window, mesh instances = obstacles, rocks stand clear of the snow and are solid
//  2 a second boot gives the same rocks (a hash per chunk: place, size and height)
//  3 a move east by hand: four chunks dropped at once, four built over the next frames, the twelve kept are the same
//    objects, the listeners told, rocks now stand east of the booted window's edge, no obstacle outside the window
//  4 the move back: the boot's hashes, the same obstacle count and bucket count; every rock geometry made is
//    disposed or belongs to a chunk the window holds (followed one by one: the renderer's own count is not judged)
//  5 one chunk read from three different windows is the same chunk
//  6 7 km out by the jump and home by the reset: the window's 16 each time, the counts back; the middle build's time
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, sec = n => !ONLY || ONLY.test(String(n));
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4079 };
const HOME = { rocks: 30503, hash: "6db5ba5c" };   // the Nordkinn's rock obstacles on main (BASE=1). 30501 and b6a2c1a0 until Dyfjord was laid along its road (art lane item 3: two more rocks stand, which ones not traced: most likely where the old ring of houses had cleared them). Before that: 30503 and 9ab025dc until Gamvik was laid along its shore (art lane item 3: two rocks stood on its new lots and street).; before that: 45a0fd8f until Mehamn moved onto its bay (cbab6df): the same 30503 rocks, the tops of those by its re-aimed roads on new ground
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  // every rock obstacle in the buckets: how many, and a hash of place, radius and top that does not depend on order
  window.__rocks = () => { let n = 0, all = 0, out = 0, rout = 0, bk = 0, x = 0; const f = new Float32Array(4);
    for (const a of obGrid.values()) { bk++; for (const o of a) { all++; if (outWorld(o.x, o.z, 0)) out++; if (!o.rock) continue; n++; if (outWorld(o.x, o.z, 0)) rout++; f[0] = o.x; f[1] = o.z; f[2] = o.r; f[3] = o.top; const u = new Uint32Array(f.buffer); x = (x + Math.imul(u[0] ^ Math.imul(u[1], 16777619) ^ Math.imul(u[2], 668265263) ^ Math.imul(u[3], 374761393), 1274126177)) | 0; } }
    return { n, all, out, rout, bk, hash: (x >>> 0).toString(16) }; };
  // a chunk's rocks as one hash, in the order they were laid: place, radius, height
  window.__chunk = c => { const f = new Float32Array(c.obs.length * 5); c.obs.forEach((o, i) => { f[i * 5] = o.x; f[i * 5 + 1] = o.z; f[i * 5 + 2] = o.r; f[i * 5 + 3] = o.top; f[i * 5 + 4] = o.y; }); return c.obs.length + ":" + __h32(f); };
  window.__chunks = () => { const o = {}; if (typeof PROPS === "undefined") return o; for (const c of PROPS.chunks.values()) o[c.key] = __chunk(c); return o; };
  window.__state = () => { const K = PROPS, s = K.step; let inst = 0, obs = 0, badIn = 0, meshes = 0, onScene = 0;
    for (const c of K.chunks.values()) { obs += c.obs.length; if (c.im) { meshes++; inst += c.im.count; if (c.im.parent === scene) onScene++; }
      for (const o of c.obs) if (o.x < c.cx * s + K.pad || o.x > (c.cx + 1) * s - K.pad || o.z < c.cz * s + K.pad || o.z > (c.cz + 1) * s - K.pad) badIn++; }
    const want = propsWant().map(a => a[0] + "," + a[1]).sort().join(" "), have = Array.from(K.chunks.keys()).sort().join(" ");
    return { n: K.chunks.size, want: want === have, have, obs, inst, meshes, onScene, badIn, queue: K.queue.length, built: K.built, dropped: K.dropped, rocks: K.rocks, max: K.max, geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures, kids: scene.children.filter(m => m.isInstancedMesh && m.material === K.mat).length, wo: [WO.x, WO.z] }; };
  window.__heardW = []; window.__ent = []; window.__lef = []; window.__ms = [];   // __ms: each chunk build's own time, as it is told
  // every rock geometry a chunk is given, followed to its dispose (the enter listener is replayed for the chunks
  // already standing, so the boot's are counted too). stray: alive without a chunk; lost: a chunk's mesh whose
  // geometry was never seen made or is already disposed.
  window.__geo = { made: 0, gone: 0, live: new Set() };
  window.__geoSee = c => { const r = PROPS.chunks.get(c.cx + "," + c.cz), g = r && r.im && r.im.geometry; if (!g || __geo.live.has(g)) return; __geo.made++; __geo.live.add(g); g.addEventListener("dispose", () => { if (__geo.live.delete(g)) __geo.gone++; }); };
  window.__geoState = () => { const own = new Set(); for (const c of PROPS.chunks.values()) if (c.im) own.add(c.im.geometry); let stray = 0, lost = 0; for (const g of __geo.live) if (!own.has(g)) stray++; for (const g of own) if (!__geo.live.has(g)) lost++; return { made: __geo.made, gone: __geo.gone, live: __geo.live.size, stray, lost }; };
  if (!window.__lis && RG.stream) { window.__lis = true; TLX.api.world.onChunk(__geoSee); TLX.api.world.onWindow((w, dx, dz) => __heardW.push([w.x, w.z, dx, dz])); TLX.api.world.onChunk(c => { __ent.push(c.cx + "," + c.cz); __ms.push(PROPS.ms); }, c => __lef.push(c.cx + "," + c.cz)); }
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z], moves: WIN.n }))()`;
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
// wait until the queue is empty and nothing is under way (frames run on their own)
async function settle() { for (let t = 0; t < 400; t++) { await sleep(120); const q = await J("({ q: PROPS.queue.length, job: !!WIN.job })"); if (!q.q && !q.job) break; } await sleep(300); }
const put = (x, z) => ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${x}; P.z = ${z}; P.vx = P.vz = P.vy = 0; P.yr = 0; P.y = surf(P.x, P.z) + 0.3; recenter(P.x, P.z, false); return true; })()`);

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h0 = await J(FP), r0 = await J("__rocks()"), k0 = await J("typeof PROPS === 'undefined' ? null : ({ n: PROPS.chunks.size, q: PROPS.queue.length, built: PROPS.built })");
  if (process.env.BASE) { console.log("BASE rocks " + r0.n + " hash " + r0.hash + " all " + r0.all); await done(0); }
  ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
  ok(k0 && k0.n === 0 && k0.q === 0 && k0.built === 0, "0 the Nordkinn has no chunk record and nothing queued");
  ok(r0.n === HOME.rocks && r0.hash === HOME.hash, `0 its rock obstacles are main's: ${r0.n} (main ${HOME.rocks}), hash ${r0.hash} (main ${HOME.hash})`);
  const api = await J("({ f: typeof TLX.api.world.onChunk })");
  await ev("window.__e0 = []; TLX.api.world.onChunk(c => __e0.push(c)); true");
  ok(api.f === "function" && (await J("__e0.length")) === 0, "0 api.world.onChunk is there and tells nothing at home");
}

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 4321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; WIN.auto = false; WIN.hold = false; true");
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream && p0.wo[0] === -2048 && p0.wo[1] === 0 && p0.moves === 0 && errors.length === 0, `the proving ground boots on the landing's chunk, WO (${p0.wo}), no page error` + errs());
const S0 = await J("__state()"), C0 = await J("__chunks()"), R0 = await J("__rocks()");

// 1: the booted window's chunks
if (sec(1)) {
  ok(S0.n === 16 && S0.want && S0.queue === 0 && S0.built === 16 && S0.dropped === 0, `1 16 chunks, the window's own (${S0.have}), none queued`);
  ok(S0.obs > 2000 && S0.obs === S0.rocks && S0.inst === S0.obs && S0.meshes === S0.onScene, `1 ${S0.obs} rocks in ${S0.meshes} meshes on the scene, one instance a rock (${S0.inst})`);
  ok(S0.badIn === 0, `1 every rock is inside its chunk less the 16 m margin (${S0.badIn} outside)`);
  ok(R0.n === S0.obs && R0.out === 0, `1 the buckets hold those rocks and no other (${R0.n}), nothing outside the window (${R0.out} of ${R0.all})`);
  const per = Object.entries(C0).map(([k, v]) => k + "=" + v.split(":")[0]).join(" ");
  console.log("     rocks by chunk: " + per);
  const sea = Object.entries(C0).filter(([k]) => +k.split(",")[0] <= -3).reduce((s, [, v]) => s + +v.split(":")[0], 0), fell = Object.entries(C0).filter(([k]) => +k.split(",")[0] === 0).map(([, v]) => +v.split(":")[0]);
  // since 16.4c1 a chunk's cap grows with wild at its middle (1100 at the landing, 1870 in the far country)
  const caps = await J("(() => { const o = {}; for (const c of PROPS.chunks.values()) o[c.key] = Math.round(PROPS.cap * (1 + WLIFE.cap * wildLife(c.cx * PROPS.step + PROPS.step / 2, c.cz * PROPS.step + PROPS.step / 2))); return o; })()");
  const over = Object.entries(C0).filter(([k, v]) => +v.split(":")[0] > caps[k]).length, capHi = Math.max(...Object.values(caps));
  ok(sea === 0 && fell.every(n => n > 600) && over === 0 && capHi <= 1870, `1 none in the column out at sea (${sea}); a chunk of the high fell holds ${Math.min(...fell)}-${Math.max(...fell)}; none over its own cap (${over}; the caps run 1100 to ${capHi})`);
  // a rock stands clear of the snow, is solid, and the landing is clear
  const q = await J(`(() => { let low = 0, n = 0, hit = 0, near = 1e9; for (const c of PROPS.chunks.values()) for (let i = 0; i < c.obs.length; i += 37) { const o = c.obs[i]; n++; if (o.top - surf(o.x, o.z) < 0.5) low++; const h = obNear(o.x, o.z, 0.5); if (h) hit++; }
    for (const c of PROPS.chunks.values()) for (const o of c.obs) near = Math.min(near, Math.hypot(o.x - depot.x, o.z - depot.z));
    return { low, n, hit, near }; })()`);
  ok(q.low === 0 && q.hit === q.n, `1 of ${q.n} sampled every one tops the snow by half a metre or more and is found as an obstacle (${q.hit})`);
  ok(q.near >= 24, `1 the landing is clear: the nearest rock is ${f1(q.near)} m from it`);
  ok(errors.length === 0, "1 no page error" + errs());
}

// 2: a second boot
if (sec(2)) {
  errors.length = 0;
  await ev("SLOT.lock = true; true");
  await reload(plant); await sleep(2500); await ev(KIT);
  await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; WIN.auto = false; WIN.hold = false; true");
  const C1 = await J("__chunks()"), R1 = await J("__rocks()");
  const diff = Object.keys(C0).filter(k => C0[k] !== C1[k]);
  ok(Object.keys(C1).length === 16 && diff.length === 0 && R1.hash === R0.hash && R1.n === R0.n, `2 a second boot: the same 16 chunks, each the same rocks to the bit (${diff.length} differ), ${R1.n} in the buckets, hash ${R1.hash}`);
  ok(errors.length === 0, "2 no page error" + errs());
}

// 3: a move east by hand
const B0 = await J("__state()");
if (sec(3) || sec(4)) {
  errors.length = 0;
  await ev(`(() => { window.__keep = new Map(); for (const c of PROPS.chunks.values()) __keep.set(c.key, c); __heardW.length = 0; __ent.length = 0; __lef.length = 0; return true; })()`);
  const at = await J(`(() => { const east0 = (() => { let n = 0; for (const a of obGrid.values()) for (const o of a) if (o.x > 2048) n++; return n; })();
    const r = windowMove(1, 0); const s = __state(), rk = __rocks(); return { r: !!r, s, rk, east0, lef: __lef.slice(), ent: __ent.slice() }; })()`);
  ok(at.r && at.s.n === 12 && at.s.queue === 4 && at.lef.length === 4 && at.lef.every(k => k.split(",")[0] === "-3") && at.ent.length === 0, `3 the window moved one chunk east: the four chunks of the west column dropped in that call (${at.lef.join(" ")}), four queued`);
  ok(at.rk.rout === 0 && at.rk.n === at.s.obs, `3 at once no rock stands outside the window (${at.rk.rout}); the buckets hold the twelve chunks' rocks (${at.rk.n})`);
  await settle();
  const s = await J("__state()"), rk = await J("__rocks()");
  const k = await J(`(() => { let same = 0; for (const c of PROPS.chunks.values()) if (__keep.get(c.key) === c) same++; let east = 0, lo = 1e9; for (const a of obGrid.values()) for (const o of a) if (o.rock && o.x > 2048) { east++; lo = Math.min(lo, o.top - surf(o.x, o.z)); } return { same, east, lo, ent: __ent.slice(), heard: __heardW.slice() }; })()`);
  ok(s.n === 16 && s.want && s.queue === 0 && k.ent.length === 4 && k.ent.every(q => q.split(",")[0] === "1"), `3 four built over the next frames, one a frame, nearest first (${k.ent.join(" ")}): 16 chunks, the window's`);
  ok(k.same === 12, `3 the twelve chunks both windows hold are the same records, not built again (${k.same})`);
  ok(at.east0 === 0 && k.east > 600 && k.lo > 0.5, `3 rocks stand east of the booted window's edge now: ${k.east} past x 2048 (${at.east0} before the move), the lowest ${f2(k.lo)} m clear of the snow`);
  ok(k.heard.length === 1 && String(k.heard[0]) === "0,0,1,0", `3 the window's listener told once (${JSON.stringify(k.heard)})`);
  ok(rk.rout === 0 && rk.n === s.obs && s.inst === s.obs && s.badIn === 0 && s.meshes === s.onScene && s.kids === s.meshes, `3 ${s.obs} rocks, all in their chunks, one instance each, none outside the window`);
  console.log(`     the longest chunk build so far ${f1(s.max)} ms`);
  ok(errors.length === 0, "3 no page error" + errs());
  if (STILLS) {
    // from the saddle on ground the booted window did not hold
    const sp = await J(`(() => { for (let x = 2400; x < 3600; x += 40) for (let z = -600; z < 600; z += 40) if (!isSea(x, z) && slopeAt(x, z, 8) < 0.08 && !obNear(x, z, 12)) return [x, z]; return [2600, 0]; })()`);
    await ev("WIN.hold = true; true");
    await ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${sp[0]}; P.z = ${sp[1]}; P.yaw = Math.PI / 2; P.vx = P.vz = P.vy = 0; P.y = surf(P.x, P.z) + 0.3; recenter(P.x, P.z, true); camState.init = false; return true; })()`);
    await sleep(1500); await shot("s3_rocks_on_the_fell_east_of_the_booted_window");
    await ev(`(() => { P.x = RG.landing.x; P.z = RG.landing.z; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); camState.init = false; WIN.hold = false; return true; })()`);
    await sleep(500);
  }
}

// 4: the move back
if (sec(4)) {
  errors.length = 0;
  await ev("windowMove(-1, 0); true"); await settle();
  const s = await J("__state()"), C = await J("__chunks()"), rk = await J("__rocks()");
  const diff = Object.keys(C0).filter(k => C0[k] !== C[k]);
  ok(s.n === 16 && s.want && diff.length === 0, `4 back west: the booted window's 16 chunks, each the same rocks as at boot, heights too (${diff.length} differ)`);
  ok(rk.n === R0.n && rk.hash === R0.hash && rk.all === R0.all && rk.bk === R0.bk, `4 the buckets as booted: ${rk.n} rocks (hash ${rk.hash}), ${rk.all} obstacles in ${rk.bk} buckets (boot ${R0.all} in ${R0.bk})`);
  // the geometry count is not compared with the boot's: see the leak check below
  ok(s.kids === B0.kids && s.kids === s.meshes && s.tex === B0.tex, `4 the renderer holds what it held: ${s.tex} textures (${B0.tex}), ${s.kids} rock meshes on the scene (${B0.kids}), none without a chunk (${s.geo} geometries drawn so far, ${B0.geo} before the move)`);
  ok(s.built === B0.built + 8 && s.dropped === B0.dropped + 8, `4 eight chunks built and eight dropped by the two moves`);
  // The leak check (report 0615 #2). renderer.info.memory.geometries counts every geometry the renderer has DRAWN so
  // far, of every kind: on a loaded machine it goes on climbing after boot (by 13 and by 19 during this very check
  // in two of three loaded runs, 12-44 over the trip in section 6; the same trip made twice more then added 0 in
  // all four runs, so it is not the moves; what the late ones are was not traced). That is the size of the leak
  // looked for, so the count cannot be judged. The rock geometries
  // themselves are followed instead (__geoState): each one made is heard when it is disposed, and what is left alive
  // must be exactly the meshes of the chunks the window holds.
  await sleep(600);
  const g1 = await J("({ g: renderer.info.memory.geometries, t: __geoState() })");
  for (let i = 0; i < 3; i++) { await ev("windowMove(1, 0); true"); await settle(); await ev("windowMove(-1, 0); true"); await settle(); }
  await sleep(600);
  const g2 = await J("({ g: renderer.info.memory.geometries, s: __state(), t: __geoState() })");
  ok(g2.s.built === B0.built + 32 && g2.s.kids === g2.s.meshes && g2.t.made > g1.t.made && g2.t.made - g1.t.made === g2.t.gone - g1.t.gone && g2.t.stray === 0 && g2.t.lost === 0 && g2.t.live === g2.s.meshes, `4 24 more chunks built and dropped standing still: ${g2.t.made - g1.t.made} rock geometries made, ${g2.t.gone - g1.t.gone} disposed, ${g2.t.live} alive for ${g2.s.meshes} meshes, ${g2.t.stray} without a chunk (the renderer's count of every kind ${g1.g} -> ${g2.g}, not judged)`);
  ok(errors.length === 0, "4 no page error" + errs());
}

// 5: one chunk from three windows
if (sec(5)) {
  errors.length = 0;
  // chunk (0, 0) lies in the windows at WO.x -2048 (its east column), 0 and 2048 (its west side), and at WO.z 0 and +-2048
  const seen = [];
  const want = ["0,0", "0,-1", "-1,0"];
  const read = async tag => { const c = await J("__chunks()"); seen.push({ tag, h: want.map(k => c[k] || null) }); };
  await read("WO (-2048, 0)");
  await ev("windowMove(1, 0); true"); await settle(); await read("WO (0, 0)");
  await ev("windowMove(1, 1); true"); await settle(); await read("WO (2048, 2048)");
  await ev("windowMove(0, -2); true"); await settle(); await read("WO (2048, -2048)");
  await ev("windowMove(-2, 1); true"); await settle();
  const col = i => seen.map(s => s.h[i]).filter(Boolean);
  const same = want.map((k, i) => { const v = col(i); return v.length >= 2 && v.every(x => x === v[0]) ? v.length : -v.length; });
  ok(same.every(n => n >= 2), `5 a chunk is the same rocks, heights too, whichever window it is read in: ${want.map((k, i) => `(${k}) in ${Math.abs(same[i])} windows ${same[i] > 0 ? "the same" : "DIFFERS " + col(i).join(" / ")}`).join("; ")}`);
  const s = await J("__state()"), C = await J("__chunks()"), rk = await J("__rocks()");
  ok(s.wo[0] === -2048 && s.wo[1] === 0 && Object.keys(C0).every(k => C0[k] === C[k]) && rk.hash === R0.hash && rk.bk === R0.bk && s.kids === B0.kids && s.kids === s.meshes, `5 and home again after five moves: the boot's rocks, buckets (${rk.bk}) and rock meshes (${s.kids})`);
  ok(errors.length === 0, "5 no page error" + errs());
}

// 6: the jump out and the reset home, in play
if (sec(6)) {
  errors.length = 0;
  const LZ = await J("({ x: RG.landing.x, z: RG.landing.z })");
  await ev("WIN.auto = true; WIN.hold = false; PROPS.max = 0; __ms.length = 0; P.safe = { x: SPAWN.x, z: SPAWN.z, yaw: SPAWN.yaw }; true");
  await put(LZ.x + 7000, LZ.z + 300);
  for (let t = 0; t < 200; t++) { await sleep(150); if ((await J("WO.x")) === 4096) break; }
  await settle();
  const a = await J("__state()"), ra = await J("__rocks()");
  ok(a.wo[0] === 4096 && a.n === 16 && a.want && a.queue === 0 && ra.rout === 0 && ra.n === a.obs && a.inst === a.obs && a.kids === a.meshes, `6 put down 7 km east: the window's 16 chunks there (${a.obs} rocks, none outside the window, one instance each)`);
  const near = await J("(() => { let n = 0; for (const c of PROPS.chunks.values()) for (const o of c.obs) if (Math.hypot(o.x - P.x, o.z - P.z) < 600) n++; return n; })()");
  ok(near > 20, `6 the fell round the sled has its rocks: ${near} within 600 m`);
  await ev("resetSled(); true");
  for (let t = 0; t < 200; t++) { await sleep(150); if ((await J("WO.x")) === -2048) break; }
  await settle();
  const b = await J("__state()"), rb = await J("__rocks()"), C = await J("__chunks()");
  ok(b.wo[0] === -2048 && b.n === 16 && Object.keys(C0).every(k => C0[k] === C[k]) && rb.hash === R0.hash, `6 home by the reset: the boot's 16 chunks and rocks (hash ${rb.hash})`);
  ok(Math.abs(b.tex - B0.tex) <= Math.max(1, B0.tex * 0.05) && b.kids === B0.kids && b.kids === b.meshes && rb.bk === R0.bk, `6 counts back after 7 km out and home: ${b.tex} textures (${B0.tex}), ${b.kids} rock meshes on the scene (${B0.kids}), ${rb.bk} buckets (${R0.bk})`);
  const gt = await J("__geoState()");
  ok(gt.stray === 0 && gt.lost === 0 && gt.live === b.meshes && gt.made - gt.gone === b.meshes, `6 every rock geometry made on the way is let go or belongs to a chunk the window holds: ${gt.made} made, ${gt.gone} disposed, ${gt.live} alive for ${b.meshes} meshes, ${gt.stray} without a chunk (the renderer has drawn ${b.geo} geometries of every kind so far, ${B0.geo} before the trip: not judged, see section 4)`);
  // The cost of a build is judged by the middle one of the trip's 24 builds, not the longest: run three at a time
  // beside other test browsers, the longest read 88, 114 and 143 ms in three of nine runs while the middle one
  // stayed at 1.8-2.1 ms (alone: the longest 3.6-4.8 ms). Read as the machine taking the process off the core
  // mid-build; not traced further. A build that had really grown slow would move the middle one.
  const ms = await J("__ms.slice().sort((p, q) => p - q)"), med = ms.length ? ms[ms.length >> 1] : 1e9, slow = ms.filter(v => v > 60).length;
  console.log(`     ${ms.length} chunk builds in play: the middle one ${f1(med)} ms, the longest ${f1(b.max)} ms, ${slow} over 60 ms (one chunk a frame; headless, other test browsers running)`);
  ok(ms.length >= 24 && med < 20 && slow <= Math.max(1, ms.length * 0.1), `6 a chunk's build is a few milliseconds: the middle one of ${ms.length} took ${f1(med)} ms (the bar is 20), ${slow} took over 60 ms (at most ${Math.max(1, Math.floor(ms.length * 0.1))}: a build parked by a loaded machine)`);
  ok(errors.length === 0, "6 no page error" + errs());
}

await done(fails ? 1 : 0);
