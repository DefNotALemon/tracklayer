// Expansion 16.2c: what you leave behind. What is in hand (a load aboard, a claim, tourists, a grooming job, a
// rescue case, a crate from Bytteboden) belongs to the land you are in. A crossing settles each by its own rule
// before the save, and says what that is before the second press, on the card and once more on arrival. A new game
// started from another land's title menu boots the Nordkinn.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_leave.mjs
//  1 empty hands: nothing to leave, the Travel row says only the hours
//  2 hands full: the reading (bonds back, bonds kept, reputation), the Travel row's line; one press changes nothing
//  3 a save that does not fit: the crossing is off and everything is back in hand
//  4 the crossing: the save holds the bond money, the rescue record and the crate at its seller's; the card and the
//    note say what was left
//  5 out: hands empty in the other land, the line said again, the money as saved
//  6 back: hands empty, the board has work again, the crate waits at its seller's, nothing said about leaving
//  7 at the wheel: the truck's parcel is handed back, the parcel in the sled left parked at home is still in it
//  8 a new game from the other land's title menu: one reload, the Nordkinn, no save, a first game
//  9 a new game at home is as it was: no reload
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const STILLS = !process.env.NOSTILLS;
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } for (const q of TOASTQ) if (window.__tsaw.indexOf(q.msg) < 0) window.__tsaw.push(q.msg); }, 80); return true; })()`;
const SETUP = `(() => { tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; TLX.setOn("police", false); TLX.setOn("traffic", false); return true; })()`;
const HAND = `({ load: GS.load.length, claims: GS.claims.length, tour: !!GS.tour, groom: !!GS.groomJob, sar: !!SAR.cur, rj: !!GS.rescueJob, cash: GS.cash, rep: SAR.rep, lost: SAR.lost, rg: RG.id, region: TLX.region() })`;
// the page a crossing loads: nobody presses anything. In play on a NEW page, or false.
async function arrive(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("started && !SLOT.lock && TT.mode !== 'menu'") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) { await ev(REC); return true; }
  }
  return false;
}
// the page a new game loads: the title menu on a NEW page
async function menu(ms = 150000) {
  for (let t = 0; t < ms; t += 500) {
    await sleep(500);
    const v = await Promise.race([raw(`(() => { try { return !window.__old && typeof window.__tl === "function" && window.__tl("TT.mode === 'menu' && !SLOT.lock") ? 1 : 0; } catch (e) { return 0; } })()`).catch(() => 0), sleep(4000).then(() => 0)]);
    if (v) return true;
  }
  return false;
}

await boot();
await ev(SETUP); await sleep(1500); await ev(REC);
await ev(`(() => { TUT.stage = 99; GS.cash = 5000; GS.delivered = 14; GS.apps.freight = GS.apps.rescue = 1; GS.signed.freight = GS.signed.rescue = true; GS.lic.freight = GS.lic.rescue = true; GS.hour = 12; makeJobs(depot); makeContracts(depot); save(); return true; })()`);
await raw("window.__noReload = true; window.__reloadAsked = 0; true");

// 1: empty hands
const e1 = await J(`({ lv: TLX.travelLeaves(), sub: modTravelPage().rows[1].sub, hand: ${HAND}, jobs: GS.jobs.length })`);
console.log("1", JSON.stringify(e1));
ok(e1.lv.n === 0 && e1.lv.text === "" && e1.lv.back === 0 && e1.lv.kept === 0 && e1.lv.rep === 0, "1 empty hands: nothing to leave");
ok(/on the clock/.test(e1.sub) && !/leave behind/i.test(e1.sub), "1 the Travel row says only the hours (\"" + e1.sub + "\")");
ok(e1.jobs >= 2, "1 the board has parcels to take (" + e1.jobs + ")");
// a booking alone (read in one step: at the quay the tourists would board by themselves on the next frame)
const bk = await ev(`(() => { GS.claims.push({ tour: true, from: depot, dest: SITES.find(s => s !== depot), cargo: "Aurora tour", pax: "a couple from Osaka", pay: 200 }); const t = TLX.travelLeaves().text; GS.claims.pop(); return t; })()`);
ok(bk === "You leave behind: the aurora booking is cancelled.", "1 a booking alone: " + bk);

// 2: hands full
const st = await J(`(() => { const o = {};
  const a = GS.jobs.shift(); a.hits = 0; GS.load.push(a); o.parcel = a.cargo;                                  // a parcel aboard (acceptJob's own lines)
  const b = GS.jobs.shift(); b.from = b.from || depot; GS.claims.push(b); o.claim = b.cargo;                   // a claimed parcel
  const big = (bond, extra) => Object.assign({ big: true, bays: 1, from: depot, dest: SITES.find(s => s !== depot), cargo: "Test crate", kg: 100, fragile: false, look: "crate", pay: 300, bond, due: null, cond: 100, hits: 0 }, extra);
  GS.load.push(big(40, { cargo: "Whole freight" })); GS.load.push(big(30, { cargo: "Broken freight", cond: 20 })); GS.load.push(big(50, { cargo: "Clock freight", priority: true, due: GS.hour + 5 }));
  GS.cash -= 120;                                                                                              // the three bonds, as acceptContract takes them
  const site = SITES.find(s => s !== depot && s.id);
  const h = { lid: -99, cat: "engine", item: "x", site: site.id, seller: "Test seller", name: "Test engine", cond: 80, paid: 100, state: "aboard" }; GS.mkt.held.push(h);
  GS.load.push({ big: true, bays: 1, kg: 90, look: "engine", cargo: h.name, dest: garageSite, cond: 100, hits: 0, pay: 0, fragile: false, crate: h });
  GS.tour = { view: site, pax: "three students from Tromsø", base: 200, t0: GS.hour, best: 0 };
  const g = (GS.contracts || []).find(c => c.groom); if (g) { g.pts = groomLine(depot, g.dest); GS.groomJob = g; } else GS.groomJob = { groom: true, dest: site, pay: 100, due: GS.hour + 8, pts: groomLine(depot, site) };
  SAR.duty = true; SAR.rep = 40; SAR.coolT = -1e9; let c = null; try { c = sarOffer(true); if (SAR.ping && SAR.ping.c) { const t0 = GS.tour, g0 = GS.groomJob, l0 = GS.load; GS.tour = null; GS.groomJob = null; GS.load = []; sarAccept(SAR.ping.c); GS.tour = t0; GS.groomJob = g0; GS.load = l0; } } catch (e) { o.sarErr = String(e); }
  o.sar = SAR.cur ? SAR.cur.name : null; o.rj = !!GS.rescueJob;
  o.lv = TLX.travelLeaves(); o.sub = modTravelPage().rows[1].sub; o.hand = ${HAND}; o.crate = h.state; return o; })()`);
console.log("2", JSON.stringify(st));
ok(!!st.sar, "2 a rescue case is in hand (" + st.sar + (st.sarErr ? ", " + st.sarErr : "") + ")");
ok(st.lv.back === 40 && st.lv.kept === 80, "2 the whole freight's bond comes back ($40), the broken one's and the clock run's are kept ($80): back " + st.lv.back + ", kept " + st.lv.kept);
ok(st.lv.rep === (st.sar ? 4 : 0), "2 the rescue case costs 4 reputation");
const T = st.lv.text;
ok(/^You leave behind: /.test(T) && /4 loads aboard go back to their shippers, unpaid, \$40 in bonds returned, \$80 in bonds kept/.test(T), "2 the line names the loads and the bonds");
ok(/the test engine goes back to the seller's shed/.test(T) && /the job you claimed is let go/.test(T) && /your tourists get a lift back, no fare/.test(T) && /the grooming job is given up, no pay/.test(T), "2 and the crate, the claim, the tourists and the grooming job");
ok(!st.sar || T.includes(st.sar + " is handed to the next rescue crew (reputation −4)"), "2 and the rescue case by name");
ok(!/undefined|NaN|null|\[object/.test(T), "2 no junk in the line: " + T);
ok(st.sub.includes(T) && /on the clock/.test(st.sub), "2 the Travel row says it before any press");
await ev("toggleGod(true); true"); await sleep(300);
const p1 = await J(`(() => { window.__tsaw.length = 0; const pre = [...$("toasts").children].map(c => c.textContent).concat(TOASTQ.map(q => q.msg)); const i = modRoot().rows.findIndex(r => r.label === "Travel"); MOD.sel = i; modGo(); MOD.sel = 1; modGo(); const em = $("godList").querySelector(".row em"); return { pre, clip: em ? em.scrollWidth - em.clientWidth : -99, lines: em ? Math.round(em.getBoundingClientRect().height / 15.6) : 0, armed: !!MOD.cross, val: modTravelPage().rows[1].val, sub: modTravelPage().rows[1].sub, text: $("godList").innerText.replace(/\\s+/g, " "), hand: ${HAND}, asked: window.__reloadAsked }; })()`);
await sleep(400);
const t1 = (await J("window.__tsaw")).filter(t => !p1.pre.includes(t));
ok(p1.armed && p1.val === "PRESS AGAIN" && p1.sub.includes(T), "2 one press arms the row, the line still under it");
ok(p1.text.includes(T) && p1.text.includes("PRESS AGAIN"), "2 the panel on screen shows the line and PRESS AGAIN");
ok(p1.clip <= 1 && p1.lines >= 3, "2 the line is read whole on the row, wrapped, not cut at the panel's edge (overflow " + p1.clip + " px, about " + p1.lines + " lines)");
delete p1.clip; delete p1.lines;
delete p1.pre; ok(JSON.stringify(p1.hand) === JSON.stringify(st.hand) && p1.asked === 0 && t1.length === 0, "2 one press changes nothing and says nothing (" + JSON.stringify(t1).slice(0, 200) + ")");
if (STILLS) { await sleep(300); await shot("01_travel_row_hands_full"); }

// 3: the save does not fit
const f3 = await J(`(() => { MOD.cross = null; if (godOpen) toggleGod(false); window.__tsaw.length = 0; const set0 = Storage.prototype.setItem; let blocked = 0;
  Storage.prototype.setItem = function (k, v) { if (k === "tracklayer.save.v2" && /"region":"proving"/.test(v)) { blocked++; throw new Error("QuotaExceededError"); } return set0.call(this, k, v); };
  let did = null; try { did = travel("proving"); } finally { Storage.prototype.setItem = set0; }
  return { did, blocked, hand: ${HAND}, crate: GS.mkt.held.find(h => h.lid === -99).state, busy: CROSS.busy, lock: SLOT.lock, dead: !!GS.dead, note: localStorage.getItem("tracklayer.cross.v1"), cargo: GS.load.map(j => j.cargo), sarName: SAR.cur && SAR.cur.name, asked: window.__reloadAsked }; })()`);
await sleep(400);
const t3 = await J("window.__tsaw");
console.log("3", JSON.stringify(f3), JSON.stringify(t3));
ok(f3.did === false && f3.blocked >= 1 && !f3.busy && !f3.lock && !f3.dead && f3.note === null && f3.asked === 0, "3 a save that does not fit: the crossing is off");
ok(JSON.stringify(f3.hand) === JSON.stringify(st.hand) && f3.crate === "aboard" && f3.cargo.length === 5 && f3.sarName === st.sar, "3 everything is back in hand: the loads, the claims, the tourists, the grooming job, the case, the money, the reputation");
ok(t3.some(t => /the crossing is off/.test(t)), "3 and it says so");

// 4: the crossing
errors.length = 0;
await raw("window.__noReload = false; window.__old = true; true");
const go = await J(`(() => { const h0 = ${HAND}; const did = travel("proving"); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")), note = JSON.parse(localStorage.getItem("tracklayer.cross.v1") || "null");
  return { did, h0, cash: sv.cash, rep: sv.sar.rep, lost: sv.sar.lost, crate: (sv.mkt.held.find(h => h.lid === -99) || {}).state, region: sv.x.region, left: note && note.left, card: $("blackMsg").textContent, sar: !!SAR.cur, sledLoad: JSON.stringify(sv.x.sys.vehicles.s).includes("Whole freight") }; })()`);
console.log("4", JSON.stringify(go));
ok(go.did === true && go.region === "proving", "4 the crossing is on");
ok(go.cash === go.h0.cash + 40, "4 the save holds the returned bond: $" + go.h0.cash + " -> $" + go.cash);
ok(!st.sar || (go.rep === go.h0.rep - 4 && go.lost === go.h0.lost + 1), "4 and the rescue record: reputation " + go.h0.rep + " -> " + go.rep + ", cases handed on " + go.h0.lost + " -> " + go.lost);
ok(go.crate === "wait", "4 the crate is at its seller's again in the save (" + go.crate + ")");
ok(go.left === T && go.card.includes(T), "4 the card and the note for the next boot say what was left");
ok(!go.sar && !go.sledLoad, "4 the case is out of the world and no load rides in the save");
if (STILLS) { await sleep(1500); await shot("02_card_left_behind"); }

// 5: out
const in5 = await arrive();
ok(in5, "5 the other land is in play" + errs());
if (!in5) await done(1);
await sleep(4500);
const o5 = await J(`({ hand: ${HAND}, toasts: window.__tsaw, held: GS.mkt && GS.mkt.held.find(h => h.lid === -99) ? GS.mkt.held.find(h => h.lid === -99).state : null })`);
console.log("5", JSON.stringify(o5));
ok(o5.hand.rg === "proving" && o5.hand.load === 0 && o5.hand.claims === 0 && !o5.hand.tour && !o5.hand.groom && !o5.hand.sar && !o5.hand.rj, "5 hands empty in the proving ground");
ok(o5.hand.cash === go.cash && (!st.sar || o5.hand.rep === go.rep), "5 the money and the reputation as saved");
ok(o5.toasts.some(t => t === T.replace("You leave behind:", "Left behind when you crossed:")), "5 the line is said again on arrival");
ok(errors.length === 0, "5 no page error" + errs());
if (STILLS) await shot("03_arrival_line");

// 6: back
await raw("window.__old = true; true");
const b6 = await J(`(() => { const lv = TLX.travelLeaves(); const did = travel("nordkinn"); const note = JSON.parse(localStorage.getItem("tracklayer.cross.v1") || "null"); return { lv, did, left: note && note.left, card: $("blackMsg").textContent }; })()`);
ok(b6.did === true && b6.lv.n === 0 && b6.left === "" && !/leave behind/i.test(b6.card), "6 back with empty hands: nothing on the card");
const in6 = await arrive();
ok(in6, "6 home is in play" + errs());
if (!in6) await done(1);
await sleep(4500);
const o6 = await J(`({ hand: ${HAND}, toasts: window.__tsaw, jobs: GS.jobs.length, held: (GS.mkt.held.find(h => h.lid === -99) || {}).state })`);
console.log("6", JSON.stringify(o6));
ok(o6.hand.rg === "nordkinn" && o6.hand.load === 0 && o6.hand.claims === 0 && !o6.hand.tour && !o6.hand.groom && !o6.hand.sar, "6 hands empty at home");
ok(o6.jobs > 0, "6 the board has work again (" + o6.jobs + " parcels)");
ok(o6.held === "wait", "6 the crate waits at its seller's");
ok(o6.hand.cash === go.cash, "6 the money is the same ($" + o6.hand.cash + ")");
ok(!o6.toasts.some(t => /Left behind/.test(t)), "6 nothing is said about leaving");

// 7: at the wheel
await ev(SETUP);
const w7 = await J(`(() => { const o = {}; GS.cash = 15000; makeJobs(depot);
  const a = GS.jobs.shift(); a.hits = 0; a.cargo = "Sled test parcel"; GS.load.push(a); o.sledParcel = a.cargo;
  TLXV.buy("pickup"); TLXV.buy("pickup"); const own = TLXV.state().owned, r = own[own.length - 2], r2 = own[own.length - 1]; o.uid = r.uid; o.uid2 = r2.uid;
  FOOT.on = false; TLXV.swapTo(r2.uid); FOOT.on = false; const c = GS.jobs.shift(); c.hits = 0; c.cargo = "Parked test parcel"; GS.load.push(c); o.parkedParcel = c.cargo;   // a parcel in the pickup that stays
  TLXV.swapTo(r.uid); FOOT.on = false;
  const b = GS.jobs.shift(); b.hits = 0; b.cargo = "Truck test parcel"; GS.load.push(b); o.truckParcel = b.cargo; o.cur = TLXV.state().cur; o.why = travelWhy("proving"); o.lv = TLX.travelLeaves(); save(); return o; })()`);
console.log("7", JSON.stringify(w7));
ok(w7.cur === w7.uid && w7.why === "", "7 at the wheel of the pickup, free to cross");
ok(w7.lv.n === 1 && w7.lv.text === "You leave behind: 2 loads aboard go back to their shippers, unpaid.", "7 the truck's parcel and the parcel on the sled that comes with it are in hand, the parked pickup's is not: " + w7.lv.text);
await raw("window.__old = true; true");
const g7 = await J(`(() => { const did = travel("proving"); const v = localStorage.getItem("tracklayer.save.v2"); return { did, sled: v.includes(${JSON.stringify("__S__")}), truck: v.includes(${JSON.stringify("__T__")}), parked: v.includes(${JSON.stringify("__P__")}) }; })()`.replace('"__S__"', JSON.stringify(w7.sledParcel)).replace('"__T__"', JSON.stringify(w7.truckParcel)).replace('"__P__"', JSON.stringify(w7.parkedParcel)));
ok(g7.did === true && !g7.sled && !g7.truck && g7.parked, "7 the crossing at the wheel: the save holds the parked pickup's parcel and neither of the two that were handed back (" + JSON.stringify(g7) + ")");
const in7 = await arrive();
ok(in7, "7 the other land is in play" + errs());
if (!in7) await done(1);
await sleep(1500);
const o7 = await J(`(() => { const o = { hand: ${HAND}, cur: TLXV.state().cur, veh: !!VEH.cur }; TLXV.swapTo(null); o.sled = GS.load.length; TLXV.swapTo(o.cur); FOOT.on = false; return o; })()`);
ok(o7.hand.rg === "proving" && o7.cur === w7.uid && o7.hand.load === 0 && o7.sled === 0, "7 the pickup landed with you, its bed and the sled's rack empty");
await raw("window.__old = true; true");
ok(await ev(`travel("nordkinn")`) === true, "7 and back");
const in7b = await arrive();
ok(in7b, "7 home is in play" + errs());
if (!in7b) await done(1);
await sleep(1500);
const o7b = await J(`(() => { const o = { cur: TLXV.state().cur, truck: GS.load.length }; TLXV.swapTo(${JSON.stringify("__U2__")}); o.parked = GS.load.map(j => j.cargo + " -> " + (j.dest && j.dest.name)); TLXV.swapTo(null); o.sled = GS.load.length; return o; })()`.replace('"__U2__"', JSON.stringify(w7.uid2)));
console.log("7 back", JSON.stringify(o7b));
ok(o7b.truck === 0 && o7b.sled === 0, "7 nothing came back on the truck or the sled");
ok(o7b.parked.length === 1 && o7b.parked[0].startsWith(w7.parkedParcel + " -> ") && !/undefined|null/.test(o7b.parked[0]), "7 the parcel in the pickup left parked at home is still in it, for its door (" + o7b.parked.join(", ") + ")");

// 8: a new game from the other land's title menu
errors.length = 0;
await raw("window.__old = true; true");
await ev(`GS.cash = 7777; travel("proving")`);
ok(await arrive(), "8 in the proving ground again" + errs());
await sleep(800);
await raw("window.__old = true; true");
const n8 = await J(`(() => { titleWipe(); return { lock: SLOT.lock, save: localStorage.getItem("tracklayer.save.v2"), slot: localStorage.getItem("tracklayer.slot." + SLOT.idx().cur), rg: RG.id, msg: $("tPanel").textContent }; })()`);
console.log("8", JSON.stringify(n8));
ok(n8.rg === "proving" && n8.lock === true && n8.save === null && n8.slot === null, "8 a new game abroad: the save is taken away under the lock");
const m8 = await menu();
ok(m8, "8 the page loaded again to the title menu" + errs());
if (!m8) await done(1);
const o8 = await J(`({ rg: RG.id, region: TLX.region(), has: hasSave(), depot: [Math.round(depot.x), Math.round(depot.z)], sites: SITES.length, cash: GS.cash, delivered: GS.delivered, stored: localStorage.getItem("tracklayer.save.v2") === null })`);
console.log("8 menu", JSON.stringify(o8));
ok(o8.rg === "nordkinn" && o8.region === "nordkinn" && o8.depot[0] === -1300 && o8.depot[1] === -385 && o8.sites === 20, "8 it is the Nordkinn (the depot and the 20 sites of its fingerprint)");
ok(!o8.has && o8.cash === 0 && o8.delivered === 0, "8 with no save: a first game");
await ev("titleLaunch(true); true"); await sleep(2500);
const p8 = await J(`({ started, tut: TUT.stage, rg: RG.id, cash: GS.cash, sled: GS.own.sled })`);
ok(p8.started && p8.tut < 99 && p8.rg === "nordkinn" && p8.cash === 0 && p8.sled === "frontier", "8 RIDE starts the first ride at Kjøllefjord on the Frontier (tutorial stage " + p8.tut + ")");
ok(errors.length === 0, "8 no page error" + errs());
if (STILLS) await shot("04_new_game_home");

// 9: a new game at home is as it was
await raw("window.__noReload = true; window.__reloadAsked = 0; true");
const n9 = await J(`(() => { GS.cash = 4321; GS.delivered = 3; save(); titleWipe(); const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2")); return { lock: SLOT.lock, cash: GS.cash, saved: sv && sv.cash, region: sv && sv.x.region, asked: window.__reloadAsked }; })()`);
ok(n9.lock === false && n9.cash === 0 && n9.saved === 0 && n9.region === "nordkinn" && n9.asked === 0, "9 at home a new game is written in place, no reload (" + JSON.stringify(n9) + ")");

console.log(fails ? "FAILED " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
