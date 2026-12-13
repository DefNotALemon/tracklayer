// Expansion slice 14.5a2c2: the Mehamn times in the Calendar app's ferry list and the Weather app's "Ferry today"
// line (tlx-ferry.js callNote through the bridge list FERRYX / api.ferryx). Asserts, exit 1 on a failure.
//   the bridge is there and tlx-ferry is on it; every row of the Calendar's "Ferry days" list has a second line:
//   a northbound call "Mehamn about 11:15", a southbound one "boards at Mehamn 17:00–17:45", and those are the
//   times the boarding signs give (TLXF.sailings); the sentence under the list says what they are; the Weather app's
//   line carries the same; a delay moves today's times and only today's; a cancelled call is struck in the
//   Calendar and loses its note in the Weather line; the option off leaves both apps as they were; nothing spills
//   out of its row or the tablet at 1280x720 and at 640x360 (the itch embed). NOSTILLS=1 skips the stills.
import { boot, ev, sleep, done, shot, send } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const STILLS = !process.env.NOSTILLS;
const still = async n => { if (STILLS) await shot(n); };
const near = (a, b, e) => Math.abs(a - b) <= e;
// the clock, moved quietly: the roads' own clock goes with it, the weather stays calm, every call on time
const hour = async h => { await ev(`(() => { GS.hour = ${h}; const r = TLX.state("roads"); if (r) r.h = GS.hour; STEAMER.memo = {}; return 1; })()`); await sleep(350); };
// open an app and wait for its page to be drawn (never read in the ev that toggles)
const app = async id => { await ev(`(() => { if (TABLET.open) TABLET.toggle(false); return 1; })()`); await sleep(250); await ev(`TABLET.toggle(true, "${id}"); true`); await sleep(650); };
// the Calendar's ferry rows as the player reads them, and how they sit in the page
const rows = () => J(`(() => { const S = $("tabS"), sr = S.getBoundingClientRect(), all = [...S.querySelectorAll(".tfr")].filter(r => /bound/.test(r.textContent));
  return { n: all.length, sent: (S.querySelector(".tcal .tnote2") || { textContent: "" }).textContent, spill: S.scrollWidth - S.clientWidth,
    rows: all.map(r => { const x = r.querySelector(".tfx"), rr = r.getBoundingClientRect(), xr = x ? x.getBoundingClientRect() : null, b = r.querySelector("b").getBoundingClientRect();
      return { day: r.querySelector("span").textContent, times: r.querySelector("b").textContent, dir: r.querySelector("i").textContent, chip: (r.querySelector(".bchip") || { textContent: "" }).textContent, note: x ? x.textContent : "", struck: !!(x && x.querySelector("s")),
        inRow: !xr || (xr.left >= rr.left - 0.5 && xr.right <= rr.right + 0.5 && xr.top >= b.bottom - 6 && xr.bottom <= rr.bottom + 0.5), inTab: !xr || (xr.left >= sr.left - 0.5 && xr.right <= sr.right + 0.5), h: xr ? xr.height : 0, fs: x ? parseFloat(getComputedStyle(x).fontSize) : 0 }; }) }; })()`);
