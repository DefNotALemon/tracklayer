// Expansion 16.3b2b2: the far line. In a streamed land (the proving ground) the land past the loaded square is drawn
// as a coarse sheet centred on the rider, so the skyline does not end at the square's edge and does not jump when the
// window steps. The Nordkinn has no sheet.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_farline.mjs
//   NOSTILLS=1: no stills.  ONLY='<regex on the section number>': those sections only (0 and the boot always run).
//  0 at home: the fingerprint, no sheet in the scene
//  1 the proving ground: the sheet is there, centred on the rider's 64 m cell, every node the land's own height; along
//    the window's four edges it stands where the far terrain stands
//  2 the skyline across a move. The same view is drawn before and after the window steps and again after it steps
//    back, all in one task (nothing else moves), twice over: straight to the canvas and through the post chain (the
//    frame the game shows). With the sheet no column of the 720-row frame changes over more than 3 px drawn straight,
//    4 through the chain (2 and 3 before 16.4b's hills); with the sheet hidden the same views do (the test sees what it is for); stepping back gives
//    back, to the bit, everything the frame is drawn from, and the first frame to one level of 255 (see the note at the
//    assert); what the sheet adds to a still view is the fog's colour
//  3 the sea's plane does not show on the land side: the views up the fell are the same frame with the plane hidden
//  4 in play: a puppet ride east over a staged move: the sheet's middle is within a cell of the rider in every frame,
//    the shader's window is the window in every frame (the commit's included), the sea's plane is under the rider,
//    the sheet is the function's after it;
//    it follows the walker; a jump of more than its width fills it whole
//  5 what it costs: the GPU's ms a frame with the sheet shown and hidden (judged only when the timer is steady)
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
import { install, collect } from "../perfhook.mjs";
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
  window.__cam = camera.clone();
  // one view drawn now, straight to the canvas, and read back whole: from eye m over the snow at (x, z), looking along yaw (0 = +z)
  window.__snap = (x, z, yaw, eye) => { const c = __cam, cv = renderer.domElement, W = cv.width, H = cv.height, u = sky.material.uniforms, ch = u.uChain.value;
    if (!window.__cv || __cv.width !== W || __cv.height !== H) window.__cv = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const g = __cv.getContext("2d", { willReadFrequently: true });
    c.fov = 62; c.aspect = W / H; c.near = camera.near; c.far = camera.far; c.updateProjectionMatrix();
    c.position.set(x, surf(x, z) + eye, z); c.lookAt(x + Math.sin(yaw) * 100, c.position.y - 2, z + Math.cos(yaw) * 100); c.updateMatrixWorld(true);
    FOOT.on = false; P.x = x; P.z = z; skirtTick();                    /* the rider is where the eye is: the sheet is theirs */
    const sp = sky.position.clone(), tp = stars.position.clone(); sky.position.copy(c.position); stars.position.copy(c.position);
    // the game's own frame: through the post chain when it is on (its grain and vignette off: the grain differs from call to call, the vignette darkens the corners)
    const chain = !window.__direct && window.TLXPOST && TLXPOST.on(), gr = chain ? TLXPOST.fx.grain : 0, vg = chain ? TLXPOST.fx.vig : 0; if (chain) { TLXPOST.fx.grain = 0; TLXPOST.fx.vig = 0; }
    const rt = renderer.getRenderTarget(); renderer.setRenderTarget(null);
    if (!(chain && TLXPOST.render(scene, c))) { renderer.clear(); renderer.render(scene, c); window.__chain = false; } else window.__chain = true;
    if (chain) { TLXPOST.fx.grain = gr; TLXPOST.fx.vig = vg; }
    g.clearRect(0, 0, W, H); g.drawImage(cv, 0, 0); renderer.setRenderTarget(rt);
    sky.position.copy(sp); stars.position.copy(tp);
    return { d: g.getImageData(0, 0, W, H).data, W, H }; };
  // two frames compared: the worst channel difference, the pixels over 6 of 255, and the deepest run of them in any one column (the skyline's jump, in px)
  window.__cmp = (A, B) => { const W = A.W, H = A.H, a = A.d, b = B.d; let mx = 0, n = 0, n6 = 0, band = 0, r0 = H, r1 = -1;
    for (let x = 0; x < W; x++) { let col = 0; for (let y = 0; y < H; y++) { const i = (y * W + x) * 4, d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      if (d) n++; if (d > mx) mx = d; if (d > 6) { n6++; col++; if (y < r0) r0 = y; if (y > r1) r1 = y; } } if (col > band) band = col; }
    return { mx, n, n6, band, rows: [r0, r1], H, px: W * H }; };
  // everything a frame of the land is drawn from, as the game holds it: the window's six arrays, the far terrain's five attributes, the sheet's heights, and where the window, the shader's origin and the sea's plane stand
  window.__drawn = () => { const A = far.geometry.attributes, o = {}, hh = a => a.byteLength % 4 || a.byteOffset % 4 ? __h8(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) : __h32(a);
    for (const [k, a] of [["ground", ground], ["freshG", freshG], ["bio", bio], ["lakeId", lakeId], ["lakeT", lakeT], ["landG", landG], ["the far terrain's position", A.position.array], ["its normal", A.normal.array], ["its colour", A.color.array], ["its aMelt", A.aMelt.array], ["its aMeltT", A.aMeltT.array], ["the sheet's heights", SKIRT.h]]) o[k] = hh(a);
    o["the window"] = WO.x + "," + WO.z; o["the shader's origin"] = farU.uWO.value.x + "," + farU.uWO.value.y; o["the sea's plane"] = sea.position.x + "," + sea.position.z; o["the sheet's middle"] = SKIRT.ci + "," + SKIRT.cj;
    return o; };
  window.__park = () => { crashCancel(); FOOT.on = false; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; CRASH.cool = 1; };
  // a view before the window steps (dcx, dcz), after, and after it steps back: with the sheet and with it hidden
  window.__pop = (x, z, yaw, eye, dcx, dcz) => { const o = { held: [] };
    for (const on of [true, false]) { SKIRT.mesh.visible = on; const a = __snap(x, z, yaw, eye), d0 = __drawn(); windowMove(dcx, dcz); const b = __snap(x, z, yaw, eye); windowMove(-dcx, -dcz); const c = __snap(x, z, yaw, eye), d1 = __drawn();
      o[on ? "on" : "off"] = __cmp(a, b); const k = __cmp(a, c); o[on ? "backOn" : "backOff"] = { mx: k.mx, n: k.n, px: k.px };
      for (const key in d0) if (d0[key] !== d1[key] && !o.held.includes(key)) o.held.push(key); o.parts = Object.keys(d0).length; }
    SKIRT.mesh.visible = true; __park(); return o; };
  window.__seaChk = (x, z, yaw, eye) => { const a = __snap(x, z, yaw, eye); sea.visible = false; const b = __snap(x, z, yaw, eye); sea.visible = true; __park(); return __cmp(a, b); };
  // what the sheet adds to a still view (shown against hidden), and how near the fog's own colour those pixels are
  window.__fogChk = (x, z, yaw, eye) => { const A = __snap(x, z, yaw, eye); SKIRT.mesh.visible = false; const B = __snap(x, z, yaw, eye); SKIRT.mesh.visible = true; __park();
    const f = scene.fog.color, F = [f.r * 255, f.g * 255, f.b * 255]; let n = 0, near = 0, worst = 0;
    for (let i = 0; i < A.d.length; i += 4) { if (Math.max(Math.abs(A.d[i] - B.d[i]), Math.abs(A.d[i + 1] - B.d[i + 1]), Math.abs(A.d[i + 2] - B.d[i + 2])) <= 6) continue;
      const e = Math.max(Math.abs(A.d[i] - F[0]), Math.abs(A.d[i + 1] - F[1]), Math.abs(A.d[i + 2] - F[2])); n++; if (e <= 10) near++; if (e > worst) worst = e; }
    return { n, near, worst }; };
  // the sheet against the land's own function: how many nodes differ, and where its middle is
  window.__sheet = () => { const K = SKIRT, N = K.N, S = K.S, p = K.mesh.geometry.attributes.position.array, x0 = (K.ci - (N >> 1)) * S, z0 = (K.cj - (N >> 1)) * S; let bad = 0, badP = 0;
    for (let j = 0, v = 0; j < N; j++) for (let i = 0; i < N; i++, v++) { const y = Math.fround(skirtY(x0 + i * S, z0 + j * S)); if (K.h[v] !== y) bad++; if (p[v * 3] !== x0 + i * S || p[v * 3 + 1] !== y || p[v * 3 + 2] !== z0 + j * S) badP++; }
    return { bad, badP, ci: K.ci, cj: K.cj, n: K.n, fills: K.fills, ms: K.ms, N, S, inScene: scene.children.includes(K.mesh), vis: K.mesh.visible }; };
  // one row a frame, after the game's own: the puppet, the sheet's middle against the rider's cell, the shader's window against the window
  window.__rec = { on: false, v: 0, z: 0, n: 0, off: 0, uwo: 0, moves: 0, lastWO: null, ms: 0, steps: 0, lastN: 0, msl: [], dts: [], last: performance.now() };
  if (!window.__recLoop) { window.__recLoop = true; const loop = () => { requestAnimationFrame(loop); const R = window.__rec, now = performance.now(), dt = now - R.last; R.last = now;
    if (!R.on) return;
    const w = FOOT.on ? FOOT : P; R.n++; R.dts.push(dt);
    if (Math.abs(SKIRT.ci - Math.round(w.x / SKIRT.S)) > 1 || Math.abs(SKIRT.cj - Math.round(w.z / SKIRT.S)) > 1) R.off++;
    if (farU.uWO.value.x !== WO.x || farU.uWO.value.y !== WO.z) R.uwo++;
    { const q = WORLD * 1.6 / 96, ex = sea.position.x - Math.round(w.x / q) * q, ez = sea.position.z - Math.round(w.z / q) * q, kx = sea.position.x / q, kz = sea.position.z / q;
      if (Math.abs(ex) > q + 1 || Math.abs(ez) > q + 1 || Math.abs(kx - Math.round(kx)) > 1e-6 || Math.abs(kz - Math.round(kz)) > 1e-6) R.sea = (R.sea || 0) + 1; }
    if (R.lastWO !== null && R.lastWO !== WO.x) R.moves++; R.lastWO = WO.x;
    if (SKIRT.n !== R.lastN) { R.steps += SKIRT.n - R.lastN; R.lastN = SKIRT.n; R.msl.push(SKIRT.ms); if (SKIRT.ms > R.ms) R.ms = SKIRT.ms; }
    if (R.v) { CRASH.cool = 1; const d = Math.min(0.05, dt / 1000); P.x += R.v * d; P.z = R.z; P.y = surf(P.x, P.z) + 0.05; P.vx = R.v; P.vz = 0; P.vy = 0; P.yaw = Math.PI / 2; P.pitch = P.roll = 0; }
  }; requestAnimationFrame(loop); }
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, wo: [WO.x, WO.z], moves: WIN.n }))()`;
const place = (x, z, yaw) => ev(`(() => { crashCancel(); FOOT.on = false; P.x = ${x}; P.z = ${z}; P.yaw = ${yaw}; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; recenter(P.x, P.z, true); return true; })()`);

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);

// 0: at home
{
  const h = await J(FP), s = await J("({ mesh: !!SKIRT.mesh, named: scene.children.filter(c => c.name === 'farline').length, n: SKIRT.n, beyond: typeof RG.beyond })");
  ok(h.hg === FPW.hg && h.hf === FPW.hf && h.hbio === FPW.hbio && h.sites === FPW.sites && h.yards === FPW.yards && h.moves === 0, `0 the Nordkinn's fingerprint (${h.hg} ${h.hf} ${h.hbio}, ${h.sites} sites, ${h.yards} yards)`);
  ok(!s.mesh && s.named === 0 && s.n === 0, "0 the Nordkinn draws no far line: no sheet is built, nothing of that name is in the scene");
}

