// Expansion 16.5b: the Map's chart per region and window. A streamed land's chart is a blank sheet as wide as the land
// that fills in where the rider has been (256 m squares, seen within 900 m), saved a land; the Map zooms, pans and
// marks to the land's extent, not the window's; the edge of the mapped land is drawn. The Nordkinn's chart is main's
// (x16_rasters holds main's numbers for it and runs in the same gate; section 0 here checks the seams).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_chart.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>' runs the boot and those sections.
//  0 at home: the fingerprint; the Map's widest view, the land's half width; no chart in the save, no sheet made;
//    a view is one drawImage of the paper with main's numbers and no edge line
//  1 the proving ground boots: the squares round the landing are seen, the rest are not; the sheet is drawn
//  2 a view over the landing: a seen square is drawn and its shore is where the sea is; an unseen square is blank
//  3 after a ride inland and a window move: the paper is the NEW window's (it stayed the old one's on main)
//  4 after a second move the landing is outside the window: its squares are drawn from the sheet, shore in place,
//    and a point's pixel is where its coordinates say
//  5 the save holds the squares; after a reload they are seen and drawn, the unseen one is blank
//  6 the Map app: opens 8 km tall, zooms out to the whole land, pans to the land's edge past the window's, a tap
//    past the window drops the marker there; the edge of the mapped land is drawn where the extent is
//  7 a damaged chart in a save: boots, starts blank, a land this build does not know keeps its string
//  8 what it costs: a square of the sheet, the paper made again after a move
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null, on = n => !ONLY || ONLY.test(String(n));
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4079 };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const pc = v => (v * 100).toFixed(1) + "%";
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  /* a view of the chart drawn by the game's own tabView on a canvas of our own: its picture, and what it was handed */
  window.__view = (x0, z0, sx, S) => { S = S || 512; const c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d", { willReadFrequently: true }), rec = [];
    for (const n of ["drawImage", "strokeRect"]) { const f = CanvasRenderingContext2D.prototype[n]; g[n] = function (...a) { rec.push([n].concat(a.filter(v => typeof v === "number"))); return f.apply(this, a); }; }
    const w2c = tabView(g, S, S, x0, z0, sx, sx); return { w2c, rec, S, x0, z0, sx, D: g.getImageData(0, 0, S, S).data }; };
  window.__px = (v, x, z) => { const [a, b] = v.w2c(x, z), i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= v.S || j >= v.S) return null; const o = (j * v.S + i) * 4; return [v.D[o], v.D[o + 1], v.D[o + 2]]; };
  window.__blank = p => !!p && p[0] === 217 && p[1] === 210 && p[2] === 191;
  /* over the seen squares of a view: does the picture's sea lie where truth(x, z) says the sea is? */
  window.__truth = (v, sea, step) => { const o = { n: 0, agree: 0, blank: 0, seaN: 0 };
    for (let z = v.z0 + step / 2; z < v.z0 + v.sx; z += step) for (let x = v.x0 + step / 2; x < v.x0 + v.sx; x += step) {
      if (!chartSeen(x, z)) continue; const p = __px(v, x, z); if (!p) continue;
      o.n++; if (__blank(p)) { o.blank++; continue; } const s = sea(x, z); if (s) o.seaN++; if ((p[2] - p[0] > 15) === !!s) o.agree++; }
    return o; };
  window.__mid = v => (Math.floor((v + RG.extent) / CHART.cell) + 0.5) * CHART.cell - RG.extent;
  window.__count = () => { const b = chartBits(); let n = 0; if (b) for (let k = 0; k < b.length; k++) n += b[k]; return n; };
  window.__map = () => TABLET.apps.find(a => a.id === "map");
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id }))()`;
const keep = () => ev("GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 20); WX.at = () => 0; GS.storm = 0; CRASH.cool = 1; true");
const drained = async () => { for (let i = 0; i < 80; i++) { if (+(await ev("CHART.q.length")) === 0) return true; await sleep(150); } return false; };

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);
await ev("TUT.stage = 99; GS.cash = 1000; true");

// ---------------- 0 at home ----------------
const h0 = await J(FP);
ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
await ev("save(); true");
const a0 = await J(`(() => { const v = __view(-1500, -2200, 3000), k = tabPaper().width / WORLD, d = v.rec.filter(q => q[0] === "drawImage");
  return { max: mapSpanMax(), want: WORLD * 0.98, ext: RG.extent, half: HALF, dump: chartDump() === undefined, sheet: CHART.sheet === null, seen: Object.keys(CHART.seen).length, anywhere: chartSeen(123456, -9), n: v.rec.length, d: d[0] || [], wantD: [gU(-1500) * k, gV(-2200) * k, 3000 * k, 3000 * k, 0, 0, 512, 512], px: __px(v, depot.x, depot.z) }; })()`);
const s0 = JSON.parse(await stored());
ok(a0.max === a0.want && a0.ext === a0.half, `0 at home the Map's widest view is the peninsula (${a0.max.toFixed(2)} m) and the land's half width is the square's (${a0.ext})`);
ok(a0.dump && a0.sheet && a0.seen === 0 && !("chart" in s0) && a0.anywhere, `0 at home nothing is kept: no chart in the save (${"chart" in s0}), no sheet, every place reads as charted`);
ok(a0.n === 1 && a0.d.length === 9 && a0.wantD.every((w, i) => Math.abs(a0.d[i + 1] - w) < 1e-9), `0 at home a view is one drawImage of the paper with main's numbers and no edge line (${a0.n} call(s))`);
ok(errors.length === 0, "0 no page error at home" + errs());

