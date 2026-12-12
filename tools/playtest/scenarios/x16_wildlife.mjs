// Expansion 16.4c1: wilder life. In a streamed land what stands and lives on the ground thickens with `wild`: rocks by
// chunk (more of them, bigger, and on the open fell too), and the animals round the rider (more groups alive, bigger
// herds, more bear and moose). wildLife(x, z) is 0 round the landing and everywhere on the Nordkinn.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_wildlife.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0, 1 and the boots always run).
//  0 at home: the fingerprint, the rock obstacles main's, wildLife 0, six groups at most, WILD.max = 0 stops the spawner
//  1 the proving ground: wildLife 0 at the seed, rising to 1 at 6 km; the tests' switch
//  2 rocks per square km of land by wild band (0-0.3, 0.3-0.7, 0.7-1), over the booted window and the one at the east
//    limit: rises band by band, and with the rule off far less so; bigger further out; a chunk rebuilt is the same
//    rocks, and on a second boot; never more than the cap
//  3 animals: groups and head alive round a rider at wild 0.2, 0.5 and 0.95 (the spawner run to its fill, 40 times
//    each): both rise; with the rule off the far country reads like the landing's; WILD.max = 0 still stops it;
//    draw calls with the far country's fill standing: fewer than the quay at home draws (the difference from the
//    landing's is logged: which animals are in view is chance; frame time logged, not held)
//  4 the README; stills from the saddle near the landing and in the far country
import fs from "node:fs";
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, sec = n => !ONLY || ONLY.test(String(n));
const FPW = { hg: "8dd61b31", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4025 };
const HOME = { rocks: 30503, hash: "9ab025dc" };   // the Nordkinn's rock obstacles on main (x16_props' own baseline, BASE=1 there)
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__rocks = () => { let n = 0, x = 0; const f = new Float32Array(4);
    for (const a of obGrid.values()) for (const o of a) { if (!o.rock) continue; n++; f[0] = o.x; f[1] = o.z; f[2] = o.r; f[3] = o.top; const u = new Uint32Array(f.buffer); x = (x + Math.imul(u[0] ^ Math.imul(u[1], 16777619) ^ Math.imul(u[2], 668265263) ^ Math.imul(u[3], 374761393), 1274126177)) | 0; }
    return { n, hash: (x >>> 0).toString(16) }; };
  window.__chunk = c => { const f = new Float32Array(c.obs.length * 5); c.obs.forEach((o, i) => { f[i * 5] = o.x; f[i * 5 + 1] = o.z; f[i * 5 + 2] = o.r; f[i * 5 + 3] = o.top; f[i * 5 + 4] = o.y; }); return c.obs.length + ":" + __h32(f); };
  window.__chunks = () => { const o = {}; for (const c of PROPS.chunks.values()) o[c.key] = __chunk(c); return o; };
  // rocks and land by wild band over the loaded window, east of xmin: [rocks, land km2, summed radius] a band
  window.__rb = xmin => { const B = [0.3, 0.7, 2], out = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bi = w => w < B[0] ? 0 : w < B[1] ? 1 : 2; let most = 0, total = 0;
    for (const c of PROPS.chunks.values()) { if (c.obs.length > most) most = c.obs.length; total += c.obs.length; for (const o of c.obs) { if (o.x < xmin) continue; const b = out[bi(RG.wild(o.x, o.z))]; b[0]++; b[2] += o.r; } }
    const st = 32; for (let z = WO.z - HALF + st / 2; z < WO.z + HALF; z += st) for (let x = Math.max(xmin, WO.x - HALF) + st / 2; x < WO.x + HALF; x += st) { const b = bioAt(x, z); if (b === 1 || b === 3) continue; out[bi(RG.wild(x, z))][1] += st * st / 1e6; }
    return { out, most, total, wo: [WO.x, WO.z] }; };
  window.__rebuild = () => { for (const k of Array.from(PROPS.chunks.keys())) propsDrop(k); PROPS.queue = []; propsBoot(); return PROPS.chunks.size; };
  window.__put = (x, z, yaw) => { crashCancel(); if (TLXV.state().cur != null) TLXV.swapTo(null); FOOT.on = false; P.x = x; P.z = z; if (yaw !== undefined) P.yaw = yaw; P.vx = P.vz = P.vy = 0; P.yr = 0; P.pitch = P.roll = 0; P.y = surf(P.x, P.z) + 0.2; CRASH.cool = 1; return true; };
  window.__clearWild = () => { for (const G of WILD.groups) for (const q of G.m) wildFree(q); WILD.groups.length = 0; return true; };
  // the spawner run to its fill round the sled, n times over: mean groups, mean head, the share of bear groups
  window.__fill = n => { let g = 0, h = 0, bear = 0, herd = 0, herds = 0; for (let t = 0; t < n; t++) { __clearWild(); for (let i = 0; i < 120; i++) if (WILD.groups.length < wildMax(P.x, P.z)) wildSpawn(P.x, P.z);
      g += WILD.groups.length; for (const G of WILD.groups) { h += G.m.length; if (G.kind === "bear") bear++; if (G.kind === "reindeer") { herd += G.m.length; herds++; } } }
    return { groups: g / n, head: h / n, bear: bear / Math.max(1, g), herd: herds ? herd / herds : 0, max: wildMax(P.x, P.z), k: wildLife(P.x, P.z), w: RG.wild(P.x, P.z) }; };
  window.__frames = () => new Promise(res => { const a = [], c = []; let last = performance.now(), n = 0; const f = () => { const now = performance.now(); a.push(now - last); c.push(renderer.info.render.calls); last = now; if (++n < 90) requestAnimationFrame(f); else { a.sort((p, q) => p - q); c.sort((p, q) => p - q); res(JSON.stringify({ med: a[45], p10: a[9], calls: c[45], tris: renderer.info.render.triangles })); } }; requestAnimationFrame(f); });
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z] }))()`;
async function settle() { for (let t = 0; t < 400; t++) { await sleep(150); await ev("GS.warmth = 100; true"); const q = await J("({ q: PROPS.queue.length, job: !!WIN.job, want: !!(WIN.auto && windowWant(P.x, P.z)) })"); if (!q.q && !q.job && !q.want) break; } await sleep(400); }
const dens = r => r.out.map(b => b[1] > 0.05 ? b[0] / b[1] : 0);
let HOMEF = null;
const sum = (a, b) => ({ out: a.out.map((r, i) => r.map((v, j) => v + b.out[i][j])), most: Math.max(a.most, b.most) });

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h0 = await J(FP), r0 = await J("__rocks()");
  HOMEF = JSON.parse(await ev("__frames()"));                            // what the game draws at the quay where a new game starts: section 3's yardstick
  const w = await J("({ k: [wildLife(0, 0), wildLife(4000, 4000), wildLife(-3000, 3900)], max: wildMax(P.x, P.z), base: WILD.max, zero: (() => { const m = WILD.max; WILD.max = 0; const r = wildMax(P.x, P.z); WILD.max = m; return r; })() })");
  ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
  ok(r0.n === HOME.rocks && r0.hash === HOME.hash, `0 its rock obstacles are main's: ${r0.n}, hash ${r0.hash}`);
  ok(w.k.every(v => v === 0) && w.max === w.base && w.base === 6 && w.zero === 0, `0 at home wildLife is 0 (${w.k}), ${w.max} groups at most as ever, and WILD.max = 0 stops the spawner (${w.zero})`);
}

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 54321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
const PIN = "WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; WIN.auto = false; WIN.hold = true; EDGE.off = true; true";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT); await ev(PIN);
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream && p0.wo[0] === -2048 && errors.length === 0, `the proving ground boots on the landing's chunk, WO (${p0.wo}), no page error` + errs());
const Z0 = Math.round((await J("SPAWN.z")) + 300);