// into the proving ground
await ev("TUT.stage = 99; GS.cash = 4321; save(); true");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WIN.auto = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; QG.on = false; renderer.setPixelRatio(1); true");
const day0 = await J("Math.floor(GS.hour / 24) * 24");
const hour = async h => { await ev(`GS.hour = ${day0 + h}; true`); await sleep(700); };
await hour(12);
const LZ = await J("({ x: RG.landing.x, z: RG.landing.z })");

// 1: the sheet
if (sec(1)) {
  const s = await J("__sheet()"), me = await J("({ ci: Math.round(P.x / SKIRT.S), cj: Math.round(P.z / SKIRT.S), wo: [WO.x, WO.z], uwo: [farU.uWO.value.x, farU.uWO.value.y] })");
  ok(errors.length === 0 && s.inScene && s.vis && s.N === 257 && s.S === 64 && s.fills === 1, `1 the proving ground boots with the sheet in the scene (${s.N} x ${s.N} nodes ${s.S} m apart, filled once in ${f1(s.ms)} ms), no page error` + errs());
  ok(s.ci === me.ci && s.cj === me.cj, `1 its middle is the rider's cell (${s.ci}, ${s.cj})`);
  ok(s.bad === 0 && s.badP === 0, `1 every node is the land's own height at its place (${s.bad} heights, ${s.badP} positions differ of ${s.N * s.N})`);
  ok(me.uwo[0] === me.wo[0] && me.uwo[1] === me.wo[1], `1 the shader cuts the sheet out of the window's square (uWO ${me.uwo}, WO ${me.wo})`);
  // along the window's edges, 30 m inside: the sheet's own height (the function + its snow) against the far terrain as drawn
  const e = await J(`(() => { const d = [], H1 = HALF - 30; for (let t = -HALF + 40; t <= HALF - 40; t += 64) for (const [x, z] of [[WO.x + H1, WO.z + t], [WO.x - H1, WO.z + t], [WO.x + t, WO.z + H1], [WO.x + t, WO.z - H1]]) { if (isSea(x, z) || groundAt(x, z) < 4) continue; d.push(Math.abs(skirtY(x, z) - farMeshY(x, z))); }
    d.sort((a, b) => a - b); return { n: d.length, med: d[d.length >> 1], p90: d[Math.floor(d.length * 0.9)], max: d[d.length - 1] }; })()`);
  ok(e.n > 150 && e.med < 0.6 && e.max < 3, `1 at ${e.n} land points along the window's four edges the sheet's height is the far terrain's: median ${f2(e.med)} m apart, nine in ten under ${f2(e.p90)}, worst ${f2(e.max)} m`);
}

