// Expansion 16.3b3c: fine snow let go. In a streamed land a fine chunk further than 3 km from the rider is let go the
// next time refill comes round to it, its trench with it, so a rider who keeps going does not drag every chunk he
// ever pressed along in memory. At home nothing is let go. And tlx-vehicles' "off the land" reads the land's extent:
// a truck parked 5 km out of the booted window keeps its place through a reload.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_letgo.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0 and the boot always run).
//  0 at home: the fingerprint; a trench with the rider 3.9 km away is never let go
//  1 a trench pressed at the landing is still there after 2 km out and back
//  2 and gone after 9 km: its chunk dropped while away, the cell fresh snow on the return; the README says so
//  3 on foot too: it is the walker's distance that counts (the sled left at the landing)
//  4 the count: the same 9 km of pressed snow with nothing let go, then let go; two more round trips do not grow it
//    (chunks and textures within 5% of the trip before); every live chunk within 3 km of the rider
//  5 records: a truck saved 5 km out of the booted window keeps its place through a reload and is a truck when the
//    walker gets there; one saved past the land's extent is stood by the landing
import fs from "node:fs";
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, sec = n => !ONLY || ONLY.test(String(n));
const FPW = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 3966 };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  // dry, gentle, clear ground near (x, z) (read where the window is); snowy: with 30 cm of snow or more on it
  window.__dry = (x, z, snowy) => { for (let r = 0; r < 600; r += 30) for (let a = 0; a < 6.28; a += 0.7) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!isSea(X, Z) && !isWater(X, Z) && slopeAt(X, Z, 8) < 0.1 && !obNear(X, Z, 30) && (!snowy || freshAt(Math.round((X + HALF) / CELL), Math.round((Z + HALF) / CELL)) > 0.3)) return [X, Z]; } return [x, z]; };
  // a trench pressed at (x, z), 6 m long along x; returns the cell in its middle
  window.__press = (x, z) => { for (let k = -3; k <= 3; k += 0.5) stampAt(x + k, z, 1, 0); const ix = Math.round((x - 0.3 + HALF) / CELL), iz = Math.round((z + HALF) / CELL); return __cell(ix, iz); };
  window.__cell = (ix, iz) => ({ ix, iz, d: depthAt(ix, iz), f: freshAt(ix, iz), rest: restCell(ix, iz), live: !!chunkOf(ix >> 5, iz >> 5), inw: fIn(ix, iz) });
  // a line of pressed snow len m long through (x, z), along x
  window.__line = (x, z, len) => { const n0 = chunks.size; for (let k = -len / 2; k <= len / 2; k += 2) stampAt(x + k, z, 1, 0); return chunks.size - n0; };
  window.__who = () => (FOOT.on ? FOOT : P);
  // the table: how many chunks, the furthest from the rider, how many beyond the line
  window.__tab = () => { const w = __who(); let far = 0, out = 0; for (const c of activeChunks) { const d = Math.hypot((c.cx + 0.5) * CH * CELL - HALF - w.x, (c.cz + 0.5) * CH * CELL - HALF - w.z); if (d > far) far = d; if (d > LETGO.r) out++; }
    return { n: chunks.size, act: activeChunks.length, far, out, let: LETGO.n, yc: yardCache.size, tex: renderer.info.memory.textures, geo: renderer.info.memory.geometries, wo: [WO.x, WO.z], job: !!WIN.job, x: w.x, z: w.z, foot: FOOT.on }; };
  window.__walk = (x, z) => { crashCancel(); FOOT.on = true; FOOT.x = x; FOOT.z = z; FOOT.y = surf(x, z); FOOT.sp = 0; return true; };
  window.__put = (x, z) => { crashCancel(); if (TLXV.state().cur != null) TLXV.swapTo(null); FOOT.on = false; P.x = x; P.z = z; P.vx = P.vz = P.vy = 0; P.yr = 0; P.y = surf(P.x, P.z) + 0.3; CRASH.cool = 1; return true; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z], let: LETGO.n }))()`;
const keep = () => ev("GS.warmth = 100; GS.hp !== undefined && (GS.hp = 100); GS.fuel = Math.max(GS.fuel, 20); true");
// the rider (sled, or the walker with foot) put near (x, z) on dry ground; waits until the window holds him by 300 m and
// no move is under way, then until refill has been round the table (settle ms)
async function go(x, z, foot, settle = 1500, exact = false) {
  await ev(`(() => { const q = ${exact ? "false" : `inWorld(${x}, ${z}, 300)`} ? __dry(${x}, ${z}) : [${x}, ${z}]; return ${foot ? "__walk" : "__put"}(q[0], q[1]); })()`);
  let inside = false;
  for (let t = 0; t < 900 && !inside; t++) { await sleep(200); inside = await J("(() => { const w = __who(); return !WIN.job && inWorld(w.x, w.z, 300) && !windowWant(w.x, w.z); })()"); }
  await ev(`(() => { const w = __who(), q = ${exact ? `[${x}, ${z}]` : "__dry(w.x, w.z)"}; return ${foot ? "__walk" : "__put"}(q[0], q[1]); })()`);
  await keep(); await sleep(settle);
  return inside;
}

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h0 = await J(FP);
  ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
  await ev("WX.at = () => 0; GS.storm = 0; true");
  const c = await J("(() => { const q = __dry(SPAWN.x + 300, SPAWN.z + 300, true); __put(q[0] + 12, q[1] + 12); return __press(q[0], q[1]); })()");
  await sleep(600);
  await ev("(() => { const q = __dry(SPAWN.x + 3000, SPAWN.z + 2500); return __put(q[0], q[1]); })()");
  await sleep(3000);
  const t = await J("__tab()"), c1 = await J(`__cell(${c.ix}, ${c.iz})`);
  const far = Math.hypot(c.ix * 0.25 - 4096 - t.x, c.iz * 0.25 - 4096 - t.z);
  ok(c.f > 0.3 && c.d < c.f * 0.5, `0 a trench pressed at home: ${f2(c.d)} m of ${f2(c.f)} m`);
  ok(c1.live && c1.d < c.f * 0.6 && t.let === 0 && far > 3000, `0 with the rider ${f1(far / 1000)} km away for 3 s it is still there (${f2(c1.d)} m, its chunk live) and nothing was ever let go at home (${t.let})`);
  await ev("__put(SPAWN.x, SPAWN.z); recenter(P.x, P.z, true); true");
  await sleep(500);
  const h1 = await J(FP);
  ok(h1.hg === FPW.hg && h1.hf === FPW.hf && h1.hbio === FPW.hbio && h1.let === 0, "0 and nothing changed (the fingerprint again)");
}

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 54321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; WIN.auto = true; WIN.hold = false; true");
const p0 = await J(FP);
ok(p0.rg === "proving" && p0.stream && p0.wo[0] === -2048 && p0.wo[1] === 0 && errors.length === 0, `the proving ground boots on the landing's chunk, WO (${p0.wo}), no page error` + errs());
const LZ = await J("({ x: RG.landing.x, z: RG.landing.z, sx: SPAWN.x, sz: SPAWN.z, ext: RG.extent, r: LETGO.r, on: LETGO.on })");
const Z0 = Math.round(LZ.z + 300);
ok(LZ.on && LZ.r === 3000, `the line is ${LZ.r} m`);
const TR = await J(`(() => { const q = __dry(${LZ.sx} + 40, ${LZ.sz} + 40, true); return { x: q[0], z: q[1] }; })()`);   // where the trench goes
const README = fs.readFileSync(new URL("../../../README.md", import.meta.url), "utf8");

