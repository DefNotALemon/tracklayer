// Expansion 16.3b3b: the machine left behind keeps its place. In a streamed land the window follows the rider; on
// foot the machine in hand (the sled, or the truck nearest the walker) stays parked, and a walker who goes far
// enough takes the window off it. It used to be clamped into the window by the ride's own bounds (a sled left at the
// landing by a walker put 7 km east stood 2.9 km from its place). Now it is a parked record at its own place: not
// stepped, not drawn, still pointed to, and the machine again when the window covers it.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_left.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0 and the boot always run).
//  0 at home: the fingerprint; a walker 4 km from the sled, and a sled on the Nordkinn's very edge: never "left"
//  1 the walker put 7 km east: the sled stays where it stood (0.0 m, the same height and heading), is not drawn,
//    the on-foot line, the yellow column and the Map's pin still give its true place; getting on says how far it is
//  2 the walker put back beside it: it is there, on the snow, drawn, and can be got on
//  3 left by the window's own staged moves (the walker put twice, each time inside the jump's line): the same
//  4 a truck left 5 km behind: a record (its place kept, not drawn, the sled's record hidden too) and a truck again
//  5 a sled ridden to the land's own edge and got off there is not "left"
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, sec = n => !ONLY || ONLY.test(String(n));
const FPW = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 3966 };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  // a place on dry land near (x, z): not sea, not a lake, a gentle slope, clear of things (read where the window is)
  window.__dry = (x, z) => { for (let r = 0; r < 600; r += 30) for (let a = 0; a < 6.28; a += 0.7) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!isSea(X, Z) && !isWater(X, Z) && slopeAt(X, Z, 8) < 0.1 && !obNear(X, Z, 30)) return [X, Z]; } return [x, z]; };
  // the walker put down at (x, z), the way a caller of the game does it
  window.__walk = (x, z) => { crashCancel(); const p = __P(); FOOT.on = true; FOOT.x = x; FOOT.z = z; FOOT.y = surf(x, z); FOOT.sp = 0; return p; };   /* returns the machine's pose at that moment (no frame runs between) */
  window.__P = () => ({ x: P.x, z: P.z, y: P.y, yaw: P.yaw, pitch: P.pitch, roll: P.roll });
  window.__st = () => ({ p: __P(), left: LEFT.on, n: LEFT.n, vis: sledRoot.visible, gone: sledGone(), wo: [WO.x, WO.z], job: !!WIN.job, moves: WIN.n, staged: WIN.staged, jumps: WIN.jumps, foot: FOOT.on, cur: TLXV.state().cur, dy: P.y - surf(P.x, P.z), gnd: !!P.gnd, d: Math.hypot(P.x - FOOT.x, P.z - FOOT.z) });
  window.__said = () => [...document.querySelectorAll("#toasts > *")].map(e => e.textContent).concat(TOASTQ.map(t => t.msg));
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, stream: RG.stream, wo: [WO.x, WO.z], n: LEFT.n, left: LEFT.on }))()`;
// the sled set down at (x, z) with the rider on it
const put = (x, z) => ev(`(() => { crashCancel(); if (TLXV.state().cur != null) TLXV.swapTo(null); FOOT.on = false; P.x = ${x}; P.z = ${z}; P.vx = P.vz = P.vy = 0; P.yr = 0; P.y = surf(P.x, P.z) + 0.3; recenter(P.x, P.z, false); return true; })()`);
// wait until the window stands at (wx, 0) with no move under way
async function at(wx, max = 600) { for (let t = 0; t < max; t++) { await sleep(200); const q = await J("({ job: !!WIN.job, wo: [WO.x, WO.z] })"); if (!q.job && q.wo[0] === wx) return true; } return false; }
const same = (a, b) => a.x === b.x && a.z === b.z && a.y === b.y && a.yaw === b.yaw;
const moved = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h0 = await J(FP);
  ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
  await ev("(() => { crashCancel(); FOOT.on = false; P.x = SPAWN.x; P.z = SPAWN.z; P.vx = P.vz = P.vy = 0; P.y = surf(P.x, P.z) + 0.2; return true; })()");
  await sleep(800);
  const a = await J("__P()");
  await ev("(() => { const q = __dry(SPAWN.x + 3000, SPAWN.z + 2500); return __walk(q[0], q[1]); })()");
  await sleep(1500);
  const s1 = await J("__st()");
  ok(!s1.left && s1.n === 0 && s1.vis && !s1.gone && moved(a, s1.p) < 0.3 && s1.d > 2500, `0 at home a walker ${f1(s1.d / 1000)} km from the sled: the sled is never "left" (drawn, stepped as ever, ${f2(moved(a, s1.p))} m from its spot)`);
  await ev("(() => { crashCancel(); FOOT.on = false; P.x = 4090; P.z = 0; P.vx = P.vz = P.vy = 0; P.y = Math.max(surf(P.x, P.z), 0) + 0.2; return true; })()");
  await sleep(500);
  await ev("__walk(P.x - 3, P.z + 2)");
  await sleep(900);
  const s2 = await J("__st()");
  ok(!s2.left && s2.n === 0 && s2.vis && s2.wo[0] === 0 && s2.wo[1] === 0, `0 a sled on the Nordkinn's very edge (x ${f1(s2.p.x)}) with the rider beside it on foot: not "left", drawn, the window never moved`);
  await ev("crashCancel(); FOOT.on = false; P.x = SPAWN.x; P.z = SPAWN.z; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); true");
  await sleep(600);
  const h1 = await J(FP);
  ok(h1.hg === FPW.hg && h1.hf === FPW.hf && h1.hbio === FPW.hbio && h1.n === 0, "0 and nothing changed (the fingerprint again)");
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
ok(p0.rg === "proving" && p0.stream && p0.wo[0] === -2048 && p0.wo[1] === 0 && !p0.left && p0.n === 0 && errors.length === 0, `the proving ground boots on the landing's chunk, WO (${p0.wo}), nothing left behind, no page error` + errs());
const LZ = await J("({ x: RG.landing.x, z: RG.landing.z, sx: SPAWN.x, sz: SPAWN.z })");
const EX = LZ.x + 7000, Z0 = Math.round(LZ.z + 300);
const keep = () => ev("GS.warmth = 100; GS.hp !== undefined && (GS.hp = 100); true");