// 2: the skyline across a move
const VIEWS = [
  // [hour, the window's x, the move, the rider's place, the way they look (degrees from the move's own), the eye's height]
  [12, 0, [0, 1], [-1500, 1530], 0, 2.2], [12, 0, [0, 1], [-1500, 1530], 35, 2.2], [12, 0, [0, 1], [-1500, 1530], 70, 2.2], [12, 0, [0, 1], [-1500, 1530], 0, 7],
  [12, 0, [0, 1], [1400, 1530], 0, 2.2], [12, 0, [0, 1], [1400, 1530], -35, 2.2],
  [12, 0, [0, -1], [-1500, -1530], 0, 7], [12, 0, [0, -1], [-1500, -1530], -70, 7],
  [12, 0, [1, 0], [1530, -900], 0, 2.2], [12, 0, [1, 0], [1530, 300], 35, 2.2], [12, 0, [-1, 0], [-1530, 300], 0, 2.2],
  [15, 0, [0, 1], [-1500, 1530], 0, 2.2], [15, 0, [0, 1], [-1500, 1530], 35, 7], [15, 0, [0, 1], [1400, 1530], 0, 2.2]
];
if (sec(2)) {
  errors.length = 0;
  await ev("windowMove((0 - WO.x) / WIN.step, 0); true");
  // twice: drawn straight to the canvas (the low preset's way: fog in the materials), then the frame the game shows on
  // every other preset (the post chain: fog from the depth buffer). The chain's fog misses the pixels an outline only
  // partly covers (their depth sample is the sky's), so the far terrain's own skyline carries a rim one pixel deep of
  // its unfogged colour that the sheet, drawn in the fog's colour, has not: across a move that rim comes and goes
  // where the two change hands. The outline itself is held to 3 px drawn straight; through the chain a column may
  // change over 4.
  // (Both were one less, 2 and 3, until 16.4b made the far country hills: wild's relief stands up to 200 m over the
  // old fell on the skyline, and where a move takes a hill from the sheet (the fog's flat colour) into the far
  // terrain (lit, fogged by its distance) a column now changes over 3 px in five of the fourteen views; with the
  // sheet hidden the same views went from 6 px to 16, so the sheet does more than it did, not less.)
  const chainOn = await J("!!(window.TLXPOST && TLXPOST.on())");
  let FH = 0, back = 0, backN = 0, backV = 0, cycles = 0, parts = 0; const held = [];
  for (const mode of ["direct", "chain"]) {
    if (mode === "chain" && !chainOn) { console.log("    (the post chain is off in this run: the chain's half is not judged)"); continue; }
    await ev(`window.__direct = ${mode === "direct"}; true`);
    let h0 = 0, worstOn = 0, worstOff = 0, seen = 0, mxOn = 0, mxOff = 0, sumOn = 0, sumOff = 0; const lines = [];
    for (const [h, wx, mv, at, off, eye] of VIEWS) {
      if (h !== h0) { await hour(h); h0 = h; }
      const yaw = Math.atan2(mv[0], mv[1]) + off * Math.PI / 180;
      const r = await J(`__pop(${at[0]}, ${at[1]}, ${yaw}, ${eye}, ${mv[0]}, ${mv[1]})`);
      lines.push(`    ${mode} hour ${h} from (${at}) eye ${eye} m, ${off} deg off the move (${mv}): sheet ${r.on.band} px (worst ${r.on.mx} of 255, ${r.on.n6} px over 6), hidden ${r.off.band} px (worst ${r.off.mx}, ${r.off.n6} px)`);
      worstOn = Math.max(worstOn, r.on.band); worstOff = Math.max(worstOff, r.off.band); mxOn = Math.max(mxOn, r.on.mx); mxOff = Math.max(mxOff, r.off.mx);
      for (const k of [r.backOn, r.backOff]) { cycles++; back = Math.max(back, k.mx); backN = Math.max(backN, k.n / k.px); if (k.n) { backV++; lines.push(`      stepped back: ${k.n} px of ${k.px} are not what they were (the worst ${k.mx} of 255)`); } }
      for (const k of r.held) if (!held.includes(k)) held.push(k); parts = r.parts;
      if (r.off.band > 2) seen++; sumOn += r.on.n6; sumOff += r.off.n6; FH = r.on.H;
    }
    console.log(lines.join("\n"));
    const lim = mode === "direct" ? 3 : 4, way = mode === "direct" ? "drawn straight to the canvas" : "through the post chain";
    ok(worstOn <= lim, `2 ${way}, with the sheet: in ${VIEWS.length} views across a move no column of the frame changes over more than ${lim} px (the deepest ${worstOn} px, the worst pixel ${mxOn} of 255)`);
    ok(worstOff >= 4 && seen >= 4, `2 ${way}, the sheet hidden: ${seen} of ${VIEWS.length} views change over more than 2 px in a column, the deepest ${worstOff} px (the worst pixel ${mxOff} of 255): the far terrain's outline ends at the square`);
    ok(sumOn * 3 < sumOff, `2 ${way}: over all the views ${sumOn} px change by more than 6 of 255 with the sheet, ${sumOff} without it (under a third)`);
  }
  await ev("window.__direct = false; true");
  ok(FH >= 700, `2 the frames compared are ${FH} rows deep`);
  // stepped back. What the game holds is held to the bit: every array, attribute and place a frame of the land is drawn
  // from hashes as it did before the step. The frame itself is held to one level of 255 on under a hundredth of its
  // pixels (beta 0608 #2): on a machine shared with twenty other headless browsers, twice in some 220 there-and-backs
  // of the probes (once drawn straight, once through the post chain; the tester saw it in 2 runs of 3), two to three
  // thousand pixels of the ground nearest the eye came back one level off. In the one caught with a net over the
  // scene, the game's side was the same to the bit (those hashes, and every scene object's matrix, visibility and
  // uniform, read before and after). What does it was not found; a thing left behind by a step (a strip of ground,
  // the sea's plane, the sheet) is whole rows of the frame and tens of levels, as the hidden sheet's lines above show.
  ok(held.length === 0 && parts >= 16, `2 stepped back, all ${parts} things the land's frame is drawn from are what they were, to the bit, in ${cycles} there-and-backs (the window's six arrays, the far terrain's five attributes, the sheet, the window, the shader's origin, the sea's plane)` + (held.length ? ": NOT " + held.join(", ") : ""));
  ok(back <= 1 && backN < 0.01, `2 stepped back, every view is the frame it was` + (backV ? ` to one level of 255: ${backV} of ${cycles} came back with up to ${(backN * 100).toFixed(2)}% of their pixels ${back} of 255 off (what the game holds is the same to the bit: the line above; the cause not found)` : ` (${cycles} there-and-backs, 0 of 255 the worst)`));
  // the sheet is seen in the fog's colour and no other: what it adds to a still view, looking away from the sun
  { let n = 0, near = 0, w = 0, k = 0;
    for (const h of [12, 15]) { await hour(h); for (const [x, z, deg] of [[-1500, -1530, 180], [-1500, -1530, 135], [-1500, -1530, 225], [1400, -1530, 180], [-1500, 1530, 60]]) { const r = await J(`__fogChk(${x}, ${z}, ${deg * Math.PI / 180}, 7)`); n += r.n; near += r.near; w = Math.max(w, r.worst); k++; } }
    const m = await J("({ chain: !!window.__chain, fog: SKIRT.mesh.material.uniforms.uFog === sky.material.uniforms.uFog, ch: SKIRT.mesh.material.uniforms.uChain === sky.material.uniforms.uChain, mf: !!SKIRT.mesh.material.fog })");
    ok(m.fog && m.ch && !m.mf, "2 the sheet is drawn in the sky dome's own fog colour, by the dome's own switch for the post chain, and not through the scene's fog");
    ok(n > 200 && near >= n * 0.8, `2 in ${k} still views away from the sun the sheet changes ${n} px, ${near} of them (${Math.round(near / Math.max(1, n) * 100)}%, over four in five) to within 10 of 255 of the fog's colour; the rest are the pixels its outline partly covers (the furthest ${Math.round(w)})` + (m.chain ? " (through the post chain)" : " (the post chain is off here)"));
  }
  ok(errors.length === 0, "2 no page error" + errs());
  await hour(12);
  if (STILLS) {
    await ev("windowMove((0 - WO.x) / WIN.step, 0); true");
    await place(-1500, 1530, 0.2); await sleep(2500); await shot("s1_looking_south_up_the_fell_before_the_window_steps");
    await ev("windowMove(0, 1); true"); await sleep(1500); await shot("s2_after_it_steps_south");
    await ev("SKIRT.mesh.visible = false; windowMove(0, -1); true"); await sleep(1500); await shot("s3_before_with_the_sheet_hidden");
    await ev("SKIRT.mesh.visible = true; true");
  }
}

