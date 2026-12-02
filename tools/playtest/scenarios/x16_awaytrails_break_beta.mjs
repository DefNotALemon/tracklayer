// Beta breaker for 16.2d3b2 (trails' clock over a long absence): broke, none taken, old save without Monday marks, reload mid-way.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot(); await ev("tutSkip(); true"); await sleep(1500);
const SET = `(() => { TUT.stage = 99; crashCancel(); FOOT.on = false; GS.storm = 0; GS.warmth = 100; TLX.setOn("skirescue", false); TLX.setOn("police", false); TLX.setOn("traffic", false);
  window.__notes = []; const n0 = TABLET.notify; TABLET.notify = function (n) { try { window.__notes.push(String(n && n.app) + " | " + String(n && n.body)); } catch (e) { } return n0.apply(TABLET, arguments); }; return true; })()`;
await ev(SET);
// A: none taken, 60 days
const A = await J(`(() => { GS.hour = Math.floor(GS.hour) + 0.2; TLXSK.catchUp(); const c0 = GS.cash; window.__notes.length = 0; GS.hour += 60 * 24; TLXSK.catchUp(); return { dc: GS.cash - c0, notes: window.__notes.filter(n => /^loyper/.test(n)), long: TLXSK.long(), sh: TLX.state("trails").h, h: GS.hour }; })()`);
console.log("A", JSON.stringify(A));
ok(A.dc === 0 && A.notes.length === 0 && Math.abs(A.sh - Math.floor(A.h)) < 2, "A no trail taken: nothing paid, nothing told, clock at the hour");
// B: broke, two trails, lamps on, 30 days
const B = await J(`(() => { GS.delivered = 400; GS.own.parts.hitch = "groomer"; GS.cash = 30000; GS.hour = Math.floor(GS.hour) + 0.2; TLXSK.catchUp(); TLXSK.take("lys"); TLXSK.take("meh");
  for (const t of TLXSK.list) if (t.st.taken) { for (let i = 0; i < t.nseg; i++) TLXSK.setSeg(t, i, 3); }
  GS.cash = 0; window.__notes.length = 0; GS.hour += 30 * 24; TLXSK.catchUp(); const o = { cash: GS.cash, notes: window.__notes.filter(n => /^loyper/.test(n)), long: TLXSK.long() }; return o; })()`);
console.log("B", JSON.stringify(B));
ok(Number.isFinite(B.cash), "B broke: cash finite (" + B.cash + ")");
ok(B.cash >= 0, "B broke: cash does not go below $0 from lamp power (" + B.cash + ")");
ok(B.notes.length === 1 && !/NaN|undefined|Infinity/.test(B.notes[0] || ""), "B one clean note: " + (B.notes[0] || "none"));
// C: damaged Monday marks (old save) then jump
const C = await J(`(() => { const s = TLX.state("trails"); delete s.mD; delete s.mW; GS.cash = 5000; window.__notes.length = 0; GS.hour += 20 * 24; let err = null; try { TLXSK.catchUp(); } catch (e) { err = String(e); } return { err, mD: s.mD, mW: s.mW, cash: GS.cash, n: window.__notes.length }; })()`);
console.log("C", JSON.stringify(C));
ok(!C.err && Number.isFinite(C.cash), "C missing Monday marks: no throw, cash finite " + JSON.stringify(C));
// D: reload right after a long jump keeps the state
await ev(`(() => { GS.hour += 10 * 24; TLXSK.catchUp(); save(); return true; })()`);
const before = await J(`({ h: GS.hour, sh: TLX.state("trails").h, v: TLXSK.list.map(t => t.st.tot.v) })`);
const kept = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
await ev("SLOT.lock = true; true"); await reload(kept); await ev(SET); await sleep(1500);
const after = await J(`({ h: GS.hour, sh: TLX.state("trails").h, v: TLXSK.list.map(t => t.st.tot.v) })`);
console.log("D", JSON.stringify({ before, after }));
ok(JSON.stringify(before.v) === JSON.stringify(after.v), "D reload keeps visit totals (no double walk)");
ok(errors.length === 0, "no page error" + (errors.length ? ": " + errors.slice(0, 2).join(" | ").slice(0, 300) : ""));
await done(fails);