// 1: the number
{
  const w = await J("({ seed: wildLife(-2700, 0), l: wildLife(RG.landing.x, RG.landing.z), a: wildLife(-1200, 0), b: wildLife(300, 0), c: wildLife(3300, 0), d: wildLife(8000, 8000), off: (() => { WLIFE.off = true; const r = [wildLife(3300, 0), wildMax(3300, 0)]; WLIFE.off = false; return r; })(), max: [wildMax(-2700, 0), wildMax(300, 0), wildMax(3300, 0)] })");
  ok(w.seed === 0 && w.l === 0 && w.a > 0.02 && w.a < 0.15 && w.b > 0.4 && w.b < 0.6 && w.c === 1 && w.d === 1, `1 wildLife: 0 at the seed and the landing, ${f3(w.a)} at 1.5 km, ${f3(w.b)} at 3 km, 1 from 6 km`);
  ok(w.max[0] === 6 && w.max[1] > 6 && w.max[1] < w.max[2] && w.max[2] === 10, `1 groups alive at most: ${w.max.join(" / ")} at the landing, 3 km and 6 km`);
  ok(w.off[0] === 0 && w.off[1] === 6, "1 WLIFE.off: the landing's figures everywhere");
}

// 2: rocks
let C0 = null;
if (sec(2)) {
  errors.length = 0;
  C0 = await J("__chunks()");
  const aOn = await J("__rb(-1e9)");
  const aOff = await J("(() => { WLIFE.off = true; __rebuild(); const r = __rb(-1e9); WLIFE.off = false; __rebuild(); return r; })()");
  const C1 = await J("__chunks()");
  ok(Object.keys(C0).length === 16 && Object.keys(C0).every(k => C0[k] === C1[k]), "2 a chunk dropped and built again is the same rocks to the bit (16 chunks, the rule switched off and on between)");
  for (let i = 0; i < 3; i++) { await ev("windowMove(1, 0); true"); await settle(); }
  const bOn = await J("__rb(2048)");
  const bOff = await J("(() => { WLIFE.off = true; __rebuild(); const r = __rb(2048); WLIFE.off = false; __rebuild(); return r; })()");
  ok(bOn.wo[0] === 4096, `2 the window at the east limit (WO ${bOn.wo})`);
  const on = sum(aOn, bOn), off = sum(aOff, bOff), dOn = dens(on), dOff = dens(off), rOn = on.out.map(b => b[2] / Math.max(1, b[0])), rOff = off.out.map(b => b[2] / Math.max(1, b[0]));
  const row = (o, d, r) => o.out.map((b, i) => `${["0-0.3", "0.3-0.7", "0.7-1"][i]}: ${Math.round(d[i])} a km2 (${b[0]} on ${f1(b[1])} km2 of land, mean radius ${f2(r[i])} m)`).join("; ");
  console.log("     wild on:  " + row(on, dOn, rOn)); console.log("     wild off: " + row(off, dOff, rOff));
  console.log(`     in the two windows: ${aOn.total} and ${bOn.total} rocks (rule off ${aOff.total} and ${bOff.total}); the fullest chunk ${on.most} (off ${off.most})`);
  ok(dOn[1] > dOn[0] * 1.3 && dOn[2] > dOn[1] * 1.3, `2 rocks per km2 of land rise with wild: ${Math.round(dOn[0])} -> ${Math.round(dOn[1])} -> ${Math.round(dOn[2])}`);
  ok(dOn[2] > dOff[2] * 1.5 && dOn[1] > dOff[1] * 1.15 && dOn[0] < dOff[0] * 1.4, `2 and more than the hills alone bring: with the rule off ${Math.round(dOff[0])} / ${Math.round(dOff[1])} / ${Math.round(dOff[2])}`);
  ok(rOn[2] > rOn[0] * 1.15 && Math.abs(rOff[2] - rOff[0]) < rOff[0] * 0.08, `2 and they are bigger further out: mean radius ${f2(rOn[0])} -> ${f2(rOn[1])} -> ${f2(rOn[2])} m (rule off ${f2(rOff[0])} / ${f2(rOff[2])})`);
  ok(on.most <= 1870 && off.most <= 1100 && aOn.total <= 30503 && bOn.total <= 30503, `2 no chunk over its cap (${on.most} of 1870 at most; ${off.most} of 1100 with the rule off), and neither window holds more rocks than the Nordkinn's ${HOME.rocks}`);
  for (let i = 0; i < 3; i++) { await ev("windowMove(-1, 0); true"); await settle(); }
  const C2 = await J("__chunks()");
  ok(Object.keys(C0).every(k => C0[k] === C2[k]), "2 home after three moves east and back: the boot's 16 chunks, the same rocks");
  ok(errors.length === 0, "2 no page error" + errs());
  await ev("SLOT.lock = true; true");
  await reload(plant); await sleep(2500); await ev(KIT); await ev(PIN);
  const C3 = await J("__chunks()");
  ok(Object.keys(C3).length === 16 && Object.keys(C0).every(k => C0[k] === C3[k]), "2 a second boot: the same 16 chunks, each the same rocks to the bit");
}

