// 6.3c1 break attempts (beta): huge clock jumps, soot clamps, mid-polish reload, option toggled while sooted.
import { boot, reload, ev, sleep, done, park } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const L = "finnkirka";
const Lr = () => J(`Object.assign({}, TLX.lights.rec("${L}"), { paid: TLX.lights.paidH("${L}") })`);
const set = o => ev(`(() => { Object.assign(TLX.lights.rec("${L}"), ${JSON.stringify(o)}); TLX.state("lights").hT = GS.hour; return true; })()`);
await boot();
await ev(`tutSkip(); crashCancel(); WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.cash = 30000; GS.apps.realestate = 1; TLX.state("staff").apps = []; TLX.state("staff").next = 1e9; setInterval(() => { GS.warmth = 100; }, 300); true`);
await sleep(1200); await park();
await ev(`TLX.prop.buy("${L}"); TLX.lights.step(); true`); await sleep(500);
// 1: a 90-day jump with oil to burn: soot must clamp 0..100, dock <= 30% of lit, no NaN
await set({ oil: 80, lit: 0, need: 0, dim: 0, soot: 0, on: true });
await ev(`GS.hour += 24*90; TLX.lights.step(); true`);
let r = await Lr();
ok([r.soot, r.dim, r.lit, r.paid].every(Number.isFinite), "1: 90-day jump: all finite " + JSON.stringify({ soot: r.soot, dim: r.dim, lit: r.lit, paid: r.paid }));
ok(r.soot >= 0 && r.soot <= 100, "1: soot clamped 0..100 (" + r.soot + ")");
ok(r.dim <= 0.3 * r.lit + 1e-6 && r.paid >= -1e-9, `1: dock never over 30% of lit (${r.dim} of ${r.lit}); paid ${r.paid}`);
// 2: soot set beyond range / NaN from a bad save
await set({ soot: 250 }); await ev(`GS.hour += 3; TLX.lights.step(); true`); r = await Lr();
ok(Number.isFinite(r.soot) && r.soot <= 100, "2: soot 250 in a save is clamped (" + r.soot + ")");
await set({ soot: -40 }); await ev(`GS.hour += 3; TLX.lights.step(); true`); r = await Lr();
ok(Number.isFinite(r.soot) && r.soot >= 0, "2: negative soot is clamped (" + r.soot + ")");
// 3: reload with the soot, still sane; option toggled off then on while sooted
await set({ soot: 70 }); await ev(`TLX.setOption && TLX.setOption("lenspolish", false); true`);
r = await Lr(); const off = await ev(`TLX.on("lenspolish")`);
await ev(`GS.hour += 10; TLX.lights.step(); true`); const r2 = await Lr();
ok(off === false ? r2.soot === r.soot : true, `3: option off keeps soot fixed (${r.soot} -> ${r2.soot}) [option off=${off === false}]`);
await ev(`TLX.setOption && TLX.setOption("lenspolish", true); true`);
await reload(); await sleep(800);
const rr = await J(`TLX.lights.rec("${L}") || null`);
ok(rr && Number.isFinite(rr.soot), "3: after reload record is sane " + JSON.stringify(rr && rr.soot));
console.log("page errors check follows");
await done(fails);