// 1: 2 km out and back
let C = null;
if (sec(1) || sec(2)) {
  errors.length = 0;
  await go(LZ.sx, LZ.sz);
  C = await J(`__press(${TR.x}, ${TR.z})`);
  ok(C.f > 0.3 && C.d < C.f * 0.5 && C.live, `1 a trench pressed at the landing: ${f2(C.d)} m of ${f2(C.f)} m of snow`);
  const l0 = (await J("__tab()")).let;
  await go(LZ.sx + 2000, Z0);
  const t = await J("__tab()"), away = await J(`({ live: !!chunkOf(${C.ix >> 5}, ${C.iz >> 5}) })`);
  const dist = Math.hypot(TR.x - t.x, TR.z - t.z);
  ok(dist > 1700 && dist < 2900 && away.live && t.let === l0, `1 the rider ${f2(dist / 1000)} km out: the trench's chunk is live, nothing let go (${t.let - l0}), ${t.n} chunks`);
  await go(LZ.sx, LZ.sz);
  const c1 = await J(`__cell(${C.ix}, ${C.iz})`), t1 = await J("__tab()");
  ok(c1.live && c1.d < C.f * 0.6 && c1.d >= C.d - 0.001 && t1.let === l0, `1 back at the landing the trench is still there: ${f2(c1.d)} m (it was ${f2(C.d)}; the snowfall fills it at its own rate), nothing let go`);
  ok(errors.length === 0, "1 no page error" + errs());
}