// ---------------- into the proving ground ----------------
const plant = JSON.parse(await stored()); plant.x.region = "proving"; plant.hour = 9.6;
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WIN.hold = true; EDGE.off = true; true"); await keep();
await drained();
const b1 = await J(`(() => { const L = RG.landing, far = [__mid(L.x + 2600), __mid(L.z + 2300)];
  return { rg: RG.id, wo: [WO.x, WO.z], L: [L.x, L.z], n: __count(), cells: CHART.cells, q: CHART.q.length, here: chartSeen(P.x, P.z), far, farSeen: chartSeen(far[0], far[1]), farIn: inWorld(far[0], far[1]), sheet: CHART.sheet ? CHART.sheet.width : 0, N: chartN(), ext: RG.extent, max: mapSpanMax() }; })()`);
console.log("1", JSON.stringify(b1));
if (on(1)) {
  ok(b1.rg === "proving" && errors.length === 0, "1 the proving ground boots, no page error" + errs());
  ok(b1.here && b1.n >= 28 && b1.n <= 50 && !b1.farSeen && b1.farIn, `1 the squares round the landing are seen (${b1.n} of ${b1.N * b1.N}), one 3.4 km off inside the window is not`);
  ok(b1.sheet === 2048 && b1.cells === b1.n && b1.q === 0, `1 the sheet is ${b1.sheet} px for the land's ${2 * b1.ext} m and every seen square is drawn on it (${b1.cells})`);
}

// ---------------- 2 a view over the landing ----------------
const VIEW = (cx, cz, truth) => `(() => { const v = __view(${cx} - 1024, ${cz} - 1024, 2048), t = __truth(v, ${truth}, 24);
  return { t, draws: v.rec.filter(q => q[0] === "drawImage").length, edge: v.rec.filter(q => q[0] === "strokeRect").length, here: __px(v, ${cx}, ${cz}) }; })()`;
if (on(2)) {
  const v = await J(VIEW(b1.L[0], b1.L[1], "(x, z) => isSea(x, z)"));
  const f = await J(`(() => { const v = __view(${b1.far[0]} - 400, ${b1.far[1]} - 400, 800); let n = 0, bl = 0; for (let z = -240; z <= 240; z += 40) for (let x = -240; x <= 240; x += 40) { n++; if (__blank(__px(v, ${b1.far[0]} + x, ${b1.far[1]} + z))) bl++; } return { n, bl }; })()`);
  console.log("2", JSON.stringify(v), JSON.stringify(f));
  ok(v.draws === 2 && v.edge === 1, `2 a view is the sheet, then the window's paper inside the seen squares (${v.draws} drawImage), then the edge line (${v.edge})`);
  ok(v.t.n > 1500 && v.t.blank === 0 && v.t.seaN > 100 && v.t.agree / v.t.n > 0.95, `2 the seen squares round the landing are drawn (${v.t.n} points, ${v.t.blank} blank) and the shore is where the sea is (${pc(v.t.agree / v.t.n)}, ${v.t.seaN} of them sea)`);
  ok(f.bl === f.n, `2 a square never seen is blank sheet (${f.bl} of ${f.n} points)`);
}

