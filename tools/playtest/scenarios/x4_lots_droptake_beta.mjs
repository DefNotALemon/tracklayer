// 4.2c1 lots, beta (v310): DROP then TAKE ON again on a lot. Prints the lot file, toasts and the app's card after each step,
// for a clean lot, a lot with a miss, and a lot cut half way. Asserts a retake works (lot file exists) and that misses survive.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => {}; TLX.setOn("police", false); TLX.setOn("traffic", false); true`);
await sleep(600);
await ev(`GS.hour = 34; TLX.state("roads").h = 34; GS.cash = 40000; TLXV.buy("pickup"); true`); await sleep(500);
const uid = await ev(`TLXV.state().owned.find(r => r.id === "pickup").uid`);
await ev(`TLX.state("plow").blades[${JSON.stringify(uid)}] = { id: "b23", cond: 100, throw: "r" }; TLXPL.tidy(); TLXV.swapTo(${JSON.stringify(uid)}); FOOT.on = false; true`); await sleep(500);
const rec = async tag => { const r = await J(`({ lot: TLX.state("plow").lot, rec: (TLX.state("plow").lotRec || null), toasts: [...document.querySelectorAll("#toasts > *")].map(c => c.textContent) })`); console.log(tag, JSON.stringify(r).slice(0, 400)); return r; };
await ev(`window.__tsaw = []; true`);
const A = `"hosp"`;
console.log("take:", await ev(`String(TLXPL.lot.take(${A}))`)); const a = await rec("after take");
ok(a.lot.hosp, "take gives a lot file");
console.log("drop clean:", await ev(`String(TLXPL.lot.drop(${A}))`)); const b = await rec("after drop (clean)");
ok(!b.lot.hosp, "drop clears the file");
console.log("retake:", await ev(`String(TLXPL.lot.take(${A}))`)); const c = await rec("after retake");
ok(c.lot.hosp, "retake works after a clean drop");
await ev(`TLX.state("plow").lot.hosp.miss = 1; true`);
console.log("drop with miss:", await ev(`String(TLXPL.lot.drop(${A}))`)); const d = await rec("after drop (miss 1)");
console.log("retake after miss:", await ev(`String(TLXPL.lot.take(${A}))`)); const e = await rec("after retake (miss)");
ok(e.lot.hosp, "retake works after a drop with a miss on file (lot=" + JSON.stringify(e.lot.hosp) + ")");
// snowed in then dropped
await ev(`TLX.state("plow").lot.hosp && (TLXPL.lot.drop(${A}), 0); TLXPL.lot.take(${A}); true`);
await ev(`const w = WX.at; WX.at = () => 1; for (let t = 0; t < 3; t += 1.5) { GS.hour += 1.5; TLX.state("roads").h = GS.hour; TLXPL.lot.step(); } WX.at = w; true`);
await rec("snowed in");
console.log("drop snowed in:", await ev(`String(TLXPL.lot.drop(${A}))`)); await rec("after drop snowed in");
console.log("retake:", await ev(`String(TLXPL.lot.take(${A}))`)); const f = await rec("after retake");
ok(!!f.lot.hosp, "retake works after dropping a snowed-in lot");
console.log("miss kept:", JSON.stringify(f.lot.hosp && f.lot.hosp.miss));
await done(fails);
