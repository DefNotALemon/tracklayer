// Auto graphics stays sharp (Lemon, Dec 2026: "the auto graphics let the game get real fuzzy").
// On a Retina-like screen (dpr 2): the governor's every rung keeps the pixel ratio at or above 1 (the CSS pixel grid),
// it sheds post effects / shadows / march steps / trees before resolution, the top rung renders at the screen's own
// pixel count, and the post chain's sharpen pass runs (stronger when the frame is drawn under native size).
// Stills: OUT/sharp_top.jpg, sharp_floor.jpg, sharp_floor_off.jpg (floor rung with the sharpen switched off).
import { boot, ev, sleep, shot, done, errors } from "../lib.mjs";

const fails = [];
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));

await boot({ width: 1280, height: 720, dsf: 2 });
await ev("tutSkip(); FOOT.on = false; true");
await sleep(1500);

const g = await J("({ dpr: GFX.dpr, prMin: GFX.prMin, prMax: GFX.prMax, auto: GFX.auto, rungs: QG.rungs.map(r => r.pr) })");
console.log("gfx", JSON.stringify(g));
ok(g.prMin >= 1, `pixel-ratio floor is at least the CSS grid (prMin ${g.prMin})`);
ok(g.rungs.every(p => p >= 1), `no governor rung asks for under 1x (${g.rungs.join(", ")})`);
ok(g.prMax >= 2, `a dpr-2 screen may render at its full pixel count (prMax ${g.prMax})`);
const order = g.rungs.slice(0, 3).every(p => p === g.rungs[0]);
ok(order, "contact shade and bloom go before resolution");

const rungPr = async i => J(`(() => { QG.on = false; QG.apply(${i}); return { pr: renderer.getPixelRatio() }; })()`);
const top = await rungPr(0); ok(top.pr === 2, `top rung draws at the screen's own pixels (${top.pr})`);
await sleep(600);
const sTop = await J("({ sharp: TLXPOST.stats.sharp, on: TLXPOST.on() })");
ok(sTop.on && sTop.sharp > 0, `sharpen runs at full resolution too (k ${sTop.sharp})`);
await ev("window.camOv = null; true"); await shot("sharp_top");

const last = g.rungs.length - 1;
const fl = await rungPr(last); ok(fl.pr >= 1, `bottom rung still draws at 1x or more (${fl.pr})`);
await sleep(600);
const sFl = await J("({ sharp: TLXPOST.stats.sharp })");
ok(sFl.sharp > sTop.sharp, `sharpen is stronger when the frame is under native size (${sFl.sharp} > ${sTop.sharp})`);
await shot("sharp_floor");
await ev("TLXPOST.fx.sharp = 0; true"); await sleep(400); await shot("sharp_floor_off"); await ev("TLXPOST.fx.sharp = 1; true");

// the live governor itself never sets a pixel ratio under 1, whatever the frame times say
const gov = await J(`(() => { QG.on = true; QG.cap = 0; QG.prev = null; QG.settle = 0; QG.apply(0); for (let k = 0; k < 40; k++) { for (let f = 0; f < 12; f++) QG.tick(80); } return { rung: QG.rung, pr: renderer.getPixelRatio() }; })()`);
console.log("governor under load", JSON.stringify(gov));
ok(gov.pr >= 1, `governor under heavy load stops at ${gov.pr}x, never below 1x`);

console.log("page errors:", errors.length ? errors.join(" | ") : "none");
console.log(fails.length ? `FAILS ${fails.length}` : "all ok");
await done(fails.length || errors.length ? 1 : 0);
