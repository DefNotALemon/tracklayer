// Expansion 16.5a: the sky of the land you are in. The sun, the polar night and the stars were worked out from the
// Nordkinn's 70.9 N written down in three places; they come from the booted region's row now (skyLat()), and the
// weather and the aurora are drawn from the save's seed mixed with the region's. The proving ground is at 62 N.
// Asserts, exit 1 on a failure. Run: tools/playtest/run.sh tools/playtest/scenarios/x16_sky.mjs
//   NOSTILLS=1: no stills.
//  0 at home: the fingerprint; the latitude is 70.9 everywhere it is held; the weather's key is the save's seed
//  1 at home: noon sun on 21 Dec and 21 Jun within a degree of the latitude's; polar night and midnight sun; the
//    fronts and the aurora nights of 80 days are what main's rule gives from the save's seed
//  2 at home, the clock put on 21 Dec noon: the sun is down, the pay is x1.5; the forecast has its aurora line
//    through the polar night and none under the midnight sun (the midnight sun's sign was wrong on main)
//  3 the proving ground boots at 62 N: the calendar, the sky geometry, the pole and the api agree
//  4 there: noon sun on 21 Dec and 21 Jun within a degree; no polar night on any day of the year, no midnight sun
//  5 there: the weather and the aurora are the land's own (not home's from the same seed), the same on a second
//    look, and active aurora nights are fewer than at home
//  6 there, the clock put on 21 Dec noon: the sun is up and lights the land, nothing says "polar night", the pay is
//    plain; at midnight it is dark
import { boot, reload, ev, raw, sleep, shot, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const stored = () => raw(`localStorage.getItem("tracklayer.save.v2")`);
const STILLS = !process.env.NOSTILLS;
const FPW = { hg: "b5d9a790", hf: "ef41096f", hbio: "8d258bbe", sites: 20, yards: 4079 };
const errs = () => errors.length ? ": " + errors.slice(0, 3).join(" | ").slice(0, 500) : "";
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const D_DEC = 50, D_JUN = 232;                       // calendar days from 1 Nov 2026: 21 Dec 2026, 21 Jun 2027
const KIT = `(() => {
  window.__h32 = a => { const u = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let x = 2166136261; for (let i = 0; i < u.length; i++) { x ^= u[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  window.__h8 = a => { let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
  if (!window.__tsaw) { window.__tsaw = []; setInterval(() => { for (const m of [...document.querySelectorAll("#toasts > *")].map(e => e.textContent).concat((TOASTQ || []).map(t => t.msg))) if (!__tsaw.includes(m)) __tsaw.push(m); }, 80); }
  // the sky of calendar day D, read through the game's own pure functions (nothing is moved)
  window.__sky = D => { const H = D * 24 + 12 - CAL.off, v = new THREE.Vector3(); const d = CAL.dec(H);
    const geo = Math.asin(skyDir(0, d, v).y) * R2D, geoMid = Math.asin(skyDir(Math.PI, CAL.dec(H - 12), v).y) * R2D, t = CAL.sunTimes(H);
    return { date: CAL.day(D).d + " " + MON3[CAL.day(D).m], noon: CAL.noonEl(H), geo, mid: CAL.midnightEl(H), geoMid, pn: CAL.isPolarNight(H), ms: CAL.isMidnightSun(H), len: t.polar ? 0 : t.midnight ? 24 : t.len, season: CAL.season(H).id }; };
  window.__year = () => { let pn = 0, ms = 0; for (let D = 0; D < 365; D++) { const H = D * 24 + 12 - CAL.off; if (CAL.isPolarNight(H)) pn++; if (CAL.isMidnightSun(H)) ms++; } return { pn, ms }; };
  // 80 days of fronts and aurora nights as the game gives them, and as main's rule gives them from a seed
  window.__wx = () => { WX.fronts = {}; AUR.memo.clear(); const fr = [], au = []; for (let D = 0; D < 80; D++) { fr.push(WX.dayFronts(D).map(f => +f.t0.toFixed(3) + ":" + +f.s.toFixed(3))); au.push(AUR.night(D).act ? 1 : 0); } return { fr: JSON.stringify(fr), n: fr.reduce((s, l) => s + l.length, 0), au: au.join(""), act: au.reduce((s, v) => s + v, 0) }; };
  window.__wxMain = seed => { const ns = [], au = []; for (let D = 0; D < 80; D++) { const r = wxRng(seed, D, 13), mean = WX_MEAN[CAL.day(D).m]; ns.push((r() < mean * 0.75 ? 1 : 0) + (r() < mean * 0.3 ? 1 : 0)); const q = wxRng(seed, D, 77), pn = CAL.isPolarNight(D * 24 + 24 - CAL.off); au.push(q() < (pn ? 0.8 : 0.5) ? 1 : 0); } return { ns: ns.join(""), au: au.join("") }; };
  window.__ns = () => { const ns = []; for (let D = 0; D < 80; D++) ns.push(WX.dayFronts(D).length); return ns.join(""); };
  window.__live = () => { const h = GS.hour % 24; return { h, day: CAL.dayIndex(), el: sunEl(h), df: dayFactor(), sunI: sun.intensity, sunY: _sunV.y, pn: CAL.isPolarNight(), pay: payMul(), season: CAL.season().name, lum: scene.fog.color.r * 0.3 + scene.fog.color.g * 0.59 + scene.fog.color.b * 0.11 }; };
  window.__clock = (D, h) => { GS.hour = D * 24 + h - CAL.off; return GS.hour; };
  return true; })()`;
const FP = `(() => ({ hg: __h32(ground), hf: __h32(freshG), hbio: __h8(bio), sites: SITES.length, yards: YARDS.length, rg: RG.id }))()`;
const keep = () => ev("GS.warmth = 100; GS.fuel = Math.max(GS.fuel, 20); WX.at = () => 0; GS.storm = 0; true");
const LATS = `({ rg: RG.lat, cal: CAL_LAT, geo: LAT * R2D, pole: Math.asin(POLE.y) * R2D, api: TLX.api.world.lat * R2D, seed: WX.seed, key: WX.key(), aur: AUR.lat() })`;
const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;
const DEC = 23.44;

await boot();
await ev("tutSkip(); true");
await sleep(1200);
await ev(KIT);
await ev("TUT.stage = 99; GS.cash = 1000; true");

// ---------------- at home ----------------
const h0 = await J(FP), L0 = await J(LATS);
ok(h0.hg === FPW.hg && h0.hf === FPW.hf && h0.hbio === FPW.hbio && h0.sites === FPW.sites && h0.yards === FPW.yards, `0 the Nordkinn's fingerprint (${h0.hg} ${h0.hf} ${h0.hbio}, ${h0.sites} sites, ${h0.yards} yards)`);
ok([L0.rg, L0.cal, L0.geo, L0.pole, L0.api].every(v => near(v, 70.9, 1e-9)), `0 at home the latitude is 70.9 N in the row, the calendar, the sky, the pole and the api (${[L0.rg, L0.cal, L0.geo, L0.pole, L0.api].map(f1)})`);
ok(L0.key === L0.seed && L0.aur === 1, `0 at home the weather is drawn from the save's own seed and the aurora's odds are whole (key ${L0.key}, seed ${L0.seed}, ${L0.aur})`);

const hd = await J(`__sky(${D_DEC})`), hj = await J(`__sky(${D_JUN})`), hy = await J("__year()");
console.log("1 home", JSON.stringify({ hd, hj, hy }));
ok(hd.date === "21 Dec" && hj.date === "21 Jun", `1 the days read are ${hd.date} and ${hj.date}`);
ok(near(hd.noon, 90 - 70.9 - DEC) && near(hd.geo, hd.noon, 0.01) && hd.pn && !hd.ms && near(hd.geoMid, hd.mid, 0.3) && hd.len === 0 && hd.season === "deep", `1 home, 21 Dec: the noon sun stands at ${f2(hd.noon)} deg (the latitude gives ${f2(90 - 70.9 - DEC)}), the sky geometry agrees (${f2(hd.geo)}): polar night, no day`);
ok(near(hj.noon, 90 - 70.9 + DEC) && near(hj.geo, hj.noon, 0.01) && hj.ms && hj.len === 24 && near(hj.mid, 70.9 - 90 + DEC) && near(hj.geoMid, hj.mid, 0.3), `1 home, 21 Jun: noon ${f2(hj.noon)} deg (${f2(90 - 70.9 + DEC)}), midnight ${f2(hj.mid)} deg (sky ${f2(hj.geoMid)}): midnight sun`);
ok(hy.pn >= 55 && hy.pn <= 70 && hy.ms >= 60, `1 home: ${hy.pn} days of polar night and ${hy.ms} of midnight sun in the year`);
const hw = await J("__wx()"), hns = await J("__ns()"), hm = await J(`__wxMain(${L0.seed})`);
ok(hns === hm.ns && hw.au === hm.au, `1 home: the fronts of 80 days (${hw.n}) and the aurora's active nights (${hw.act} of 80) are what main's rule gives from the save's seed`);

await ev(`__clock(${D_DEC}, 12)`); await keep(); await sleep(1500);
const hl = await J("__live()");
console.log("2 home live", JSON.stringify(hl));
ok(hl.day === D_DEC && near(hl.el, 90 - 70.9 - DEC) && hl.sunY < 0 && hl.pn && hl.pay === 1.5 && hl.season === "Polar night", `2 home, the clock on 21 Dec noon: the sun is ${f2(hl.el)} deg (down), "${hl.season}", pay x${hl.pay}, day factor ${f2(hl.df)}`);
const hfc = await J("(() => { WX.fc = null; return WX.forecast().days.map(d => d.aurora); })()");
ok(hfc.length === 3 && hfc.every(a => typeof a === "number"), `2 home in the polar night: the forecast has an aurora line for each of its three nights (${hfc.map(a => a === null ? "none" : f2(a))}); it had none before`);
const hfj = await J(`(() => { const D0 = CAL.dayIndex; CAL.dayIndex = H => H === undefined ? ${D_JUN} : D0.call(CAL, H); WX.fc = null; const a = WX.forecast().days.map(d => d.aurora); CAL.dayIndex = D0; WX.fc = null; return a; })()`);
ok(hfj.every(a => a === null), `2 home under the midnight sun: the forecast has no aurora line (${JSON.stringify(hfj)})`);
if (STILLS) { await ev(`document.querySelector("#toasts").style.visibility = "hidden"; true`); await sleep(400); await shot("s2_home_21dec_noon"); }
ok(errors.length === 0, "2 no page error at home" + errs());

// ---------------- into the proving ground ----------------
await ev("GS.hour = 9.6; CAL.lastDay = null; true"); await sleep(300);
await ev("save(); true");
const plant = JSON.parse(await stored()); plant.x.region = "proving"; plant.hour = 9.6; plant.wx = L0.seed;
errors.length = 0;
await ev("SLOT.lock = true; true");
await reload(plant); await sleep(2500); await ev(KIT);
await ev("WIN.hold = true; true"); await keep();
const p0 = await J(FP), L1 = await J(LATS);
ok(p0.rg === "proving" && errors.length === 0, "3 the proving ground boots, no page error" + errs());
ok([L1.rg, L1.cal, L1.geo, L1.pole, L1.api].every(v => near(v, 62, 1e-9)), `3 there the latitude is 62 N in the row, the calendar, the sky, the pole and the api (${[L1.rg, L1.cal, L1.geo, L1.pole, L1.api].map(f1)})`);
ok(L1.seed === L0.seed && L1.key !== L1.seed && near(L1.aur, 7 / 12, 1e-9), `3 there the save's weather seed is the same (${L1.seed}) and the weather's key is the land's (${L1.key}); aurora odds ${f2(L1.aur)}`);

const pd = await J(`__sky(${D_DEC})`), pj = await J(`__sky(${D_JUN})`), py = await J("__year()");
console.log("4 proving", JSON.stringify({ pd, pj, py }));
ok(near(pd.noon, 90 - 62 - DEC) && near(pd.geo, pd.noon, 0.01) && !pd.pn && pd.len > 4.5 && pd.len < 5.8 && pd.season === "early", `4 proving ground, 21 Dec: noon ${f2(pd.noon)} deg (the latitude gives ${f2(90 - 62 - DEC)}), sky ${f2(pd.geo)}, a day of ${f1(pd.len)} h, "${pd.season}" winter`);
ok(near(pj.noon, 90 - 62 + DEC) && near(pj.geo, pj.noon, 0.01) && !pj.ms && pj.len > 19.2 && pj.len < 20.2 && near(pj.mid, 62 - 90 + DEC) && near(pj.geoMid, pj.mid, 0.3), `4 proving ground, 21 Jun: noon ${f2(pj.noon)} deg (${f2(90 - 62 + DEC)}), midnight ${f2(pj.mid)} deg, a day of ${f1(pj.len)} h`);
ok(py.pn === 0 && py.ms === 0, `4 proving ground: no day of polar night (${py.pn}) and none of midnight sun (${py.ms}) in the year`);

const pw = await J("__wx()"), pw2 = await J("__wx()"), pm = await J(`__wxMain(${L0.seed})`), pns = await J("__ns()");
console.log("5", JSON.stringify({ homeFronts: hw.n, provFronts: pw.n, homeAct: hw.act, provAct: pw.act }));
ok(pw.fr !== hw.fr && pns !== pm.ns, `5 the proving ground's fronts are its own (${pw.n} in 80 days, home ${hw.n} from the same seed)`);
ok(pw.fr === pw2.fr && pw.au === pw2.au, "5 the same fronts and aurora nights on a second look");
ok(pw.n > 20 && pw.n < 150, `5 as many fronts as a winter has (${pw.n} in 80 days)`);
ok(pw.act > 8 && pw.act < hw.act * 0.8, `5 active aurora nights are fewer at 62 N: ${pw.act} of 80 (home ${hw.act})`);

await ev("__tsaw.length = 0; true");
await ev(`__clock(${D_DEC}, 12)`); await keep(); await sleep(2500);
const pl = await J("__live()"), saw = await J("__tsaw");
console.log("6 proving live", JSON.stringify(pl), JSON.stringify(saw));
ok(pl.day === D_DEC && near(pl.el, 90 - 62 - DEC) && pl.sunY > 0 && pl.sunI > 1 && pl.df > 0.95, `6 proving ground, the clock on 21 Dec noon: the sun is ${f2(pl.el)} deg up and lights the land (key light ${f2(pl.sunI)}, day factor ${f2(pl.df)})`);
ok(!pl.pn && pl.pay === 1 && pl.season === "Early winter" && !saw.some(m => /polar night/i.test(m)), `6 nothing there says polar night: "${pl.season}", pay x${pl.pay}, toasts ${JSON.stringify(saw).slice(0, 200)}`);
ok(pl.lum > hl.lum * 1.5, `6 the air at noon is brighter than home's the same day (fog luma ${f2(pl.lum)} against ${f2(hl.lum)})`);
if (STILLS) { await ev(`document.querySelector("#toasts").style.visibility = "hidden"; true`); await sleep(400); await shot("s6_proving_21dec_noon"); }
await ev(`__clock(${D_DEC + 1}, 0)`); await keep(); await sleep(1500);
const pn = await J("__live()");
ok(pn.sunY < 0 && pn.df === 0 && near(pn.el, 62 - 90 - DEC, 1.5), `6 at midnight it is dark (${f2(pn.el)} deg, day factor ${pn.df})`);
if (STILLS) await shot("s6_proving_midnight");
ok(errors.length === 0, "6 no page error in the proving ground" + errs());

console.log(fails ? `FAILED: ${fails}` : "all ok");
await done(fails ? 1 : 0);