// 1: the walker put 7 km east
let A1 = null;
if (sec(1) || sec(2)) {
  errors.length = 0;
  await put(LZ.sx, LZ.sz); await at(-2048); await sleep(1500);
  await sleep(600);
  A1 = await J(`__walk(${EX + 40}, ${Z0 + 30})`);
  const got = await at(4096);
  await sleep(600);
  const s = await J("__st()");
  ok(got && s.jumps === 1 && s.foot, `1 the walker put down 7 km east of the landing: the window came (WO ${s.wo}), the sled ${f1(s.d / 1000)} km behind`);
  ok(same(A1, s.p), `1 the sled left at the landing stands where it stood: ${f2(moved(A1, s.p))} m moved (x ${f1(A1.x)} -> ${f1(s.p.x)}), height ${f2(A1.y)} -> ${f2(s.p.y)}, heading the same, all to the bit (it was dragged 2.9 km to the window's edge before)` + (same(A1, s.p) ? "" : ` ${JSON.stringify(A1)} -> ${JSON.stringify(s.p)}`));
  console.log(`     (its drawn tilt is not held: updVisuals goes on easing it to the ground read out there, roll ${f2(A1.roll)} -> ${f2(s.p.roll)}; it is not drawn, and is set level on the return)`);
  ok(s.left && s.n === 1 && !s.vis && s.gone, "1 it is a parked record: left, not drawn");
  await sleep(2500);
  const t = await J("__st()");
  ok(same(A1, t.p) && t.left && t.n === 1, `1 and 2.5 s later the same (${f2(moved(A1, t.p))} m), not stepped`);
  const w = await J("({ where: sledWhere(), hint: document.getElementById('wnHint') ? document.getElementById('wnHint').textContent : '', pins: tabVehPts().filter(p => p.kind === 'sled'), pin: V.sledPin ? { v: V.sledPin.visible, x: V.sledPin.position.x, z: V.sledPin.position.z } : null })");
  ok(/7\.\d km/.test(w.where) && w.hint.includes(w.where.slice(0, 11)), `1 the on-foot line still says where it is ("${w.where}"; the line: "${w.hint.slice(0, 90)}")`);
  ok(w.pins.length === 1 && w.pins[0].x === A1.x && w.pins[0].z === A1.z, `1 the Map's sled pin is at its true place (${w.pins.length} pin, x ${w.pins[0] ? f1(w.pins[0].x) : "-"})`);
  ok(w.pin && w.pin.v && w.pin.x === A1.x && w.pin.z === A1.z, "1 the yellow column stands over its true place");
  const m = await J("(() => { mount(); return { said: __said(), mnt: MNT.on, foot: FOOT.on }; })()");
  ok(!m.mnt && m.foot && m.said.some(x => /where you left it/.test(x) && /km/.test(x)), `1 getting on from there says so: "${(m.said.find(x => /where you left it/.test(x)) || m.said.join(" | ")).slice(0, 110)}"`);
  ok(errors.length === 0, "1 no page error" + errs());
  if (STILLS) { await sleep(300); await shot("s1_walker_7km_east_sled_left_at_the_landing"); }
}

