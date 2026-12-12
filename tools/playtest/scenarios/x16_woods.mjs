// Expansion 16.4c2: trees by chunk. In a streamed land whose row has `woods`, the birches, the pines and the fallen
// logs come with the 2048 m chunk like the rocks, thicker the further out, and leave with it. No streamed land has
// woods yet, so everything here runs behind the tests' switch WOODS.test(true), which hangs PROVING_TEST_WOODS on the
// proving ground's row. The Nordkinn's trees are buildProps' own, to the bit.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_woods.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0, 1 and the boots always run).
//   BASE=1: print the Nordkinn's tree numbers and stop (run on origin/main with TL_SRC to read the constants below).
//  0 at home: the fingerprint, every birch and pine main's to the bit, no chunk record, the switch refuses
//  1 the proving ground as a player finds it: no tree, no log, no tree cell
//  2 the switch on: trees stand; the rocks are the same rocks; every tree on dry ground under the tree line, clear of
//    the landing, its foot on the ground; counts agree everywhere; trees per square km of land by wild band rise, and
//    with the rule off do not; caps; a chunk rebuilt, three moves east and back, and a second boot give the same trees;
//    the switch off leaves nothing behind
//  3 a tree by chunk is a tree: a hit wobbles it, its chunk leaving mid-wobble throws nothing, a pine digs its well,
//    clearTree fells one; far cells draw the far geometry; geometries do not pile up over on / off cycles
//  4 stills from the saddle in the wood near the landing and in the far country
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, sec = n => !ONLY || ONLY.test(String(n));
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4079 };
const TREES = { birch: 25560, hb: "31bd63ba", pine: 14291, hp: "59829fa4", logs: 3405 };   // the Nordkinn's trees on main (BASE=1): a hash over each cell's instance matrices, and its log obstacles
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__cells = L => { let n = 0, x = 2166136261; for (const c of L) { n += c.tm.count; const u = new Uint32Array(c.tm.instanceMatrix.array.buffer, 0, c.tm.count * 16); for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } } return [n, (x >>> 0).toString(16)]; };
  // what stands in obGrid: birches, pines, log pieces, rocks
  window.__obs = () => { const r = { birch: 0, pine: 0, log: 0, rock: 0 }; for (const a of obGrid.values()) for (const o of a) { if (o.tree !== undefined) r[o.pine ? "pine" : "birch"]++; else if (o.log) r.log++; else if (o.rock) r.rock++; } return r; };
  window.__rchunk = c => { const f = new Float32Array(c.obs.length * 5); c.obs.forEach((o, i) => { f[i * 5] = o.x; f[i * 5 + 1] = o.z; f[i * 5 + 2] = o.r; f[i * 5 + 3] = o.top; f[i * 5 + 4] = o.y; }); return c.obs.length + ":" + __h32(f); };
  window.__rplaces = () => { const o = {}; for (const c of PROPS.chunks.values()) { const f = new Float32Array(c.obs.length * 3); c.obs.forEach((q, i) => { f[i * 3] = q.x; f[i * 3 + 1] = q.z; f[i * 3 + 2] = q.r; }); o[c.key] = c.obs.length + ":" + __h32(f); } return o; };
  window.__rchunks = () => { const o = {}; for (const c of PROPS.chunks.values()) o[c.key] = __rchunk(c); return o; };
  // a chunk's trees and logs: every obstacle's place, size, yaw and foot, in the order they were made
  window.__tchunk = c => { const f = new Float32Array(c.tobs.length * 7); c.tobs.forEach((o, i) => { f[i * 7] = o.x; f[i * 7 + 1] = o.z; f[i * 7 + 2] = o.r; f[i * 7 + 3] = o.tree === undefined ? o.top : o.y; f[i * 7 + 4] = o.s || 0; f[i * 7 + 5] = o.sy || 0; f[i * 7 + 6] = o.yaw || 0; }); return c.nb + "/" + c.np + "/" + c.nl + ":" + __h32(f); };
  window.__tchunks = () => { const o = {}; for (const c of PROPS.chunks.values()) o[c.key] = __tchunk(c); return o; };
  // trees and land by wild band over the loaded window, east of xmin: [birches, pines, land km2] a band
  window.__tb = xmin => { const B = [0.3, 0.7, 2], out = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bi = w => w < B[0] ? 0 : w < B[1] ? 1 : 2; let mb = 0, mp = 0, ml = 0, nb = 0, np = 0, nl = 0;
    for (const c of PROPS.chunks.values()) { mb = Math.max(mb, c.nb); mp = Math.max(mp, c.np); ml = Math.max(ml, c.nl); nb += c.nb; np += c.np; nl += c.nl; for (const o of c.tobs) { if (o.tree === undefined || o.x < xmin) continue; out[bi(RG.wild(o.x, o.z))][o.pine ? 1 : 0]++; } }
    const st = 32; for (let z = WO.z - HALF + st / 2; z < WO.z + HALF; z += st) for (let x = Math.max(xmin, WO.x - HALF) + st / 2; x < WO.x + HALF; x += st) { const b = bioAt(x, z); if (b === 1 || b === 3) continue; out[bi(RG.wild(x, z))][2] += st * st / 1e6; }
    return { out, mb, mp, ml, nb, np, nl, wo: [WO.x, WO.z] }; };
  // every tree: is it where a tree may stand, and is everything that counts trees agreed
  window.__audit = () => { const WD = RG.woods, line = WD ? WD.line || 175 : 0; let wet = 0, high = 0, site = 0, off = 0, noref = 0, n = 0, logs = 0, worst = 0, near = 1e9, inwood = 0, wood = 0; for (let i = 0; i < bio.length; i++) if (bio[i] === 2) wood++;
    for (const c of PROPS.chunks.values()) for (const o of c.tobs) { if (o.tree === undefined) { logs++; continue; } n++;
      const b = bioAt(o.x, o.z); if (b === 1 || b === 3) wet++; if (b === 2) inwood++; const h = groundAt(o.x, o.z); if (h > line + 0.01) high++; if (nearSite(o.x, o.z, 24)) site++;
      const d = Math.abs(o.y - (h - 0.25)); if (d > worst) worst = d; if (d > 0.02) off++;
      if (!o.cref || o.cell !== -1 || (o.pine ? pineCells : birchCells).indexOf(o.cref) < 0 || !(o.tree < o.cref.tm.count)) noref++;
      const dl = Math.hypot(o.x - RG.landing.x, o.z - RG.landing.z); if (dl < near) near = dl; }
    const ob = __obs(), cb = __cells(birchCells), cp = __cells(pineCells);
    return { n, logs, wet, high, site, off, noref, worst, near, inwood, wood, split: WOODS.split || [0, 0, 0], rms: PROPS.max, ob, cb: cb[0], cp: cp[0], bcells: birchCells.length, pcells: pineCells.length, W: { trees: WOODS.trees, birch: WOODS.birch, pine: WOODS.pine, logs: WOODS.logs }, ms: WOODS.max, kids: scene.children.filter(o => o.isInstancedMesh).length }; };
  window.__rebuild = () => { for (const k of Array.from(PROPS.chunks.keys())) propsDrop(k); PROPS.queue = []; propsBoot(); return PROPS.chunks.size; };
  window.__put = (x, z, yaw) => { crashCancel(); if (TLXV.state().cur != null) TLXV.swapTo(null); FOOT.on = false; P.x = x; P.z = z; if (yaw !== undefined) P.yaw = yaw; P.vx = P.vz = P.vy = 0; P.yr = 0; P.pitch = P.roll = 0; P.y = surf(P.x, P.z) + 0.2; CRASH.cool = 1; return true; };
  return true; })()`;
const FP = `(() => { const B = __cells(birchCells), Pn = __cells(pineCells), ob = __obs(); return { hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z], birch: B[0], hb: B[1], pine: Pn[0], hp: Pn[1], logs: ob.log, chunks: PROPS.chunks.size, wt: typeof WOODS === "undefined" ? 0 : WOODS.trees }; })()`;
async function settle() { for (let t = 0; t < 400; t++) { await sleep(150); await ev("GS.warmth = 100; true"); const q = await J("({ q: PROPS.queue.length, job: !!WIN.job, want: !!(WIN.auto && windowWant(P.x, P.z)) })"); if (!q.q && !q.job && !q.want) break; } await sleep(400); }
const sum = (a, b) => ({ out: a.out.map((r, i) => r.map((v, j) => v + b.out[i][j])), mb: Math.max(a.mb, b.mb), mp: Math.max(a.mp, b.mp), ml: Math.max(a.ml, b.ml) });
const dens = r => r.out.map(b => b[2] > 0.05 ? (b[0] + b[1]) / b[2] : 0);

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h0 = await J(FP);
  if (process.env.BASE) { console.log(`BASE birch ${h0.birch} hb ${h0.hb} pine ${h0.pine} hp ${h0.hp} logs ${h0.logs}`); await done(0); }
  ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
  ok(h0.birch === TREES.birch && h0.hb === TREES.hb && h0.pine === TREES.pine && h0.hp === TREES.hp && h0.logs === TREES.logs, `0 every birch, pine and log of the Nordkinn is main's to the bit (${h0.birch} birches ${h0.hb}, ${h0.pine} pines ${h0.hp}, ${h0.logs} log pieces)`);
  const sw = await J("({ r: WOODS.test(true), woods: RG.woods === NORDKINN_WOODS, chunks: PROPS.chunks.size, wt: WOODS.trees })");
  ok(h0.chunks === 0 && h0.wt === 0 && sw.r === -1 && sw.woods && sw.chunks === 0 && sw.wt === 0, "0 no chunk record at home, and the tests' switch refuses a land that is not streamed");
}

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 54321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
const PIN = "WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; WIN.auto = false; WIN.hold = true; EDGE.off = true; WILD.max = 0; true";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT); await ev(PIN);
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream && p0.wo[0] === -2048 && errors.length === 0, `the proving ground boots on the landing's chunk, WO (${p0.wo}), no page error` + errs());

