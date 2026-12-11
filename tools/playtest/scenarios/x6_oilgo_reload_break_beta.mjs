// 6.3b2d break: reload the page while the oil driver is mid-turn at Finnkirka; does the trip resume sanely?
import { boot, ev, sleep, shot, done, park } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const STILLS = !process.env.NOSTILLS;
const pass = (hours, st = 0.25) => ev(`(() => { for (let t = 0; t < ${hours} - 1e-9; t += ${st}) { GS.hour += ${st}; TLX.state("staff").crew.forEach(q => q.hap = 70); TLX.lights.step(); } return true; })()`);
const warm = () => ev(`window.__warm = window.__warm || setInterval(() => { GS.warmth = 100; if (TLX.state("staff")) TLX.state("staff").crew.forEach(q => q.hap = 70); }, 300); true`);
const calm = () => ev(`WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; true`);
const D = () => J(`TLX.lights.drv()`);
const stand = (x, z, yaw = 0) => ev(`(() => { if (INT.on) intGoOut(); crashCancel(); FOOT.on = true; FOOT.x = ${x}; FOOT.z = ${z}; FOOT.yaw = ${yaw}; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.vx = FOOT.vz = 0; FOOT.sp = 0; recenter(FOOT.x, FOOT.z, true); return true; })()`);
const cam = (expr) => ev(`(() => { if (!window.__camHk) { window.__camHk = 1; const _r = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.__cam) window.__cam(c); _r(s, c); }; } window.__cam = ${expr}; return true; })()`);
// a camera standing still, high, looking at the sled
const fixCam = (x, z, up) => cam(`c => { const d = TLX.lights.sled(), g = d.g; if (!g) return; c.position.set(${x}, surf(${x}, ${z}) + ${up}, ${z}); c.lookAt(g.position.x, g.position.y + 0.6, g.position.z); }`);
const rec = on => ev(`(() => { window.__fr = ${on ? "[]" : "null"}; if (!window.__frH) { window.__frH = 1;
  const f = () => { const s = TLX.lights.sled(), q = TLX.state("lights").drv; if (s.g && s.g.visible && window.__fr && q && typeof q === "object") { const G = s.go;
    window.__fr.push({ t: gameClock, st: q.st, m: s.mode, x: s.g.position.x, z: s.g.position.z, yaw: s.g.rotation.y, sx: s.sg.position.x, sz: s.sg.position.z, al: s.al, go: G ? [G.w, G.v, G.T && G.w < G.LT ? 1 : 0] : null, v: s.v, mv: s.moving ? 1 : 0, rider: s.rider.visible ? 1 : 0, fig: s.fig.visible ? 1 : 0, obs: s.obs ? 1 : 0, held: q.held ? 1 : 0 }); }
    requestAnimationFrame(f); }; requestAnimationFrame(f); } return true; })()`);
const frames = async () => { const a = await J(`window.__fr || []`); await ev(`window.__fr = null; true`); return a; };
const seqOf = (fr, k = "m") => { const s = []; for (const f of fr) if (s[s.length - 1] !== f[k]) s.push(f[k]); return s; };
const wrap = v => Math.atan2(Math.sin(v), Math.cos(v));
// what a drive must be, from its frames: pace over half-second windows, the hardest it gathered pace, the largest step
// in a frame beyond what its pace explains, turning done while standing, sledge to sled
function drive(fr) {
  const o = { n: fr.length, jump: 0, spin: 0, turned: 0, hitch: [9, 0], sjump: 0, vMax: 0, acc: 0, w: [] };
  let wt = fr.length ? fr[0].t : 0, wd = 0, vPrev = null;
  for (let i = 1; i < fr.length; i++) {
    const a = fr[i - 1], b = fr[i], dt = b.t - a.t, dd = Math.hypot(b.x - a.x, b.z - a.z), dy = Math.abs(wrap(b.yaw - a.yaw));
    const hd = Math.hypot(b.x - b.sx, b.z - b.sz); o.hitch[0] = Math.min(o.hitch[0], hd); o.hitch[1] = Math.max(o.hitch[1], hd);
    o.sjump = Math.max(o.sjump, Math.hypot(b.sx - a.sx, b.sz - a.sz) - 26 * Math.max(dt, 0.004));
    o.turned += dy; if (dt > 0.004 && dd / dt < 0.3) o.spin += dy;
    o.jump = Math.max(o.jump, dd - 24 * Math.max(dt, 0.004));                 // (24 m/s: over anything it may do)
    wd += dd;
    if (b.t - wt >= 0.5) { const v = wd / (b.t - wt); o.w.push([+b.t.toFixed(2), +v.toFixed(2)]); o.vMax = Math.max(o.vMax, v); if (vPrev !== null) o.acc = Math.max(o.acc, (v - vPrev[1]) / (b.t - vPrev[0])); vPrev = [b.t - (b.t - wt) / 2, v]; wt = b.t; wd = 0; }
  }
  return o;
}
const pace = F => { let d = 0; for (let i = 1; i < F.length; i++) d += Math.hypot(F[i].x - F[i - 1].x, F[i].z - F[i - 1].z); return F.length > 1 ? d / Math.max(0.01, F[F.length - 1].t - F[0].t) : 0; };
const fx = (o) => JSON.stringify({ n: o.n, jump: +o.jump.toFixed(2), spin: +o.spin.toFixed(3), turned: +o.turned.toFixed(2), hitch: o.hitch.map(v => +v.toFixed(2)), sjump: +o.sjump.toFixed(2), vMax: +o.vMax.toFixed(1), acc: +o.acc.toFixed(2) });
// watch until `until(mode, st, go)` says so
async function watch(until, max = 900, still) {
  let i = 0, n = 0;
  for (; i < max; i++) {
    const [m, st, go] = await J(`[TLX.lights.sled().mode, TLX.state("lights").drv.st, TLX.lights.sled().go ? 1 : 0]`);
    if (until(m, st, go)) break;
    if (STILLS && still && still.on(m, st, go) && n < still.max && i % still.every === 0) await shot(`${still.name}_${String(++n).padStart(2, "0")}`); else await sleep(70);
  }
  return i < max;
}

