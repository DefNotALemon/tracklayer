// Beta fix 0442 #2: a script that does not arrive. One tlx-*.js (or tracklayer.js) lost to a dropped connection used
// to leave the game running with that part silently missing; after a crossing (the page loads itself, nobody at the
// title menu) you were put into play that way. Now index.html's first script lists every script that fails, and
// tracklayer.js does nothing and has the page loaded again, twice at most; what is still missing after that is said.
// The scenario fails a script on purpose through CDP's Fetch domain (a set number of times, then lets it through).
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_loadretry.mjs
//  A a plain reload, one script lost once: the page loads itself again once and the title menu has every system
//  B the crossing, one script lost once: one more load, then the other land in play with the arrival line (the note
//    was not spent on the broken load), every system registered, nothing said about a missing part
//  C the way home, the script lost every time: two more loads and no third; in play at home with the arrival line,
//    one system short, the player told which file, its saved state still in the save after a save
//  D the next whole load: every system back with its state, the count cleared, nothing said
//  E tracklayer.js itself lost once: the page loads itself again and the game comes up
import { boot, reload, ev, raw, send, sleep, shot, done, errors, cdpHooks } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const VICTIM = "tlx-police.js", VID = "police";
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
const SETUP = `(() => { tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
const MENU = "typeof titleLaunch === 'function' && TT.mode === 'menu'", PLAY = "started && !SLOT.lock && TT.mode !== 'menu'";
// wait for a NEW page (the old one was marked window.__old) on which cond holds
async function page(cond, ms = 180000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl(${JSON.stringify(cond)}) ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) return true;
  }
  return false;
}
// the Fetch domain: lose[key] requests for a URL holding key are failed, the rest go through; seen[key] counts them
const lose = {}, seen = {};
cdpHooks.push(d => {
  if (d.method !== "Fetch.requestPaused") return;
  const u = d.params.request.url, k = Object.keys(lose).find(q => u.indexOf(q) >= 0);
  if (k) seen[k] = (seen[k] || 0) + 1;
  if (k && lose[k] > 0) { lose[k]--; send("Fetch.failRequest", { requestId: d.params.requestId, errorReason: "ConnectionReset" }); }
  else send("Fetch.continueRequest", { requestId: d.params.requestId });
});
const docs = async () => +(await raw(`sessionStorage.getItem("__docs")`)) || 0;
const tries = () => raw(`sessionStorage.getItem("tracklayer.loadtry")`);
const sysIds = () => J("TLX.systems.map(s => s.id)");

await boot();
await send("Page.addScriptToEvaluateOnNewDocument", { source: `try { if (window === top) sessionStorage.setItem("__docs", String((+sessionStorage.getItem("__docs") || 0) + 1)); } catch (e) { }` });
await send("Fetch.enable", { patterns: [{ urlPattern: "*" + VICTIM + "*" }, { urlPattern: "*/tracklayer.js*" }] });
await ev(SETUP); await sleep(1200);
const made = await J(`(() => { TUT.stage = 99; GS.cash = 5000; TLX.state("${VID}").owed = 77; save(); return { ids: TLX.systems.map(s => s.id), st: JSON.stringify(TLX.state("${VID}")), miss: window.__tlMiss, retry: typeof window.__tlRetry, up: window.__tlUp === true, lm: LOADMISS.length }; })()`);
console.log("0", made.ids.length, "systems");
ok(made.ids.includes(VID) && made.miss && made.miss.length === 0 && made.retry === "function" && made.up && made.lm === 0 && (await tries()) === null, "0 a whole load: nothing listed as missing, no retry counted (" + made.ids.length + " systems)");
const missing = ids => made.ids.filter(i => !ids.includes(i));

// A: a plain reload, the script lost once
errors.length = 0;
let d0 = await docs(); seen[VICTIM] = 0; lose[VICTIM] = 1;
await raw("window.__old = true; true");
await send("Page.reload");
ok(await page(MENU), "A the title menu comes up after a load that lost " + VICTIM);
await sleep(800);
{
  const ids = await sysIds(), n = await docs() - d0, a = await J(`({ miss: window.__tlMiss, lm: LOADMISS, st: JSON.stringify(TLX.state("${VID}")), arr: CROSS.arr })`);
  ok(n === 2 && seen[VICTIM] === 2, "A the page loaded itself again once (" + n + " loads, the file asked for " + seen[VICTIM] + " times)");
  ok(missing(ids).length === 0 && a.miss.length === 0 && a.lm.length === 0 && a.st === made.st, "A every system is there with its state" + (missing(ids).length ? " (missing: " + missing(ids).join(", ") + ")" : ""));
  ok((await tries()) === null && a.arr === null, "A the count is cleared by the whole load");
  ok(errors.length === 0, "A no page error" + errs());
}

// B: the crossing, the script lost once
await ev("titleLaunch(); true"); await sleep(3000); await ev(SETUP); await sleep(800);
errors.length = 0;
d0 = await docs(); seen[VICTIM] = 0; lose[VICTIM] = 1;
await raw("window.__old = true; true");
const goB = await J(`(() => { const r = travel("proving", "mod"); return { r, why: r ? "" : travelWhy("proving", "mod"), note: localStorage.getItem("tracklayer.cross.v1") }; })()`);
ok(goB.r === true && goB.note, "B the crossing leaves" + (goB.why ? " (refused: " + goB.why + ")" : ""));
ok(await page(PLAY), "B the other land goes into play by itself after a load that lost " + VICTIM);
await ev(REC); await sleep(7000);
{
  const ids = await sysIds(), n = await docs() - d0, a = await J(`({ rg: RG.id, arr: CROSS.arr, note: localStorage.getItem("tracklayer.cross.v1"), lm: LOADMISS, said: window.__tsaw, title: $("title").hidden || $("title").classList.contains("gone") })`);
  console.log("B", JSON.stringify(a));
  ok(n === 2 && seen[VICTIM] === 2, "B one more load, not more (" + n + " loads, the file asked for " + seen[VICTIM] + " times)");
  ok(a.rg === "proving" && a.arr && a.arr.from === "nordkinn" && a.note === null && a.title, "B it is the proving ground off a crossing: the note was kept for the whole load, then taken away");
  ok(a.said.some(t => /6 hours on the crossing/.test(t)), "B the arrival line is said (" + a.said.join(" | ") + ")");
  ok(missing(ids).length === 0 && a.lm.length === 0 && !a.said.some(t => /did not load/.test(t)), "B every system is registered and nothing is said about a missing part" + (missing(ids).length ? " (missing: " + missing(ids).join(", ") + ")" : ""));
  ok((await tries()) === null, "B the count is cleared");
  ok(errors.length === 0, "B no page error" + errs());
}

// C: the way home, the script lost every time
await ev(SETUP); await sleep(500);
const depC = await J(`(() => { save(); return JSON.parse(localStorage.getItem("tracklayer.save.v2")).x.sys["${VID}"]; })()`);
d0 = await docs(); seen[VICTIM] = 0; lose[VICTIM] = 99;
await raw("window.__old = true; true");
const goC = await J(`(() => { const r = travel("nordkinn", "mod"); return { r, why: r ? "" : travelWhy("nordkinn", "mod") }; })()`);
ok(goC.r === true, "C the way home leaves" + (goC.why ? " (refused: " + goC.why + ")" : ""));
ok(await page(PLAY), "C home goes into play by itself though " + VICTIM + " never arrives");
await ev(REC); await sleep(5300); if (!process.env.NOSTILLS) await shot("01_part_missing_said"); await sleep(2200);
{
  const ids = await sysIds(), n = await docs() - d0, a = await J(`(() => { save(); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")); return { rg: RG.id, arr: CROSS.arr, lm: LOADMISS, said: window.__tsaw, kept: sv.x.sys["${VID}"] || null, region: sv.x.region, fin: [P.x, P.y, P.z].every(isFinite) }; })()`);
  console.log("C", JSON.stringify({ rg: a.rg, lm: a.lm, said: a.said, n, seen: seen[VICTIM] }));
  ok(n === 3 && seen[VICTIM] === 3, "C two more loads and no third (" + n + " loads, the file asked for " + seen[VICTIM] + " times)");
  ok((await tries()) === "2", "C the tries are spent (" + (await tries()) + ")");
  ok(a.rg === "nordkinn" && a.arr && a.arr.from === "proving" && a.fin && a.said.some(t => /^Kjøllefjord quay: .*6 hours on the crossing\.$/.test(t)), "C it is the Nordkinn off a crossing, with the arrival line");
  ok(missing(ids).join() === VID && a.lm.join() === VICTIM, "C one system short: " + missing(ids).join(", "));
  const line = a.said.find(t => /did not load/.test(t)) || "";
  ok(line.indexOf(VICTIM) > 0 && /Load the page again/.test(line) && /save is kept/.test(line) && !/NaN|undefined/.test(line), "C the player is told: " + (line || "(nothing; said: " + a.said.join(" | ") + ")"));
  ok(JSON.stringify(a.kept) === JSON.stringify(depC) && a.region === "nordkinn", "C the missing system's saved state is still in the save after a save");
}

// D: the next whole load
lose[VICTIM] = 0; errors.length = 0;
await reload(); await ev(SETUP); await ev(REC); await sleep(7000);
{
  const ids = await sysIds(), a = await J(`({ lm: LOADMISS, said: window.__tsaw, st: JSON.stringify(TLX.state("${VID}")), arr: CROSS.arr, rg: RG.id })`);
  ok(missing(ids).length === 0 && a.lm.length === 0 && a.rg === "nordkinn" && a.arr === null, "D the next load is whole: every system back");
  ok(a.st === made.st, "D the system that was missing has its state again (" + a.st + ")");
  ok((await tries()) === null && !a.said.some(t => /did not load/.test(t)), "D the count is cleared and nothing is said");
  ok(errors.length === 0, "D no page error" + errs());
}

// E: tracklayer.js itself lost once
errors.length = 0;
d0 = await docs(); seen["/tracklayer.js"] = 0; lose["/tracklayer.js"] = 1;
await raw("window.__old = true; true");
await send("Page.reload");
ok(await page(MENU), "E the title menu comes up after a load that lost tracklayer.js");
await sleep(800);
{
  const ids = await sysIds(), n = await docs() - d0;
  ok(n === 2 && seen["/tracklayer.js"] === 2 && missing(ids).length === 0 && (await tries()) === null, "E one more load and the game is whole (" + n + " loads)");
  ok(errors.length === 0, "E no page error" + errs());
}

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
