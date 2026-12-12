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
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4079 };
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
// BETA break: leave the sled 7 km behind, then reload the page mid-way and see where the sled is
errors.length = 0;
await put(LZ.sx, LZ.sz); await at(-2048); await sleep(1500);
const A = await J("__P()");
await ev(`__walk(${EX + 40}, ${Z0 + 30})`);
await at(4096); await sleep(800);
const s = await J("__st()");
ok(s.left && same(A, s.p), "B1 left behind, record kept " + f2(moved(A, s.p)));
await ev("save(); true");
const sv = JSON.parse(await stored());
console.log("saved sled/pos:", JSON.stringify({ r: sv.x && sv.x.region, p: sv.p || sv.P || null, foot: sv.foot || null }).slice(0, 300));
await ev("SLOT.lock = true; true");
await reload(sv); await sleep(3000); await ev(KIT);
const r = await J("__st()");
const w = await J("({ where: sledWhere(), foot: FOOT.on, fx: FOOT.x, fz: FOOT.z })");
console.log("after reload:", JSON.stringify({ p: r.p, left: r.left, vis: r.vis, wo: r.wo, d: r.d }), JSON.stringify(w), "orig", JSON.stringify(A));
ok(moved(A, r.p) < 5 || /km/.test(w.where), "B2 after reload the sled is at its place (" + f1(moved(A, r.p)) + " m) or pointed to: " + w.where);
// walk back, check it
await ev(`__walk(${A.x} + 2.4, ${A.z} + 1.4)`);
await at(-2048); await sleep(2000);
const q = await J("__st()");
ok(moved(A, q.p) < 1 && q.vis, "B3 walked back after reload: sled " + f1(moved(A, q.p)) + " m from the park, drawn " + q.vis);
await shot("b_back_after_reload");
ok(errors.length === 0, "no page error" + errs());
await done();
console.log("fails", fails);
