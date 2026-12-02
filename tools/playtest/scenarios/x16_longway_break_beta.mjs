// Beta break test for 16.2d1 clockOn(hrs): long walks, the cap, a hook that throws, reentry, market/storm/jobs state.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_longway_break_beta.mjs
import { boot, ev, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev("tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; GS.cash = 5000; true");
await sleep(1500);

// A: a year (8760 h) -> the 800-iteration guard: does it land exactly, and how long does it block?
const A = await J(`(() => { const h0 = GS.hour, t0 = performance.now(); window.__n = 0; CAL.onDayChange(() => { window.__n++; });
  const n = clockOn(24 * 365 + 5); return { n, hooks: window.__n, moved: GS.hour - h0, ms: performance.now() - t0 }; })()`);
console.log("A", JSON.stringify(A));
ok(A.n === 365 && Math.abs(A.moved - 8765) < 1e-3, "A 365 days + 5 h walked in full (days " + A.n + ", moved " + A.moved.toFixed(4) + ")");
ok(A.ms < 3000, "A the walk blocks the page " + Math.round(A.ms) + " ms");

// B: beyond the guard: 1000 days
const B = await J(`(() => { const h0 = GS.hour, t0 = performance.now(); const n = clockOn(24 * 1000); return { n, moved: GS.hour - h0, ms: performance.now() - t0 }; })()`);
console.log("B", JSON.stringify(B));
ok(Math.abs(B.moved - 24000) < 1e-3, "B 1000 days: all the hours land even past the guard (moved " + B.moved.toFixed(3) + ", days " + B.n + ", " + Math.round(B.ms) + " ms)");

// C: a hook that throws mid-walk must not stop the walk or lose hours
const C = await J(`(() => { const h0 = GS.hour; let c = 0; CAL.onDayChange(() => { if (++c === 2) throw new Error("boom"); });
  let err = null, n = 0; try { n = clockOn(96); } catch (e) { err = String(e); } return { err, n, moved: GS.hour - h0, c }; })()`);
console.log("C", JSON.stringify(C));
ok(!C.err && Math.abs(C.moved - 96) < 1e-3, "C a throwing day hook: " + (C.err || "walk finishes, 96 h moved"));

// D: state read after: no NaN in GS.hour, cash, warmth, fuel; market listings sane
const D = await J(`({ h: GS.hour, cash: GS.cash, w: GS.warmth, fin: [GS.hour, GS.cash, GS.warmth].every(Number.isFinite), mkt: (GS.mkt.list || []).length, mktBad: (GS.mkt.list || []).filter(l => !isFinite(l.t0 + l.life)).length })`);
console.log("D", JSON.stringify(D));
ok(D.fin && D.mktBad === 0, "D numbers still finite after the long walks; market listings " + D.mkt);

// E: crossing across the 23:xx midnight edge with a 1h crossing: one hook
const E = await J(`(() => { GS.hour = Math.floor(GS.hour / 24) * 24 + 23.5; window.__n = 0; const n = clockOn(1); return { n, hooks: window.__n, tod: GS.hour % 24 }; })()`);
console.log("E", JSON.stringify(E));
ok(E.n === 1 && E.hooks === 1, "E 23:30 + 1 h: one midnight, one hook (tod " + E.tod.toFixed(3) + ")");

// F: frames after the walk: game still ticks, no page errors
await sleep(2500);
const F = await J("({ h: GS.hour, t: gameClock })");
await sleep(1500);
const F2 = await J("({ h: GS.hour, t: gameClock })");
ok(F2.t > F.t, "F the game keeps running after the walks");
const real = errors.filter(e => !/boom/.test(e)); ok(real.length === 0, "no page error besides the injected boom: " + real.slice(0, 3).join(" | ").slice(0, 400));
console.log(fails ? fails + " FAILED" : "all passed");
await done(fails ? 1 : 0);
