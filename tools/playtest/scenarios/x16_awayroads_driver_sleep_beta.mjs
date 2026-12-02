// Beta 16.2d3b3 (roads' snow after a jump of the clock) with a HIRED plow driver on the contract road.
// The builder's x16_awayroads has nobody driving. Here: driver hired, a stretch shut, then a 9 h sleep jump through
// the roads' own clock (real snowTick, real weather, no WX.at stub), and a 40 h jump. Reports what is paid, warned,
// where the driver stands, and that nothing reads NaN. Asserts the invariants only; prints the rest.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const SETUP = `TLXPL.PDR.bog.km = 0; TLXPL.PDR.mine = 0; tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; GS.storm = 0; GS.warmth = 100; TLX.monday = () => { }; TLX.setOn("police", false); TLX.setOn("traffic", false); true`;
await boot(); await ev(SETUP); await sleep(600);
await ev(`GS.hour = 34; TLX.state("roads").h = 34; GS.cash = 60000; GS.lic = GS.lic || {}; GS.lic.freight = true; TLXV.buy("plowtruck"); true`); await sleep(500);
const RID = await ev(`(() => { const r = TLXPL.con.routes().slice().sort((a, b) => b.len - a.len)[0]; TLXPL.con.sign(r.id); return r.id; })()`);
const rid = JSON.stringify(RID);
await ev(`TLX.staff.tick(); true`); await sleep(300);
await ev(`(() => { const a = TLX.state("staff").apps[0]; a.tr.honest = true; a.xp = a.xpReal = 8; a.exp = GS.hour + 200; TLX.staff.hire ? TLX.staff.hire(a.id) : null; return true; })()`);
let m = await J(`TLX.staff.at("plow:" + ${rid}) ? { id: 1 } : null`);
if (!m) { console.log("hire() missing: trying the tablet Enter path"); await ev(`(() => { const a = TLX.state("staff").apps[0]; TABLET.toggle(true, "staff"); TABLET.render(); TABLET.focus = "sta:" + a.id; TABLET.paintFocus(); return true; })()`); await sleep(400); await ev(`window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true })); true`); await sleep(500); m = await J(`TLX.staff.at("plow:" + ${rid}) ? { id: 1 } : null`); }
ok(!!m, "a driver is hired on the " + RID);
const I = await ev(`(() => { const r = TLXR.routes.find(r => r.id === ${rid}); for (let i = 2; i < r.seg.length - 1; i++) if (r.seg[i].legs.length && r.seg[i - 1].legs.length) return i; return -1; })()`);
const snap = () => J(`(() => { const r = TLXR.routes.find(r => r.id === ${rid}), c = TLX.state("plow").con[${rid}], q = TLX.state("plow").pdr[${rid}]; return { cash: GS.cash, h: GS.hour, s: r.st.s.slice(0, 8), strikes: c && c.strikes, due: c ? Object.keys(c.due).length : -1, pdr: q && { st: q.st, p: q.p, w: q.w }, nan: JSON.stringify([r.st.s, c, q]).includes("null") && /NaN/.test(String(JSON.stringify([c, q]))), tw: [...document.querySelectorAll("#toasts > *")].map(e => e.textContent).concat(TOASTQ.map(t => t.msg)), notes: TABLET.log.slice(-4).map(n => n.title + " | " + n.body) }; })()`);
for (const [name, hrs, shut] of [["9 h sleep, a stretch shut at bedtime", 9, true], ["9 h sleep, nothing shut", 9, false], ["40 h away, a stretch shut", 40, true]]) {
  await ev(`TLXR.setSnow(${rid}, 0); const c = TLX.state("plow").con[${rid}]; c.strikes = 0; c.due = {}; c.cover = false; TLXPL.con.step(); true`);
  if (shut) await ev(`TLXR.setSnow(${rid}, 0.6, ${I}); TLXPL.con.step(); true`);
  await ev(`TOASTQ.length = 0; TABLET.log.length = 0; TLX.state("roads").h = GS.hour; true`);
  const a = await snap();
  await ev(`GS.hour += ${hrs}; true`);
  for (let k = 0; k < 4; k++) { await sleep(400); await ev(`TLXR.snowTick(); TLXPL.con.step(); true`); }
  const b = await snap();
  console.log("  before", JSON.stringify(a)); console.log("  after ", JSON.stringify(b));
  ok(Number.isFinite(b.cash) && b.s.every(Number.isFinite) && !/NaN|undefined/.test(JSON.stringify(b.notes) + JSON.stringify(b.tw)), name + ": no NaN, no undefined in text");
  ok(b.strikes <= (a.strikes || 0) + 1, name + ": at most one warning (" + b.strikes + ")");
  ok(!(b.pdr && b.pdr.st === "out" && b.pdr.p > 1e5), name + ": driver's position sane");
  await ev(`for (let i = 0; i < 20; i++) { GS.hour += 0.5; TLX.state("roads").h = GS.hour; TLXPL.con.step(); } true`);
}
const fin = await snap(); console.log("  end", JSON.stringify(fin.pdr), "cash", fin.cash);
ok(fin.pdr && ["home", "out"].includes(fin.pdr.st), "driver still in a known state: " + (fin.pdr && fin.pdr.st));
done(fails);
