// Beta 4.1c2 gritter x clock jumps: grit laid, then a sleep (clockOn) of 3h / 12h / 30h, and a reload in between; grit must wear off on game hours.
import { boot, ev, sleep, done, reload } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.hour = 12; GS.cash = 200000; GS.lic = GS.lic || {}; GS.lic.freight = true; TLXV.buy("plowtruck"); true`);
await sleep(800);
const U = JSON.stringify(await ev(`TLXV.state().owned.find(o => o.id === "plowtruck").uid`));
await ev(`TLXV.swapTo(${U}); FOOT.on = false; TLXPL.fill(${U}); true`); await sleep(800);
const spot = await J(`(() => { const rs = TLXR.routes.filter(r => !r.closed && r.st && r.pts && r.pts.length > 12); for (const r of rs) for (let i = 4; i < r.pts.length - 4; i++) { const a = r.pts[i], c = r.pts[i + 3]; const q = TLXPL.gritSpot(a[0], a[1]); if (q && q.n >= 5) return { x: a[0], z: a[1], key: q.key, yaw: Math.atan2(c[0] - a[0], c[1] - a[1]) }; } return null; })()`);
if (!spot) { ok(false, "no road spot"); await done(1); }
const place = `TLXV.swapTo(${U}); FOOT.on = false; P.x = ${spot.x}; P.z = ${spot.z}; P.y = surf(P.x, P.z); P.yaw = ${spot.yaw}; P.vx = P.vz = 0; GS.storm = 0; WX.at = () => 0;`;
// lay grit by driving with the spinner on
await ev(`${place} TLXPL.gritToggle(${U}); true`);
for (let i = 0; i < 12; i++) { await ev(`(() => { P.x = ${spot.x}; P.z = ${spot.z}; P.vx = Math.sin(P.yaw) * 6; P.vz = Math.cos(P.yaw) * 6; true })()`); await sleep(250); }
await ev(`${place} true`);
const g0 = await J(`TLXPL.gritAt(${spot.x}, ${spot.z})`);
const kg = await J(`TLX.state("plow").gritKg`);
console.log("laid", g0, "kg", kg);
ok(g0 > 0.5, "grit laid under the spot (" + g0 + ")");
await ev(`TLXPL.gritToggle(${U}); true`);
const jump = async h => { await ev(`${place} WX.at = () => 0; GS.storm = 0; clockOn(${h}); true`); await sleep(500); return await J(`TLXPL.gritAt(${spot.x}, ${spot.z})`); };
const g3 = await jump(3); console.log("after 3h", g3); ok(g3 > 0.5, "3 h later grit still holds (" + g3 + ")");
await ev(`save(); true`);
const base = JSON.parse(await ev(`localStorage.getItem("tracklayer.save.v2")`));
await ev(`SLOT.lock = true; true`);
await reload(base); await sleep(1200);
await ev(`tutSkip(); WX.at = () => 0; GS.storm = 0; true`); await sleep(400);
const gr = await J(`TLXPL.gritAt(${spot.x}, ${spot.z})`); console.log("after reload", gr, "hour", await ev(`GS.hour`));
ok(gr > 0.3, "grit survives a reload (" + gr + ")");
const g12 = await jump(12); console.log("after +12h", g12); ok(g12 === 0 || g12 < 0.05, "15 h on the grit is gone (" + g12 + ")");
const gp = await J(`TLXPL.grip(${spot.x}, ${spot.z})`); ok(Math.abs(gp - 1) < 0.05, "grip back to 1 (" + gp + ")");
const sn = await J(`(() => { const s = TLX.state("plow"); const g = s.grit[${JSON.stringify(spot.key)}]; return g ? g.h.filter(h => h > GS.hour).length : 0 })()`);
ok(sn === 0, "no grit cell stamped in the future (" + sn + ")");
const g30 = await jump(30); ok(Number.isFinite(g30) && g30 === 0, "30 h sleep: still 0, finite (" + g30 + ")");
const hint = await ev(`TLXPL.hint()`); console.log("hint:", hint);
console.log(fails ? "FAILS " + fails : "ALL PASSED");
await done(fails ? 1 : 0);
