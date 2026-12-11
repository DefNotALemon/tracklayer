// Expansion 16.1b2b2: the proving ground's words. In a land that is not the Nordkinn nothing the game says may
// speak of Kjøllefjord, the Nordkinn, a quay or a ferry as if they were here, and nothing may read "NaN". A line
// that says where a thing IS ("... is a crossing away") is the one allowed way to name the Nordkinn there.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_words.mjs
//   DUMP=1 prints every app's text in both lands.
//  1 at home the apps still say what they said (the Nordkinn's own words, checked by phrase)
//  2 in the proving ground every tablet app opens with no page error and none of the words
//  3 the App Store's product pages there
//  4 two days of clock: the notes on the tablet and everything toasted
//  5 the blackout card, and where it puts you
//  6 an app that is the Nordkinn's cannot be opened into its Nordkinn page by a note, a pin or a deep link
//  7 home again: the fingerprint, the apps back as they were
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS, DUMP = !!process.env.DUMP;
const WANT = { hg: "8448a19c", hf: "ef41096f", hbio: "8d258bbe", sites: 20, siteSum: -97304.756, depot: [-1300, -385], yards: 3966 };
const FP = `(() => {
  const h = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  const hb = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  return { hg: h(ground), hf: h(freshG), hbio: hb(bio), sites: SITES.length, siteSum: +SITES.reduce((a, q) => a + q.x * 3 + q.z * 7, 0).toFixed(3),
    depot: [Math.round(depot.x), Math.round(depot.z)], yards: YARDS.length, region: TLX.region(), rg: RG.id };
})()`;
const REC = `(() => { if (window.__tsawT) return true; window.__tsaw = []; window.__tsawT = setInterval(() => { const el = document.getElementById("toasts"); if (!el) return;
  for (const c of el.children) { const t = c.textContent; if (window.__tsaw.indexOf(t) < 0) window.__tsaw.push(t); } }, 80); return true; })()`;
// the words, and the one allowed way to say the Nordkinn's name abroad: a sentence that ends "a crossing away"
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN/i;
const strip = t => String(t || "").replace(/[^.!?·|]*a crossing away\.?/gi, " ");
const bad = t => { const s = strip(t), m = BAD.exec(s); return m ? s.slice(Math.max(0, m.index - 70), m.index + 50).replace(/\s+/g, " ") : null; };
const ONFOOT = "FOOT.on = true; FOOT.x = P.x + 3; FOOT.z = P.z; FOOT.y = surf(FOOT.x, FOOT.z); true";
const appText = async id => { await ev(`TABLET.toggle(true, ${JSON.stringify(id)}); true`); await sleep(450); return ((await ev(`(TABLET.open ? TABLET.app + "§" : "shut§") + ($("tabS") ? $("tabS").innerText : "").replace(/\\s+/g, " ")`)) || ""); };
const allApps = async tag => { const out = {}; const ids = await J("TABLET.apps.map(a => a.id)");
  for (const id of ids) { try { out[id] = await appText(id); } catch (e) { errors.push("EXC app " + id + " " + String(e).slice(0, 200)); out[id] = ""; } if (DUMP) console.log(tag, id, "::", out[id].slice(0, 1500)); }
  await ev("TABLET.toggle(false); true"); await sleep(250); return out; };

await boot();
await ev("tutSkip(); true"); await sleep(1200);
// a played save: every App Store app, a depot cabin owned, an accepted nothing; the weather pinned so both lands read alike
await ev(`TUT.stage = 99; GS.cash = 30000; GS.delivered = 3; GS.apps.freight = 1; GS.apps.realestate = 1; GS.apps.rescue = 1; reBuy("fjellbu"); GS.cash = 9000; mktTick(1); save(); true`);
const home = JSON.parse(await stored());
ok(home.x && home.x.region === "nordkinn" && home.apps && home.apps.realestate, "the Nordkinn save to carry over is written");

