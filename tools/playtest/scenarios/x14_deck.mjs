// Expansion slice 14.5a2c1: trucks as deck cargo on the ferry (tlx-ferry.js v4). Asserts, exit 1 on a failure.
//   the truck you came in (the machine in hand, within 40 m of the sign) ships like the sled does, for a fare by its
//   size: a pickup $90, a freight-licence chassis $160, on top of your own $35; the sign's hint, the quote and the
//   refusal for want of cash name it; it is set down by the other port's sign on level dry ground at the sign's own
//   height, clear of houses, the pier's foot, the gangway and your other machines, and stands still; the fare is
//   taken on arrival; a truck with something on its ball, or more than 40 m off, stays, and the quote says why; the
//   sled left at home stays where it was; a second truck lands clear of the first; the truck is where she was set
//   down after a reload. NOSTILLS=1 skips the stills.
import { boot, ev, tap, sleep, done, reload, shot, sideCam, camOff } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const STILLS = !process.env.NOSTILLS;
const still = async n => { if (STILLS) await shot(n); };
const recOn = () => ev(`(() => { window.__tsaw = []; if (!window.__trec) window.__trec = setInterval(() => { const a = (typeof TOASTQ !== "undefined" ? TOASTQ.map(t => t.msg || t[0] || String(t)) : []).concat([...document.querySelectorAll("#toasts > *")].map(e => e.textContent)); for (const m of a) if (!window.__tsaw.includes(m)) window.__tsaw.push(m); }, 80); return 1; })()`);
const clearToasts = () => ev(`(() => { if (typeof TOASTQ !== "undefined") TOASTQ.length = 0; document.getElementById("toasts").textContent = ""; window.__tsaw = []; return 1; })()`);
const toasts = async () => { await sleep(300); return J(`window.__tsaw || []`); };
const near = (a, b, e) => Math.abs(a - b) <= e;
const hour = async h => { await ev(`(() => { GS.hour = ${h}; const r = TLX.state("roads"); if (r) r.h = GS.hour; STEAMER.memo = {}; return 1; })()`); await sleep(350); };
const use = () => J(`({ use: footUse(), hint: $("wnHint").textContent })`);
const waitPass = async () => { for (let i = 0; i < 80; i++) { await sleep(250); if (!(await ev(`!!TLXF.pass()`))) return true; } return false; };
// stand at a port's sign with truck `uid` in hand, `dist` m inland of the sign and `side` m along the shore
const bring = async (uid, id, dist = 12, side = 0) => { await ev(`(() => { const p = TLXF.ports().${id}; crashCancel(); FOOT.on = true; FOOT.g.visible = true; FOOT.x = p.x; FOOT.z = p.z; FOOT.yaw = p.yaw; FOOT.y = surf(p.x, p.z); FOOT.sp = 0;
  TLXV.swapTo("${uid}"); const x = p.x - p.sea[0] * ${dist} - p.sea[1] * ${side}, z = p.z - p.sea[1] * ${dist} + p.sea[0] * ${side}; P.x = x; P.z = z; P.yaw = p.yaw; P.y = surf(x, z); P.vx = P.vy = P.vz = 0; P.safe = { x, z, yaw: P.yaw };
  recenter(p.x, p.z, true); return 1; })()`); await sleep(900); };
const truck = id => J(`(() => { const p = TLXF.ports().${id}, s = TLXV.state(), R = TLXV.rt(), g = R && R.grp ? R.grp.position : null, G = TLXF.gang("${id}"), pier = TLXF.pier(), q = pier ? { u: (P.x - pier.x) * pier.ex + (P.z - pier.z) * pier.ez, w: (P.x - pier.x) * pier.dx + (P.z - pier.z) * pier.dz, w0: pier.w0, pu: TLXF.SHIP.pu } : null;
  return { cur: s.cur, d: Math.hypot(P.x - p.x, P.z - p.z), wet: isSea(P.x, P.z) || isWater(P.x, P.z), ob: !!obNear(P.x, P.z, 2.2), dy: groundAt(P.x, P.z) - groundAt(p.x, p.z), yard: yardAt(P.x, P.z), sp: Math.hypot(P.vx, P.vz), pitch: P.pitch, roll: P.roll, x: P.x, z: P.z, yaw: P.yaw, y: P.y, sy: surf(P.x, P.z),
    gd: g ? Math.hypot(g.x - P.x, g.z - P.z) : -1, foot: G ? Math.hypot(P.x - G.ox, P.z - G.oz) : 99, me: Math.hypot(P.x - FOOT.x, P.z - FOOT.z), pier: q, hour: GS.hour, cash: GS.cash, n: TLX.state("ferry").n, others: s.owned.filter(r => r.uid !== s.cur).map(r => Math.hypot(r.x - P.x, r.z - P.z)) }; })()`);
