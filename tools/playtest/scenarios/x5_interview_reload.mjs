// Beta 5.2: reload while an applicant is mid-reply, double hire, hire into an occupied cabin, offer bounds.
import { boot, reload, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const app = id => J(`TLX.state("staff").apps.find(q => q.id === ${id}) || null`);
const plant = (place, o) => J(`(() => { const a = TLX.staff.post({ id: "${place}", role: "caretaker" }); Object.assign(a, ${JSON.stringify(o)}); return a; })()`);
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 34; GS.cash = 30000; GS.apps.realestate = 1; reBuy("fjellbu"); reBuy("viddastua"); true`);
await ev(`TLX.state("staff").apps = []; TLX.state("staff").next = 1e9; true`);
await sleep(300);
const Z = await plant("re:fjellbu", { xp: 6, xpReal: 6, wage: 55, tr: { honest: true, temper: 0.2, work: 1 } });
console.log("planted", Z.id, "S.apps", await ev(`TLX.state("staff").apps.length`));
await ev(`TLX.staff.ask(${Z.id}, "why"); true`);
console.log("typing", await ev(`TLX.staff.typing(${Z.id})`), "app", JSON.stringify((await app(Z.id) || {}).chat));
await ev(`save(); true`);
const sv = await J(`JSON.parse(localStorage.getItem("tracklayer.save.v2")).x.sys.staff.s.apps.map(a => ({ id: a.id, chat: a.chat && a.chat.length, exp: a.exp }))`);
console.log("saved apps", JSON.stringify(sv), "hour", await ev(`GS.hour`));
await reload();
await sleep(1500);
const z = await app(Z.id);
console.log("after reload", JSON.stringify(z && { chat: z.chat, exp: z.exp }), "all", await ev(`JSON.stringify(TLX.state("staff").apps.map(a => a.id))`), "hour", await ev(`GS.hour`));
ok(!!z, "reload keeps the applicant being interviewed");
if (z) { ok(z.chat.every(m => m && typeof m.t === "string"), "chat sane after reload mid-reply (" + z.chat.length + " bubbles)"); }
if (z) { await sleep(1500); const re = await ev(`String(TLX.staff.ask(${Z.id}, "why"))`); const z9 = await app(Z.id);
  ok(z9.chat.length >= 2, `question asked at reload gets an answer or can be asked again (${z9.chat.length} bubbles, re-ask ${re})`); }
// offer bounds on a fresh applicant
const B = await plant("re:viddastua", { xp: 5, xpReal: 5, wage: 50, tr: { honest: true, temper: 0.1, work: 1 } });
const r = await ev(`JSON.stringify(TLX.staff.offer(${B.id}, 0.5))`);
await sleep(1500);
const b = await app(B.id);
console.log("offer 0.5 ->", r, JSON.stringify(b && { wage: b.wage, deal: b.deal, floor: b.floor }));
// double hire + occupied cabin
const h1 = await ev(`String(TLX.staff.hire(${B.id}))`), h2 = await ev(`String(TLX.staff.hire(${B.id}))`);
const n = await ev(`TLX.state("staff").crew.filter(q => q.id === ${B.id}).length`);
ok(n === 1, `double hire -> ${n} record (${h1}, ${h2})`);
const C = await plant("re:viddastua", { xp: 5, xpReal: 5, wage: 50, tr: { honest: true, temper: 0.1, work: 1 } });
const h3 = await ev(`String(TLX.staff.hire(${C.id}))`);
const n2 = await ev(`TLX.state("staff").crew.filter(q => q.place === "re:viddastua").length`);
ok(n2 === 1, `second hire into the occupied cabin refused (${h3}, ${n2} on the cabin)`);
await done(fails ? 1 : 0);