// 1: home, by phrase
await ev(REC); await ev(ONFOOT); await sleep(400);
errors.length = 0;
const H = await allApps("HOME");
const hid = Object.keys(H);
const PH = { weather: /MET · NORDKINN/, market: /BYTTEBODEN · KJØP, SALG, BYTTE · NORDKINN/, calendar: /FERRY DAYS/i, map: /NEXT SAILING/i, crew: /NORDKINN LØYPELAG/, freight: /NORDKINN FRAKT AS/, rescue: /NORDKINN REDNING/, realestate: /km from you/ };
for (const id of Object.keys(PH)) ok(PH[id].test(H[id] || ""), "1 at home " + id + " still says " + PH[id].source + (PH[id].test(H[id] || "") ? "" : " (got: " + String(H[id]).slice(0, 160) + ")"));
ok(errors.length === 0, "1 every app (" + hid.length + ") opens at home with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));

// 2: the proving ground
const plant = JSON.parse(JSON.stringify(home)); plant.x.region = "proving";
errors.length = 0;
await reload(plant); await ev(REC); await sleep(2500);
// what is DRAWN counts too: every string painted on a 2D canvas from here on (the Map's chart, the Weather radar, the minis)
await raw(`(() => { window.__ctx = []; const P = CanvasRenderingContext2D.prototype; for (const k of ["fillText", "strokeText"]) { const f = P[k]; P[k] = function (t) { t = String(t); if (window.__ctx.indexOf(t) < 0 && window.__ctx.length < 4000) window.__ctx.push(t); return f.apply(this, arguments); }; } return true; })()`);
ok((await J("RG.id")) === "proving" && errors.length === 0, "2 the proving ground boots with the played save, no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
await ev("GS.hour = Math.floor(GS.hour / 24) * 24 + 34; GS.warmth = 100; true"); await sleep(600);   // past the first afternoon's grace, so the forecast speaks
await ev(ONFOOT); await sleep(400);
errors.length = 0;
const A = await allApps("AWAY");
const aid = Object.keys(A);
let nbad = 0;
for (const id of aid) { const b = bad(A[id]); if (b) { nbad++; console.log("FAIL 2 " + id + " says: …" + b + "…"); fails++; } }
ok(nbad === 0, "2 none of the " + aid.length + " apps says Kjøllefjord, Nordkinn, quay, ferry or NaN there (but for what is \"a crossing away\")");
ok(aid.every(id => A[id].length > 12), "2 no app opens blank" + (aid.every(id => A[id].length > 12) ? "" : " (" + aid.filter(id => A[id].length <= 12).join(", ") + ")"));
ok(errors.length === 0, "2 every app (" + aid.length + ") opens there with no page error" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
if (STILLS) { await appText("weather"); await shot("01_weather_away"); await appText("realestate"); await shot("02_realestate_away"); await appText("calendar"); await shot("03_calendar_away"); await appText("map"); await shot("04_map_away"); await ev("TABLET.toggle(false); true"); }

// 3: the App Store's product pages
{
  const ids = await J("STORE.map(s => s.id)"); let n = 0;
  for (const id of ids) {
    await ev(`TABLET.toggle(true, "store"); STO.view = "detail"; STO.sel = ${JSON.stringify(id)}; TABLET.render(); true`); await sleep(350);
    const t = await ev(`$("tabS").innerText.replace(/\\s+/g, " ")`); const b = bad(t);
    if (DUMP) console.log("AWAY store:" + id, "::", String(t).slice(0, 600));
    if (b) { n++; console.log("FAIL 3 store page " + id + " says: …" + b + "…"); fails++; }
  }
  await ev(`STO.view = "home"; STO.sel = null; TABLET.toggle(false); true`); await sleep(250);
  ok(n === 0, "3 the App Store's pages (" + ids.length + " looked for) say none of the words");
}

// 4: two days of clock
await ev("FOOT.on = false; true"); await sleep(300);
errors.length = 0;
for (let i = 0; i < 34; i++) { await ev("GS.hour += 1.5; GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 10); CRASH.cool = 1; true"); await sleep(140); }
await sleep(1200);
const notes = await J("TABLET.log.map(n => (n.title || \"\") + \" | \" + (n.body || \"\"))");
const said = await J("window.__tsaw");
console.log("4 notes", JSON.stringify(notes)); console.log("4 toasts", JSON.stringify(said));
{
  let n = 0;
  for (const t of notes) { const b = bad(t); if (b) { n++; console.log("FAIL 4 a note says: …" + b + "…"); fails++; } }
  for (const t of said) { const b = bad(t); if (b) { n++; console.log("FAIL 4 a toast says: …" + b + "…"); fails++; } }
  ok(n === 0, "4 two days of notes (" + notes.length + ") and toasts (" + said.length + ") say none of the words");
  ok(errors.length === 0, "4 no page error over the two days" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));
}
// the notes' and the HUD's standing text after two days
{
  await ev(ONFOOT); await sleep(300);
  const t = await appText("home"); const b = bad(t);
  ok(!b, "4 the tablet's home page after two days says none of the words" + (b ? ": …" + b + "…" : ""));
  const hud = await ev(`["jobTitle", "jobSub", "wnHint", "zone"].map(i => $(i) ? $(i).innerText : "").join(" | ")`); const hb = bad(hud);
  ok(!hb, "4 the compass and the hint line say none of the words" + (hb ? ": …" + hb + "…" : ""));
  await ev("TABLET.toggle(false); FOOT.on = false; true"); await sleep(300);
  // the canvases: the Map's chart at two zooms, the Weather radar, then everything painted since the boot
  await ev(ONFOOT); await sleep(300);
  await appText("map"); await ev(`(() => { const a = TABLET.byId.map; if (a.zoomBy) { a.zoomBy(0.25); } return true; })()`); await sleep(1500);
  await appText("weather"); await sleep(800); await appText("parcels"); await sleep(400);
  await ev("TABLET.toggle(false); FOOT.on = false; true"); await sleep(300);
  const drawn = await J("window.__ctx");
  const PLACES = /Kjøllefjord|Nordkinn|quay|ferry|NaN|Barentshavet|Laksefjorden|Tanafjorden|Mehamn|Gamvik|Lebesby|Dyfjord|Slettnes|Ifjord/i;
  const dbad = drawn.filter(t => PLACES.test(t));
  console.log("4 drawn", drawn.length, "strings, e.g.", JSON.stringify(drawn.filter(t => /[A-Za-zÆØÅæøå]{4}/.test(t)).slice(0, 40)));
  ok(drawn.length > 3 && dbad.length === 0, "4 nothing painted on a canvas (" + drawn.length + " strings: the chart, the radar, the minis) names a place of the Nordkinn" + (dbad.length ? ": " + JSON.stringify(dbad.slice(0, 8)) : ""));
}

// 5: the blackout card (every kind's words), and where it puts you
{
  const kinds = ["tow", "sea", "bear", "crash", "cold"]; let n = 0; const cards = [];
  for (const k of kinds) {
    await ev(`GS.dead = false; P.x = depot.x + 900; P.z = depot.z + 200; P.y = surf(P.x, P.z) + 0.3; GS.cash = 5000; blackout(${JSON.stringify(k)}); true`);
    await sleep(300);
    const t = await ev(`$("blackMsg").innerText.replace(/\\s+/g, " ")`); cards.push(k + ": " + t); const b = bad(t);
    if (b) { n++; console.log("FAIL 5 the " + k + " card says: …" + b + "…"); fails++; }
    if (STILLS && k === "tow") await shot("05_blackout_away");
    await sleep(5200);
  }
  console.log("5 cards", JSON.stringify(cards));
  ok(n === 0, "5 the blackout card says none of the words, whatever took you down (" + kinds.length + " kinds)");
  ok(cards.every(c => /landing/i.test(c) || /fished you out|line on you/.test(c)), "5 and it names the landing");
  const p = await J("({ d: +Math.hypot(P.x - depot.x, P.z - depot.z).toFixed(1), sea: isSea(P.x, P.z), dead: GS.dead, up: +(P.y - surf(P.x, P.z)).toFixed(2) })");
  ok(p.d < 30 && !p.sea && !p.dead && Math.abs(p.up) < 2, "5 it puts you back at the landing, on the snow (" + p.d + " m from it)");
}

// 6: the Nordkinn's apps cannot be opened into their Nordkinn pages from elsewhere
{
  await ev(ONFOOT); await sleep(300);
  errors.length = 0;
  const t1 = await appText("freight"), t2 = await appText("realestate"), t3 = await appText("rescue"), t4 = await appText("crew");
  ok([t1, t2, t3, t4].every(t => /a crossing away/.test(t)), "6 Freight, Real Estate, Rescue and Trail Crew each say their work is a crossing away");
  const r = await J(`(() => { const o = { cash0: GS.cash, n0: Object.keys(GS.re.own).length, apps0: JSON.stringify(GS.apps) }; try { reBuy("viddastua"); delete GS.apps.rescue; storeGet("rescue"); o.apps1 = JSON.stringify(GS.apps); GS.apps.rescue = 1; } catch (e) { o.err = String(e.message); } o.cash = GS.cash; o.n = Object.keys(GS.re.own).length; return o; })()`);
  console.log("6", JSON.stringify(r));
  ok(!r.err && r.cash === r.cash0 && r.n === r.n0 && !/rescue/.test(r.apps1 || ""), "6 a cabin that is not in this land cannot be bought from it, nor an app from the store (cash " + r.cash0 + " -> " + r.cash + ", cabins " + r.n0 + " -> " + r.n + ")");
  ok(errors.length === 0, "6 no page error poking them" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 300) : ""));
  // the aurora's lookouts are the Nordkinn's: none stands here, and no tour is offered under a strong aurora
  const tr = await J(`(() => { const v0 = AUR.v; GS.contracts = GS.contracts || []; AUR.v = 0.9; const r = tourSync(); const n = GS.contracts.filter(c => c.tour).length; AUR.v = v0; return { placed: LOOKOUTS.filter(v => v.x !== undefined).length, r, n, tour: !!GS.tour }; })()`);
  ok(tr.placed === 0 && tr.n === 0 && !tr.tour, "6 no aurora lookout stands here and no tour is offered or under way (placed " + tr.placed + ", offered " + tr.n + ")");
  await ev("TABLET.toggle(false); FOOT.on = false; true"); await sleep(300);
}