const camAt = async id => { await sideCam(); await ev(`window.camOv = c => { const p = TLXF.ports().${id}, y = groundAt(P.x, P.z), ax = p.x - P.x, az = p.z - P.z, l = Math.hypot(ax, az) || 1; c.position.set(P.x - ax / l * 9 + az / l * 6, y + 3.6, P.z - az / l * 9 - ax / l * 6); c.lookAt(P.x + ax / l * 3, y + 1.2, P.z + az / l * 3); }; true`); await sleep(600); };

await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); WX.at = () => 0; GS.storm = 0; TLX.monday = () => {}; GS.warmth = 100; true`);
await hour(36); await recOn();

// ---- A. the fares, and a pickup of your own
const A = await J(`(() => { const p = TLXF.ports().quay; P.x = p.x - p.sea[0] * 150; P.z = p.z - p.sea[1] * 150; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vy = P.vz = 0; P.safe = { x: P.x, z: P.z, yaw: P.yaw };
  GS.cash = 60000; GS.lic = GS.lic || {}; GS.lic.freight = true; TLXV.buy("pickup"); TLXV.buy("plowtruck"); const s = TLXV.state();
  return { truck: TLXF.PAX.truck, lorry: TLXF.PAX.lorry, loadOf: typeof TLXV.loadOf, owned: s.owned.map(r => ({ uid: r.uid, id: r.id })), tt: TLXF.timetable("quay"), sx: P.x, sz: P.z }; })()`);
console.log("A:", JSON.stringify(A));
const PU = (A.owned.find(r => r.id === "pickup") || {}).uid, PL = (A.owned.find(r => r.id === "plowtruck") || {}).uid;
ok(A.truck === 90 && A.lorry === 160 && A.loadOf === "function" && PU && PL, "a pickup is $90 on deck and a freight chassis $160; you own a pickup and a plow truck");
ok(A.tt.includes("$35") && A.tt.includes("$80") && A.tt.includes("$125") && A.tt.includes("$195") && /pickup/.test(A.tt) && /lorry/.test(A.tt), "the sign's timetable gives the fare on foot, with a sled, with a pickup and with a lorry");
await ev(`GS.cash = 500; true`);

// ---- B. the northbound with the pickup: hint, quote, aboard, set down at Mehamn
await hour(56.5); await bring(PU, "quay", 12); await clearToasts();
const B0 = await J(`({ cur: TLXV.state().cur, c: TLXF.cargoOf("quay"), f: TLXF.fareOf("quay").fare, sled: TLXV.state().sled })`);
ok(B0.cur === PU && B0.c && B0.c.kind === "truck" && B0.c.name === "pickup" && B0.c.fee === 90 && !B0.c.why && B0.f === 125, `the pickup 12 m from the sign is the machine in hand and ships: $${B0.f}`);
let u = await use(); console.log("quay hint:", JSON.stringify(u));
ok(u.use === "FARE" && u.hint.includes("$125") && /with the pickup/.test(u.hint), "the use control reads FARE, $125 with the pickup");
await tap("KeyE"); let ts = await toasts(); console.log("quote:", ts.join(" | ").slice(0, 320));
ok(ts.some(t => t.includes("$35 for you and $90 for the pickup on deck: $125") && /Walk up the gangway/.test(t)) && !(await ev(`!!TLXF.pass()`)), "a press quotes $35 for you and $90 for the pickup, and takes nothing");
await clearToasts(); await ev(`TLXF.board("quay")`); await sleep(200);
ok(await ev(`!!TLXF.pass()`) && await ev(`GS.cash`) === 500 && await waitPass(), "aboard with the pickup: the passage runs and ends");
ts = await toasts(); let t1 = await truck("mehamn"); console.log("mehamn:", JSON.stringify(t1), ts.join(" | ").slice(0, 320));
ok(t1.cur === PU && near(t1.hour, 59.25, 0.02), "at Mehamn at 11:15 the pickup is still the machine in hand");
ok(t1.d >= 6.5 && t1.d < 33 && !t1.wet && !t1.ob && Math.abs(t1.dy) < 0.9 && t1.sp < 0.1 && t1.foot > 6.5, `it stands ${t1.d.toFixed(1)} m from the sign on dry ground at the sign's height (${t1.dy.toFixed(2)} m), clear of everything, ${t1.foot.toFixed(1)} m from the gangway's foot`);
ok(t1.pier && !(t1.pier.w > t1.pier.w0 - 9 && Math.abs(t1.pier.u - t1.pier.pu) < 6), `not in the way onto the pier (${t1.pier && t1.pier.u.toFixed(1)} m across, ${t1.pier && t1.pier.w.toFixed(1)} m out; the planks begin at ${t1.pier && t1.pier.w0.toFixed(1)})`);
ok(t1.cash === 375 && t1.n === 1 && ts.some(t => /^Mehamn, 11:15/.test(t) && t.includes("$125") && /the pickup craned off by the sign on the landing/.test(t)), "$125 taken on arrival; the line says the pickup was craned off by the sign");
await sleep(1800); let t2 = await truck("mehamn");
ok(Math.hypot(t2.x - t1.x, t2.z - t1.z) < 0.4 && Math.abs(t2.pitch) < 0.2 && Math.abs(t2.roll) < 0.2 && Math.abs(t2.y - t2.sy) < 1.2 && t2.gd >= 0 && t2.gd < 1.5, `two seconds on it has not moved (${Math.hypot(t2.x - t1.x, t2.z - t1.z).toFixed(2)} m), sits level and its model is where it is`);
const sl = await J(`TLXV.state().sled`);
ok(sl && near(sl.x, A.sx, 0.6) && near(sl.z, A.sz, 0.6), "the sled left at Kjøllefjord is where it was");
if (STILLS) { await hour(60); await camAt("mehamn"); await still("d1_pickup_mehamn"); await camOff(); await ev(`camState.init = false; true`); await sleep(700); await still("d2_mehamn_from_door"); }

// ---- C. the southbound: short of cash with the truck; something on its ball; too far off; then on foot
await hour(65.2); await bring(PU, "mehamn", 14, 5); await ev(`GS.cash = 100; true`); await clearToasts();
u = await use();
ok(u.use === "FARE" && u.hint.includes("$125") && /with the pickup/.test(u.hint), "17:12 at Mehamn: FARE, $125 with the pickup");
await tap("KeyE"); ts = await toasts();
ok(ts.some(t => /With the pickup it is \$125 and you have \$100/.test(t) && /On foot it is \$35/.test(t) && /leave the pickup more than 40 m/.test(t)), "$100 with the pickup by the sign: refused, and told what a foot passenger pays");
const C1 = await J(`(() => { const s = TLXV.state(), rg = s.rig || (s.rig = { on: "sled" }), was = rg.on; rg.on = "${PU}"; const f = TLXF.fareOf("mehamn"); rg.on = was; return { fare: f.fare, cargo: !!f.cargo, why: f.stays && f.stays.why, fee: f.stays && f.stays.fee }; })()`);
ok(C1.fare === 35 && !C1.cargo && /unhitch/.test(C1.why || "") && C1.fee === 90, `with a rig on its ball the pickup stays: $35, "${C1.why}"`);
await ev(`(() => { const p = TLXF.ports().mehamn; P.x = p.x - p.sea[0] * 70; P.z = p.z - p.sea[1] * 70; P.y = surf(P.x, P.z); P.safe = { x: P.x, z: P.z, yaw: P.yaw }; return 1; })()`); await sleep(400); await clearToasts();
u = await use(); const far0 = await J(`({ x: P.x, z: P.z, cur: TLXV.state().cur })`);
ok(far0.cur === PU && u.use === "FARE" && u.hint.includes("$35") && !/with the/.test(u.hint), "the pickup 70 m off: $35, on foot");
await tap("KeyE"); ts = await toasts(); console.log("far quote:", ts.join(" | ").slice(0, 300));
ok(ts.some(t => /\$35 on foot; the pickup stays here \(bring it within 40 m of the sign to ship it, \$90\)/.test(t)), "the quote says the pickup stays, and what would ship it");
await clearToasts(); await ev(`TLXF.board("mehamn")`); await sleep(200);
ok(await ev(`!!TLXF.pass()`) && await waitPass(), "aboard on foot");
ts = await toasts();
const C2 = await J(`(() => { const r = TLXV.state().owned.find(r => r.uid === "${PU}"), s = TLXV.state(), p = s.cur === "${PU}" ? P : r; return { x: p.x, z: p.z, cash: GS.cash, hour: GS.hour }; })()`);
ok(near(C2.x, far0.x, 0.6) && near(C2.z, far0.z, 0.6) && C2.cash === 65 && near(C2.hour, 67.75, 0.02) && ts.some(t => /^Kjøllefjord, 19:45/.test(t) && t.includes("$35") && !/craned/.test(t)), "back at Kjøllefjord 19:45 for $35; the pickup is still at Mehamn");

// ---- D. the plow truck, northbound: the freight fare, her blade with her, set down clear of the pickup
await ev(`GS.cash = 1000; true`); await hour(80.5); await bring(PL, "quay", 13); await clearToasts();
const D0 = await J(`({ cur: TLXV.state().cur, c: TLXF.cargoOf("quay"), f: TLXF.fareOf("quay").fare, xl: TLXV.loadOf("${PL}") })`);
console.log("plow truck:", JSON.stringify(D0));
ok(D0.cur === PL && D0.c && D0.c.fee === 160 && !D0.c.why && D0.f === 195, `the ${D0.c && D0.c.name} ships for $160: $${D0.f} with you`);
u = await use(); ok(u.use === "FARE" && u.hint.includes("$195") && u.hint.includes("with the " + D0.c.name), "the hint says $195 with it");
await ev(`TLXF.board("quay")`); await sleep(200); ok(await ev(`!!TLXF.pass()`) && await waitPass(), "aboard with the plow truck");
ts = await toasts(); t1 = await truck("mehamn"); console.log("mehamn 2:", JSON.stringify(t1), ts.join(" | ").slice(0, 260));
ok(t1.cur === PL && t1.d >= 6.5 && t1.d < 33 && !t1.wet && !t1.ob && Math.abs(t1.dy) < 0.9 && t1.foot > 6.5 && t1.cash === 805 && ts.some(t => t.includes("$195") && /craned off by the sign on the landing/.test(t)), `set down ${t1.d.toFixed(1)} m from Mehamn's sign for $195`);
ok(t1.others.every(d => d > 6.5), `clear of your other truck (${t1.others.map(d => d.toFixed(0)).join(", ")} m)`);