// ---------------- 3 a ride inland, then the window moves ----------------
const spot = await J(`(() => { const L = RG.landing; let best = null, bs = 9; for (let x = 500; x <= 900; x += 20) for (let z = L.z - 300; z <= L.z + 300; z += 20) { if (isSea(x, z) || isWater(x, z) || obNear(x, z, 8)) continue; const s = slopeAt(x, z, 8); if (s < bs) { bs = s; best = [x, z]; } } return best; })()`);
await ev(`(() => { P.x = ${spot[0]}; P.z = ${spot[1]}; P.y = rideSurf(P.x, P.z) + 0.3; P.vx = P.vy = P.vz = 0; FOOT.on = false; recenter(P.x, P.z, true); return true; })()`);
await keep(); await sleep(1500); await drained();
const b3 = await J(`({ n: __count(), here: chartSeen(${spot[0]}, ${spot[1]}), cells: CHART.cells })`);
const m1 = await J(`(() => { const r = windowMove(1, 0); return { r: !!r, wo: [WO.x, WO.z], plain: TABLET.plain === null }; })()`);
await keep(); await sleep(600);
if (on(3)) {
  const v = await J(VIEW(b1.L[0], b1.L[1], "(x, z) => isSea(x, z)"));
  console.log("3", JSON.stringify(b3), JSON.stringify(m1), JSON.stringify(v));
  ok(b3.here && b3.n > b1.n && b3.cells === b3.n, `3 a ride inland: the squares round the rider are seen too (${b1.n} -> ${b3.n}) and drawn on the sheet`);
  ok(m1.r && m1.wo[0] === b1.wo[0] + 2048 && m1.plain, `3 the window moves a chunk east (${m1.wo}) and the apps' paper is dropped with it`);
  ok(v.t.blank === 0 && v.t.agree / v.t.n > 0.95 && v.t.seaN > 100, `3 after the move the paper is the new window's: the landing's shore is where the sea is (${pc(v.t.agree / v.t.n)} of ${v.t.n} points)`);
}

// ---------------- 4 a second move: the landing is outside the window ----------------
const m2 = await J(`(() => { const r = windowMove(1, 0); return { r: !!r, wo: [WO.x, WO.z], out: !inWorld(${b1.L[0]}, ${b1.L[1]}), riderIn: inWorld(P.x, P.z, 200) }; })()`);
await keep(); await sleep(600); await drained();
if (on(4)) {
  const v = await J(VIEW(b1.L[0], b1.L[1], "(x, z) => RG.land(x, z) <= 0"));
  const r = await J(VIEW(spot[0], spot[1], "(x, z) => isSea(x, z)"));
  const pin = await J(`(() => { const v = __view(-3000, -1000, 4000, 400), a = v.w2c(${b1.L[0]}, ${b1.L[1]}), b = v.w2c(${spot[0]}, ${spot[1]}); return { a, b, wa: [(${b1.L[0]} + 3000) / 10, (${b1.L[1]} + 1000) / 10], wb: [(${spot[0]} + 3000) / 10, (${spot[1]} + 1000) / 10], pa: __px(v, ${b1.L[0]}, ${b1.L[1]}), pb: __px(v, ${spot[0]}, ${spot[1]}), far: __blank(__px(v, ${b1.far[0]}, ${b1.far[1]})) }; })()`);
  console.log("4", JSON.stringify(m2), JSON.stringify(v), JSON.stringify(r), JSON.stringify(pin));
  ok(m2.r && m2.wo[0] === b1.wo[0] + 4096 && m2.out && m2.riderIn, `4 a second move (${m2.wo}): the landing is outside the window, the rider inside`);
  ok(v.t.n > 1500 && v.t.blank === 0 && v.t.seaN > 100 && v.t.agree / v.t.n > 0.93, `4 the landing's squares are still drawn, from the sheet, shore in place (${pc(v.t.agree / v.t.n)} of ${v.t.n} points against the land's own function)`);
  ok(r.t.n > 1500 && r.t.blank === 0 && r.t.agree / r.t.n > 0.95 && r.draws === 2, `4 the rider's squares are drawn from the window's paper (${r.t.n} points, ${pc(r.t.agree / r.t.n)})`);
  const d = (p, w) => Math.hypot(p[0] - w[0], p[1] - w[1]);
  ok(d(pin.a, pin.wa) < 1e-6 && d(pin.b, pin.wb) < 1e-6 && !__blankJs(pin.pa) && !__blankJs(pin.pb) && pin.far, `4 after two moves a pin's pixel is where its coordinates say, on drawn chart at the landing and at the rider; the unseen square is still blank`);
}
function __blankJs(p) { return !!p && p[0] === 217 && p[1] === 210 && p[2] === 191; }

