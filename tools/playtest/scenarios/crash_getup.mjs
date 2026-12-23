// Getting up matches the crash (Lemon, 19 Dec 2026): under 45 mph you're back up fast, faster crashes show a slow, staged get-up.
// Crashes at 30, 44, 60 and 85 mph; times the lie and the rise in game seconds, asserts the ordering, and (unless NOSTILLS=1)
// saves page screenshots of each rise (0.25 s of game time apart) to OUT/getup_<mph>/.
import fs from "fs";
import { boot, ev, sleep, done, park, shot, OUT } from "../lib.mjs";
await boot();
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; QG.on = false; renderer.setPixelRatio(1); GS.hour = Math.floor(GS.hour / 24) * 24 + 36; true");   // daylight for the stills
const stills = !process.env.NOSTILLS;
// in-page recorder: state change times by gameClock, and stills of the rise from a side camera aimed at the body
await ev(`(() => {
  if (!window.__gh) {
    window.__gh = 1; const _r = renderer.render.bind(renderer);
    renderer.render = (s, c) => {
      const R = window.__rec;
      if (R && CRASH.on && c === camera) {
        const yaw = CRASH.ry + Math.PI / 2, y = surf(CRASH.x, CRASH.z), cx = CRASH.x + Math.sin(yaw) * 3.4, cz = CRASH.z + Math.cos(yaw) * 3.4;
        c.position.set(cx, Math.max(y, surf(cx, cz)) + 1.2, cz); c.lookAt(CRASH.x, y + 0.6, CRASH.z); c.updateMatrixWorld();
      }
      _r(s, c);
      if (!R) return;
      const st = CRASH.on ? CRASH.st : FOOT.on ? "foot" : "?";
      if (st !== R.last) { R.ev.push([st, gameClock]); R.last = st; }
    };
  }
  return true; })()`);
const res = {};
for (const mph of [30, 44, 60, 85]) {
  await ev("crashCancel(); FOOT.on = false; CRASH.cool = 0; true");
  const spot = await park("P.x + 300", "P.z + 200");
  await sleep(4000);                                        // let the near snow stream in round the new spot (else the body lies under a raw slab)
  let thrown = false;
  for (let k = 0; k < 40 && !thrown; k++) {                // crashOk() refuses for a moment after boot or a park
    thrown = await ev(`(() => { const v = ${mph} / 2.237; P.yaw = 0; P.vx = 0; P.vz = v; GS.warmth = 100; FOOT.on = false; CRASH.cool = 0;
      window.__rec = { ev: [], last: "", };
      return crashEject("test", 0, 1, v, null) === true; })()`);
    if (!thrown) await sleep(250);
  }
  if (!thrown) { console.log(`FAIL ${mph} mph: crashEject refused`); await done(1); }
  let r = null, n = 0, lastShot = -9;
  if (stills) fs.mkdirSync(`${OUT}/getup_${mph}`, { recursive: true });
  for (let i = 0; i < 600; i++) {
    await sleep(60);
    if (stills) {                                           // a page screenshot every 0.25 s of game time while rising
      const g = JSON.parse(await ev("JSON.stringify([CRASH.on && CRASH.st === 'up', gameClock])"));
      if (g[0] && g[1] - lastShot >= 0.25) { lastShot = g[1]; const f = await shot(`getup_${mph}/${String(n++).padStart(2, "0")}`, 75); }
    }
    r = JSON.parse(await ev("JSON.stringify({ ev: __rec.ev, on: CRASH.on, foot: FOOT.on, sev: CRASH.sev, upT: CRASH.upT })"));
    if (!r.on && r.foot) break;
  }
  const t = Object.fromEntries(r.ev.map(([s, g]) => [s, g]));
  const down = t.up - t.down, rise = t.foot - t.up;
  res[mph] = { down: +down.toFixed(2), rise: +rise.toFixed(2), sev: r.sev, spot };
  console.log(`${mph} mph: lie ${down.toFixed(2)} s, rise ${rise.toFixed(2)} s, sev ${r.sev}`);
  await ev("window.__rec = null; true");
}
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
ok(res[30].rise < 1.0 && res[44].rise < 1.0, "under 45 mph: up in under a second");
ok(res[30].down < 1.4 && res[44].down < 1.4, "under 45 mph: short lie");
ok(res[60].rise > 1.8, "60 mph: a slow rise (" + res[60].rise + " s)");
ok(res[85].rise > res[60].rise + 0.8, "85 mph rises slower than 60 mph");
ok(res[85].down > res[60].down && res[60].down > res[44].down, "longer on the ground the harder the crash");
await done(fails ? 1 : 0);