// 3: the sea's plane
if (sec(3)) {
  await ev("windowMove((0 - WO.x) / WIN.step, 0); true");
  let w = 0, mx = 0; const V = [[1530, -900, 90], [1530, 300, 55], [1530, 300, 125], [1400, 1530, 60], [3000, 0, 90], [3000, -1500, 180], [3000, 1500, 0]];
  for (const [x, z, deg] of V) { const r = await J(`__seaChk(${x}, ${z}, ${deg * Math.PI / 180}, 2.2)`); w = Math.max(w, r.n6); mx = Math.max(mx, r.mx); }
  ok(w === 0 && mx <= 2, `3 in ${V.length} views up and along the fell the sea's plane shows nowhere: hidden, the frame is the same (${w} px over 6 of 255, the worst pixel ${mx})`);
}

// 4: in play
if (sec(4)) {
  errors.length = 0;
  await ev("windowMove((-2048 - WO.x) / WIN.step, 0); true");
  const Z = Math.round(LZ.z + 300);
  await place(-2048 + 900, Z, Math.PI / 2); await sleep(1200);
  const s0 = await J("__sheet()");
  await ev(`(() => { WIN.auto = true; const R = __rec; R.n = R.off = R.uwo = R.moves = R.ms = R.steps = R.sea = 0; R.msl = []; R.dts = []; R.lastWO = null; R.lastN = SKIRT.n; R.v = 55.6; R.z = ${Z}; R.on = true; return true; })()`);
  let q = null;
  for (let t = 0; t < 500; t++) { await sleep(200); q = await J("({ x: P.x, wo: WO.x, job: !!WIN.job, staged: WIN.staged, n: __rec.n })"); if (q.wo === 0 && !q.job && q.x > 1000) break; if (q.n > 9000) break; }
  await ev("__rec.v = 0; __rec.on = false; P.vx = 0; WIN.auto = false; true"); await sleep(500);
  const R = await J("__rec"), s1 = await J("__sheet()"), ride = q.x - (-2048 + 900);
  ok(q.wo === 0 && R.moves === 1, `4 a puppet at 200 km/h ${Math.round(ride)} m east: one staged move, the window at WO.x ${q.wo}`);
  ok(R.off === 0 && R.n > 100, `4 in each of ${R.n} frames the sheet's middle is within a cell of the rider`);
  ok(R.uwo === 0, `4 in every frame, the commit's among them, the shader's window is the window (${R.uwo} frames apart): the far terrain and the sheet change hands in one frame`);
  ok(!R.sea, `4 in every frame the sea's plane is under the rider, within a quad of its mesh, and stands on a whole number of quads (${R.sea || 0} frames not): its swell is the same swell`);
  ok(R.steps >= Math.floor(ride / 64) - 2 && s1.fills === s0.fills, `4 the sheet stepped ${R.steps} times (a step every 64 m) and was never filled whole again; the longest step ${f2(R.ms)} ms`);
  // a step's time is the wall clock's (performance.now round it): on a machine shared with twenty other browsers one
  // step in a ride is caught by the scheduler and reads 30 ms and over (beta 0608 #4: 35.9 ms; 5.0 alone). Nine steps in
  // ten are held to 12 ms always; the longest only when the ride's own frames say the machine is quiet.
  { const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; }, s = R.msl.slice().sort((x, y) => x - y), p90 = s.length ? s[Math.floor((s.length - 1) * 0.9)] : 99, fdt = med(R.dts);
    ok(s.length > 5 && p90 < 12, `4 nine in ten of the sheet's ${s.length} steps under 12 ms (the median ${f2(med(s))}, nine in ten under ${f2(p90)})`);
    if (fdt < 40) ok(R.ms < 12, `4 no step of the sheet over 12 ms (${f2(R.ms)}; the ride's median frame ${f1(fdt)} ms)`);
    else console.log(`NOT JUDGED 4 no step of the sheet over 12 ms: the longest read ${f2(R.ms)} ms, but the ride's median frame was ${f1(fdt)} ms on this machine (40 and over: shared), and a step's time is the wall clock's`); }
  ok(s1.bad === 0 && s1.badP === 0, `4 after the ride every node is still the land's own height at its place (${s1.bad} heights, ${s1.badP} positions differ)`);
  // the walker
  await ev(`(() => { FOOT.on = true; FOOT.x = P.x + 700; FOOT.z = P.z - 500; FOOT.y = surf(FOOT.x, FOOT.z); return true; })()`); await sleep(900);
  const w = await J("({ s: __sheet(), ci: Math.round(FOOT.x / SKIRT.S), cj: Math.round(FOOT.z / SKIRT.S), pi: Math.round(P.x / SKIRT.S) })");
  ok(w.s.ci === w.ci && w.s.cj === w.cj && w.ci !== w.pi && w.s.bad === 0, `4 on foot 860 m from the sled the sheet's middle is the walker's cell (${w.s.ci}, ${w.s.cj}), its nodes the land's`);
  await ev("FOOT.on = false; true"); await sleep(600);
  // a jump of more than the sheet's width (the window held: what a jump does to the window is 16.3b2b3)
  const f0 = await J("SKIRT.fills");
  await ev(`(() => { P.x += 257 * 64 + 640; P.y = 600; P.vx = P.vz = P.vy = 0; CRASH.cool = 1; return true; })()`); await sleep(700);
  const j = await J("__sheet()");
  ok(j.fills === f0 + 1 && j.bad === 0 && j.badP === 0, `4 the rider put down more than the sheet's width away: it is filled whole (${f1(j.ms)} ms) and is the land's`);
  await place(-2048 + 900, Z, Math.PI / 2); await sleep(900);
  ok(errors.length === 0, "4 no page error" + errs());
}