// ---------------- 5 the save, and a reload ----------------
await ev("SLOT.lock = false; save(); SLOT.lock = true; true");
const s5 = JSON.parse(await stored()), n5 = +(await ev("__count()"));
errors.length = 0;
await reload(s5); await sleep(2500); await ev(KIT);
await ev("WIN.hold = true; EDGE.off = true; true"); await keep(); await sleep(800); await drained();
if (on(5)) {
  const a = await J(`(() => { const v = __view(${spot[0]} - 1024, ${spot[1]} - 1024, 2048), t = __truth(v, (x, z) => isSea(x, z), 24);
    return { rg: RG.id, wo: [WO.x, WO.z], n: __count(), cells: CHART.cells, spot: chartSeen(${spot[0]}, ${spot[1]}), land: chartSeen(${b1.L[0]}, ${b1.L[1]}), far: chartSeen(${b1.far[0]}, ${b1.far[1]}), t, farBlank: __blank(__px(__view(${b1.far[0]} - 400, ${b1.far[1]} - 400, 800), ${b1.far[0]}, ${b1.far[1]})) }; })()`);
  console.log("5", JSON.stringify(a), s5.chart ? Object.keys(s5.chart) + " " + s5.chart.proving.length : "no chart");
  ok(s5.chart && typeof s5.chart.proving === "string" && s5.chart.proving.length === 684 && Object.keys(s5.chart).length === 1, `5 the save holds the proving ground's squares as one string (${s5.chart && s5.chart.proving ? s5.chart.proving.length : 0} characters), nothing for the Nordkinn`);
  ok(a.rg === "proving" && a.n >= n5 && a.n <= n5 + 2 && a.spot && a.land && !a.far && errors.length === 0, `5 after a reload the squares are seen again (${n5} -> ${a.n}), the unseen one is not` + errs());
  ok(a.cells === a.n && a.t.n > 1500 && a.t.blank === 0 && a.farBlank, `5 and drawn again: the sheet's ${a.cells} squares, the squares inland (${a.t.n} points, none blank); the unseen square is blank`);
}

