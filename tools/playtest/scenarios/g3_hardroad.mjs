// g3_hardroad: a bare hard road slows a sled and strikes sparks off metal (Owner note 1 Dec 2026, part 4: "the cement roads
// should slow down a snowmobile and spit some sparks if you have a tread with spikes or metal").
// tracklayer.js P.hard / roadHardStep / roadHardSparks, tlx-roadkit.js TLXRK.hardAt.
//  1. picture = physics: looking down on a winter road, the points TLXRK.hardAt calls bare are the ones the road model draws as
//     bare asphalt (each pixel compared with the same view drawn with the winter switched off: no change = bare, brighter = snow)
//  2. winter rides from rest on a plowed road's lane, keyboard: P.hard, the HUD line, the speed against the same ride with the
//     drag taken out, and beside the road (nothing)
//  3. sparks by what the sled wears: stock (a few), a studded track (off the belt, behind), carbide skis (off the skis, ahead)
//  4. a pad's trigger does the same and the rumble reads bare ground
//  5. summer: the whole carriageway is bare, the HUD says so, studs spark, the drag is not added twice
//  6. in a cab and in the air P.hard is 0
//   tools/playtest/run.sh tools/playtest/scenarios/g3_hardroad.mjs <outdir>     NOSTILLS=1 skips the stills
import { boot, ev, sleep, done, shot, sideCam, camOff, down, up, padSet, padOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const NOSTILLS = !!process.env.NOSTILLS;
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.hour = Math.floor(GS.hour / 24) * 24 + 12; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1); true`);
await sleep(1200);
ok(await ev(`TLXR.ready && TLXRK.ready && typeof TLXRK.hardAt === "function"`), "roads and the road model are ready");
const spots = await J(`(() => {
  const d = depot, G = TOWNG, out = [{ name: "town", x: d.x + G.X[0] + 12, z: d.z + G.Z[1], dx: 1, dz: 0 }]; const seen = new Set();
  for (const rt of TLXR.routes) { if (rt.closed || out.length > 1 || seen.has(rt.id)) continue;
    for (const sg of rt.segs) { if (sg.street || sg.pts.length < 60 || seen.has(rt.id)) continue; const p = sg.pts;
      for (let i = 4; i + 30 < p.length; i += 6) { const a = p[i - 4], b = p[i + 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
        let ok = true, g0 = groundAt(p[i][0], p[i][1]); for (let t = -20; t <= 190; t += 2) { const x = p[i][0] + dx * t, z = p[i][1] + dz * t; if (yardAt(x, z) < 0.85 || Math.hypot(x - d.x, z - d.z) < 400 || Math.abs(groundAt(x, z) - g0) > 0.03 * Math.abs(t) + 0.6) { ok = false; break; } }
        if (!ok) continue; seen.add(rt.id); out.push({ name: "road", id: rt.id, x: p[i][0], z: p[i][1], dx, dz }); break; } } }
  return out; })()`);
console.log("spots", JSON.stringify(spots.map(s => [s.name, s.id, Math.round(s.x), Math.round(s.z)])));
const RD = spots.find(s => s.name === "road"), TN = spots[0];
ok(!!RD, "found a straight, flat plowed road");
if (!RD) await done(1);
const place = async (s, along, lat = 0) => {
  const x = s.x + s.dx * along + s.dz * lat, z = s.z + s.dz * along - s.dx * lat;
  await ev(`(() => { crashCancel(); FOOT.on = false; VEH.cur = null; CRASH.cool = 1; P.x = ${x}; P.z = ${z}; P.y = surf(${x}, ${z}) + 0.1; P.vx = P.vz = P.vy = 0; P.yaw = Math.atan2(${s.dx}, ${s.dz}); P.yr = 0; GS.fuel = GS.cap; recenter(${x}, ${z}, true); window.camOv = null; return true; })()`);
  await sleep(1200); await ev("TLXRK.fillAll(); true"); await sleep(500);
};
await ev(`(() => {
  if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; }
  const v = new THREE.Vector3();
  const grab = () => { renderer.setRenderTarget(null); renderer.render(scene, camera); const gl = renderer.getContext(), W = renderer.domElement.width, H = renderer.domElement.height, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { px, W, H }; };
  window.__hr = { cam(s, a0) { const cx = s.x + s.dx * (a0 - 7), cz = s.z + s.dz * (a0 - 7), tx = s.x + s.dx * (a0 + 9), tz = s.z + s.dz * (a0 + 9); camera.position.set(cx, surf(cx, cz) + 10, cz); camera.lookAt(tx, surf(tx, tz), tz); camera.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); },
    pic(s, a0, half) {
      const co = window.camOv; window.camOv = null; const sv = sledRoot.visible; sledRoot.visible = false; this.cam(s, a0);
      const pts = [];
      for (let a = a0; a <= a0 + 18; a += 0.5) for (let l = -half; l <= half + 1e-6; l += 0.2) { const x = s.x + s.dx * a + s.dz * l, z = s.z + s.dz * a - s.dx * l; v.set(x, surf(x, z) + 0.04, z).project(camera); if (Math.abs(v.x) > 0.96 || Math.abs(v.y) > 0.96) continue; pts.push({ a, l, h: TLXRK.hardAt(x, z), sx: v.x, sy: v.y }); }
      const U = TLXRK.U.uWinter, w0 = U.value, A = grab(); U.value = 0; const B = grab(); U.value = w0; renderer.render(scene, camera);
      const lum = (I, p) => { const X = Math.round((p.sx * 0.5 + 0.5) * (I.W - 1)), Y = Math.round((p.sy * 0.5 + 0.5) * (I.H - 1)); let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = ((Y + dy) * I.W + X + dx) * 4; s += 0.3 * I.px[i] + 0.59 * I.px[i + 1] + 0.11 * I.px[i + 2]; } return s / 9; };
      for (const p of pts) { p.w = lum(A, p); p.b = lum(B, p); p.d = p.w - p.b; }
      sledRoot.visible = sv; window.camOv = co;
      const ds = pts.map(p => p.d).sort((x, y) => x - y), d95 = ds[Math.floor(ds.length * 0.95)], thr = 0.4 * d95;
      let nb = 0, nbOk = 0, ns = 0, nsOk = 0, mid = 0; const rows = {};
      for (const p of pts) { const snow = p.d > thr; if (p.h >= 0.7) { nb++; if (!snow) nbOk++; } else if (p.h <= 0.15) { ns++; if (snow) nsOk++; } else mid++; const k = Math.round(p.l * 10); (rows[k] = rows[k] || [0, 0, 0])[0]++; rows[k][1] += p.h; rows[k][2] += snow ? 0 : 1; }
      return { n: pts.length, d95: +d95.toFixed(1), aspLum: +(pts.reduce((s, p) => s + p.b, 0) / pts.length).toFixed(1), bare: nb, bareOk: nbOk, snow: ns, snowOk: nsOk, mid, across: Object.keys(rows).map(Number).sort((x, y) => x - y).filter((_, i) => i % 2 === 0).map(k => { const r = rows[k]; return [k / 10, +(r[1] / r[0]).toFixed(2), +(r[2] / r[0]).toFixed(2)]; }) };
    } };
  window.__sk = []; { const o = spark; spark = function (a, b, c, d, e, f) { window.__sk.push((a - P.x) * Math.sin(P.yaw) + (c - P.z) * Math.cos(P.yaw)); return o(a, b, c, d, e, f); }; }
  return true; })()`);

// ---------- 1. the picture and the physics agree
const tot = { bare: 0, snow: 0, n: 0 };
for (const [s, a0, half] of process.env.SKIP1 ? [] : [[RD, 12, 2.8], [RD, 60, 2.8], [TN, 10, 2.0]]) {
  await place(s, a0 - 4, 0); await sleep(600);
  const r = await J(`__hr.pic(${JSON.stringify(s)}, ${a0}, ${half})`);
  console.log("picture", s.name, a0, JSON.stringify(r));
  const agree = (r.bareOk + r.snowOk) / Math.max(1, r.bare + r.snow);
  ok(r.n > 300 && r.d95 > 12, `${s.name} +${a0} m: ${r.n} points seen, snow stands ${r.d95} above the asphalt in the picture`);
  ok(agree >= 0.85, `${s.name} +${a0} m: hardAt and the picture agree on ${(agree * 100).toFixed(0)}% of the decided points (bare ${r.bareOk}/${r.bare}, snow ${r.snowOk}/${r.snow}, between ${r.mid})`);
  if (s === RD) { tot.bare += r.bare; tot.snow += r.snow; tot.n += r.n; }
  if (!NOSTILLS && a0 <= 12) { await ev(`window.camOv = () => __hr.cam(${JSON.stringify(s)}, ${a0}); sledRoot.visible = false; true`); await sleep(300); await shot("hard_top_" + s.name); await ev(`window.camOv = null; sledRoot.visible = true; true`); }
}
if (!process.env.SKIP1) ok(tot.bare >= tot.n * 0.06 && tot.snow >= tot.n * 0.1, `a winter road is part bare (${tot.bare}) and part snow (${tot.snow}) of ${tot.n} points`);

// ---------- 2 + 3. winter rides
const parts = async (track, skis) => { await ev(`GS.own.parts.track = ${JSON.stringify(track)}; GS.own.parts.skis = ${JSON.stringify(skis)}; restat(); true`); await sleep(300); };
const P0 = await J(`({ track: GS.own.parts.track, skis: GS.own.parts.skis, sled: GS.own.sled })`); console.log("stock parts", JSON.stringify(P0));
async function run(s, lat, label, { secs = 6, pad = false, a0 = 6 } = {}) {
  await place(s, a0, lat); await ev(`window.__sk.length = 0; window.__hs = []; true`);
  const t0 = await ev("gameClock"); let n = 0, hard = 0, hT = 0, hS = 0, hud = 0, v = 0, mx = 0, scr = 0, bare = 0;
  if (pad) await padSet({ 7: 1 }); else await down("KeyW");
  try { for (;;) { await sleep(200); const o = await J(`({ t: gameClock, v: Math.hypot(P.vx, P.vz), h: P.hard || 0, ht: P.hardT || 0, hs: P.hardS || 0, scr: P.scr || 0, bare: P.bare || 0, b: document.getElementById("bonus").textContent, cr: CRASH.on })`);
    await ev("CRASH.cool = 1; true"); n++; if (n === 60) console.log("slow run", label, JSON.stringify(o), "t0", t0); if (n > 90) break; hard += o.h; hT += o.ht; hS += o.hs; scr += o.scr; bare += o.bare; mx = Math.max(mx, o.h); if (o.b === "Bare asphalt") hud++; v = o.v; if (o.t - t0 >= secs) break; } }
  finally { if (pad) { await padSet({}); await sleep(100); await padOff(); } else await up("KeyW"); }
  const sk = await J(`window.__sk`), hs = await J(`(window.__hs || []).filter(q => q === "bare").length / Math.max(1, (window.__hs || []).length)`);
  const r = { label, mph: +(v * 2.237).toFixed(1), hard: +(hard / n).toFixed(2), hardT: +(hT / n).toFixed(2), hardS: +(hS / n).toFixed(2), max: +mx.toFixed(2), hud: +(hud / n).toFixed(2), scr: +(scr / n).toFixed(2), bare: +(bare / n).toFixed(2), sparks: sk.length, behind: sk.filter(a => a < 0).length, ahead: sk.filter(a => a > 0.4).length, rumbleBare: +hs.toFixed(2) };
  console.log(JSON.stringify(r)); return r;
}
const LAT = 1.55;                                                     // the lane's middle: the track between the wheel tracks, a ski near each
await parts(P0.track, P0.skis);
const w1 = await run(RD, LAT, "winter road, stock");
await ev(`window.__hd = HARD.drag; HARD.drag = [0, 0]; true`);
const w0 = await run(RD, LAT, "winter road, stock, drag taken out");
await ev(`HARD.drag = window.__hd; true`);
const off = await run(RD, 14, "beside the road, studs + carbides", { secs: 4 });
ok(w1.scr === 0 && w1.bare < 0.05, "a November road is neither a scraped stretch nor melted out (scr " + w1.scr + ", bare " + w1.bare + ")");
ok(w1.hard >= 0.12 && w1.hard <= 0.9 && w1.max > 0.4, "riding a winter road's lane the sled is partly on bare asphalt: mean P.hard " + w1.hard + " (track " + w1.hardT + ", skis " + w1.hardS + "), peak " + w1.max);
ok(w1.mph < w0.mph * 0.97 && w1.mph > w0.mph * 0.5, "the bare asphalt slows it: " + w1.mph + " mph after 6 s against " + w0.mph + " with the drag taken out");
ok(w1.hud > 0.1, "the HUD says Bare asphalt on the bare stretches (" + w1.hud + " of the samples)");
ok(off.hard === 0 && off.hud === 0, "beside the road there is none of it (P.hard " + off.hard + ")");
await parts("stud", P0.skis);
const st = await run(RD, LAT, "winter road, studded track");
if (!NOSTILLS) {
  await place(RD, 6, LAT); await down("KeyW"); await sleep(2600); await sideCam(undefined, 3.6, 0.7, 1.9); await sleep(300); await shot("hard_studs_day");
  await up("KeyW"); await camOff(); await ev(`GS.hour += 11; true`); await place(RD, 6, LAT); await down("KeyW"); await sleep(2600); await sideCam(undefined, 3.6, 0.7, 1.9); await sleep(300); await shot("hard_studs_night"); await ev(`GS.hour -= 11; true`); await camOff(); await up("KeyW"); await sleep(600);
}
await parts(P0.track, "carbide");
const cb = await run(RD, LAT, "winter road, carbide skis");
await parts("stud", "carbide");
const offK = await run(RD, 14, "beside the road, studs + carbides", { secs: 4 });
console.log("sparks: stock", w1.sparks, "studs", st.sparks, "(behind " + st.behind + ")", "carbides", cb.sparks, "(ahead " + cb.ahead + ")", "off road", offK.sparks);
ok(st.sparks >= 25 && st.behind >= st.sparks * 0.75, "a studded track throws sparks back off the belt: " + st.sparks + ", " + st.behind + " of them behind the sled's middle");
ok(cb.sparks >= 20 && cb.ahead >= cb.sparks * 0.9, "carbide skis strike sparks off the runners: " + cb.sparks + ", " + cb.ahead + " of them at the skis");
ok(w1.sparks <= st.sparks / 4 && w1.sparks <= cb.sparks / 4, "a stock sled (rubber track, plain wear bars) hardly sparks: " + w1.sparks);
ok(offK.sparks === 0, "on the snow beside the road studs and carbides strike nothing (" + offK.sparks + ")");

// ---------- 4. a pad
await ev(`TLXHAP.PREF.on = true; TLXHAP.PREF.k = 1; TLXHAP.sink = o => { (window.__hs = window.__hs || []).push(o.surf); }; true`);
const pd = await run(RD, LAT, "winter road, pad trigger, studs + carbides", { pad: true, secs: 5 });
ok(pd.mph > 8 && pd.hard >= 0.12 && pd.sparks >= 25, "on a pad's trigger the same road drags and sparks (P.hard " + pd.hard + ", " + pd.sparks + " sparks, " + pd.mph + " mph)");
ok(pd.rumbleBare > 0.05, "the pad's rumble reads bare ground on the bare stretches (" + pd.rumbleBare + " of the frames)");
await ev(`TLXHAP.sink = null; true`);

// ---------- 5. summer
await ev(`(() => { const D = Math.round((Date.UTC(2027, 6, 15) - CAL_EPOCH) / 864e5); const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 12; CAL.off = (D - k) * 24; CAL.dc = null; CAL.lastDay = CAL.dayIndex(); meltBoot(); if (TLX.seasons) TLX.seasons.dress(TLX.seasons.look()); return true; })()`);
await sleep(1500); await place(RD, 6, LAT); await sleep(800);
const S5 = await J(`(() => { const s = ${JSON.stringify(RD)}; let n = 0, h = 0, mn = 1; for (let a = 10; a <= 60; a += 2.5) for (const l of [-2.4, -1.2, 0, 1.2, 2.4]) { const v = TLXRK.hardAt(s.x + s.dx * a + s.dz * l, s.z + s.dz * a - s.dx * l); n++; h += v; mn = Math.min(mn, v); }
  const U = TLXRK.U.uWinter, w0 = U.value; U.value = 1; const t0 = performance.now(); for (let i = 0; i < 3000; i++) TLXRK.hardAt(s.x + s.dx * (i % 60) + s.dz * 1.2, s.z + s.dz * (i % 60) - s.dx * 1.2, i % 3 ? TLXRK.hardRoad : null); const us = (performance.now() - t0) / 3; U.value = w0;
  return { us: +us.toFixed(1), label: CAL.now().label, wk: TLXRK.U.uWinter.value, melt: MELT.k, spr: MELT.spr, mean: h / n, min: mn, off: TLXRK.hardAt(s.x + s.dz * 14, s.z - s.dx * 14) }; })()`);
console.log("summer", JSON.stringify(S5));
ok(S5.us < 60, "reading the road costs " + S5.us + " microseconds a call (three a physics step)");
ok(S5.wk < 0.02 && S5.min > 0.9 && S5.off === 0, "in July the whole carriageway is bare asphalt (lowest " + S5.min.toFixed(2) + "), the ground beside it is not road");
await parts("stud", "carbide");
const s1 = await run(RD, LAT, "summer road, studs + carbides", { secs: 5 });
await ev(`window.__hd = HARD.drag; HARD.drag = [0, 0]; true`);
const s0 = await run(RD, LAT, "summer road, drag taken out", { secs: 5 });
await ev(`HARD.drag = window.__hd; true`);
ok(s1.hard > 0.85 && s1.hud > 0.8, "a summer road reads bare under the whole sled and the HUD says Bare asphalt (P.hard " + s1.hard + ", HUD " + s1.hud + ")");
ok(s1.behind >= 20, "studs spark on it (" + s1.behind + " behind the sled)");
ok(Math.abs(s1.mph - s0.mph) <= Math.max(0.8, s0.mph * 0.06), "melted-out ground's own drag is not added to twice: " + s1.mph + " against " + s0.mph + " mph");

// ---------- 6. a cab, the air
const E = await J(`(() => { P.hard = P.hardT = P.hardS = 0.9; const c = VEH.cur; VEH.cur = { core() { }, nearMount() { return false; } }; try { physStep(0.016); } finally { VEH.cur = c; } const cab = P.hard; P.y = surf(P.x, P.z) + 4; P.vy = 0; physStep(0.016); return { cab, air: P.hard }; })()`);
ok(E.cab === 0 && E.air === 0, "in a cab and in the air nothing reads the road (" + JSON.stringify(E) + ")");
ok(!(await ev(`TLXR.tickErr || TLXR.err || null`)), "no road error");
console.log(fails ? `${fails} FAILED` : "all asserts passed");
await done(fails ? 1 : 0);
