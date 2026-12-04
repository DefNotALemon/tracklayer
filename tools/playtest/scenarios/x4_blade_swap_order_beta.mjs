// Beta 4.1a1: blade out-of-order use: two bladed trucks, swap with blade down, sled with no blade, fit twice / bad ids, reload with blade down. Exit 1 on FAIL.
import { boot, ev, sleep, done, reload } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e}===undefined?null:${e})`));
const sec = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 90000; GS.lic = GS.lic || {}; GS.lic.freight = true; WX.at = () => 0; GS.storm = 0; GS.hour = 12; true`); await sleep(600);
await ev(`TLXV.buy("pickup"); true`); await sleep(300); await ev(`TLXV.buy("pickup"); true`); await sleep(300);
const own = await J(`TLXV.state().owned.map(o => o.uid)`);
console.log("  owned", JSON.stringify(own));
const A = JSON.stringify(own[0]), B = JSON.stringify(own[1]);
await sec("A two blades", async () => {
  await ev(`TLXPL.fit(${A}, "b23"); TLXPL.fit(${B}, "b23"); TLXV.swapTo(${A}); FOOT.on = false; true`); await sleep(700);
  await ev(`TLXPL.rt(${A}).down = true; TLXPL.slew(${A}, "l"); true`); await sleep(300);
  const s = await J(`({ a: TLXPL.rt(${A}).down, b: TLXPL.rt(${B}).down, ta: TLXPL.throwOf(${A}), tb: TLXPL.throwOf(${B}), cur: TLXV.state().cur })`);
  console.log("  ", JSON.stringify(s));
  ok(s.a === true && s.b === false, "A blade down on one truck only");
  ok(s.ta !== s.tb, "A slew is per blade (" + s.ta + " vs " + s.tb + ")");
  await ev(`TLXV.swapTo(${B}); FOOT.on = false; true`); await sleep(700);
  const h = await J(`({ a: TLXPL.rt(${A}).down, b: TLXPL.rt(${B}).down, hint: TLXPL.hint(), cur: TLXV.state().cur })`);
  console.log("  after swap", JSON.stringify(h));
  ok(h.b === false, "A swapped-to truck's blade is up (hint: " + String(h.hint).slice(0, 60) + ")");
  ok(h.a === false || h.a === true, "A first truck blade state defined after swap (" + h.a + ")");
});
await sec("B fit twice / bad ids", async () => {
  const c0 = await ev(`GS.cash`);
  const r = await J(`(() => { const out = []; for (const id of ["b23", "b23", "nope", null, undefined, "", 7]) { try { out.push([String(id), TLXPL.fit(${A}, id)]); } catch (e) { out.push([String(id), "THROW " + e.message]); } } try { out.push(["badUid", TLXPL.fit("ghost", "b23")]); } catch (e) { out.push(["badUid", "THROW " + e.message]); } try { out.push(["unfitGhost", TLXPL.unfit("ghost")]); } catch (e) { out.push(["unfitGhost", "THROW " + e.message]); } return out; })()`);
  console.log("  ", JSON.stringify(r), "cash", c0, "->", await ev(`GS.cash`));
  ok(!r.some(x => String(x[1]).startsWith("THROW")), "B no throw on repeat/bad ids");
  const st = await J(`TLXPL.state().blades[${A}]`); ok(st && typeof st === "object", "B blade record intact after junk fit calls " + JSON.stringify(st));
  const sh = await J(`TLXPL.state().shed.length`); ok(sh === 0, "B shed not polluted (" + sh + ")");
});
await sec("C blade down, get out, back in, reload", async () => {
  await ev(`TLXV.swapTo(${A}); FOOT.on = false; TLXPL.rt(${A}).down = true; true`); await sleep(500);
  await ev(`FOOT.on = true; true`); await sleep(600);
  const h1 = await J(`({ down: TLXPL.rt(${A}).down, hint: TLXPL.hint() })`); console.log("  on foot", JSON.stringify(h1));
  ok(typeof h1.hint === "string", "C hint on foot is a string");
  await ev(`FOOT.on = false; true`); await sleep(400);
  await ev(`save(); true`);
  const saved = JSON.parse(await ev(`localStorage.getItem("tracklayer.save.v2")`));
  await reload(saved); await sleep(1500); await ev(`tutSkip(); true`); await sleep(600);
  const p = await J(`(() => { const o = TLXV.state().owned; return o.map(q => ({ u: q.uid, st: TLXPL.state().blades[q.uid] && TLXPL.state().blades[q.uid].id })); })()`);
  console.log("  after reload", JSON.stringify(p));
  ok(p.length === 2 && p.every(q => q.st), "C both trucks still bladed after reload");
  const dn = await J(`TLXV.state().owned.map(q => TLXPL.rt(q.uid).down)`);
  console.log("  down flags", JSON.stringify(dn));
  ok(dn.every(d => d === false || d === true), "C down flags defined");
});
await sec("D sled has no blade", async () => {
  await ev(`TLXV.swapTo(null); FOOT.on = false; true`); await sleep(700);
  const h = await J(`({ cur: TLXV.state().cur, hint: TLXPL.hint() })`);
  console.log("  ", JSON.stringify(h));
  ok(!/BLADE/.test(String(h.hint)), "D no blade hint on the sled");
  const t = await J(`(() => { try { return { v: TLXPL.rt(null) && 1 }; } catch (e) { return { e: e.message }; } })()`);
  ok(!t.e, "D rt(null) does not throw " + JSON.stringify(t));
});
console.log(fails ? "FAILS " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