// 2: 9 km out and back
if (sec(2)) {
  errors.length = 0;
  const l0 = (await J("__tab()")).let;
  await go(LZ.sx + 9000, Z0);
  const t = await J("__tab()"), away = await J(`({ live: !!chunkOf(${C.ix >> 5}, ${C.iz >> 5}) })`);
  const dist = Math.hypot(TR.x - t.x, TR.z - t.z);
  ok(dist > 8500 && !away.live && t.let > l0 && t.out === 0, `2 the rider ${f1(dist / 1000)} km out (WO ${t.wo}): the trench's chunk was let go (${t.let - l0} chunks let go, none left beyond the line, the furthest ${f2(t.far / 1000)} km)`);
  if (STILLS) { await sleep(300); await shot("s2_9km_out"); }
  await go(LZ.sx, LZ.sz);
  const c1 = await J(`__cell(${C.ix}, ${C.iz})`);
  ok(c1.inw && Math.abs(c1.d - c1.rest) < 1e-6 && c1.d > C.d + 0.15, `2 back at the landing the trench is gone: ${f3(c1.d)} m, fresh snow (rest ${f3(c1.rest)}); it was ${f2(C.d)}`);
  { const tv = README.split("\n").find(l => l.startsWith("- **Travel**")) || ""; ok(/let go/.test(tv) && /3 km/.test(tv) && /trench/.test(tv), "2 and the README's Travel bullet says so"); }
  ok(errors.length === 0, "2 no page error" + errs());
  if (STILLS) { await sleep(300); await shot("s2_back_at_the_landing_trench_gone"); }
}

// 3: on foot it is the walker's distance
if (sec(3)) {
  errors.length = 0;
  await go(LZ.sx, LZ.sz);
  const c = await J(`__press(${TR.x} + 9, ${TR.z} + 9)`), P0 = await J("({ x: P.x, z: P.z })");
  const l0 = (await J("__tab()")).let;
  await go(LZ.sx + 7000, Z0, true);
  const t = await J("__tab()"), a = await J(`({ live: !!chunkOf(${c.ix >> 5}, ${c.iz >> 5}), sled: Math.hypot(P.x - ${TR.x}, P.z - ${TR.z}), left: LEFT.on })`);
  ok(t.foot && a.left && a.sled < 200 && !a.live && t.let > l0 && t.out === 0, `3 the walker 7 km east, the sled left ${f1(a.sled)} m from the trench: the trench is let go all the same (it is the walker's distance), ${t.let - l0} chunks`);
  await go(P0.x + 2.4, P0.z + 1.4, true, 1500, true);
  await ev("mount(); true");
  let on = false; for (let k = 0; k < 120 && !on; k++) { await sleep(250); on = await J("!FOOT.on && !MNT.on"); }
  const c1 = await J(`__cell(${c.ix}, ${c.iz})`);
  ok(on && Math.abs(c1.d - c1.rest) < 1e-6, `3 back on the sled; the trench there is fresh snow (${f3(c1.d)} m)`);
  ok(errors.length === 0, "3 no page error" + errs());
}