// 2: the walker back beside it
if (sec(2)) {
  errors.length = 0;
  await ev(`__walk(${A1.x} + 2.4, ${A1.z} + 1.4)`);
  const got = await at(-2048);
  await sleep(1800);
  const s = await J("__st()");
  ok(got && !s.left && s.vis && !s.gone, `2 the walker put back beside it: the window is home (WO ${s.wo}), the sled is a sled again and drawn`);
  ok(moved(A1, s.p) < 0.6 && Math.abs(s.dy) < 0.45 && s.gnd, `2 it is where it was left (${f2(moved(A1, s.p))} m) and on the snow (${f2(s.dy)} m from its top, on the ground)`);
  await ev("mount(); true");
  let on = false; for (let t = 0; t < 120 && !on; t++) { await sleep(250); on = await J("!FOOT.on && !MNT.on"); }
  ok(on, `2 and it can be got on (riding: ${on})`);
  ok(errors.length === 0, "2 no page error" + errs());
  if (STILLS) { await sleep(300); await shot("s2_back_at_the_sled"); }
}

// 3: left by staged moves
if (sec(3)) {
  errors.length = 0;
  await put(LZ.sx, LZ.sz); await at(-2048); await sleep(1500);
  const a = await J("__P()"), b0 = await J("__st()");
  await ev(`(() => { const q = __dry(852, ${Z0}); return __walk(q[0], q[1]); })()`);
  const g1 = await at(0, 900); await sleep(800); await keep();
  const s1 = await J("__st()");
  ok(g1 && s1.staged === b0.staged + 1 && s1.jumps === b0.jumps && !s1.left && s1.vis && moved(a, s1.p) < 0.3, `3 the walker 3.7 km east, one staged move (WO ${s1.wo}): the sled is still under the window, drawn, ${f2(moved(a, s1.p))} m from its spot`);
  const a2 = s1.p;
  await ev(`(() => { const q = __dry(1800, ${Z0}); return __walk(q[0], q[1]); })()`);
  const g2 = await at(2048, 900); await sleep(800); await keep();
  const s2 = await J("__st()");
  ok(g2 && s2.staged === b0.staged + 2 && s2.jumps === b0.jumps, `3 the walker 4.7 km east, a second staged move (WO ${s2.wo}), no jump`);
  ok(s2.left && !s2.vis && moved(a2, s2.p) < 0.02 && Math.abs(s2.p.y - a2.y) < 0.02, `3 the window left the sled behind: a record at its place (${f2(moved(a2, s2.p))} m moved, height ${f2(a2.y)} -> ${f2(s2.p.y)}), not drawn`);
  await ev(`__walk(${a.x} + 2.4, ${a.z} + 1.4)`);
  const g3 = await at(-2048); await sleep(1800);
  const s3 = await J("__st()");
  ok(g3 && !s3.left && s3.vis && moved(a, s3.p) < 0.6 && Math.abs(s3.dy) < 0.45 && s3.gnd, `3 back beside it: a sled again, ${f2(moved(a, s3.p))} m from where it was parked, ${f2(s3.dy)} m from the snow's top`);
  ok(errors.length === 0, "3 no page error" + errs());
}