// 5: what it costs
if (sec(5)) {
  await ev("windowMove((-2048 - WO.x) / WIN.step, 0); true");
  await place(-2048 + 900, Math.round(LZ.z + 300), Math.PI / 2); await sleep(2000);
  await install(ev);
  const on = [], off = [], info = {};
  for (let k = 0; k < 3; k++) {
    await ev("SKIRT.mesh.visible = true; true"); await sleep(500); const a = await collect(ev, 3, sleep); on.push(a.gpuP10); info.on = a;
    await ev("SKIRT.mesh.visible = false; true"); await sleep(500); const b = await collect(ev, 3, sleep); off.push(b.gpuP10); info.off = b;
  }
  await ev("SKIRT.mesh.visible = true; true");
  // counted exactly: the same view drawn twice in one task, the sheet shown and hidden
  const dc = await J(`(() => { const c = __cam, o = {}; for (const on of [true, false]) { SKIRT.mesh.visible = on; __snap(P.x, P.z, Math.PI / 2, 2.2); o[on ? "on" : "off"] = [renderer.info.render.calls, renderer.info.render.triangles]; } SKIRT.mesh.visible = true; __park(); return o; })()`);
  const cost = Math.min(...on) - Math.min(...off), scat = Math.max(Math.max(...on) - Math.min(...on), Math.max(...off) - Math.min(...off));
  console.log(`    GPU ms a frame, p10 of three 3 s runs each: shown ${on.join(" / ")}, hidden ${off.join(" / ")}`);
  ok(dc.on[0] - dc.off[0] === 1 && dc.on[1] - dc.off[1] === 256 * 256 * 2, `5 the sheet is one draw call of ${dc.on[1] - dc.off[1]} triangles (${dc.on[0]} calls with it, ${dc.off[0]} without, the same view drawn twice)`);
  if (on.every(v => v > 0) && scat <= 0.3) ok(cost < 0.3, `5 the sheet costs ${f2(cost)} ms of GPU a frame (under 0.3; the timer's own scatter ${f2(scat)})`);
  else console.log(`NOT JUDGED 5 the sheet's GPU cost: ${f2(cost)} ms by the best of three, but the timer scatters ${f2(scat)} ms between runs of the same picture on this machine (or gave nothing)`);
}

console.log(fails ? `FAILED: ${fails}` : "all passed");
await done(fails ? 1 : 0);