// 7: home again
const back = JSON.parse(JSON.stringify(home));
errors.length = 0;
await reload(back); await sleep(1500);
const fp = await J(FP);
const good = fp.hg === WANT.hg && fp.hf === WANT.hf && fp.hbio === WANT.hbio && fp.sites === WANT.sites && Math.abs(fp.siteSum - WANT.siteSum) < 0.0015 && fp.depot[0] === WANT.depot[0] && fp.depot[1] === WANT.depot[1] && fp.yards === WANT.yards;
if (!good) console.log("  got", JSON.stringify(fp));
ok(good && fp.rg === "nordkinn", "7 home again: the Nordkinn's fingerprint (ground " + fp.hg + ", fresh " + fp.hf + ", bio " + fp.hbio + ", " + fp.sites + " sites, " + fp.yards + " yards)");
await ev(ONFOOT); await sleep(400);
const H2 = await allApps("HOME2");
for (const id of Object.keys(PH)) ok(PH[id].test(H2[id] || ""), "7 home again " + id + " says " + PH[id].source);
{
  const tr = await J(`(() => { const v0 = AUR.v; GS.contracts = GS.contracts || []; GS.contracts = GS.contracts.filter(c => !c.tour); AUR.v = 0.9; tourSync(); const n = GS.contracts.filter(c => c.tour).length; AUR.v = v0; GS.contracts = GS.contracts.filter(c => !c.tour); return { placed: LOOKOUTS.filter(v => v.x !== undefined).length, n }; })()`);
  ok(tr.placed === 3 && tr.n === 2, "7 at home the three lookouts stand and a strong aurora posts its two tours (placed " + tr.placed + ", offered " + tr.n + ")");
  await ev(`GS.dead = false; blackout("tow"); true`); await sleep(300);
  const t = await ev(`$("blackMsg").innerText.replace(/\\s+/g, " ")`);
  ok(/back to the quay/.test(t), "7 and the blackout card at home still says \"back to the quay\"");
  await sleep(4500);
}
ok(errors.length === 0, "7 no page error at home" + (errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 400) : ""));

console.log(fails ? `${fails} FAILED` : "all passed");
await done(fails ? 1 : 0);