// 3: animals
const SPOT = {};
if (sec(3) || sec(4)) {
  errors.length = 0;
  await ev("WIN.auto = true; WIN.hold = false; EDGE.off = true; WILD.max = 6; true");
  const R = {};
  for (const w of [0.2, 0.5, 0.95]) {
    const x = -2700 + w * 6000;
    await ev(`__put(${x}, ${Z0}, Math.PI / 2); recenter(P.x, P.z, true); true`);
    await settle();
    // a gentle, dry, clear place near it to stand
    await ev(`(() => { let b = [${x}, ${Z0}], bs = 9; for (let r = 0; r < 500; r += 25) for (let a = 0; a < 6.28; a += 0.7) { const X = ${x} + Math.cos(a) * r, Z = ${Z0} + Math.sin(a) * r, s = slopeAt(X, Z, 8); if (s < bs && !obNear(X, Z, 20) && !isSea(X, Z) && !isWater(X, Z)) { bs = s; b = [X, Z]; } if (bs < 0.08) break; } return __put(b[0], b[1], Math.PI / 2); })()`);
    await sleep(800);
    SPOT[w] = await J("[P.x, P.z]");
    if (!sec(3)) continue;
    R[w] = await J("__fill(40)");
    if (w === 0.95) {
      R.off = await J("(() => { WLIFE.off = true; const r = __fill(40); WLIFE.off = false; return r; })()");
      R.zero = await J("(() => { WILD.max = 0; __clearWild(); for (let i = 0; i < 60; i++) if (WILD.groups.length < wildMax(P.x, P.z)) wildSpawn(P.x, P.z); const n = WILD.groups.length; WILD.max = 6; return n; })()");
    }
    // the cost: the fill standing round the rider, a second of frames
    await ev("__clearWild(); for (let i = 0; i < 120; i++) if (WILD.groups.length < wildMax(P.x, P.z)) wildSpawn(P.x, P.z); true");
    await sleep(1500);
    R["f" + w] = JSON.parse(await ev("__frames()"));
  }
  if (sec(3)) {
    const A = R[0.2], B = R[0.5], C = R[0.95], km2 = Math.PI * 0.54 * 0.54;
    for (const [n, r] of [["0.2", A], ["0.5", B], ["0.95", C], ["0.95, rule off", R.off]]) console.log(`     wild ${n} (k ${f2(r.k)}): ${f1(r.groups)} groups of ${r.max} at most, ${f1(r.head)} head (${f1(r.head / km2)} a km2 of the ring they come in on), a reindeer herd ${f1(r.herd)}, bear groups ${f1(r.bear * 100)}%`);
    ok(A.max === 6 && B.max > 6 && C.max === 10 && B.groups > A.groups * 1.1 && C.groups > B.groups * 1.1, `3 groups alive round the rider rise with wild: ${f1(A.groups)} -> ${f1(B.groups)} -> ${f1(C.groups)}`);
    ok(B.head > A.head * 1.1 && C.head > B.head * 1.1, `3 and the head with them: ${f1(A.head)} -> ${f1(B.head)} -> ${f1(C.head)}`);
    // the odds are read off the rule (a share counted from 400 spawned groups scatters by two points either way)
    const kd = await J("(() => { const sh = k => { const L = wildKinds(k), t = L.reduce((a, o) => a + o.w, 0), f = n => L.find(o => o.k === n).w; return { bear: f('bear') / t, moose: f('moose') / t, same: L === WILD_KINDS, rw: f('reindeer') }; }; return [sh(0), sh(0.46), sh(1)]; })()");
    ok(kd[0].same && Math.abs(kd[0].bear - 0.1) < 1e-9 && kd[1].bear > kd[0].bear * 1.25 && kd[2].bear > kd[1].bear * 1.2 && kd[2].moose > kd[0].moose * 1.2 && kd[2].rw === kd[0].rw, `3 bear and moose are drawn more often far out: a bear group ${f1(kd[0].bear * 100)}% -> ${f1(kd[1].bear * 100)}% -> ${f1(kd[2].bear * 100)}% of spawns, moose ${f1(kd[0].moose * 100)}% -> ${f1(kd[2].moose * 100)}% (the landing's list is the game's own, untouched)`);
    ok(C.herd > A.herd * 1.25, `3 herds are bigger far out (a reindeer herd ${f1(A.herd)} -> ${f1(C.herd)}; bear groups counted ${f1(A.bear * 100)}% -> ${f1(C.bear * 100)}%)`);
    ok(R.off.max === 6 && R.off.groups < C.groups * 0.75 && R.off.head < C.head * 0.75, `3 that is wild's doing: with the rule off the far country holds ${f1(R.off.groups)} groups, ${f1(R.off.head)} head`);
    ok(R.zero === 0, `3 WILD.max = 0 stops the spawner in the far country too (${R.zero})`);
    const fa = R["f0.2"], fc = R["f0.95"];
    console.log(`     with the fill standing: wild 0.2 ${fa.calls} draw calls, ${fa.tris} triangles, frame median ${f1(fa.med)} ms (p10 ${f1(fa.p10)}); wild 0.95 ${fc.calls} draw calls, ${fc.tris} triangles, median ${f1(fc.med)} ms (p10 ${f1(fc.p10)})`);
    // An animal in view is about 15 draw calls (its materials, twice with the shadow pass), and which of the fill is
    // in view is chance: the far country's fill read 20 to 590 calls over the bare fell's 139 in five tries. So the
    // difference is logged, and what is held is the yardstick: no more draw calls than the quay a new game starts on.
    ok(fc.calls < HOMEF.calls && fc.tris <= fa.tris + 900000, `3 the far country with its fill standing draws ${fc.calls} calls (the landing's ${fa.calls}), fewer than the quay at home (${HOMEF.calls}), and ${fc.tris - fa.tris} triangles more than the landing's (held to 900,000; frame time logged above, a headless tab's scatter is larger than the difference)`);
    ok(errors.length === 0, "3 no page error" + errs());
  }
}