// 4: a truck
if (sec(4)) {
  errors.length = 0;
  await put(LZ.sx, LZ.sz); await at(-2048); await sleep(1200);
  const b = await J("(() => { const s = TLXV.state(), d = TLXV.VEHICLES.find(v => v.id === 'pickup'), n0 = s.owned.length, q = __dry(P.x + 14, P.z + 10); s.owned.push({ uid: 'v' + (++s.seq), id: 'pickup', x: q[0], z: q[1], yaw: 0.4, fuel: d.fuel, cond: 100, load: [] }); const o = s.owned, r = o[o.length - 1]; return { n0, n: o.length, r: r ? { uid: r.uid, x: r.x, z: r.z } : null }; })()");   /* the proving ground has no forecourt to buy on: the record the garage would write, on dry ground by the sled */
  if (!b.r || b.n !== b.n0 + 1) ok(false, `4 a pickup's record could be put in the proving ground (${JSON.stringify(b)})`);
  else {
    // on foot beside the truck: it becomes the machine in hand
    await ev(`(() => { FOOT.on = true; FOOT.x = ${b.r.x} + 2.2; FOOT.z = ${b.r.z} + 0.5; FOOT.y = surf(FOOT.x, FOOT.z); return true; })()`);
    let cur = false; for (let t = 0; t < 40 && !cur; t++) { await sleep(200); cur = await J(`TLXV.state().cur === ${JSON.stringify(b.r.uid)}`); }
    await sleep(1500);
    const s0 = await J("__st()");
    const sl0 = await J("VEH.sled ? { x: VEH.sled.x, z: VEH.sled.z } : null");
    const a = await J(`(() => { const q = __dry(${LZ.x} + 5000, ${Z0}); return __walk(q[0], q[1]); })()`);
    ok(cur && !s0.left && Math.hypot(a.x - b.r.x, a.z - b.r.z) < 1.5 && !!sl0, `4 on foot beside the pickup it is the machine in hand (${f2(Math.hypot(a.x - b.r.x, a.z - b.r.z))} m from where it was delivered), the sled a parked record`);
    const got = await at(2048); await sleep(900);
    const s = await J(`Object.assign(__st(), { grp: TLXV.runtimeOf(${JSON.stringify(b.r.uid)}).grp.visible, sl: VEH.sled ? { x: VEH.sled.x, z: VEH.sled.z } : null, where: sledWhere() })`);
    ok(got && s.cur === b.r.uid && s.left, `4 the walker put 5 km east (WO ${s.wo}): the pickup is still the machine in hand, and left`);
    ok(moved(a, s.p) === 0 && s.p.y === a.y && s.p.yaw === a.yaw, `4 a record at its own place: ${f2(moved(a, s.p))} m moved, height and heading the same`);
    ok(!s.grp && !s.vis && s.gone && s.sl && s.sl.x === sl0.x && s.sl.z === sl0.z, "4 not drawn, and the sled's record (outside the window too) is not drawn and has not moved");
    ok(/Pickup|Truck/i.test(s.where) && /km/.test(s.where), `4 the on-foot line points to it ("${s.where}")`);
    const m = await J("(() => { mount(); return { said: __said(), mnt: MNT.on }; })()");
    ok(!m.mnt && m.said.some(x => /where you left it/.test(x)), `4 getting in from there says so: "${(m.said.find(x => /where you left it/.test(x)) || m.said.join(" | ")).slice(0, 110)}"`);
    // back to its door
    await ev(`__walk(${a.x} + ${Math.cos(a.yaw) * 2.2}, ${a.z} - ${Math.sin(a.yaw) * 2.2})`);
    const g2 = await at(-2048); await sleep(2000);
    const e = await J(`Object.assign(__st(), { grp: TLXV.runtimeOf(${JSON.stringify(b.r.uid)}).grp.visible })`);
    ok(g2 && !e.left && e.grp && e.vis && !e.gone, `4 back beside it (WO ${e.wo}): drawn again, and the sled too`);
    ok(e.cur === b.r.uid && moved(a, e.p) < 0.8 && Math.abs(e.dy) < 0.8 && Number.isFinite(e.p.y), `4 a truck again where it was left (${f2(moved(a, e.p))} m, ${f2(e.dy)} m from the snow's top)`);
    await ev("mount(); true");
    let on = false; for (let t = 0; t < 160 && !on; t++) { await sleep(250); on = await J("!FOOT.on && !MNT.on && !!VEH.cur"); }
    ok(on, `4 and it can be got into (in the cab: ${on})`);
    if (STILLS) { await sleep(300); await shot("s4_back_in_the_pickup"); }
  }
  ok(errors.length === 0, "4 no page error" + errs());
}

// 5: the land's own edge
if (sec(5)) {
  errors.length = 0;
  const E = await J("({ ext: RG.extent, L: windowLim() })");
  await put(E.ext - 10, Z0); await at(E.L); await sleep(1500);
  const q = await J("({ x: P.x, sea: isSea(P.x, P.z), help: HELP.on, n: LEFT.n })");
  if (q.help) console.log(`     5 NOT JUDGED: the land's east edge at z ${Z0} is water (the rider is in it)`);
  else {
    await ev("__walk(P.x - 3, P.z + 2)");
    await sleep(1500);
    const s = await J("__st()");
    ok(!s.left && s.n === q.n && s.vis && s.wo[0] === E.L, `5 a sled ridden to the land's own edge (x ${f1(s.p.x)} of ${E.ext}, the ride's bound) and got off there: not "left", drawn${q.sea ? " (on the sea's edge)" : ""}`);
  }
  ok(errors.length === 0, "5 no page error" + errs());
}

await sleep(400);
ok(errors.length === 0, "the whole run: no page error" + errs());
await done(fails ? 1 : 0);
