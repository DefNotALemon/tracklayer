// Beta break test of v320 load retry (0444). Cases the builder's x16_loadretry does not cover:
//  F two different tlx scripts lost once each in the same load
//  G a script answered HTTP 500 (not a reset)
//  H the core tlx.js lost every time
//  I a script lost with sessionStorage count left stale at 2 by an earlier broken session (next fail: retries or not?)
import { boot, ev, raw, send, sleep, done, errors, cdpHooks } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const MENU = "typeof titleLaunch === 'function' && TT.mode === 'menu'";
async function page(cond, ms = 60000) {
  for (let t = 0; t < ms; t += 500) { await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl(${JSON.stringify(cond)}) ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) return true; }
  return false;
}
const lose = {}, seen = {}, mode = {};
cdpHooks.push(d => {
  if (d.method !== "Fetch.requestPaused") return;
  const u = d.params.request.url, k = Object.keys(lose).find(q => u.indexOf(q) >= 0);
  if (k) seen[k] = (seen[k] || 0) + 1;
  if (k && lose[k] > 0) { lose[k]--;
    if (mode[k] === 500) send("Fetch.fulfillRequest", { requestId: d.params.requestId, responseCode: 500, body: "" });
    else send("Fetch.failRequest", { requestId: d.params.requestId, errorReason: "ConnectionReset" }); }
  else send("Fetch.continueRequest", { requestId: d.params.requestId });
});
await boot();
await send("Fetch.enable", { patterns: [{ urlPattern: "*tlx-*.js*" }, { urlPattern: "*/tlx.js*" }] });
const total = (await J("TLX.systems.length"));
async function trial(name, setup) {
  for (const k in lose) delete lose[k];
  for (const k in seen) delete seen[k];
  setup();
  errors.length = 0;
  await raw("window.__old = true; true"); await send("Page.reload");
  const up = await page(MENU, 45000); await sleep(1500);
  let r = null;
  if (up) r = await J(`({ n: TLX.systems.length, lm: LOADMISS, miss: window.__tlMiss, tries: sessionStorage.getItem("tracklayer.loadtry") })`).catch(e => ({ err: String(e) }));
  console.log(name, "menu:", up, JSON.stringify(r), "seen", JSON.stringify(seen), "errs", errors.length, errors.slice(0, 2).join("|").slice(0, 200));
}
await trial("F two scripts once", () => { lose["tlx-police.js"] = 1; lose["tlx-gear.js"] = 1; });
await trial("G HTTP500 once", () => { lose["tlx-police.js"] = 1; mode["tlx-police.js"] = 500; });
await trial("H core tlx.js always", () => { lose["/tlx.js"] = 99; });
await raw(`sessionStorage.setItem("tracklayer.loadtry","2"); true`);
await trial("I stale count 2 + one loss", () => { lose["tlx-police.js"] = 1; });
console.log("baseline systems", total);
await done(0);