// 1: as a player finds it
const A0 = await J("__audit()"), R0 = await J("__rchunks()"), RP0 = await J("__rplaces()");
ok(p0.birch === 0 && p0.pine === 0 && A0.ob.birch === 0 && A0.ob.pine === 0 && A0.ob.log === 0 && A0.bcells === 0 && A0.pcells === 0 && A0.W.trees === 0 && (await J("RG.woods === null")), `1 the proving ground has no woods: no birch, pine, log or tree cell (${A0.ob.rock} rocks, ${A0.kids} instanced meshes in the scene)`);

// 2: the switch on
let T0 = null;
if (sec(2)) {
  errors.length = 0;
  const n = await J("WOODS.test(true)");
  const A = await J("__audit()"), RP1 = await J("__rplaces()"); T0 = await J("__tchunks()");
  ok(n > 2000 && A.n === n && A.W.birch > 500 && A.W.pine > 500 && A.W.logs > 10, `2 with the tests' woods row on, the booted window holds ${A.W.birch} birches, ${A.W.pine} pines and ${A.W.logs} logs`);
  ok(Object.keys(RP0).length === 16 && Object.keys(RP0).every(k => RP0[k] === RP1[k]) && A.ob.rock === A0.ob.rock, `2 and the same rocks in the same places as without them (${A.ob.rock}; a rock in the wood sits lower by the snow the wood thins)`);
  ok(A0.wood === 0 && A.wood > 1000 && A.inwood > A.n * 0.8, `2 the wood the chunks grow is the wood the ground grid marks: ${A.inwood} of ${A.n} trees stand on its ${A.wood} wood nodes (none marked with the row off)`);
  ok(A.wet === 0 && A.high === 0 && A.site === 0 && A.off === 0, `2 every tree on dry ground, under the tree line, 24 m clear of the landing (the nearest ${Math.round(A.near)} m), its foot on the ground (worst ${f2(A.worst)} m)`);
  ok(A.noref === 0 && A.ob.birch === A.W.birch && A.ob.pine === A.W.pine && A.cb === A.W.birch && A.cp === A.W.pine && A.ob.log >= A.W.logs * 5, `2 the obstacles, the drawn cells and the count agree: ${A.ob.birch} / ${A.cb} / ${A.W.birch} birches, ${A.ob.pine} / ${A.cp} / ${A.W.pine} pines in ${A.bcells} + ${A.pcells} cells, ${A.ob.log} log pieces`);
  console.log(`     the slowest chunk's trees took ${f1(A.ms)} ms to make (birch tries ${f1(A.split[0])}, pine and log tries ${f1(A.split[1])}, meshes and obstacles ${f1(A.split[2])}; the slowest chunk's rocks and trees together ${f1(A.rms)} ms)`);
  const aOn = await J("__tb(-1e9)");
  const aOff = await J("(() => { WOODS.off = true; __rebuild(); const r = __tb(-1e9); WOODS.off = false; __rebuild(); return r; })()");
  const T1 = await J("__tchunks()");
  ok(Object.keys(T0).length === 16 && Object.keys(T0).every(k => T0[k] === T1[k]), "2 a chunk dropped and built again is the same trees to the bit (16 chunks, the rule switched off and on between)");
  for (let i = 0; i < 3; i++) { await ev("windowMove(1, 0); true"); await settle(); }
  const bOn = await J("__tb(2048)"), AE = await J("__audit()");
  const bOff = await J("(() => { WOODS.off = true; __rebuild(); const r = __tb(2048); WOODS.off = false; __rebuild(); return r; })()");
  ok(bOn.wo[0] === 4096, `2 the window at the east limit (WO ${bOn.wo})`);
  ok(AE.wet === 0 && AE.high === 0 && AE.off === 0 && AE.noref === 0 && AE.ob.birch === AE.W.birch && AE.ob.pine === AE.W.pine && AE.cb === AE.W.birch && AE.cp === AE.W.pine, `2 out there the same holds after three moves: ${AE.W.birch} birches and ${AE.W.pine} pines, each on dry ground with its foot on it (worst ${f2(AE.worst)} m), obstacles, cells and count agreed`);
  const on = sum(aOn, bOn), off = sum(aOff, bOff), dOn = dens(on), dOff = dens(off);
  const row = (o, d) => o.out.map((b, i) => `${["0-0.3", "0.3-0.7", "0.7-1"][i]}: ${Math.round(d[i])} a km2 (${b[0]} birches, ${b[1]} pines on ${f1(b[2])} km2 of land)`).join("; ");
  console.log("     wild on:  " + row(on, dOn)); console.log("     wild off: " + row(off, dOff));
  console.log(`     in the two windows: ${aOn.nb + aOn.np} and ${bOn.nb + bOn.np} trees (rule off ${aOff.nb + aOff.np} and ${bOff.nb + bOff.np}); the fullest chunk ${on.mb} birches, ${on.mp} pines, ${on.ml} logs (off ${off.mb}, ${off.mp}, ${off.ml})`);
  // The count a km2 must rise band to band, and so must its ratio to the same land with the rule off: the test row's
  // wood is not spread evenly (the middle band has the most of it), so the bare count alone would say little.
  const q = dOn.map((v, i) => v / Math.max(1, dOff[i]));
  ok(dOn[1] > dOn[0] && dOn[2] > dOn[1] && q[1] > q[0] * 1.15 && q[2] > q[1] * 1.15, `2 trees per km2 of land rise with wild: ${Math.round(dOn[0])} -> ${Math.round(dOn[1])} -> ${Math.round(dOn[2])}, which is ${f2(q[0])} / ${f2(q[1])} / ${f2(q[2])} times the same land with the rule off`);
  ok(dOn[2] > dOff[2] * 1.3 && dOn[1] > dOff[1] * 1.1 && dOn[0] < dOff[0] * 1.3, `2 and that is the rule's doing: with it off ${Math.round(dOff[0])} / ${Math.round(dOff[1])} / ${Math.round(dOff[2])}`);
  ok(on.mb <= 1600 && on.mp <= 1360 && on.ml <= 38 && off.mb <= 1000 && off.mp <= 850 && off.ml <= 24 && aOn.nb + aOn.np <= 48000 && bOn.nb + bOn.np <= 48000, `2 no chunk over its cap (${on.mb} of 1600 birches, ${on.mp} of 1360 pines, ${on.ml} of 38 logs at most), and neither window holds more trees than the Nordkinn's 48,000 (${aOn.nb + aOn.np}, ${bOn.nb + bOn.np})`);
  for (let i = 0; i < 3; i++) { await ev("windowMove(-1, 0); true"); await settle(); }
  const T2 = await J("__tchunks()"), A2 = await J("__audit()");
  ok(Object.keys(T0).every(k => T0[k] === T2[k]) && A2.ob.birch === A.ob.birch && A2.ob.pine === A.ob.pine && A2.ob.log === A.ob.log && A2.bcells === A.bcells && A2.pcells === A.pcells && A2.kids === A.kids, `2 home after three moves east and back: the boot's 16 chunks, the same trees, nothing left over (${A2.ob.birch} birches, ${A2.ob.pine} pines, ${A2.ob.log} log pieces of ${A.ob.log}, ${A2.bcells}+${A2.pcells} cells of ${A.bcells}+${A.pcells}, ${A2.kids} of ${A.kids} instanced meshes in the scene)`);
  for (const k of Object.keys(T0)) if (T0[k] !== T2[k]) console.log(`     trees differ in chunk ${k}: ${T0[k]} then ${T2[k]}`);
  const A3 = await J("(() => { WOODS.test(false); return __audit(); })()"), R3 = await J("__rchunks()");
  for (const k of Object.keys(R0)) if (R0[k] !== R3[k]) console.log(`     rocks differ in chunk ${k}: ${R0[k]} then ${R3[k]}`);
  ok(A3.ob.birch === 0 && A3.ob.pine === 0 && A3.ob.log === 0 && A3.bcells === 0 && A3.pcells === 0 && A3.W.trees === 0 && A3.W.logs === 0 && A3.kids === A0.kids && A3.ob.rock === A0.ob.rock && Object.keys(R0).every(k => R0[k] === R3[k]), `2 the switch off: no tree, log or cell left, the scene as it was (${A3.kids} instanced meshes, ${A0.kids} before; ${A3.ob.birch}/${A3.ob.pine}/${A3.ob.log} obstacles, ${A3.bcells}+${A3.pcells} cells), the rocks the same`);
  ok(errors.length === 0, "2 no page error" + errs());
  await ev("SLOT.lock = true; true");
  await reload(plant); await sleep(2500); await ev(KIT); await ev(PIN);
  const T3 = await J("(() => { WOODS.test(true); return __tchunks(); })()");
  ok(Object.keys(T3).length === 16 && Object.keys(T0).every(k => T0[k] === T3[k]), "2 a second boot: the same 16 chunks, each the same trees to the bit");
}

