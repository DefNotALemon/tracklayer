// Tracklayer CDP playtest library. Import from a scenario run by tools/playtest/run.sh:
//
//   import { boot, ev, hold, tap, shot, st, sideCam, camOff, park, done } from "../lib.mjs";
//   await boot();                       // load page, wait for the title, launch a fresh game, hide help
//   await hold("KeyW", 5000);           // hold a key for 5 s of WALL time
//   console.log(await st());            // rider/sled state snapshot
//   await shot("01_after");             // JPEG into $OUT
//   await done();                       // prints page errors, closes, exits
//
// ev(expr) runs inside the game's IIFE (window.__tl), so every internal is reachable: GS, P, FOOT, V, SLEDS,
// camera, renderer, gameClock... Headless runs at ~0.6x game speed (dt capped at 0.05): time and speed results
// by gameClock, never wall time (see timed()). Starting state is a brand-new save (fresh Chrome profile).
import fs from "node:fs";
export const OUT = process.env.OUT || "./shots";
const URL = process.env.TL_URL, PORT = process.env.TL_CDP;
fs.mkdirSync(OUT, { recursive: true });
export const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = new Map();
export const errors = [];
// A <script> that fails to LOAD is not a page error: the game boots without that system (seen 18 Nov with several
// headless Chromes at once: twice in a dozen runs tlx-plow.js never ran, TLX.state("plow") was null, "page errors:
// none"). Script requests that fail are noted here, and launch() loads the page again (twice at most) before a
// scenario sees a game with a system missing; what still fails after that is printed and counted as a page error.
const netReq = new Map(), netFail = [];
// A scenario that needs CDP events (Fetch.requestPaused to fail a script on purpose: x16_loadretry.mjs) pushes a
// function here; it is called with every event message ({ method, params }).
export const cdpHooks = [];
export const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
export async function ev(expr) {
  const r = await send("Runtime.evaluate", { expression: "window.__tl(" + JSON.stringify(expr) + ")", returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error("ev failed: " + expr.slice(0, 120) + " :: " + (r.exceptionDetails.exception?.description || JSON.stringify(r.exceptionDetails)).slice(0, 500));
  return r.result?.value;
}
export async function raw(expr) {
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error("raw failed: " + (r.exceptionDetails.exception?.description || "").slice(0, 500));
  return r.result?.value;
}
export async function shot(name, quality = 85) {
  const r = await send("Page.captureScreenshot", { format: "jpeg", quality });
  const f = `${OUT}/${name}.jpg`; fs.writeFileSync(f, Buffer.from(r.data, "base64")); return f;
}
const VK = { KeyW: 87, KeyS: 83, KeyA: 65, KeyD: 68, KeyQ: 81, KeyE: 69, KeyR: 82, KeyF: 70, KeyH: 72, KeyM: 77, KeyT: 84, KeyB: 66, KeyV: 86, KeyC: 67, KeyG: 71, KeyJ: 74, KeyK: 75, KeyL: 76, KeyN: 78, KeyP: 80, KeyX: 88, KeyZ: 90, KeyI: 73, KeyO: 79, KeyU: 85, KeyY: 89,
  Space: 32, ShiftLeft: 16, ControlLeft: 17, Enter: 13, Escape: 27, Tab: 9, ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39,
  Digit1: 49, Digit2: 50, Digit3: 51, Digit4: 52, Digit5: 53, Digit6: 54, Digit7: 55, Digit8: 56, Digit9: 57, Digit0: 48 };
const keyName = code => code.startsWith("Key") ? code.slice(3).toLowerCase() : code.startsWith("Digit") ? code.slice(5) : code === "Space" ? " " : code.replace("Left", "");
export const key = (type, code) => send("Input.dispatchKeyEvent", { type, code, key: keyName(code), windowsVirtualKeyCode: VK[code] || 0 });
export const down = code => key("keyDown", code);
export const up = code => key("keyUp", code);
export async function tap(code, ms = 70) { await down(code); await sleep(ms); await up(code); }
export async function hold(codes, ms) { codes = [].concat(codes); for (const c of codes) await down(c); await sleep(ms); for (const c of codes) await up(c); }
export async function click(x, y) { for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); }

// One snapshot of what matters for walking / riding / progression. Extend freely.
export const st = async () => JSON.parse(await ev(`JSON.stringify({
  t: +gameClock.toFixed(2), onFoot: !!FOOT.on, ski: !!FOOT.ski,
  foot: FOOT.on ? { x: +FOOT.x.toFixed(1), z: +FOOT.z.toFixed(1), sp: +FOOT.sp.toFixed(2), tired: +(FOOT.tired||0).toFixed(2), strain: +(FOOT.strain||0).toFixed(2) } : null,
  sled: { id: GS.own.sled, x: +P.x.toFixed(1), z: +P.z.toFixed(1), mph: +(Math.hypot(P.vx||0, P.vz||0) * 2.237).toFixed(1) },
  cash: Math.round(GS.cash), delivered: GS.delivered, rank: rankOf(GS.delivered).name, fuel: +(GS.fuel||0).toFixed(1), hour: +(GS.hour % 24).toFixed(2)
})`));

// Measure over GAME time: hold keys until gameClock advanced by `gameSecs`, sampling fn() each ~0.5 s game.
export async function timed(codes, gameSecs, fn = st) {
  codes = [].concat(codes); const t0 = await ev("gameClock"), samples = [];
  for (const c of codes) await down(c);
  try { for (;;) { await sleep(300); const t = await ev("gameClock"); samples.push(await fn()); if (t - t0 >= gameSecs) break; } }
  finally { for (const c of codes) await up(c); }
  return samples;
}

// Camera override for stills: sideCam(() => [x,y,z] target expr string, dist, height, yaw offset). camOff() restores.
let camHooked = false;
export async function sideCam(targetExpr = "[FOOT.on ? FOOT.x : P.x, (FOOT.on ? FOOT.y : P.y) + 0.8, FOOT.on ? FOOT.z : P.z]", dist = 2.8, h = 2, yawOff = 1.5708) {
  if (!camHooked) { await ev(`(() => { const _r = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv) window.camOv(c); _r(s, c); }; return true; })()`); camHooked = true; }
  await ev(`window.camOv = c => { const T = ${targetExpr}, yaw = (FOOT.on ? FOOT.yaw : P.yaw) + ${yawOff}; c.position.set(T[0] + Math.sin(yaw) * ${dist}, T[1] + ${h}, T[2] + Math.cos(yaw) * ${dist}); c.lookAt(T[0], T[1] + 0.2, T[2]); }; true`);
  await sleep(250);
}
export const camOff = () => ev("window.camOv = null; true");

// Teleport the sled to open, gentle, obstacle-free ground near (cx, cz). Returns {x,z} or null.
export const park = (cx = "P.x + 400", cz = "P.z + 300") => ev(`(() => {
  const cx = ${cx}, cz = ${cz};
  for (let r = 0; r < 1500; r += 20) for (let a = 0; a < 6.28; a += 0.5) {
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    if (isSea(x, z) || (typeof isWater === "function" && isWater(x, z))) continue;
    if (Math.abs(groundAt(x + 20, z) - groundAt(x - 20, z)) > 1.2 || Math.abs(groundAt(x, z + 20) - groundAt(x, z - 20)) > 1.2) continue;
    if (obNear(x, z, 30)) continue;
    P.x = x; P.z = z; P.y = surf(x, z) + 0.3; P.vx = P.vz = P.vy = 0; P.yaw = 0; recenter(x, z, true);
    return { x: Math.round(x), z: Math.round(z) };
  }
  return null; })()`);

export async function boot({ width = 1280, height = 720, dsf = 1, launch: doLaunch = true } = {}) {
  const r = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" }); const p = await r.json();
  ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data);
    if (d.method) for (const h of cdpHooks) { try { h(d); } catch (e) { } }
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result || {}); pend.delete(d.id); }
    else if (d.method === "Network.requestWillBeSent") { if (d.params.type === "Script") netReq.set(d.params.requestId, d.params.request.url); }
    else if (d.method === "Network.loadingFailed") { if (netReq.has(d.params.requestId) && !d.params.canceled) netFail.push(netReq.get(d.params.requestId) + " (" + d.params.errorText + ")"); }
    else if (d.method === "Network.responseReceived") { if (netReq.has(d.params.requestId) && d.params.response.status >= 400) netFail.push(netReq.get(d.params.requestId) + " (HTTP " + d.params.response.status + ")"); }
    else if (d.method === "Runtime.exceptionThrown") errors.push("EXC " + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 400));
    else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push("ERR " + d.params.args.map(a => a.value || a.description).join(" ").slice(0, 300)); };
  await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dsf, mobile: false });
  // headless Chrome sees the Mac's real gamepads (a controller left on the desk steered the walker in circles): hide
  // them. A scenario can drive a scripted pad instead: window.__fakePad = { id, mapping: "standard", connected: true,
  // buttons: [{ pressed, value } x17], axes: [0, 0, 0, 0], timestamp } (see padSet()).
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "navigator.getGamepads = () => window.__fakePad ? [window.__fakePad] : [];" + (process.env.TL_DEMO ? " window.TL_DEMO = true;" : "") });
  netFail.length = 0;
  await send("Page.navigate", { url: URL });
  await launch(doLaunch, { fresh: true });
}
// how: { fresh: true } after boot's navigate (a retry starts from an empty save again), { plant } after reload(plant)
// (a retry plants it again), nothing after a plain reload (a retry keeps the save the game wrote).
async function launch(go = true, how = {}) {
  let ok = false;
  for (let tries = 0; ; tries++) {
    ok = false;
    for (let i = 0; i < 120; i++) { await sleep(500); try { if (await raw("typeof window.__tl === 'function' && window.__tl(\"typeof titleLaunch === 'function' && TT.mode === 'menu'\")")) { ok = true; break; } } catch (e) { } }
    if (!netFail.length) break;
    console.log("playtest: script(s) failed to load: " + netFail.join(", ") + (tries < 2 ? " -> loading the page again" : " -> giving up"));
    if (tries >= 2) { errors.push("EXC script failed to load: " + netFail.join(", ")); break; }
    netFail.length = 0; errors.length = 0; // the discarded load's exceptions (TLX is not defined from a reset tlx.js) are not the game's
    try {
      if (how.fresh) await raw(`(() => { try { window.__tl && window.__tl("save = function () { }; true"); } catch (e) { } localStorage.clear(); return true; })()`);
      else if (how.plant !== undefined) await raw(`(() => { try { window.__tl && window.__tl("save = function () { }; true"); } catch (e) { } localStorage.setItem("tracklayer.save.v2", ${JSON.stringify(JSON.stringify(how.plant))}); return true; })()`);
    } catch (e) { }
    await send("Page.reload"); await sleep(800);
  }
  if (!ok) { console.log("BOOT FAILED: title menu never appeared.", errors.join("\n")); await done(3); }
  await sleep(1200);
  if (!go) return;
  await ev("titleLaunch(); true"); await sleep(3000);
  await tap("KeyH");          // hide the help panel
  await sleep(500);
  // 3.4b2b: a random third of the parked cars' owners are out at boot (empty spots). Every scenario written before
  // that picks parked cars by index, so bring them all home unless the scenario sets process.env.TL_AWAY first.
  if (!process.env.TL_AWAY) await ev("(() => { if (window.TLXC || typeof TLXC !== 'undefined') for (const c of TLXC.cars) TLXC.setAway && TLXC.setAway(c.i, false); return true; })()");
}
// Reload the page and carry on from the save: how a scenario checks that a save loads. reload() keeps the save the
// game wrote; reload(obj) plants obj as the save instead (the game saves again as the page goes away, so its save()
// is switched off first).
export async function reload(plant) {
  if (plant !== undefined) { await ev("save = function () { }; true"); await raw(`localStorage.setItem("tracklayer.save.v2", ${JSON.stringify(JSON.stringify(plant))}); true`); }
  netFail.length = 0;
  await send("Page.reload"); await sleep(800);
  await launch(true, plant !== undefined ? { plant } : {});
}

// a scripted standard-mapping gamepad (the real ones are hidden in boot): padSet({ 7: 1 }, [0, 0]) holds RT with the
// left stick centred; padSet() lets go of everything. id names the brand the way Chrome reports it.
export async function padSet(btns = {}, axes = [0, 0, 0, 0], id = "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)") {
  const b = Array.from({ length: 17 }, (_, i) => ({ pressed: !!btns[i] && btns[i] > 0.5, touched: !!btns[i], value: +(btns[i] || 0) }));
  await raw(`window.__fakePad = { id: ${JSON.stringify(id)}, index: 0, mapping: "standard", connected: true, timestamp: performance.now(), buttons: ${JSON.stringify(b)}, axes: ${JSON.stringify([...axes, 0, 0, 0, 0].slice(0, 4))} }; true`);
}
export const padOff = () => raw("window.__fakePad = null; true");

export async function done(code = 0) {
  console.log(errors.length ? "PAGE ERRORS:\n" + errors.join("\n") : "page errors: none");
  try { ws && ws.close(); } catch (e) { }
  process.exit(code || (errors.some(e => e.startsWith("EXC")) ? 1 : 0));
}