// ---------------- 6 the Map app ----------------
if (on(6)) {
  await ev(`FOOT.on = false; TABLET.toggle(true, "map"); true`); await sleep(1500);
  for (let i = 0, w0 = -1; i < 40; i++) { const w = +(await ev(`(() => { const m = __map(); return m.cv ? m.cv.getBoundingClientRect().width : 0; })()`)); if (w > 100 && Math.abs(w - w0) < 0.01) break; w0 = w; await sleep(300); }
  const a = await J(`(() => { const m = __map(), o = { open: m.spanT, E: RG.extent, wo: [WO.x, WO.z] }, g = m.cv.getContext("2d");
    const sv = { span: m.span, spanT: m.spanT, panX: m.panX, panZ: m.panZ };
    const draw = () => { m.t = 1; m.wt = 0; m.tick(0); return m._mv; };
    m.zoomBy(1e6); m.span = m.spanT; const rec = []; const f = CanvasRenderingContext2D.prototype.strokeRect; g.strokeRect = function (...q) { rec.push(q); return f.apply(this, q); };
    let v = draw(); delete g.strokeRect;
    o.whole = { sz: v.sz, mid: [v.ox + v.sx / 2, v.oz + v.sz / 2], zoomedIn: v.zoomedIn, lbl: $("tabZoomLbl").textContent, out: $("tabZoomOut").disabled };
    o.edge = rec.map(q => [q[0], q[1], q[2], q[3]]); o.edgeWant = [(-o.E - v.ox) / v.sx * m.cv.width, (-o.E - v.oz) / v.sz * m.cv.height, 2 * o.E / v.sx * m.cv.width, 2 * o.E / v.sz * m.cv.height];
    /* a tap at a place in the chart's box as it stands on screen; the game reads it in its own pixels (x16_rasters: the tablet is drawn scaled) */
    const pe = (fx, fy) => { const b = m.cv.getBoundingClientRect(), rx = b.width * fx, ry = b.height * fy; for (const t of ["pointerdown", "pointerup"]) m.cv.dispatchEvent(new PointerEvent(t, { clientX: b.left + rx, clientY: b.top + ry, pointerId: 7, bubbles: true })); return { got: [WP.x, WP.z], want: [v.ox + rx / v.W * v.sx, v.oz + ry / v.H * v.sz] }; };
    o.tapW = pe(0.004, 0.5);
    m.span = m.spanT = 3000; m.panX = 1e6; m.panZ = -1e6; v = draw(); o.pan = { east: v.ox + v.sx, north: v.oz, west: v.ox, zoomedIn: v.zoomedIn };
    o.tap = pe(0.5, 0.5);
    m.panX = -1e6; m.panZ = 1e6; v = draw(); o.pan2 = { west: v.ox, south: v.oz + v.sz };
    m.span = sv.span; m.spanT = sv.spanT; m.panX = sv.panX; m.panZ = sv.panZ; WP.x = WP.z = null; m.syncZoomUI(); m.syncHint(); draw();
    return o; })()`);
  console.log("6", JSON.stringify(a));
  ok(Math.abs(a.open - 8192 * 0.98) < 1e-6, `6 the Map opens 8 km tall round you (${a.open.toFixed(1)} m), not on the whole sheet`);
  ok(Math.abs(a.whole.sz - 2 * a.E * 0.98) < 1e-6 && Math.abs(a.whole.mid[0]) < 1e-6 && Math.abs(a.whole.mid[1]) < 1e-6 && !a.whole.zoomedIn && a.whole.lbl === "WHOLE MAP" && a.whole.out, `6 zoomed right out it shows the whole land (${a.whole.sz.toFixed(0)} m tall, centred on its middle, "${a.whole.lbl}")`);
  ok(a.edge.length === 1 && a.edge[0].every((q, i) => Math.abs(q - a.edgeWant[i]) < 0.01), `6 the edge of the mapped land is drawn where the extent is (${a.edge.length} line, ${a.edge[0] ? a.edge[0].map(q => q.toFixed(1)) : ""})`);
  ok(a.tap.got[0] !== null && a.pan.west > a.wo[0] + 4096 + 500 && a.tap.got[0] > a.pan.west && Math.abs(a.tap.got[0] - a.tap.want[0]) < 1 && Math.abs(a.tap.got[1] - a.tap.want[1]) < 1, `6 panned east, the whole view is past the window's edge (${a.pan.west.toFixed(0)} against ${a.wo[0] + 4096}) and a tap drops the marker where it was made (${a.tap.got.map(q => q === null ? q : q.toFixed(0))})`);
  ok(a.tapW.got[0] === -a.E && a.tapW.want[0] < -a.E && Math.abs(a.tapW.got[1] - a.tapW.want[1]) < 1, `6 a tap on the whole land's view outside the sheet is held to the land's edge (x ${a.tapW.got[0]}, tapped at ${a.tapW.want[0].toFixed(0)})`);
  ok(a.pan.zoomedIn && Math.abs(a.pan.east - a.E) < 1e-6 && Math.abs(a.pan.north + a.E) < 1e-6 && Math.abs(a.pan2.west + a.E) < 1e-6 && Math.abs(a.pan2.south - a.E) < 1e-6, `6 zoomed in, the Map pans to the land's four edges (east ${a.pan.east}, north ${a.pan.north}, west ${a.pan2.west}, south ${a.pan2.south})`);
  if (STILLS) {
    // a line of squares as a ride would leave them, for the look: the landing inland to the spot, then north
    await ev(`(() => { const L = RG.landing; for (let k = 0; k <= 1; k += 0.02) chartSee(L.x + (${spot[0]} - L.x) * k, L.z + (${spot[1]} - L.z) * k); for (let k = 0; k <= 1; k += 0.02) chartSee(${spot[0]} + 600 * k, ${spot[1]} - 3800 * k); FOOT.on = true; FOOT.x = P.x + 3; FOOT.z = P.z; FOOT.y = surf(FOOT.x, FOOT.z); document.getElementById("toasts").style.visibility = "hidden"; return true; })()`);
    await drained(); await sleep(1200);
    await shot("s6_map_open_8km");
    await ev(`(() => { const m = __map(); m.zoomBy(1e6); return true; })()`); await sleep(1800);
    await shot("s6_map_whole_land");
    await ev(`(() => { const m = __map(); m.spanT = 2400; m.syncZoomUI(); return true; })()`); await sleep(1800);
    await shot("s6_map_2km");
    await ev(`FOOT.on = false; document.getElementById("toasts").style.visibility = ""; true`);
  }
  await ev("TABLET.toggle(false); true"); await sleep(400);
  ok(errors.length === 0, "6 no page error with the Map open" + errs());
}