// 4: the README and stills
{
  const README = fs.readFileSync(new URL("../../../README.md", import.meta.url), "utf8");
  const tv = README.split("\n").find(l => l.startsWith("- **Travel**")) || "";
  ok(/boulders/.test(tv) && /herds/.test(tv) && /bear/.test(tv), "4 the README's Travel bullet says what stands and lives out there");
}
if (STILLS && sec(4)) {
  errors.length = 0;
  await ev("TLX.setOn(\"wounds\", false); GS.hour = Math.floor(GS.hour / 24) * 24 + 24 * 95 + 12; QG.on = false; renderer.setPixelRatio(1); true");   // wounds off: a bear met during section 3 leaves the rider bleeding over the still
  for (const w of [0.2, 0.95]) {
    await ev(`__put(${SPOT[w][0]}, ${SPOT[w][1]}, Math.PI / 2); recenter(P.x, P.z, true); true`);
    await settle();
    await ev("__clearWild(); for (let i = 0; i < 120; i++) if (WILD.groups.length < wildMax(P.x, P.z)) wildSpawn(P.x, P.z); true");
    // face the nearest herd so the still shows who lives here
    await ev("(() => { let b = null, bd = 1e9; for (const G of WILD.groups) { const d = Math.hypot(G.x - P.x, G.z - P.z); if (G.m.length > 2 && d < bd) { bd = d; b = G; } } if (b) { const a = Math.atan2(b.x - P.x, b.z - P.z); __put(b.x - Math.sin(a) * 38, b.z - Math.cos(a) * 38, a); b.state = 'graze'; b.t = 99; WILD.spawnT = 99; } return true; })()");
    await sleep(1800);
    await ev("[...document.querySelectorAll('#toasts > *')].forEach(e => e.remove()); true");
    await shot(`s4_life_${String(w).replace(".", "")}_from_the_saddle`);
    await ev("WILD.spawnT = 0; true");
  }
  ok(errors.length === 0, "4 no page error" + errs());
}

console.log(fails ? `FAILED ${fails}` : "ALL OK");
await done(fails ? 1 : 0);
