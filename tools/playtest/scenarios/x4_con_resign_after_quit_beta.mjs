// Beta: 4.2a road contract: sign, hand back, sign the same road again in the same week. What does the player get?
import { boot, ev, sleep, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0; const ok = (n, c, x = "") => { console.log((c ? "ok   " : "FAIL ") + n + " " + x); if (!c) fails++; };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; true`);
await sleep(800);
await ev(`GS.cash = 500000; TLXV.buy("plowtruck")`); await sleep(500);
await ev(`(() => { const s = TLX.state("plow"); s.blades = { u1: { cond: 100 } }; s.con = {}; s.conRec = {}; s.conBan = {}; s.conLast = []; window.__tsaw = []; setInterval(() => { for (const e of document.querySelectorAll("#toasts > *")) if (!window.__tsaw.includes(e.textContent)) window.__tsaw.push(e.textContent); }, 80); return true; })()`);
const R = (await J(`TLXPL.con.routes().map(r => r.id)`))[0];
const has = () => J(`!!TLX.state("plow").con[${JSON.stringify(R)}]`);
await ev(`TLXPL.con.sign(${JSON.stringify(R)})`);
ok("first sign took", await has());
await ev(`TLXPL.con.quit(${JSON.stringify(R)})`);
ok("handed back", !(await has()));
const ban = await J(`TLX.state("plow").conBan`);
console.log("conBan after quit", JSON.stringify(ban));
await ev(`TLX.state("plow").blades = { u1: { cond: 100 } }; window.__tsaw.length = 0; TLXPL.con.sign(${JSON.stringify(R)})`);
await sleep(600);
const again = await has();
const toasts = await J(`window.__tsaw.concat(TOASTQ.map(t => t.msg))`);
console.log("re-sign same road same day:", again, JSON.stringify(toasts.slice(-2)));
ok("re-sign either works or says why in a toast", again || toasts.length > 0, JSON.stringify(toasts));
// does the Plow app show the road as signable or blocked?
await ev(`FOOT.on = true; TABLET.toggle(true, "plow")`); await sleep(500);
const app = await ev(`$("tabS").innerText.slice(0, 700)`);
console.log("plow app:", JSON.stringify(app));
console.log("fails", fails);
await done(fails ? 1 : 0);