// ---------------- 8 what it costs (before 7's reload) ----------------
if (on(8)) {
  const c = await J(`(() => { const ts = []; for (let k = 0; k < 24; k++) { const t0 = performance.now(); chartCell(40 + k * 37); ts.push(performance.now() - t0); } ts.sort((a, b) => a - b);
    const b = chartBits(); CHART.sheet = null; chartSheet();   /* the squares drawn for the timing were not seen: the sheet is made again from the seen ones */
    TABLET.plain = null; TABLET.paperT = -1e9; const t1 = performance.now(); tabPaper(); const paper = performance.now() - t1;
    const v0 = performance.now(); for (let k = 0; k < 20; k++) __view(P.x - 4000, P.z - 4000, 8000); const view = (performance.now() - v0) / 20;
    return { cell: ts[12], cellMax: ts[23], paper, view }; })()`);
  await drained();
  console.log("8", JSON.stringify(c));
  ok(c.cell < 40, `8 a square of the sheet takes ${c.cell.toFixed(2)} ms (the median of 24; the longest ${c.cellMax.toFixed(2)}); the paper made again after a move ${c.paper.toFixed(0)} ms, once, when a chart is next drawn; a view ${c.view.toFixed(2)} ms`);
}

// ---------------- 7 a damaged chart ----------------
if (on(7)) {
  const bad = JSON.parse(JSON.stringify(s5)); bad.chart = { proving: "!!not base64!!", nordkinn: "AAAA", elsewhere: "abc", n: 7 };
  errors.length = 0;
  await reload(bad); await sleep(2500); await ev(KIT);
  await ev("WIN.hold = true; EDGE.off = true; true"); await keep(); await sleep(800); await drained();
  await ev("SLOT.lock = false; save(); SLOT.lock = true; true");
  const a = await J(`({ rg: RG.id, n: __count(), here: chartSeen(P.x, P.z), spot: chartSeen(${spot[0]}, ${spot[1]}), kept: CHART.kept })`), s7 = JSON.parse(await stored());
  console.log("7", JSON.stringify(a), JSON.stringify(Object.keys(s7.chart || {})));
  ok(a.rg === "proving" && errors.length === 0 && a.here && !a.spot && a.n >= 28 && a.n <= 50, `7 a save with a damaged chart boots and starts from a blank sheet (${a.n} squares, round the landing)` + errs());
  ok(s7.chart && s7.chart.elsewhere === "abc" && !("nordkinn" in s7.chart) && !("n" in s7.chart) && typeof s7.chart.proving === "string" && s7.chart.proving.length === 684, `7 saved again: a land this build does not know keeps its string, the Nordkinn has none, the proving ground's is whole`);
  const bad2 = JSON.parse(JSON.stringify(s5)); bad2.chart = "junk";
  await reload(bad2); await sleep(2500); await ev(KIT); await sleep(600);
  const a2 = await J(`({ rg: RG.id, n: __count() })`);
  ok(a2.rg === "proving" && errors.length === 0 && a2.n >= 28 && a2.n <= 50, `7 a chart that is not an object at all is dropped (${a2.n} squares)` + errs());
}

console.log(fails ? `FAILED: ${fails}` : "all ok");
await done(fails ? 1 : 0);
