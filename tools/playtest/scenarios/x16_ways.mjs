// Expansion 16.1b2c1: the other two ways to ride in another land, and two things the Nordkinn left behind there.
// The proving ground was only ever ridden by keyboard (x16_proving step 7, x16_boats step 4). Here the same ride, off,
// walk, on is done by a pad and by touch, and the skiff is boarded and left by both. Also: the minimap's panel said
// "NO FERRY" in a land that has no ferry to miss, and genWorld's birch shelter (and the stray birches and the pines)
// read the Nordkinn's x/z bounds, which gave the proving ground a wood by accident.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_ways.mjs  (NOSTILLS=1: no stills)
//  0 at home: the trees' fingerprint (every birch and pine, to the bit), the minimap's panel names the ferry
//  1 the proving ground: no wood (no birch cell on the ground grid, no birch, no pine), snow where the wood stood
//  2 the minimap's panel says nothing of a ferry there and takes no room; a sack carried over is not handed in at the landing and still shows
//  3 pad (Xbox, then the names on a DualSense): ride 150 m on the trigger, a trench, brake, off, walk, on
//  4 touch: the same on the GAS pedal, the GET OFF pill, the stick and GET ON; no key or pad name in a hint
//  5 the skiff at the landing's jetty: aboard and off by pad, aboard and off by touch
//  6 home again: the ground's fingerprint, the trees' fingerprint, the ferry back on the panel
import { boot, reload, ev, raw, sleep, shot, done, send, padSet, padOff, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const WANT = { hg: "33b5a760", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4053 };
// every birch and pine of the Nordkinn: counts, and a hash over each cell's instance matrices (place, yaw, size)
const TREES = { birch: 25560, pine: 14291, hb: "31bd63ba", hp: "59829fa4" };   // read off origin/main at 20b7a2e (v316), before the woods moved into the row
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const cells = L => { let n = 0, x = 2166136261; for (const c of L) { n += c.tm.count; const u = new Uint32Array(c.tm.instanceMatrix.array.buffer, 0, c.tm.count * 16); for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } } return [n, (x >>> 0).toString(16)]; };
  let wood = 0; for (let i = 0; i < bio.length; i++) if (bio[i] === 2) wood++;
  const B = cells(birchCells), Pn = cells(pineCells);
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id, wood, birch: B[0], hb: B[1], pine: Pn[0], hp: Pn[1], bcells: birchCells.length, pcells: pineCells.length };
})()`;
const BAR = `(() => { const el = $("mailBar"), r = el.getBoundingClientRect(); return { t: el.textContent, h: Math.round(r.height), shown: getComputedStyle(el).display !== "none", wrap: getComputedStyle($("mapWrap")).display !== "none" }; })()`;
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|undefined/i;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const poll = async (expr, ms = 15000, step = 200) => { for (let t = 0; t < ms; t += step) { if (await ev(expr)) return true; await sleep(step); } return false; };
const hint = () => ev(`(() => { const a = $("wnHint"), b = $("hint"); return ((a && !a.hidden ? a.textContent : "") + " | " + (b && !b.hidden ? b.textContent : "")).replace(/\\s+/g, " "); })()`);
const XBOX = undefined, DS = "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)";
const press = async (i, id) => { await padSet({ [i]: 1 }, [0, 0, 0, 0], id); await sleep(260); await padSet({}, [0, 0, 0, 0], id); };
// a finger: pointer events of type touch on an element (the game's touch controls listen for these)
const ptr = (sel, type, fx = 0.5, fy = 0.5, id = 5, dx = 0, dy = 0) => raw(`(() => { const el = document.querySelector(${JSON.stringify(sel)}), r = el.getBoundingClientRect();
  el.dispatchEvent(new PointerEvent(${JSON.stringify(type)}, { bubbles: true, cancelable: true, pointerId: ${id}, pointerType: "touch", clientX: r.left + r.width * ${fx} + ${dx}, clientY: r.top + r.height * ${fy} + ${dy} })); return true; })()`);
const tapEl = async sel => { await ptr(sel, "pointerdown"); await sleep(140); await ptr(sel, "pointerup"); };
const pk = `(x, z) => { const ix = Math.round((x + HALF) / CELL), iz = Math.round((z + HALF) / CELL); return packOf(depthAt(ix, iz), freshAt(ix, iz)); }`;
// start a ride inland from the landing on untouched snow; record the line
const rideSetup = lane => ev(`(() => { crashCancel(); FOOT.on = false; P.x = depot.x + 12; P.z = depot.z + ${lane}; P.y = surf(P.x, P.z) + 0.2; P.vx = P.vz = P.vy = 0; P.yaw = Math.PI / 2; camState.yaw = P.yaw; recenter(P.x, P.z, true);
  GS.fuel = Math.max(GS.fuel, 20); GS.warmth = 100; GS.storm = 0; window.__p0 = [P.x, P.z]; window.__trk = []; clearInterval(window.__trkT);
  window.__trkT = setInterval(() => { try { window.__tl("CRASH.cool = 1; GS.warmth = 100; window.__trk.push([P.x, P.z]); 0"); } catch (e) { } }, 250); return true; })()`);
const rideRead = () => J(`(() => { clearInterval(window.__trkT); const T = window.__trk, p0 = window.__p0, pk = ${pk};
  let n = 0, sum = 0; for (const [x, z] of T) { const d = Math.hypot(x - p0[0], z - p0[1]); if (d < 40 || Math.hypot(x - P.x, z - P.z) < 15) continue; let m = 0; for (let o = -0.5; o <= 0.5; o += 0.25) m = Math.max(m, pk(x, z + o)); n++; sum += m; }
  return { dist: Math.round(Math.hypot(P.x - p0[0], P.z - p0[1])), n, mean: n ? +(sum / n).toFixed(2) : 0, crash: CRASH.on, foot: FOOT.on, fin: isFinite(P.x + P.y + P.z + camera.position.x) }; })()`);
const gone = d => `Math.hypot(P.x - window.__p0[0], P.z - window.__p0[1]) >= ${d}`;
const beside = () => ev(`(() => { const dx = P.x - FOOT.x, dz = P.z - FOOT.z, d = Math.hypot(dx, dz) || 1; FOOT.x = P.x - dx / d * 2.2; FOOT.z = P.z - dz / d * 2.2; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.sp = 0; return true; })()`);

await boot();
await ev("tutSkip(); true"); await sleep(1200);
await ev(`(() => { TUT.stage = 99; crashCancel(); FOOT.on = true; GS.cash = 30000; GS.delivered = 12; GS.warmth = 100; save(); return true; })()`);
await sleep(900);

// 0: at home
const fp0 = await J(FP);
console.log("0 home", JSON.stringify(fp0));
ok(fp0.hg === WANT.hg && fp0.hf === WANT.hf && fp0.hbio === WANT.hbio, "0 at home: the ground's fingerprint");
ok(fp0.birch === TREES.birch && fp0.pine === TREES.pine && fp0.hb === TREES.hb && fp0.hp === TREES.hp, "0 at home: every birch and pine where it always stood (" + fp0.birch + " birches " + fp0.hb + ", " + fp0.pine + " pines " + fp0.hp + ")");
const bar0 = await J(BAR);
ok(/FERRY/.test(bar0.t) && /MAIL/.test(bar0.t) && bar0.shown, "0 at home the minimap's panel names the ferry and the mail (\"" + bar0.t + "\")");
const home = JSON.parse(await stored());
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";

// 1: no wood
errors.length = 0;
await reload(plant); await sleep(2500);
ok((await J("RG.id")) === "proving" && errors.length === 0, "1 the proving ground boots, no page error" + errs());
await ev("GS.hour = Math.floor(GS.hour / 24) * 24 + 12; GS.storm = 0; GS.warmth = 100; GS.cash = 30000; true"); await sleep(500);
const fp1 = await J(FP);
console.log("1 proving", JSON.stringify(fp1));
ok(fp1.wood === 0, "1 no wood on the ground grid (" + fp1.wood + " birch cells; the Nordkinn's shelter bounds are the Nordkinn's)");
ok(fp1.birch === 0 && fp1.pine === 0 && fp1.bcells === 0 && fp1.pcells === 0, "1 no birch and no pine stands on the fell (" + fp1.birch + " birches, " + fp1.pine + " pines)");
const snow = await J(`(() => { let n = 0, bad = 0, thin = 0; for (let k = 0; k < 400; k++) { const x = depot.x + 200 + (k % 20) * 150, z = -3000 + Math.floor(k / 20) * 300; if (isSea(x, z)) continue; n++; const d = sampleG(freshG, x, z); if (!isFinite(d)) bad++; if (d < 0.05 && slopeAt(x, z, 8) < 0.3) thin++; } return { n, bad, thin }; })()`);
ok(snow.n > 200 && snow.bad === 0, "1 the snow is a number everywhere sampled (" + snow.n + " spots)");

// 2: the minimap's panel
await ev("FOOT.on = true; FOOT.x = P.x + 3; FOOT.z = P.z; FOOT.y = surf(FOOT.x, FOOT.z); GS.mail = []; true"); await sleep(900);
const bar1 = await J(BAR);
console.log("2 panel", JSON.stringify(bar1));
ok(!/FERRY/i.test(bar1.t), "2 on foot at the landing the minimap's panel says nothing of a ferry (\"" + bar1.t + "\")");
ok(bar1.wrap && (!bar1.shown || bar1.h === 0), "2 and with no mail in hand it takes no room under the dial (shown " + bar1.shown + ", " + bar1.h + " px)");
if (STILLS) { await ev(`$("toasts").style.visibility = "hidden"; true`); await sleep(300); await shot("01_landing_foot_minimap"); }
const cash2 = await J("GS.cash");
await ev(`GS.mail = [{ id: 901, n: 3, v: 40, misses: 0, forId: "x", born: +GS.hour.toFixed(3), from: [] }]; MAILHUD.k = ""; true`); await sleep(900);
const bar2 = await J(BAR), sack = await J("({ n: GS.mail.length, cash: GS.cash, near: GS.near && GS.near.id })");
ok(sack.n === 1 && sack.cash === cash2 && sack.near === "landing", "2 a sack carried over is not handed in at the landing: no post and no boat there, it rides home (" + JSON.stringify(sack) + ")");
ok(/MAIL 3/.test(bar2.t) && !/FERRY/i.test(bar2.t) && bar2.shown && errors.length === 0, "2 and it still shows as mail, with no ferry beside it (\"" + bar2.t + "\")" + errs());
await ev(`GS.mail = []; MAILHUD.k = ""; true`); await sleep(400);

// 3: pad
errors.length = 0;
await rideSetup(40); await padSet({}, [0, 0, 0, 0]); await sleep(500);
await padSet({ 7: 1 }, [0, 0, 0, 0]);
const rodeP = await poll(gone(160), 60000, 300);
await padSet({ 6: 1 }, [0, 0, 0, 0]);
const stopP = await poll("Math.hypot(P.vx, P.vz) < 1.2", 20000, 100);
await padSet({}, [0, 0, 0, 0]); await sleep(400);
let r = await rideRead(); console.log("3 pad ride", JSON.stringify(r), "dev", await ev("INP.dev"));
ok(rodeP && r.dist >= 150 && !r.crash && r.fin, "3 pad: the right trigger rides " + r.dist + " m inland");
ok(r.n >= 5 && r.mean > 0.5, "3 pad: a pressed trench behind it (pack " + r.mean + " over " + r.n + " points)");
ok(stopP, "3 pad: the left trigger stops it");
if (STILLS) await shot("02_pad_fell");
let hr = await hint();
await press(4);
const offP = await poll("FOOT.on && !DMT.on", 20000, 250); await sleep(600);
ok(offP, "3 pad: LB gets the rider off");
let hf = await hint(); console.log("3 pad foot hint:", hf);
ok(/LB/.test(hf) && !BAD.test(hf) && !/\bQ:/.test(hf), "3 pad: the on-foot line names LB and none of the Nordkinn's words");
let f0 = await J("[FOOT.x, FOOT.z]");
await padSet({ 7: 1 }, [0, 0, 0, 0]); await poll(`Math.hypot(FOOT.x - ${f0[0]}, FOOT.z - ${f0[1]}) > 2.5`, 25000, 250); await padSet({}, [0, 0, 0, 0]);
let wd = await J(`+Math.hypot(FOOT.x - ${f0[0]}, FOOT.z - ${f0[1]}).toFixed(1)`);
ok(wd >= 2.5, "3 pad: and walks (" + wd + " m)");
await padSet({ 7: 1 }, [0, 0, 0, 0], DS); await sleep(500); await padSet({}, [0, 0, 0, 0], DS);   // the brand is read off the pad that was last pressed
await beside(); await sleep(600);
hf = await hint(); console.log("3 DualSense foot hint:", hf);
ok(/L1/.test(hf) && !/LB/.test(hf), "3 pad: on a DualSense the same line names L1");
await press(4, DS);
const onP = await poll("!FOOT.on && !MNT.on", 25000, 250);
ok(onP, "3 pad: L1 gets back on");
ok(errors.length === 0, "3 pad: no page error" + errs());
await padOff(); await sleep(300);

// 4: touch
errors.length = 0;
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await ev(`SET.touch = "on"; setTouchUI(); true`); await sleep(400);
await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 640, y: 120, id: 3 }] }); await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(400);
const dev = await ev("INP.dev"); if (dev !== "touch") { console.log("  (INP.dev was " + dev + " after a real touch: set by hand)"); await ev(`INP.dev = "touch"; true`); }
await rideSetup(-40); await sleep(500);
const tc0 = await J(`({ on: TC.on, gas: !!$("tcGas").offsetWidth, q: !$("tcQ").hidden, qt: $("tcQ").textContent, cap: $("tcStickCap").textContent })`);
console.log("4 touch riding", JSON.stringify(tc0));
ok(tc0.on && tc0.gas && tc0.q && /GET OFF/.test(tc0.qt), "4 touch: riding shows the GAS pedal and the GET OFF pill");
await ptr("#tcGas", "pointerdown", 0.5, 0.1, 6);
const thr = await J("TC.thr");
const rodeT = await poll(gone(160), 60000, 300);
if (STILLS) await shot("03_touch_fell");
await ptr("#tcGas", "pointerup", 0.5, 0.1, 6);
await ptr("#tcBrk", "pointerdown", 0.5, 0.5, 7);
const stopT = await poll("Math.hypot(P.vx, P.vz) < 1.2", 20000, 100);
await ptr("#tcBrk", "pointerup", 0.5, 0.5, 7); await sleep(400);
r = await rideRead(); console.log("4 touch ride", JSON.stringify(r), "thr", thr);
ok(thr > 0.9 && rodeT && r.dist >= 150 && !r.crash && r.fin, "4 touch: the GAS pedal rides " + r.dist + " m inland");
ok(r.n >= 5 && r.mean > 0.5, "4 touch: a pressed trench behind it (pack " + r.mean + " over " + r.n + " points)");
ok(stopT, "4 touch: the BRAKE pedal stops it");
await tapEl("#tcQ");
const offT = await poll("FOOT.on && !DMT.on", 20000, 250); await sleep(600);
ok(offT, "4 touch: GET OFF gets the rider off");
hf = await hint(); const tb = await J(`({ on: !$("tcOn").hidden, t: $("tcOn").textContent, cap: $("tcStickCap").textContent })`);
console.log("4 touch foot hint:", hf, JSON.stringify(tb));
ok(tb.on && /GET ON/.test(tb.t), "4 touch: on foot beside the sled the GET ON button shows");
ok(/tap GET ON/i.test(hf) && !/\b(Q|LB|L1|E):/.test(hf) && !BAD.test(hf), "4 touch: the on-foot line speaks in button names and none of the Nordkinn's words");
f0 = await J("[FOOT.x, FOOT.z]");
await ev(`(() => { const z = $("touch").getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 8, pointerType: "touch", clientX: z.left + z.width * 0.2, clientY: z.top + z.height * 0.7 }; $("gl").dispatchEvent(new PointerEvent("pointerdown", o)); o.clientY -= 70; $("gl").dispatchEvent(new PointerEvent("pointermove", o)); return true; })()`);
const stk = await J("({ a: TC.active, s: TC.sthr })");
await poll(`Math.hypot(FOOT.x - ${f0[0]}, FOOT.z - ${f0[1]}) > 2.5`, 25000, 250);
await ev(`$("gl").dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 8, pointerType: "touch" })); true`);
wd = await J(`+Math.hypot(FOOT.x - ${f0[0]}, FOOT.z - ${f0[1]}).toFixed(1)`);
ok(stk.a && stk.s > 0.8 && wd >= 2.5, "4 touch: the stick pushed up walks (" + wd + " m)");
await beside(); await sleep(500);
await tapEl("#tcOn");
const onT = await poll("!FOOT.on && !MNT.on", 25000, 250);
ok(onT, "4 touch: GET ON gets back on");
ok(errors.length === 0, "4 touch: no page error" + errs());

// 5: the skiff at the landing's jetty, by pad and by touch
errors.length = 0;
await ev("GS.cash = 30000; TLXB.buy(); true"); await sleep(600);
const BOATS = `TLX.state("vehicles").owned.filter(r => r.id === TLXB.ROW.id)`;
const bt = await J(`(() => { const r = ${BOATS}[0]; return r ? { uid: r.uid, x: r.x, z: r.z } : null; })()`);
ok(!!bt, "5 a skiff bought at the landing");
const onJetty = () => ev(`(() => { const D = TLXB.DOCKS[0], fx = Math.sin(D.yaw), fz = Math.cos(D.yaw), sd = Math.sign((${bt.x} - D.x) * fz - (${bt.z} - D.z) * fx) || 1, u = D.len - 3.1, v = sd * 0.6;
  crashCancel(); FOOT.on = true; FOOT.x = D.x + fz * v + fx * u; FOOT.z = D.z - fx * v + fz * u; FOOT.yaw = D.yaw; FOOT.y = walkFloor(FOOT.x, FOOT.z); FOOT.sp = 0; recenter(FOOT.x, FOOT.z, true); GS.warmth = 100; return 1; })()`);
const aboard = () => J(`({ foot: FOOT.on, pin: VEH.cur && VEH.cur.pin, sea: isSea(P.x, P.z), dep: +TLXB.depthAt(P.x, P.z).toFixed(2), fin: [P.x, P.y, P.z, P.yaw, camera.position.x, camera.position.y].every(v => typeof v === "number" && isFinite(v)) })`);
const ashore = () => J(`({ foot: FOOT.on, fl: TLXB.floorAt(FOOT.x, FOOT.z), sea: isSea(FOOT.x, FOOT.z), fin: isFinite(FOOT.x + FOOT.y + FOOT.z) })`);
if (bt) {
  // pad
  await ev(`SET.touch = "off"; setTouchUI(); true`); await padSet({}, [0, 0, 0, 0]); await sleep(300);
  await onJetty(); await sleep(1400);
  await padSet({ 5: 1 }, [0, 0, 0, 0]); await sleep(300); await padSet({}, [0, 0, 0, 0]); await sleep(500);   // a press: the pad is the device in hand again
  hf = await hint(); console.log("5 pad jetty hint:", hf);
  ok(/LB/.test(hf) && /skiff/i.test(hf) && !BAD.test(hf), "5 pad: on the planks the line names LB and the skiff");
  await press(4); await poll("MNT.on || !FOOT.on", 4000, 100); await poll("!MNT.on && !FOOT.on", 25000, 250); await sleep(400);
  let s = await aboard();
  ok(!s.foot && s.pin === "boat" && s.sea && s.dep > 0.4 && s.fin, "5 pad: LB steps aboard and she floats (" + JSON.stringify(s) + ")");
  await press(4); await poll("DMT.on || FOOT.on", 4000, 100); await poll("FOOT.on && !DMT.on", 25000, 250); await sleep(500);
  s = await ashore();
  ok(s.foot && s.fin && (s.fl !== null || !s.sea), "5 pad: LB steps off again onto " + (s.fl !== null ? "the jetty" : "the shore") + " (" + JSON.stringify(s) + ")");
  await padOff(); await sleep(300);
  // touch
  await ev(`SET.touch = "on"; setTouchUI(); INP.dev = "touch"; true`); await sleep(300);
  await onJetty(); await sleep(1400);
  hf = await hint(); const b2 = await J(`({ on: !$("tcOn").hidden, t: $("tcOn").textContent })`);
  console.log("5 touch jetty hint:", hf, JSON.stringify(b2));
  ok(b2.on && /tap GET ON/i.test(hf) && !/\b(Q|LB|L1|E):/.test(hf) && !BAD.test(hf), "5 touch: on the planks the line speaks in button names (button \"" + b2.t + "\")");
  await tapEl("#tcOn"); await poll("MNT.on || !FOOT.on", 4000, 100); await poll("!MNT.on && !FOOT.on", 25000, 250); await sleep(400);
  s = await aboard(); const q2 = await J(`({ q: !$("tcQ").hidden, t: $("tcQ").textContent })`);
  ok(!s.foot && s.pin === "boat" && s.sea && s.fin, "5 touch: the button steps aboard (" + JSON.stringify(s) + ")");
  ok(q2.q, "5 touch: aboard, the pill to get off shows (\"" + q2.t + "\")");
  if (STILLS) await shot("04_touch_aboard");
  await tapEl("#tcQ"); await poll("DMT.on || FOOT.on", 4000, 100); await poll("FOOT.on && !DMT.on", 25000, 250); await sleep(500);
  s = await ashore();
  ok(s.foot && s.fin && (s.fl !== null || !s.sea), "5 touch: and the pill steps off again (" + JSON.stringify(s) + ")");
  ok(errors.length === 0, "5 no page error" + errs());
}
await ev(`SET.touch = "off"; setTouchUI(); crashCancel(); FOOT.on = false; save(); true`); await sleep(400);
await send("Emulation.setTouchEmulationEnabled", { enabled: false });

// 6: home again
errors.length = 0;
await reload(home); await sleep(2000);
const fp6 = await J(FP);
if (fp6.hg !== WANT.hg || fp6.hb !== TREES.hb) console.log("  got", JSON.stringify(fp6));
ok(fp6.rg === "nordkinn" && fp6.hg === WANT.hg && fp6.hf === WANT.hf && fp6.hbio === WANT.hbio && fp6.sites === WANT.sites && fp6.yards === WANT.yards, "6 home again: the Nordkinn's fingerprint (ground " + fp6.hg + ", fresh " + fp6.hf + ", bio " + fp6.hbio + ", " + fp6.sites + " sites, " + fp6.yards + " yards)");
ok(fp6.birch === TREES.birch && fp6.pine === TREES.pine && fp6.hb === TREES.hb && fp6.hp === TREES.hp, "6 and every birch and pine where it always stood (" + fp6.birch + " " + fp6.hb + ", " + fp6.pine + " " + fp6.hp + ")");
await ev("FOOT.on = true; true"); await sleep(900);
const bar6 = await J(BAR);
ok(/FERRY/.test(bar6.t) && bar6.shown && errors.length === 0, "6 the ferry is back on the minimap's panel (\"" + bar6.t + "\")" + errs());

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