const wxLine = () => J(`(() => { const p = $("tabS").querySelector(".wxnow p"); const t = p ? p.textContent : ""; const i = t.indexOf("Ferry today:"); return i < 0 ? "" : t.slice(i); })()`);
const fmt = h => { const hh = Math.floor(h % 24), mm = Math.floor((h % 1) * 60); return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0"); };

await boot();
await ev(`tutSkip(); true`); await sleep(600);
await ev(`crashCancel(); WX.at = () => 0; GS.storm = 0; TLX.monday = () => {}; FOOT.on = true; GS.warmth = 100; document.getElementById("toasts").style.visibility = "hidden"; true`);
await hour(30);                                                                 // day 2, 06:00: both of today's calls are still to come

// ---- A. the bridge, and the Calendar's list
const A = await J(`({ api: typeof FERRYX !== "undefined" && Array.isArray(FERRYX), n: FERRYX.length, mine: FERRYX.includes(TLXF.callNote), on: TLXF.on(), nul: ferryX(null), q: TLXF.sailings("quay"), m: TLXF.sailings("mehamn") })`);
ok(A.api && A.n === 1 && A.mine && A.on, "the bridge list is there and the ferry system is the one thing on it");
await app("calendar");
const R = await rows();
console.log("calendar rows:", JSON.stringify(R.rows.map(r => [r.day, r.times, r.dir, r.chip, r.note])));
ok(R.n === 6 && R.rows.every(r => r.note), "the Calendar lists six calls (three days, two a day) and every one has its Mehamn line");
const N = R.rows.filter(r => r.dir === "northbound"), Sb = R.rows.filter(r => r.dir === "southbound");
ok(N.length === 3 && N.every(r => r.note === "Mehamn about 11:15"), "each northbound call: \"Mehamn about 11:15\"");
ok(Sb.length === 3 && Sb.every(r => r.note === "boards at Mehamn 17:00–17:45"), "each southbound call: \"boards at Mehamn 17:00–17:45\"");
ok(A.q.length && N[0].note === "Mehamn about " + fmt(A.q[0].arr) && A.m.length && Sb[0].note === `boards at Mehamn ${fmt(A.m[0].open)}–${fmt(A.m[0].dep)}`, "they are the times the boarding signs give (the passenger timetable's own)");
ok(R.rows.every(r => !r.struck) && R.rows[0].day === "Today" && R.rows[0].times === "08:15–09:30", "nothing is struck on a calm day, and the row's own Kjøllefjord times are as before");
ok(/She takes passengers to Mehamn and back/.test(R.sent) && /\$35 on foot/.test(R.sent) && /hand the sack in at the quay before she sails\. She takes/.test(R.sent) && A.nul.length > 20, "the note under the list says what the Mehamn times are and the fare");
ok(R.rows.every(r => r.inRow && r.inTab) && R.spill <= 1 && R.rows.every(r => r.fs >= 11 && r.h < r.fs * 1.6), `1280x720: each Mehamn line sits under its own row's times, on one line, inside the tablet (${R.rows[0].fs} px type)`);
await still("c1_calendar");

// ---- B. the Weather app's line
await app("weather");
const W = await wxLine();
console.log("weather:", W);
ok(W === "Ferry today: northbound sails 09:30 on time (Mehamn about 11:15); southbound sails 21:00 on time (boards at Mehamn 17:00–17:45).", "the Weather app's \"Ferry today\" line carries both");
await still("c2_weather");

// ---- C. a delay moves today's times, and only today's
await ev(`(() => { const D = Math.floor(GS.hour / 24); const a = steamerCall(D, 0), b = steamerCall(D, 1); a.state = "delayed"; a.delay = 2; a.arr = a.sArr + 2; a.dep = a.sDep + 2; a.fixed = true; b.state = "delayed"; b.delay = 1; b.arr = b.sArr + 1; b.dep = b.sDep + 1; b.fixed = true; return 1; })()`);
const C0 = await J(`({ q: TLXF.sailings("quay"), m: TLXF.sailings("mehamn") })`);
await app("calendar");
const C = await rows();
console.log("delayed rows:", JSON.stringify(C.rows.map(r => [r.day, r.times, r.dir, r.chip, r.note])));
ok(C.rows[0].times === "10:15–11:30" && C.rows[0].chip === "+2 H" && C.rows[0].note === "Mehamn about 13:15" && near(C0.q[0].arr, 30 - 6 + 13.25, 0.01), "the northbound two hours late: the row reads 10:15–11:30, +2 H, \"Mehamn about 13:15\" (the sign's time too)");
ok(C.rows[1].times === "20:45–22:00" && C.rows[1].chip === "+1 H" && C.rows[1].note === "boards at Mehamn 18:00–18:45" && near(C0.m[0].open, 24 + 18, 0.01) && near(C0.m[0].dep, 24 + 18.75, 0.01), "the southbound an hour late: \"boards at Mehamn 18:00–18:45\" (the sign's times too)");
ok(C.rows.slice(2).every(r => r.note === (r.dir === "northbound" ? "Mehamn about 11:15" : "boards at Mehamn 17:00–17:45")) && C.rows.every(r => !r.struck), "tomorrow's and the day after's rows keep the timetable's times; nothing is struck");
await app("weather");
const CW = await wxLine();
console.log("weather delayed:", CW);
ok(/northbound 08:15 running 2 h late \(sails 11:30, Mehamn about 13:15\)/.test(CW) && /southbound 19:45 running 1 h late \(sails 22:00, boards at Mehamn 18:00–18:45\)/.test(CW), "the Weather line moves with them");

// ---- D. a cancelled call is struck
await ev(`(() => { const D = Math.floor(GS.hour / 24); const b = steamerCall(D, 1); b.state = "cancelled"; b.delay = 0; b.arr = b.sArr; b.dep = b.sDep; b.fixed = true; return 1; })()`);
await app("calendar");
const Dc = await rows();
console.log("cancelled rows:", JSON.stringify(Dc.rows.map(r => [r.day, r.times, r.dir, r.chip, r.note, r.struck])));
ok(Dc.rows[1].chip === "CANCELLED" && Dc.rows[1].struck && Dc.rows[1].note === "boards at Mehamn 17:00–17:45" && Dc.rows.filter(r => r.struck).length === 1, "the southbound cancelled: its Mehamn line is struck through (the timetable's times), and no other is");
ok(await J(`TLXF.sailings("mehamn")[0].cancelled === true && !TLXF.status("mehamn").now`), "and the sign at Mehamn agrees: that call does not board");
await still("c3_delay_cancel");
await app("weather");
const DW = await wxLine();
console.log("weather cancelled:", DW);
ok(/southbound 19:45 cancelled\.$/.test(DW) && /, Mehamn about 13:15\)/.test(DW) && !/boards at Mehamn/.test(DW), "the Weather line says cancelled and gives no Mehamn time for it; the northbound keeps hers");