await boot(); await warm(); await calm(); await ev(`tutSkip(); crashCancel(); true`); await sleep(300);
await ev(`GS.hour = 34; GS.cash = 90000; GS.apps.realestate = 1; TLX.state("staff").apps = []; TLX.state("staff").next = 1e9; true`);
await sleep(1200); await park();
await ev(`TLX.prop.buy("slettnes"); TLX.prop.buy("finnkirka"); TLX.prop.buy("kinnarodden"); TLX.lights.step(); TLX.staff.tick(); true`); await sleep(500);
for (const id of ["slettnes", "finnkirka", "kinnarodden"]) await ev(`(() => { const r = TLX.lights.rec("${id}"); r.oil = TLX.lights.num("${id}", "tank"); r.store = 0; r.q = 0; r.on = true; TLX.state("lights").hT = GS.hour; return true; })()`);
await ev(`(() => { const a = TLX.staff.post({ id: "oil:quay", role: "oildriver" }); Object.assign(a, { name: "Mikkel Utsi", xp: 6, xpReal: 6, wage: 98 }); a.tr = Object.assign(a.tr || {}, { honest: true, temper: 0.2, work: 1 }); TLX.staff.hire(a.id); TLX.lights.drv().so = false; return a.id; })()`);

// ---- B: Finnkirka, watched
await ev(`(() => { TLX.lights.rec("finnkirka").oil = 10; TLX.lights.order("finnkirka"); TLX.lights.order("finnkirka"); return true; })()`);
let h = 0; while (h < 14 && (await D()).st !== "unload") { await pass(0.25); h += 0.25; }
let d = await D();
ok(d.st === "unload" && d.lamp === "finnkirka", "B: unwatched, the driver reached Finnkirka and is stopped there: " + JSON.stringify([d.st, d.lamp, d.n]));
// (with the driver out, the quay's ways out: the parked sled's own circles are not in the way of the look)
const E = await J(`(() => { const L = TLX.lights, R = L.route("finnkirka"), un = L.unPlan("finnkirka"), e = L.posAt(R, R.len), s = -un.T.side, lx = e.tz * s, lz = -e.tx * s; return { x: e.x, z: e.z, len: R.len, ox: e.x + lx * 9 - e.tx * 4, oz: e.z + lz * 9 - e.tz * 4, cx: e.x + lx * 13 - e.tx * 16, cz: e.z + lz * 13 - e.tz * 16, dEnd: un.T.dEnd, LT: un.T.len - un.T.L0 }; })()`);
await ev(`(() => { const q = TLX.lights.drv(), L = TLX.lights, U = L.UN; q.u = (L.unTot(L.unPlan("finnkirka"), q.n) - U.turn - U.on - U.swOn - 1.2) / U.hourS; TLX.state("lights").hT = GS.hour; return true; })()`);
await stand(E.ox, E.oz, Math.atan2(E.x - E.ox, E.z - E.oz));
await rec(false);
const turning = await watch((m) => m === "turn", 900);
await sleep(1500);
const pre = await J(`({ st: TLX.state("lights").drv.st, m: TLX.lights.sled().mode, h: GS.hour, tlen: TLX.state("lights").drv.n })`);
console.log("pre", JSON.stringify(pre));
ok(turning, "reached turn mode");
const plant = await J(`(() => { save(); return JSON.parse(localStorage.getItem("tracklayer.save.v2")); })()`);
await ev(`SLOT.lock = true; true`);
const { reload } = await import("../lib.mjs");
await reload(plant);
await sleep(1500);
await ev(`tutSkip(); WX.at = () => 0; GS.storm = 0; true`);
await sleep(500);
const post = await J(`({ st: TLX.state("lights").drv.st, m: TLX.lights.sled().mode, vis: !!(TLX.lights.sled().g && TLX.lights.sled().g.visible), h: GS.hour, n: TLX.state("lights").drv.n })`);
console.log("post", JSON.stringify(post));
ok(post.st === pre.st || post.st === "back" || post.st === "unload", "driver state sane after reload: " + post.st);
// let the clock run; the driver must finish the trip (st back/home) with no stuck sled
for (let i = 0; i < 40; i++) { await ev(`TLX.state("staff").crew.forEach(q => q.hap = 70); GS.hour += 0.25; TLX.lights.step(); true`); await sleep(120); }
const end = await J(`({ st: TLX.state("lights").drv.st, m: TLX.lights.sled().mode, vis: !!(TLX.lights.sled().g && TLX.lights.sled().g.visible), x: TLX.lights.sled().g ? TLX.lights.sled().g.position.x : null, z: TLX.lights.sled().g ? TLX.lights.sled().g.position.z : null })`);
console.log("end", JSON.stringify(end));
ok(end.st !== "unload", "trip moved on after reload: " + end.st);
await done(fails);