// 3: a tree by chunk is a tree
if (sec(3)) {
  errors.length = 0;
  await ev("WOODS.test(true); true");
  // a pine and a birch in the chunk furthest east of the booted window, and a pine's well
  const t = await J(`(() => { let c = null; for (const k of PROPS.chunks.values()) if (k.np > 20 && k.nb > 20 && (!c || k.cx > c.cx)) c = k;
    const pine = c.tobs.find(o => o.pine), birch = c.tobs.find(o => o.tree !== undefined && !o.pine); window.__c = c; window.__pine = pine; window.__birch = birch;
    const ix = Math.round((pine.x + 0.5 + HALF) / CELL), iz = Math.round((pine.z + HALF) / CELL), jx = Math.round((pine.x + 14 + HALF) / CELL);
    const well = treeWell(pine.x + 0.5, pine.z), open = treeWell(pine.x + 14 * pine.s, pine.z + 0.01);
    wobble(birch, 0.2, 1, 0); wobble(pine, 0.2, 0, 1);
    return { key: c.key, well, wob: wobbling.length, pm: Array.from(pine.cref.tm.instanceMatrix.array.slice(pine.tree * 16, pine.tree * 16 + 16)), s: pine.s }; })()`);
  ok(t.well > 0.3, `3 a pine by chunk digs its tree well (${f2(t.well)} of the snow gone half a metre from the bark)`);
  await sleep(700);
  const w1 = await J("({ n: wobbling.length, moved: (() => { const a = __pine.cref.tm.instanceMatrix.array, i = __pine.tree * 16; return a[i + 1] !== 0 || a[i + 4] !== 0 || a[i + 6] !== 0 || a[i + 9] !== 0; })() })");
  ok(t.wob === 2 && w1.n === 2 && w1.moved, "3 a hit sets a birch and a pine by chunk swaying");
  const w2 = await J("(() => { propsDrop(__c.key); return { gone: __pine.gone && __birch.gone, n: wobbling.length }; })()");
  await sleep(600);
  const w3 = await J("({ n: wobbling.length })");
  ok(w2.gone && w3.n === 0 && errors.length === 0, "3 their chunk leaving mid-sway throws nothing and empties the sway list" + errs());
  const f = await J(`(() => { __rebuild(); let c = null; for (const k of PROPS.chunks.values()) if (k.np > 20 && (!c || k.cx > c.cx)) c = k; const o = c.tobs.find(o => o.pine), n0 = __obs().pine; const r = clearTree(o); return { r, down: o.down, d: n0 - __obs().pine }; })()`);
  ok(f.r && f.down && f.d === 1, "3 clearTree fells a pine by chunk (one obstacle fewer)");
  // LOD: stand at the landing, let the cull tick: cells far off draw the far geometry, near ones the near, hidden past the tree distance
  await ev("__rebuild(); __put(RG.landing.x + 40, RG.landing.z + 40, Math.PI / 2); true"); await sleep(1800);
  const lod = await J("(() => { let far = 0, near = 0, hid = 0, bad = 0; for (const c of pineCells.concat(birchCells)) { if (!c.tm.visible) hid++; else if (c.lod) { far++; if (c.tm.geometry !== c.lo[0]) bad++; } else { near++; if (c.tm.geometry !== c.hi[0]) bad++; } } return { far, near, hid, bad, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; })()");
  ok(lod.far > 0 && lod.bad === 0, `3 the cells are drawn like the Nordkinn's: ${lod.near} near, ${lod.far} on the far geometry, ${lod.hid} hidden past the tree distance (${lod.calls} draw calls, ${lod.tris} triangles from the landing)`);
  // geometries must not pile up: two on / off cycles, each drawn for a while
  const geo = [];
  for (let i = 0; i < 3; i++) { await ev("WOODS.test(true); true"); await sleep(900); await ev("WOODS.test(false); true"); await sleep(900); geo.push(await J("renderer.info.memory.geometries")); }
  ok(geo[2] <= geo[1] + 2 && geo[1] <= geo[0] + 2, `3 the renderer's geometry count does not climb over on / off cycles (${geo.join(" -> ")} with the woods off)`);
  ok(errors.length === 0, "3 no page error" + errs());
}

