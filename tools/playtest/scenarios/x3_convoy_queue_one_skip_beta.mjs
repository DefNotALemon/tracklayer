// Beta 3.5c: a rider standing 8 m OUTSIDE the lowered boom is a queue of one; then skip over the convoy hour; then drive-off check.
import { boot, ev, sleep, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(120); }
const info = id => J(`TLXCV.info("${id}")`);
await boot(); await ev(`GS.hour = 30; tutSkip(); crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; TLXCV.CV.plow = 0; GS.warmth = 100; true`); await sleep(1000);
const L = await info("lebesby"); const g = L.gates[0], g1 = L.gates[1];
await ev(`TLXR.setSnow("lebesby", 1, Math.floor((${g.s} + 500) / TLXR.ROADS.seg)); true`); await waitGame(1);
await ev(`TLXR.setSnow("lebesby", 0); true`); await waitGame(2);
const dx = g1.x - g.x, dz = g1.z - g.z, dl = Math.hypot(dx, dz), ux = dx / dl, uz = dz / dl;
const px = g.x - ux * 8, pz = g.z - uz * 8;
const place = async d => { const r = await J(`(()=>{ const q = TLXR.routes.find(r => r.id === "lebesby").pts; let c = 0, tgt = ${g.s} - ${d}; for (let i = 1; i < q.length; i++) { const L = Math.hypot(q[i][0]-q[i-1][0], q[i][1]-q[i-1][1]); if (c + L >= tgt) { const t = (tgt - c) / L; return { x: q[i-1][0] + (q[i][0]-q[i-1][0]) * t, z: q[i-1][1] + (q[i][1]-q[i-1][1]) * t, yaw: Math.atan2(q[i][0]-q[i-1][0], q[i][1]-q[i-1][1]) }; } c += L; } return null; })()`); if (!r) throw new Error("no route point"); await ev(`crashCancel(); FOOT.on=false; P.x=${r.x}; P.z=${r.z}; P.y=surf(${r.x},${r.z}); P.yaw=${r.yaw}; P.vx=0; P.vz=0; true`); };
await place(8);
let a;
for (let i = 0; i < 8; i++) { await waitGame(0.5); await place(8); a = await info("lebesby"); console.log("t" + i, JSON.stringify({ st: a.st, n: a.n, up: a.gates.map(x => +x.up.toFixed(2)), ok: a.you.ok, v: +a.you.v.toFixed(2), s: +a.you.s.toFixed(1) })); if (a.n >= 1) break; }
console.log("8 m outside", JSON.stringify({ st: a.st, at: a.at, n: a.n, q: a.q, you: a.you, up: a.gates.map(x => x.up) }));
ok(a.st === "wait", "wait state " + a.st);
ok(a.gates.every(x => !x.up), "booms down");
const n1 = JSON.stringify(a.n) + JSON.stringify(a.q);
// info().n is only set when a run starts, so the queue of one shows as a run starting after the skip
console.log("queue repr", n1);
ok(a.you.ok === true, "standing 8 m outside on the road: you.ok " + a.you.ok);
await place(100); await waitGame(2);
a = await info("lebesby"); console.log("100 m outside", JSON.stringify({ n: a.n, q: a.q }));
await place(8); await waitGame(2);
a = await info("lebesby"); console.log("back 8 m", JSON.stringify({ n: a.n, q: a.q }));
await ev(`GS.hour += 1.5; true`); await waitGame(4);
a = await info("lebesby"); console.log("after +1.5h", JSON.stringify({ st: a.st, at: a.at, n: a.n, up: a.gates.map(x => x.up), you: a.you }));
ok(a.st === "run", "a run is called for the lone rider after the skip: " + a.st);
await waitGame(6);
a = await info("lebesby"); console.log("+6s", JSON.stringify({ st: a.st, you: a.you }));
const fp = await J(`({nan:[FOOT.x,FOOT.z,P.x,P.z].some(v=>!isFinite(v))})`); ok(!fp.nan, "no NaN pos");
ok(!(await J(`TLXCV.err||null`)), "no err");
console.log("fails", fails); await done(fails ? 1 : 0);
