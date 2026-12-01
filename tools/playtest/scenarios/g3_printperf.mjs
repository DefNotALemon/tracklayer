// g3_printperf: what the track print costs a frame (tracklayer.js PRT in the snow patch's shader, v309; the mud print in the
// road model's shader, v310). GPU ms by timer query (perfhook), 1280x720 at pixel ratio 1.5, the print drawn (printU.uPrK 1)
// against switched off (0), three times each in turn, p10 of each: (1) looking along a fresh track in open winter snow,
// (2) looking along a muddy road with a mud print on it. Not an assert scenario: it prints the numbers.
//   tools/playtest/run.sh tools/playtest/scenarios/g3_printperf.mjs
import { boot, ev, sleep, done, down, up } from "../lib.mjs";
import { install, collect } from "../perfhook.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; VEH.cur = null; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; TLX.monday = () => { }; QG.on = false; QG.apply && QG.apply(0); renderer.setPixelRatio(1.5); true`);
const at = async (m, d) => { await ev(`(() => { const D = Math.round((Date.UTC(2027, ${m}, ${d}) - CAL_EPOCH) / 864e5); const k = Math.floor(GS.hour / 24); GS.hour = k * 24 + 12; CAL.off = (D - k) * 24; CAL.dc = null; CAL.lastDay = CAL.dayIndex(); meltBoot(); if (TLX.seasons) TLX.seasons.dress(TLX.seasons.look()); return true; })()`); await sleep(2500); };
await ev(`(() => { if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; } return true; })()`);
const RD = await J(`(() => { const d = depot;
  for (const rt of TLXR.routes) { if (rt.closed) continue;
    for (const sg of rt.segs) { if (sg.street || sg.pts.length < 60) continue; const p = sg.pts;
      for (let i = 4; i + 30 < p.length; i += 6) { const a = p[i - 4], b = p[i + 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
        let ok = true, g0 = groundAt(p[i][0], p[i][1]); for (let t = -20; t <= 190; t += 2) { const x = p[i][0] + dx * t, z = p[i][1] + dz * t; if (yardAt(x, z) < 0.85 || Math.hypot(x - d.x, z - d.z) < 400 || Math.abs(groundAt(x, z) - g0) > 0.03 * Math.abs(t) + 0.6) { ok = false; break; } }
        if (!ok) continue; const A = TLXRK.roads.find(r => { const nb = TLXRK.nearest(r, p[i][0], p[i][1]); return nb && nb.d < 1.5; });
        return { x: p[i][0], z: p[i][1], dx, dz, hw: A ? A.hw : 3, sh: A ? A.K.sh : 1 }; } } }
  return null; })()`);
if (!RD) { console.log("no road found"); await done(1); }
await install(ev);
async function view(name, lat) {
  const pt = (a, l) => [RD.x + RD.dx * a + RD.dz * l, RD.z + RD.dz * a - RD.dx * l], [x, z] = pt(0, lat);
  await ev(`(() => { crashCancel(); FOOT.on = false; VEH.cur = null; BOG.on = false; P.x = ${x}; P.z = ${z}; P.vx = ${RD.dx * 4}; P.vz = ${RD.dz * 4}; P.vy = 0; P.yaw = Math.atan2(${RD.dx}, ${RD.dz}); P.yr = 0; recenter(P.x, P.z, true); P.y = surf(P.x, P.z) + 0.05; GS.fuel = GS.cap; PRT.cov = 1; PRT.dirt = 0; window.__pin = P.yaw; return true; })()`);
  await ev(`(function loop() { if (window.__pin === null) return; requestAnimationFrame(loop); P.yaw = window.__pin; P.yr = 0; CRASH.cool = 1; BOG.immune = 9; BOG.on = false; })(); true`);
  await sleep(800); await down("KeyW");
  let a = 0; for (let i = 0; i < 120 && a < 45; i++) { await sleep(150); a = await J(`(P.x - ${RD.x}) * ${RD.dx} + (P.z - ${RD.z}) * ${RD.dz}`); }
  await up("KeyW");
  const [cx, cz] = pt(4, lat), [tx, tz] = pt(40, lat), [ex, ez] = pt(a + 30, lat);
  const n = await J(`(() => { window.__pin = null; P.vx = P.vz = 0; P.x = ${ex}; P.z = ${ez}; let n = 0, mud = 0; for (let t = 6; t < ${a} - 3; t += 0.5) { const p = printAt(${RD.x} + ${RD.dx} * t + ${RD.dz} * ${lat}, ${RD.z} + ${RD.dz} * t - ${RD.dx} * ${lat}); if (p) { n++; if (p.mud) mud++; } }
    window.camOv = c => { c.position.set(${cx}, surf(${cx}, ${cz}) + 1.6, ${cz}); c.lookAt(${tx}, surf(${tx}, ${tz}), ${tz}); }; sledRoot.visible = false; return { n, mud }; })()`);
  await sleep(2000); await ev("TLXRK.fillAll(); true"); await sleep(800);
  const on = [], off = [];
  for (let i = 0; i < 3; i++) { await ev("printU.uPrK.value = 0; true"); await sleep(700); off.push(await collect(ev, 4, sleep)); await ev("printU.uPrK.value = 1; true"); await sleep(700); on.push(await collect(ev, 4, sleep)); }
  const p10 = L => Math.min(...L.map(r => r.gpuP10)), med = L => L.map(r => +r.gpuMed.toFixed(2));
  console.log(`${name}: rode ${a.toFixed(0)} m, prints under the line ${n.n} (mud ${n.mud}) | GPU p10 with the print ${p10(on).toFixed(2)} ms, without ${p10(off).toFixed(2)} ms, COST ${(p10(on) - p10(off)).toFixed(2)} ms | medians on ${JSON.stringify(med(on))} off ${JSON.stringify(med(off))}`);
  await ev("window.camOv = null; sledRoot.visible = true; true");
}
await at(1, 14); await view("snow track, 14 Feb", RD.hw + RD.sh + 9);
await at(4, 10); await view("mud road, 10 May", RD.hw * 0.5);
await done();