// 4: stills
if (STILLS && sec(4)) {
  errors.length = 0;
  await ev("WOODS.test(true); WIN.auto = true; WIN.hold = false; GS.hour = Math.floor(GS.hour / 24) * 24 + 24 * 95 + 12; QG.on = false; renderer.setPixelRatio(1); true");
  for (const w of [0.2, 0.9]) {
    const x = -2700 + w * 6000;
    await ev(`__put(${x}, 0, Math.PI / 2); recenter(P.x, P.z, true); true`);
    await settle();
    // the edge of a grove: a gentle, clear place with 12 or more trees within 60 m ahead
    const s = await J(`(() => { let b = null, bn = 0; for (let r = 0; r < 900 && bn < 25; r += 30) for (let a = 0; a < 6.28; a += 0.5) { const X = ${x} + Math.cos(a) * r, Z = Math.sin(a) * r; if (slopeAt(X, Z, 8) > 0.15 || obNear(X, Z, 6) || isSea(X, Z) || isWater(X, Z)) continue;
        for (let ya = 0; ya < 6.28; ya += 0.79) { let n = 0; const cx = X + Math.sin(ya) * 35, cz = Z + Math.cos(ya) * 35; for (const c of PROPS.chunks.values()) for (const o of c.tobs) if (o.tree !== undefined && Math.hypot(o.x - cx, o.z - cz) < 30) n++; if (n > bn) { bn = n; b = [X, Z, ya]; } } }
      if (b) __put(b[0], b[1], b[2]); return { b, bn, wild: RG.wild(P.x, P.z) }; })()`);
    await sleep(1800);
    await ev("[...document.querySelectorAll('#toasts > *')].forEach(e => e.remove()); true");
    console.log(`     still at wild ${f2(s.wild)}: ${s.bn} trees within 30 m of a point 35 m ahead`);
    await shot(`s4_woods_${String(w).replace(".", "")}_from_the_saddle`);
  }
  ok(errors.length === 0, "4 no page error" + errs());
}

console.log(fails ? `FAILED ${fails}` : "ALL OK");
await done(fails ? 1 : 0);