// ---- E. the itch embed's size, with the delay and the cancellation on the page (the longest lines)
await send("Emulation.setDeviceMetricsOverride", { width: 640, height: 360, deviceScaleFactor: 1, mobile: false });
await sleep(900);
await app("calendar");
const E = await rows();
console.log("640x360:", JSON.stringify(E.rows.map(r => [r.note, r.inRow, r.inTab, r.h.toFixed(1), r.fs])), "spill", E.spill);
ok(E.n === 6 && E.rows.every(r => r.note && r.inRow && r.inTab) && E.spill <= 1, "640x360: all six Mehamn lines are inside their rows and the tablet, nothing spills sideways");
await ev(`(() => { const r = [...$("tabS").querySelectorAll(".tfx")]; if (r[2]) r[2].scrollIntoView({ block: "center" }); return 1; })()`); await sleep(300);   // the list is below the fold at this size: bring it up for the still
await still("c4_calendar_640");
await app("weather");
const EW = await J(`(() => { const S = $("tabS"), p = S.querySelector(".wxnow p"), pr = p.getBoundingClientRect(), sr = S.getBoundingClientRect(); return { in: pr.left >= sr.left - 0.5 && pr.right <= sr.right + 0.5, spill: S.scrollWidth - S.clientWidth }; })()`);
ok(EW.in && EW.spill <= 1, "640x360: the Weather app's paragraph stays inside the tablet");
await still("c5_weather_640");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await sleep(900);

// ---- F. the option off: both apps as they were
await hour(54);                                                                 // a fresh calm day (the memo is cleared)
await ev(`TLX.setOn("ferrypax", false); true`); await sleep(400);
await app("calendar");
const F = await rows();
ok(F.n === 6 && F.rows.every(r => !r.note) && !/Mehamn/.test(F.sent) && /before she sails\.$/.test(F.sent.trim()) && await J(`ferryX(null) === "" && $("tabS").querySelectorAll(".tfx").length === 0`), "option off: the Calendar's six rows have no second line and the note under them is the old one");
await app("weather");
const FW = await wxLine();
ok(FW === "Ferry today: northbound sails 09:30 on time; southbound sails 21:00 on time.", "option off: the Weather line is the old one");
await ev(`TLX.setOn("ferrypax", true); true`); await sleep(400);
await app("calendar");
const F2 = await rows();
ok(F2.rows.length === 6 && F2.rows.every(r => r.note), "option on again: the Mehamn lines are back");

// ---- G. a broken provider on the bridge cannot take the Calendar down
await ev(`FERRYX.unshift(() => { throw new Error("x"); }); true`);
await app("calendar");
const G = await rows();
ok(G.n === 6 && G.rows[0].note === "Mehamn about 11:15", "a provider that throws is passed over: the list still draws, with the ferry's own line");
await ev(`FERRYX.shift(); if (TABLET.open) TABLET.toggle(false); true`);

console.log(fails ? `FAILS: ${fails}` : "all ok");
await done(fails ? 1 : 0);
