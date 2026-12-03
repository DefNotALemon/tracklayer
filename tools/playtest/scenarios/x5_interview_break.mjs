// Beta 5.2 break pass: interviews with damaged applicants, odd offers, double presses, reload mid-reply.
import { boot, reload, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const st = () => J(`TLX.state("staff")`);
const app = id => J(`TLX.state("staff").apps.find(q => q.id === ${id}) || null`);
const wait = async id => { for (let i = 0; i < 40; i++) { await sleep(150); if (!(await ev(`TLX.staff.typing(${id})`))) return; } };
const plant = (place, o) => J(`(() => { const a = TLX.staff.post({ id: "${place}", role: "caretaker" }); Object.assign(a, ${JSON.stringify(o)}); return a; })()`);
const E = async code => { try { return await J(`(() => { try { ${code} } catch (e) { return { err: String(e) }; } })()`); } catch (e) { return { err: String(e) }; } };

await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.cash = 30000; GS.apps.realestate = 1; reBuy("fjellbu"); reBuy("viddastua"); true`);
await ev(`TLX.state("staff").apps = []; TLX.state("staff").next = 1e9; true`);
await sleep(300);

// 1 double-press a question while typing
const A = await plant("re:fjellbu", { xp: 5, xpReal: 5, wage: 50, tr: { honest: true, temper: 0.2, work: 1 } });
const d = await E(`const r1 = TLX.staff.ask(${A.id}, "xp"), r2 = TLX.staff.ask(${A.id}, "xp"); return { r1: !!r1, r2: !!r2 };`);
await wait(A.id);
let a = await app(A.id);
ok(!d.err && a.chat.length === 2, `1: double press on a question gives one answer (${a.chat.length} bubbles ${JSON.stringify(d)})`);

// 2 odd offers
for (const [name, v] of [["NaN", "NaN"], ["0", "0"], ["negative", "-1"], ["huge", "50"], ["string", '"abc"'], ["Infinity", "Infinity"]]) {
  const B = await plant("re:viddastua", { xp: 5, xpReal: 5, wage: 50, tr: { honest: true, temper: 0.1, work: 1 } });
  await ev(`TLX.state("staff").apps.find(q => q.id === ${B.id}).pat = 5; true`);
  const r = await E(`const x = TLX.staff.offer(${B.id}, ${v}); return { x: !!x };`);
  await wait(B.id);
  const b = await app(B.id);
  const sane = b && Number.isFinite(b.wage) && b.wage > 0 && b.wage <= 200;
  ok(!r.err && sane, `2: offer ${name}: no throw, wage sane (${b && b.wage}) deal=${b && b.deal} ${r.err || ""}`);
  // hire at that wage
  const h = await E(`return { r: String(TLX.staff.hire ? TLX.staff.hire(${B.id}) : "nohire") };`);
  const s = await st(); const m = s.crew.find(q => q.id === B.id);
  if (m) ok(Number.isFinite(m.wage) && m.wage > 0, `2: hired after ${name} offer: crew wage ${m.wage}`);
  else console.log("  note: not hired after " + name + " " + JSON.stringify(h));
}

// 3 damaged applicant fields
const dam = [["wage string", { wage: "abc" }], ["wage null", { wage: null }], ["xp NaN", { xp: NaN, xpReal: NaN }], ["chat not array", { chat: "x" }], ["chat null items", { chat: [null, 5] }], ["floor undefined", { floor: undefined, pat: undefined }], ["tr null", { tr: null }], ["pat negative", { pat: -4 }], ["exp past", { exp: 0 }]];
for (const [name, o] of dam) {
  const C = await plant("re:fjellbu", { xp: 4, xpReal: 4, wage: 45, tr: { honest: false, temper: 0.5, work: 1 } });
  await ev(`(() => { const a = TLX.state("staff").apps.find(q => q.id === ${C.id}); const o = ${JSON.stringify(o).replace(/null/g, "null")}; for (const k in o) a[k] = o[k]; if ("xp" in o) { a.xp = NaN; a.xpReal = NaN; } if (o.floor === undefined && "pat" in o) { delete a.floor; delete a.pat; } if (o.tr === null) a.tr = null; })(); true`);
  const r = await E(`TLX.staff.interview(${C.id}); TABLET.toggle(true, "staff"); TABLET.render(); const t = $("tabV").textContent; const q = TLX.staff.ask(${C.id}, "ref"); const q2 = TLX.staff.offer(${C.id}, 0.9); return { nan: /NaN|undefined|null|\\[object/.test(t) , t: t.slice(0, 80) };`);
  await sleep(300); await wait(C.id);
  const r2 = await E(`TABLET.render(); const t = $("tabV").textContent; return { nan: /NaN|undefined|null|\\[object/.test(t), m: (t.match(/.{15}(NaN|undefined|null|\\[object).{15}/) || [""])[0] };`);
  ok(!r.err && !r2.err && !r2.nan, `3: damaged ${name}: no throw, no NaN/undefined text ${r.err || r2.err || r2.m || ""}`);
  await E(`TLX.staff.interview(null); TABLET.render(); return 1;`);
}

// 4 page errors / ticking after damage
const t = await E(`TLX.staff.tick(); GS.hour += 2; TLX.staff.tick(); return { ok: 1 };`);
ok(!t.err, "4: tick after damaged applicants " + (t.err || ""));

// 5 expired applicant: interview/hire after expiry
const X = await plant("re:fjellbu", { xp: 4, xpReal: 4, wage: 45, tr: { honest: true, temper: 0.2, work: 1 } });
await ev(`TLX.state("staff").apps.find(q => q.id === ${X.id}).exp = GS.hour - 1; true`);
const ex = await E(`const q = TLX.staff.ask(${X.id}, "xp"); const o = TLX.staff.offer(${X.id}, 0.9); let h; try { h = TLX.staff.hire(${X.id}); } catch (e) { h = "throw " + e; } return { q: !!q, o: !!o, h: String(h) };`);
const sx = await st();
console.log("  expired-applicant", JSON.stringify(ex), "still on board:", !!sx.apps.find(q => q.id === X.id), "hired:", !!sx.crew.find(q => q.id === X.id));
ok(!ex.err, "5: expired applicant interview/hire doesn't throw");

// 6 hire same applicant twice, and hire when the cabin is sold
const Y = await plant("re:viddastua", { xp: 4, xpReal: 4, wage: 45, tr: { honest: true, temper: 0.2, work: 1 } });
const before = (await st()).crew.length;
await E(`TLX.staff.hire(${Y.id}); TLX.staff.hire(${Y.id}); return 1;`);
const afterN = (await st()).crew.filter(q => q.id === Y.id).length;
ok(afterN === 1, `6: hire twice -> ${afterN} crew record(s)`);

// 7 reload mid-reply
const Z = await plant("re:fjellbu", { xp: 6, xpReal: 6, wage: 55, tr: { honest: true, temper: 0.2, work: 1 } });
await ev(`TLX.staff.ask(${Z.id}, "why"); save(); true`);
const mid = await app(Z.id);
await reload();
await sleep(1500);
const z = await app(Z.id);
console.log("  mid-reply: before reload bubbles", mid.chat.length, "after", z && z.chat.length, "typing", await ev(`TLX.staff.typing(${Z.id})`));
ok(z && z.chat.length >= 1 && z.chat.every(m => m && typeof m.t === "string"), "7: reload mid-reply keeps a sane chat");
const z2 = await E(`return { r: !!TLX.staff.ask(${Z.id}, "xp") };`);
await sleep(1500);
const z3 = await app(Z.id);
ok(!z2.err && z3.chat.length <= 6 && z3.chat.filter(m => m.me).length >= 1, `7: asking again after reload works (${z3.chat.length} bubbles)`);

await done(fails ? 1 : 0);