// 4: the count
if (sec(4)) {
  errors.length = 0;
  const STOPS = [1500, 3000, 4500, 6000, 7500, 9000];
  // out: a 400 m line of pressed snow at every stop; then back to the landing
  const trip = async name => {
    let made = 0, peak = 0;
    for (const s of STOPS) {
      await go(LZ.sx + s, Z0, false, 300);
      made += await J("(() => { const w = __who(); return __line(w.x, w.z + 20, 400); })()");
      await sleep(1200);
      peak = Math.max(peak, (await J("__tab()")).n);
    }
    const out = await J("__tab()");
    await go(LZ.sx, LZ.sz);
    const back = await J("__tab()");
    console.log(`     ${name}: ${made} chunks pressed on the way; at 9 km ${out.n} live (${out.out} beyond the line, the furthest ${f2(out.far / 1000)} km); back at the landing ${back.n} (${back.out} beyond, furthest ${f2(back.far / 1000)} km); textures ${back.tex}, geometries ${back.geo}, plow maps ${back.yc}`);
    return { made, peak, out, back };
  };
  await go(LZ.sx, LZ.sz);
  const b0 = await J("__tab()");
  await ev("LETGO.on = false; true");
  const off = await trip("nothing let go (the switch off)");
  ok(off.made > 200 && off.back.n >= off.made && off.back.out > 120, `4 with nothing let go the 9 km of pressed snow is all still held on the return: ${off.back.n} chunks, ${off.back.out} of them beyond 3 km (${f1(off.back.n * 12 / 1024)} MB and growing with every km)`);
  await ev("LETGO.on = true; true");
  await sleep(2500);
  const s1 = await J("__tab()");
  ok(s1.out === 0 && s1.far <= LZ.r && s1.n < off.back.n - 120, `4 let go: within 2.5 s ${off.back.n} -> ${s1.n} chunks, none beyond the line (the furthest ${f2(s1.far / 1000)} km)`);
  const t1 = await trip("round trip 1");
  const t2 = await trip("round trip 2");
  const pc = (a, b) => Math.abs(a - b) / Math.max(1, b) * 100;
  ok(t1.out.out === 0 && t1.back.out === 0 && t2.out.out === 0 && t2.back.out === 0, "4 at 9 km and back at the landing, on both trips, no chunk is beyond the line once refill has been round");
  ok(t1.peak < off.back.n * 0.75 && t2.peak < off.back.n * 0.75, `4 the most ever held on a trip: ${t1.peak} and ${t2.peak} (with nothing let go: ${off.back.n})`);
  ok(pc(t2.out.n, t1.out.n) <= 5 && Math.abs(t2.back.n - t1.back.n) <= Math.max(2, t1.back.n * 0.05), `4 the chunk count on the second trip is within 5% of the first: at 9 km ${t1.out.n} -> ${t2.out.n} (${f1(pc(t2.out.n, t1.out.n))}%), back at the landing ${t1.back.n} -> ${t2.back.n} (so few that it is judged to 2 chunks); at the landing before any of it: ${b0.n}`);
  { // the plow maps asked for along the way: emptied at a window move once past LETGO.yc, and made again the same
    const y0 = await J(`(() => { let best = null; for (const Y of YARDS) { const v = yardAt(Y.x, Y.z); if (v > 0.5 && inWorld(Y.x, Y.z, 50)) { best = { x: Y.x, z: Y.z, v }; break; } } return { yards: YARDS.length, best, yc: yardCache.size, lim: LETGO.yc }; })()`);
    await ev("LETGO.yc = 1000; true");
    await go(LZ.sx + 4500, Z0, false, 600);
    const y1 = await J("({ yc: yardCache.size, wo: [WO.x, WO.z] })");
    await ev(`LETGO.yc = ${y0.lim}; true`);
    await go(LZ.sx, LZ.sz);
    const y2 = y0.best ? await J(`yardAt(${y0.best.x}, ${y0.best.z})`) : null;
    ok(y0.lim === 40000 && y0.yc > 5000 && y1.yc < y0.yc && (!y0.best || y2 === y0.best.v), `4 the plow maps kept along the way (${y0.yc} after these trips; emptied at a window move past ${y0.lim}): with the line at 1000, ${y1.yc} after a move, and ${y0.best ? `a plowed spot reads the same when asked again (${f2(y0.best.v)} -> ${f2(y2)})` : `no plowed ground in this land to read again (${y0.yards} yards)`}`);
  }
  ok(pc(t2.back.tex, t1.back.tex) <= 5 && pc(t2.back.tex, b0.tex) <= 5, `4 the texture count too: ${b0.tex} before, ${t1.back.tex} -> ${t2.back.tex}`);
  console.log(`     (geometries ${b0.geo} before, ${t1.back.geo} -> ${t2.back.geo}: printed, not judged: the count is everything drawn so far)`);
  ok(errors.length === 0, "4 no page error" + errs());
}