// ---- E. and back to Kjøllefjord with it: set down on the quay
await hour(89.2); await bring(PL, "mehamn", 14, -5); await clearToasts();
await ev(`TLXF.board("mehamn")`); await sleep(200); ok(await ev(`!!TLXF.pass()`) && await waitPass(), "the southbound takes the plow truck");
ts = await toasts(); t1 = await truck("quay"); console.log("quay:", JSON.stringify(t1), ts.join(" | ").slice(0, 260));
ok(t1.cur === PL && near(t1.hour, 91.75, 0.02) && t1.d >= 6.5 && t1.d < 33 && !t1.wet && !t1.ob && Math.abs(t1.dy) < 0.9 && t1.foot > 6.5 && t1.sp < 0.1, `at Kjøllefjord 19:45 she stands ${t1.d.toFixed(1)} m from the sign, on the quay's own level (${t1.dy.toFixed(2)} m), ${t1.foot.toFixed(1)} m from the gangway's foot`);
ok(t1.cash === 610 && t1.n === 4 && ts.some(t => /^Kjøllefjord, 19:45/.test(t) && t.includes("$195") && /craned off by the sign on the quay/.test(t)), "$195 taken; four passages counted");
await sleep(1500); t2 = await truck("quay");
ok(Math.hypot(t2.x - t1.x, t2.z - t1.z) < 0.4 && Math.abs(t2.pitch) < 0.2 && Math.abs(t2.roll) < 0.2, "and stands still there");
if (STILLS) { await hour(84); await camAt("quay"); await still("d3_plowtruck_quay"); await camOff(); await hour(91.8); }

// ---- F. saved where she was set down
await ev(`save(); true`); await reload(); await sleep(900);
const F = await J(`(() => { const s = TLXV.state(), r = s.owned.find(r => r.uid === "${PL}"), p = s.cur === "${PL}" ? P : r, q = s.owned.find(r => r.uid === "${PU}"), m = TLXF.ports().mehamn; return { x: p.x, z: p.z, n: TLX.state("ferry").n, pu: Math.hypot(q.x - m.x, q.z - m.z) }; })()`);
ok(near(F.x, t2.x, 1) && near(F.z, t2.z, 1) && F.n === 4 && near(F.pu, 70, 3), "after a reload the plow truck is on the quay where she was set down, the pickup 70 m from Mehamn's sign");

await done(fails ? 1 : 0);
