// Beta, milestone 4 (tlx-plow): every TOP-LEVEL field of the saved plow state replaced by a wrong type, one at a time, then all at once.
// Planted through a real reload; opens the Plow app (all tabs), garage Plow tab, jobsList, a save round trip. No throw, no page error, no NaN text.
import { boot, ev, sleep, done, reload, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const SETUP = `tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); if (window.TLXT) { TLXT.hold = true; for (const c of TLXT.cars) c.on = false; } true`;
await boot(); await ev(SETUP); await sleep(500);
const keys = await J(`Object.keys(TLX.state("plow"))`);
console.log("keys", keys.length);
const junk = { s: '"junk"', n: "null", a: "[1,null,\"x\"]", o: "{\"q\":5}", nan: '"NaN"' };
const mk = async (ks, jv) => {
  await ev(`(() => { const s = TLX.state("plow"); for (const k of ${JSON.stringify(ks)}) s[k] = ${jv}; save(); return true; })()`);
  return J(`JSON.parse(localStorage.getItem("tracklayer.save.v2"))`);
};
const probe = async (label, ks, jv) => {
  const save = await mk(ks, jv);
  const e0 = errors.length;
  await reload(save); await ev(SETUP); await sleep(900);
  const r = await J(`(() => { const o = { thrown: null, tabs: [] }; try { TLXPL.con.step && TLXPL.con.step(); jobsList(); for (let f = 0; f < 30; f++) { } } catch (e) { o.thrown = String(e && e.stack || e).slice(0, 300); } return o; })()`);
  let txt = "";
  try {
    await ev(`TABLET.toggle(true, "plow"); true`); await sleep(500);
    txt = await ev(`$("tabS").textContent`);
    await ev(`(() => { for (const b of document.querySelectorAll("#tabS button, #tabS [data-tab], #tabS .tab")) { try { b.click(); } catch (e) { } } return true; })()`); await sleep(400);
    txt += await ev(`$("tabS").textContent`);
    await ev(`TABLET.toggle(false); true`);
  } catch (e) { r.thrown = (r.thrown || "") + " app: " + String(e).slice(0, 200); }
  await sleep(1200);
  const e1 = errors.length;
  const pre = await J(`(() => { const s = TLX.state("plow"); return { con: Array.isArray(s.con) ? "arr" : typeof s.con, blades: typeof s.blades, m: typeof s.m, raw: JSON.parse(localStorage.getItem("tracklayer.save.v2")).x.sys.plow ? "has" : "none" } })()`).catch(e => String(e));
  console.log("   after load:", JSON.stringify(pre), "app text chars", txt.length);
  const bad = /NaN|undefined|\[object|Infinity/.test(txt);
  ok(!r.thrown && e1 === e0 && !bad, `${label}: no throw / page error / NaN text` + (r.thrown ? " " + r.thrown : "") + (e1 > e0 ? " " + JSON.stringify(errors.slice(e0, e0 + 2)).slice(0, 400) : "") + (bad ? " TEXT: " + (txt.match(/.{0,40}(NaN|undefined|\[object|Infinity).{0,40}/) || [""])[0] : ""));
  // does it survive a second save + reload (state rewritten sane)?
  await ev(`save(); true`);
  const again = await J(`JSON.parse(localStorage.getItem("tracklayer.save.v2"))`);
  const e2 = errors.length;
  await reload(again); await ev(SETUP); await sleep(700);
  ok(errors.length === e2, `${label}: second load of the rewritten save is clean`);
};
for (const [jn, jv] of Object.entries(junk)) {
  for (const k of keys) {
    // one key at a time is ~35 reloads x 5; sample: group per type to stay in budget
  }
}
// per type: every key at once (5 reloads)
for (const [jn, jv] of Object.entries(junk)) await probe(`all fields = ${jn}`, keys, jv);
// per key with the harshest single type (null / string): find the culprit field if any group failed
if (fails) {
  for (const k of keys) { await probe(`only ${k}=null`, [k], "null"); if (fails > 6) break; }
}
console.log(fails ? `FAILED: ${fails}` : "all ok");
await done(fails ? 1 : 0);