// 5: the records
if (sec(5)) {
  errors.length = 0;
  await go(LZ.sx + 5000, Z0);
  const b = await J(`(() => { const s = TLXV.state(), d = TLXV.VEHICLES.find(v => v.id === 'pickup'), q = __dry(P.x + 30, P.z + 20);
    s.owned.push({ uid: 'v' + (++s.seq), id: 'pickup', x: q[0], z: q[1], yaw: 0.4, fuel: d.fuel, cond: 100, load: [] });
    s.owned.push({ uid: 'v' + (++s.seq), id: 'pickup', x: ${LZ.ext} + 500, z: ${Z0}, yaw: 0, fuel: d.fuel, cond: 100, load: [] });
    const o = s.owned; return { a: { uid: o[o.length - 2].uid, x: o[o.length - 2].x, z: o[o.length - 2].z }, b: { uid: o[o.length - 1].uid, x: o[o.length - 1].x, z: o[o.length - 1].z }, n: o.length }; })()`);
  await go(LZ.sx, LZ.sz);
  await ev("save(); true");
  const sv = JSON.parse(await stored());
  await ev("SLOT.lock = true; true");
  await reload(sv); await sleep(2500); await ev(KIT);
  await ev("WX.at = () => 0; GS.storm = 0; GS.warmth = 100; true");
  const r = await J(`(() => { const o = TLXV.state().owned, a = o.find(r => r.uid === ${JSON.stringify(b.a.uid)}), c = o.find(r => r.uid === ${JSON.stringify(b.b.uid)}); return { rg: RG.id, wo: [WO.x, WO.z], n: o.length, a: a ? { x: a.x, z: a.z, yaw: a.yaw } : null, b: c ? { x: c.x, z: c.z } : null }; })()`);
  ok(r.rg === "proving" && r.wo[0] === -2048 && r.n === b.n, `5 reloaded in the proving ground on the landing's chunk (WO ${r.wo}), ${r.n} records`);
  ok(r.a && r.a.x === b.a.x && r.a.z === b.a.z && r.a.yaw === 0.4 && Math.abs(r.a.x - r.wo[0]) > 4096, `5 the pickup saved 5 km out (x ${f1(b.a.x)}, outside the booted window, inside the land) kept its place to the bit (it was stood by the landing as "off the map" before)` + (r.a ? "" : " (record gone)"));
  ok(r.b && Math.abs(r.b.x) < LZ.ext && Math.abs(r.b.x - r.wo[0]) < 4096 && Math.abs(r.b.z - r.wo[1]) < 4096, `5 the one saved past the land's extent (x ${f1(b.b.x)}) is stood on the land, under the window (x ${r.b ? f1(r.b.x) : "-"}, z ${r.b ? f1(r.b.z) : "-"})`);
  // the walker goes to the far one
  await go(b.a.x + 2.4, b.a.z + 0.6, true, 2500, true);
  const e = await J(`(() => { const R = TLXV.runtimeOf(${JSON.stringify(b.a.uid)}), o = TLXV.state().owned.find(r => r.uid === ${JSON.stringify(b.a.uid)}); return { vis: !!(R && R.grp && R.grp.visible), y: R && R.grp ? R.grp.position.y : null, s: surf(o.x, o.z), x: o.x, z: o.z, d: Math.hypot(o.x - FOOT.x, o.z - FOOT.z), wo: [WO.x, WO.z] }; })()`);
  ok(e.vis && Math.hypot(e.x - b.a.x, e.z - b.a.z) < 0.8 && e.y !== null && Math.abs(e.y - e.s) < 0.9, `5 the walker put beside it (WO ${e.wo}): a truck, drawn, ${f2(Math.hypot(e.x - b.a.x, e.z - b.a.z))} m from where it was saved, ${e.y === null ? "-" : f2(e.y - e.s)} m from the snow's top`);
  if (STILLS) { await sleep(300); await shot("s5_the_pickup_5km_out_after_a_reload"); }
  ok(errors.length === 0, "5 no page error" + errs());
}

await sleep(400);
ok(errors.length === 0, "the whole run: no page error" + errs());
await done(fails ? 1 : 0);
