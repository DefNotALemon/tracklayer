// Slice 6.3b2d (G4): the oil driver's sled turning round and pulling away (tlx-lights.js v10).
// Before a trip leaves, the sled drives a loop round to face the way it goes (at a light: the last part of the stop's
// own clock; at the quay: the last seconds before the loading clock runs out), and from any stop you saw it gathers
// pace instead of being at full pace a second later.
// Asserts, exit 1 on a failure. NOSTILLS=1 skips the stills.
//  A. the numbers: every light has a way round at the end of its run and the quay a way out onto each run, from the
//     sled as it stands either way: no bend tighter than the turning circle, nothing standing, no water, ending on the
//     run and heading along it; the stop's clock is UN.turn longer and ends "on, seat, turn".
//  B. Finnkirka, watched: on, a moment seated, then round from rest (no turn on the spot, no jump, the sledge behind
//     on its drawbar all the way), away without a break in place or pace, pace gathered under a limit, and the
//     clock's place caught.
//  C. the quay, watched: loading, to the saddle, on, round to face the run, away the same way.
//  D. a wait in weather on the trail, watched: it stops, and when the weather lifts it pulls away from rest.
import { boot, ev, sleep, shot, done, park } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const STILLS = !process.env.NOSTILLS;
const pass = (hours, st = 0.25) => ev(`(() => { for (let t = 0; t < ${hours} - 1e-9; t += ${st}) { GS.hour += ${st}; TLX.state("staff").crew.forEach(q => q.hap = 70); TLX.lights.step(); } return true; })()`);
const warm = () => ev(`window.__warm = window.__warm || setInterval(() => { GS.warmth = 100; if (TLX.state("staff")) TLX.state("staff").crew.forEach(q => q.hap = 70); }, 300); true`);
const calm = () => ev(`WX.at = () => 0; GS.storm = 0; TLX.monday = () => { }; true`);
const D = () => J(`TLX.lights.drv()`);
const stand = (x, z, yaw = 0) => ev(`(() => { if (INT.on) intGoOut(); crashCancel(); FOOT.on = true; FOOT.x = ${x}; FOOT.z = ${z}; FOOT.yaw = ${yaw}; FOOT.y = surf(FOOT.x, FOOT.z); FOOT.vx = FOOT.vz = 0; FOOT.sp = 0; recenter(FOOT.x, FOOT.z, true); return true; })()`);
const cam = (expr) => ev(`(() => { if (!window.__camHk) { window.__camHk = 1; const _r = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.__cam) window.__cam(c); _r(s, c); }; } window.__cam = ${expr}; return true; })()`);
// a camera standing still, high, looking at the sled
const fixCam = (x, z, up) => cam(`c => { const d = TLX.lights.sled(), g = d.g; if (!g) return; c.position.set(${x}, surf(${x}, ${z}) + ${up}, ${z}); c.lookAt(g.position.x, g.position.y + 0.6, g.position.z); }`);
const rec = on => ev(`(() => { window.__fr = ${on ? "[]" : "null"}; if (!window.__frH) { window.__frH = 1;
  const f = () => { const s = TLX.lights.sled(), q = TLX.state("lights").drv; if (s.g && s.g.visible && window.__fr && q && typeof q === "object") { const G = s.go;
    window.__fr.push({ t: gameClock, st: q.st, m: s.mode, x: s.g.position.x, z: s.g.position.z, yaw: s.g.rotation.y, sx: s.sg.position.x, sz: s.sg.position.z, al: s.al, go: G ? [G.w, G.v, G.T && G.w < G.LT ? 1 : 0] : null, v: s.v, mv: s.moving ? 1 : 0, rider: s.rider.visible ? 1 : 0, fig: s.fig.visible ? 1 : 0, obs: s.obs ? 1 : 0, held: q.held ? 1 : 0 }); }
    requestAnimationFrame(f); }; requestAnimationFrame(f); } return true; })()`);
const frames = async () => { const a = await J(`window.__fr || []`); await ev(`window.__fr = null; true`); return a; };
const seqOf = (fr, k = "m") => { const s = []; for (const f of fr) if (s[s.length - 1] !== f[k]) s.push(f[k]); return s; };
const wrap = v => Math.atan2(Math.sin(v), Math.cos(v));
// what a drive must be, from its frames: pace over half-second windows, the hardest it gathered pace, the largest step
// in a frame beyond what its pace explains, turning done while standing, sledge to sled
function drive(fr) {
  const o = { n: fr.length, jump: 0, spin: 0, turned: 0, hitch: [9, 0], sjump: 0, vMax: 0, acc: 0, w: [] };
  let wt = fr.length ? fr[0].t : 0, wd = 0, vPrev = null;
  for (let i = 1; i < fr.length; i++) {
    const a = fr[i - 1], b = fr[i], dt = b.t - a.t, dd = Math.hypot(b.x - a.x, b.z - a.z), dy = Math.abs(wrap(b.yaw - a.yaw));
    const hd = Math.hypot(b.x - b.sx, b.z - b.sz); o.hitch[0] = Math.min(o.hitch[0], hd); o.hitch[1] = Math.max(o.hitch[1], hd);
    o.sjump = Math.max(o.sjump, Math.hypot(b.sx - a.sx, b.sz - a.sz) - 26 * Math.max(dt, 0.004));
    o.turned += dy; if (dt > 0.004 && dd / dt < 0.3) o.spin += dy;
    o.jump = Math.max(o.jump, dd - 24 * Math.max(dt, 0.004));                 // (24 m/s: over anything it may do)
    wd += dd;
    if (b.t - wt >= 0.5) { const v = wd / (b.t - wt); o.w.push([+b.t.toFixed(2), +v.toFixed(2)]); o.vMax = Math.max(o.vMax, v); if (vPrev !== null) o.acc = Math.max(o.acc, (v - vPrev[1]) / (b.t - vPrev[0])); vPrev = [b.t - (b.t - wt) / 2, v]; wt = b.t; wd = 0; }
  }
  return o;
}
const pace = F => { let d = 0; for (let i = 1; i < F.length; i++) d += Math.hypot(F[i].x - F[i - 1].x, F[i].z - F[i - 1].z); return F.length > 1 ? d / Math.max(0.01, F[F.length - 1].t - F[0].t) : 0; };
const fx = (o) => JSON.stringify({ n: o.n, jump: +o.jump.toFixed(2), spin: +o.spin.toFixed(3), turned: +o.turned.toFixed(2), hitch: o.hitch.map(v => +v.toFixed(2)), sjump: +o.sjump.toFixed(2), vMax: +o.vMax.toFixed(1), acc: +o.acc.toFixed(2) });
// watch until `until(mode, st, go)` says so
async function watch(until, max = 900, still) {
  let i = 0, n = 0;
  for (; i < max; i++) {
    const [m, st, go] = await J(`[TLX.lights.sled().mode, TLX.state("lights").drv.st, TLX.lights.sled().go ? 1 : 0]`);
    if (until(m, st, go)) break;
    if (STILLS && still && still.on(m, st, go) && n < still.max && i % still.every === 0) await shot(`${still.name}_${String(++n).padStart(2, "0")}`); else await sleep(70);
  }
  return i < max;
}

await boot(); await warm(); await calm(); await ev(`tutSkip(); crashCancel(); true`); await sleep(300);
await ev(`GS.hour = 34; GS.cash = 90000; GS.apps.realestate = 1; TLX.state("staff").apps = []; TLX.state("staff").next = 1e9; true`);
await sleep(1200); await park();
await ev(`TLX.prop.buy("slettnes"); TLX.prop.buy("finnkirka"); TLX.prop.buy("kinnarodden"); TLX.lights.step(); TLX.staff.tick(); true`); await sleep(500);
for (const id of ["slettnes", "finnkirka", "kinnarodden"]) await ev(`(() => { const r = TLX.lights.rec("${id}"); r.oil = TLX.lights.num("${id}", "tank"); r.store = 0; r.q = 0; r.on = true; TLX.state("lights").hT = GS.hour; return true; })()`);
await ev(`(() => { const a = TLX.staff.post({ id: "oil:quay", role: "oildriver" }); Object.assign(a, { name: "Mikkel Utsi", xp: 6, xpReal: 6, wage: 98 }); a.tr = Object.assign(a.tr || {}, { honest: true, temper: 0.2, work: 1 }); TLX.staff.hire(a.id); TLX.lights.drv().so = false; return a.id; })()`);

// ---- A: the numbers
const CHK = `const chk = (T, R, dir) => { if (!T) return null; let bad = 0, kMax = 0; const P = T.pts;
    for (let i = 2; i < P.length; i++) if (isSea(P[i][0], P[i][1]) || isWater(P[i][0], P[i][1]) || (i > 7 && (() => { let near = 9, sq = false; for (let s = 0; s <= 80; s += 0.25) { const p = L.posAt(R, dir > 0 ? s : R.len - s), dd = Math.hypot(p.x - P[i][0], p.z - P[i][1]); near = Math.min(near, dd); if (dd < 4 && obNear(p.x, p.z, 1.7)) sq = true; } return near > 0.4 && obNear(P[i][0], P[i][1], sq ? 0.25 : 1.0); })())) bad++;
    for (let i = 2; i < P.length - 1 && T.cum[i + 1] < T.len - 8; i++) { const h0 = Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), h1 = Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); const l0 = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), l1 = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (l0 > 0.2 && l1 > 0.2) kMax = Math.max(kMax, Math.abs(Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0))) / ((l0 + l1) / 2)); }
    const e = P[P.length - 1], e0 = P[P.length - 2], pr = L.posAt(R, dir > 0 ? T.dEnd : R.len - T.dEnd), he = Math.atan2(e[0] - e0[0], e[1] - e0[1]) - Math.atan2(pr.tx * dir, pr.tz * dir);
    return { len: +(T.len - T.L0).toFixed(1), L0: +T.L0.toFixed(2), turn: +T.turn.toFixed(2), rMin: +Math.min(T.rMin, 1 / Math.max(kMax, 1e-6)).toFixed(2), r: T.r, side: T.side, dEnd: +T.dEnd.toFixed(1), bad, off: +Math.hypot(pr.x - e[0], pr.z - e[1]).toFixed(3), he: +Math.abs(Math.atan2(Math.sin(he), Math.cos(he))).toFixed(3) }; };`;
const good = T => T && T.bad === 0 && T.rMin > 2.75 && T.off < 0.15 && T.he < 0.09 && T.len < 70 && Math.abs(T.L0 - 4.2) < 1.3;
const A = await J(`(() => { const L = TLX.lights, U = L.UN, o = { un: U, GO: L.GO, lights: [] }; ${CHK}
  for (const id of ["slettnes", "finnkirka", "kinnarodden"]) { const R = L.route(id), un = L.unPlan(id), seq = []; if (un) for (let t = 0; t < L.unTot(un, 2); t += 0.05) { const m = L.unAt(un, 2, t).m; if (seq[seq.length - 1] !== m) seq.push(m); }
    o.lights.push({ id, un: !!un, T: chk(un && un.T, R, -1), tot: un ? L.unTot(un, 2) : 0, old: un ? U.brake + U.off + U.swOff + 2 * U.seg + 2 * un.per + U.swOn + U.on : 0, seq: seq.join(","), last: un ? L.unAt(un, 2, L.unTot(un, 2) - 0.001) : null }); }
  return o; })()`);
for (const l of A.lights) console.log("A", l.id, JSON.stringify(l.T), l.tot.toFixed(1), l.seq.split(",").slice(-4).join(","));
ok(A.lights.every(l => l.un && good(l.T) && l.T.turn > 2.7 && l.T.turn < 7), "A: every light has a way round at the end of its run: no bend under the turning circle, nothing standing, no water, back on the run heading home: " + A.lights.map(l => l.T ? `${l.id} ${l.T.len} m, ${l.T.turn} rad, r ${l.T.rMin}` : l.id + " none").join("; "));
ok(A.lights.every(l => Math.abs(l.tot - l.old - A.un.turn) < 1e-6 && /toQ,on,seat,turn$/.test(l.seq) && l.last && l.last.m === "turn" && l.last.k > 0.85 && l.last.k < 0.93), `A: the stop's clock is ${A.un.turn} s longer and ends on, seat, turn`);
{ const p = k => 1.5 * k * k - 0.5 * k * k * k; let mono = true; for (let i = 1; i <= 50; i++) if (p(i / 50) <= p((i - 1) / 50)) mono = false;
  const tt = A.un.turn + A.GO.over, vs = A.lights.map(l => l.T ? [l.T.len * 0.765 / tt, l.T.len * 1.5 / tt] : [99, 99]);   // pace 30% through (in the bend) and at the end
  ok(mono && vs.every(v => v[0] < 4.2 && v[1] < 8.5), "A: round at a pace a bend allows: " + vs.map(v => v[0].toFixed(1) + " m/s in the bend, " + v[1].toFixed(1) + " at the end").join("; ")); }

// ---- B: Finnkirka, watched
await ev(`(() => { TLX.lights.rec("finnkirka").oil = 10; TLX.lights.order("finnkirka"); TLX.lights.order("finnkirka"); return true; })()`);
let h = 0; while (h < 14 && (await D()).st !== "unload") { await pass(0.25); h += 0.25; }
let d = await D();
ok(d.st === "unload" && d.lamp === "finnkirka", "B: unwatched, the driver reached Finnkirka and is stopped there: " + JSON.stringify([d.st, d.lamp, d.n]));
// (with the driver out, the quay's ways out: the parked sled's own circles are not in the way of the look)
const AQ = await J(`(() => { const L = TLX.lights, u = L.quaySpot(), o = []; ${CHK}
  for (const id of ["slettnes", "finnkirka", "kinnarodden"]) { const R = L.route(id), p0 = L.posAt(R, 0); for (const [nm, yaw] of [["parked", u.yaw], ["as it came in", Math.atan2(-p0.tx, -p0.tz)]]) { L.GO.why = null; const T = L.goPlan(id, 1, u, yaw, null); o.push({ id, nm, T: chk(T, R, 1), why: T ? null : L.GO.why }); } }
  return o; })()`);
for (const l of AQ) console.log("A quay", l.id, l.nm, JSON.stringify(l.T), l.why ? JSON.stringify(l.why) : "");
// (as it came in for Finnkirka it stands nose to the sheds with a post behind: no circle fits, and it turns on the spot as before)
ok(AQ.filter(l => l.nm === "parked").every(l => good(l.T)) && AQ.every(l => !l.T || good(l.T)) && AQ.filter(l => l.nm !== "parked" && good(l.T)).length >= 2, "A: from the quay there is a way out onto every run parked side on, and as it came in where a circle fits: " + AQ.map(l => l.T ? `${l.T.len} m` : `${l.id} ${l.nm}: none`).join(", "));
// (beta 0605 #1) the same rule from anywhere the sled might stand: 49 places round each end of each run, 8 headings each.
// Every loop goPlan gives back must pass the check above: none through the sea, none nearer a standing thing than a
// metre except where the run itself squeezes past one. (Before the fix three of the Finnkirka run's quay-end loops
// failed it: two, 6 and 8.5 m from the run, passed inside a metre of something, and one went a step unchecked as it
// left the run.)
{ const S = { n: 0, plans: 0, bad: 0, odd: 0, ex: [] };
  for (const id of ["slettnes", "finnkirka", "kinnarodden"]) for (const end of [0, 1]) {
    const r = await J(`(() => { const L = TLX.lights, R = L.route("${id}"), dir = ${end ? -1 : 1}, e = L.posAt(R, ${end} ? R.len : 0), o = { n: 0, plans: 0, bad: 0, odd: 0, ex: [] }; ${CHK}
      for (let dx = -9; dx <= 9; dx += 3) for (let dz = -9; dz <= 9; dz += 3) { const a = { x: e.x + dx, z: e.z + dz }; if (isSea(a.x, a.z) || isWater(a.x, a.z) || obNear(a.x, a.z, 1.2)) continue;
        for (let k = 0; k < 8; k++) { o.n++; let T = null; try { T = L.goPlan("${id}", dir, a, k * Math.PI / 4, null); } catch (er) { T = null; } if (!T) continue; o.plans++; const c = chk(T, R, dir);
          if (c.bad) { o.bad++; if (o.ex.length < 3) o.ex.push(["${id}", ${end}, dx, dz, k, c.bad, c.len]); } else if (!(c.rMin > 2.75 && c.off < 0.15 && c.he < 0.09 && c.len < 70)) { o.odd++; if (o.ex.length < 6) o.ex.push(["odd", "${id}", ${end}, dx, dz, k, c.rMin, c.off, c.he, c.len]); } } }
      return o; })()`);
    S.n += r.n; S.plans += r.plans; S.bad += r.bad; S.odd += r.odd; S.ex.push(...r.ex);
  }
  console.log("A scan", JSON.stringify(S));
  ok(S.n > 1800 && S.plans > 1500 && S.bad === 0, `A: from ${S.n} other places and headings round the ends of the runs, ${S.plans} loops found and none of them through water or within a metre of anything standing away from the run's own squeezes (${S.bad} bad${S.bad ? ": " + JSON.stringify(S.ex.filter(e => e[0] !== "odd")) : ""})`);
  // (not asserted: a few of these loops, from places the sled does not stop at, meet the run at a bend of it and end up to
  // half a radian off its line. Listed as a known roughness in EXPANSION.md; the sled's own places are asserted above.)
  console.log(`note A: ${S.odd} of those loops end off the run's line or under the turning circle`); }
const E = await J(`(() => { const L = TLX.lights, R = L.route("finnkirka"), un = L.unPlan("finnkirka"), e = L.posAt(R, R.len), s = -un.T.side, lx = e.tz * s, lz = -e.tx * s; return { x: e.x, z: e.z, len: R.len, ox: e.x + lx * 9 - e.tx * 4, oz: e.z + lz * 9 - e.tz * 4, cx: e.x + lx * 13 - e.tx * 16, cz: e.z + lz * 13 - e.tz * 16, dEnd: un.T.dEnd, LT: un.T.len - un.T.L0 }; })()`);
await ev(`(() => { const q = TLX.lights.drv(), L = TLX.lights, U = L.UN; q.u = (L.unTot(L.unPlan("finnkirka"), q.n) - U.turn - U.on - U.swOn - 1.2) / U.hourS; TLX.state("lights").hT = GS.hour; return true; })()`);
await stand(E.ox, E.oz, Math.atan2(E.x - E.ox, E.z - E.oz));
await fixCam(E.cx, E.cz, 5.5); await sleep(900); await rec(true);
let got = await watch((m, st) => st === "back", 900, { on: m => m === "turn", name: "x6g_b_turn", max: 8, every: 9 });
let gone = await watch((m, st, go) => !go, 700, { on: () => true, name: "x6g_b_away", max: 3, every: 12 });
await sleep(500);
let fr = await frames();
{ const sq = seqOf(fr).join(","), tr = fr.filter(f => f.m === "turn"), i0 = fr.findIndex(f => f.m === "turn"), iB = fr.findIndex(f => f.st === "back"), mv = fr.slice(Math.max(0, i0 - 1)), dv = drive(mv), go = fr.filter(f => f.go);
  console.log("B modes", sq, "frames", fr.length, "turn", tr.length, "go", go.length, fx(dv)); if (process.env.DBG) console.log(JSON.stringify(dv.w));
  ok(got && /on,seat,turn,ride$/.test(sq), "B: on, a moment in the saddle, round, away: " + seqOf(fr).join(" > "));
  ok(tr.length > 20 && tr.every(f => f.rider && !f.fig && !f.obs), "B: turning, the driver is in the saddle (and the sled is not something parked)");
  const t0 = tr[0], t1 = tr[tr.length - 1], first = drive(tr.filter(f => f.t - t0.t < 1.2));
  ok(Math.hypot(t0.x - E.x, t0.z - E.z) < 0.4 && first.vMax < 1.6, `B: it sets off round from where it stopped, from rest (${first.vMax.toFixed(2)} m/s over its first second)`);
  const dt = drive(tr); ok(dv.spin < 0.12 && dt.turned > 2.6 && dt.turned < 7, `B: it drives round, ${dt.turned.toFixed(2)} rad in all, none of it on the spot (${dv.spin.toFixed(3)} rad turned while standing)`);
  ok(dv.jump < 0.05 && dv.sjump < 0.3 && dv.hitch[0] > 3.2 && dv.hitch[1] < 5.1, `B: no jump anywhere (sled ${dv.jump.toFixed(2)} m, sledge ${dv.sjump.toFixed(2)} m beyond its pace) and the sledge stays on its drawbar (${dv.hitch.map(v => v.toFixed(2)).join(" to ")} m behind)`);
  // the hand-over from the stop's clock to the run
  const tB = fr[Math.max(0, iB)].t, pre = { vMax: pace(fr.filter(f => f.t >= tB - 0.8 && f.t <= tB)) }, post = { vMax: pace(fr.filter(f => f.t >= tB && f.t <= tB + 0.8)) };
  ok(iB > 0 && go.length > 10 && go[0].go[1] > 1 && Math.abs(pre.vMax - post.vMax) < 2.5 && post.vMax > 1.5, `B: away without a break in its pace (${pre.vMax.toFixed(1)} m/s before the clock sets off, ${post.vMax.toFixed(1)} after)`);
  ok(dv.acc < 3.4 && dv.vMax < 18 * 1.2 + 1.2, `B: pace gathered at ${dv.acc.toFixed(2)} m/s2 at most, never over ${dv.vMax.toFixed(1)} m/s`);
  const end = fr[fr.length - 1], lastW = dv.w.slice(-3).map(w => w[1]);
  ok(gone && !end.go && end.al < E.len - 60 && lastW.every(v => v > 15.5 && v < 20.5), `B: it has the clock's place again and rides at the trip's pace (${lastW.map(v => v.toFixed(1)).join(", ")} m/s, ${(E.len - end.al).toFixed(0)} m down the run, ${(end.t - fr[iB].t).toFixed(1)} game s after setting off)`); }

// ---- C: the quay, watched
h = 0; while (h < 8 && (await D()).st !== "quay") { await pass(0.25); h += 0.25; }
d = await D(); ok(d.st === "quay", "C: unwatched, home at the quay");
const Q = await J(`(() => { const L = TLX.lights, u = L.quaySpot(); let best = null; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = u.x + Math.sin(a) * 15, z = u.z + Math.cos(a) * 15; if (isSea(x, z) || obNear(x, z, 1.5)) continue; const s = Math.hypot(x - depot.x, z - depot.z); if (!best || s > best.s) best = { x, z, s }; } return { x: u.x, z: u.z, yaw: u.yaw, ox: best.x, oz: best.z }; })()`);
await stand(Q.ox, Q.oz, Math.atan2(Q.x - Q.ox, Q.z - Q.oz)); await sleep(1200);
await ev(`(() => { TLX.lights.rec("kinnarodden").oil = 8; TLX.lights.order("kinnarodden"); TLX.lights.order("kinnarodden"); TLX.state("lights").hT = GS.hour; return true; })()`);
await fixCam(Q.ox, Q.oz, 6); await rec(true);
got = await watch((m, st) => st === "out", 1600, { on: m => m === "turn", name: "x6g_c_turn", max: 8, every: 9 });
gone = await watch((m, st, go) => !go, 700);
await sleep(500); fr = await frames();
{ const sq = seqOf(fr).join(","), tr = fr.filter(f => f.m === "turn"), i0 = fr.findIndex(f => f.m === "turn"), iB = fr.findIndex(f => f.st === "out"), mv = fr.slice(Math.max(0, i0 - 1)), dv = drive(mv), go = fr.filter(f => f.go), parked = fr.filter(f => f.m === "load" || f.m === "stand");
  console.log("C modes", sq, "frames", fr.length, "turn", tr.length, "go", go.length, fx(dv)); if (process.env.DBG) console.log(JSON.stringify(dv.w));
  ok(got && /load/.test(sq) && /walk,(stand,)?on,seat,turn,ride$/.test(sq), "C: loading at the sledge, the walk to the saddle, on, seated, round, away: " + seqOf(fr).join(" > "));
  ok(parked.length > 5 && parked.every(f => f.obs && Math.hypot(f.x - Q.x, f.z - Q.z) < 0.1) && tr.length > 20 && tr.every(f => f.rider && !f.fig) && tr.slice(2).every(f => !f.obs), "C: parked and solid on its own place until the driver is aboard; turning, in the saddle");
  const t0 = tr[0], first = drive(tr.filter(f => f.t - t0.t < 1.2));
  ok(Math.hypot(t0.x - Q.x, t0.z - Q.z) < 0.4 && first.vMax < 1.6, `C: it sets off round from its own place, from rest (${first.vMax.toFixed(2)} m/s over its first second)`);
  const dt = drive(tr); ok(dv.spin < 0.12 && dt.turned > 0.2 && dt.turned < 7, `C: it drives round to face the run, ${dt.turned.toFixed(2)} rad in all, none of it on the spot (${dv.spin.toFixed(3)} rad turned while standing)`);
  ok(dv.jump < 0.05 && dv.sjump < 0.3 && dv.hitch[0] > 3.2 && dv.hitch[1] < 5.1, `C: no jump anywhere (sled ${dv.jump.toFixed(2)} m, sledge ${dv.sjump.toFixed(2)} m beyond its pace) and the sledge stays on its drawbar (${dv.hitch.map(v => v.toFixed(2)).join(" to ")} m behind)`);
  const tB = fr[Math.max(0, iB)].t, pre = { vMax: pace(fr.filter(f => f.t >= tB - 0.8 && f.t <= tB)) }, post = { vMax: pace(fr.filter(f => f.t >= tB && f.t <= tB + 0.8)) };
  ok(iB > 0 && go.length > 10 && go[0].go[1] > 1 && Math.abs(pre.vMax - post.vMax) < 2.5 && post.vMax > 1.5, `C: away without a break in its pace (${pre.vMax.toFixed(1)} m/s before the clock sets off, ${post.vMax.toFixed(1)} after)`);
  ok(dv.acc < 3.4 && dv.vMax < 14.4 * 1.2 + 1.2, `C: pace gathered at ${dv.acc.toFixed(2)} m/s2 at most, never over ${dv.vMax.toFixed(1)} m/s`);
  const end = fr[fr.length - 1], lastW = dv.w.slice(-3).map(w => w[1]);
  ok(gone && !end.go && end.al > 60 && lastW.every(v => v > 12.3 && v < 16.5) && end.rider, `C: it has the clock's place again and rides at the trip's pace (${lastW.map(v => v.toFixed(1)).join(", ")} m/s, ${end.al.toFixed(0)} m up the run)`); }

// ---- D: a wait in weather on the trail, watched
d = await D(); ok(d.st === "out" && d.lamp === "kinnarodden", "D: out for Kinnarodden");
const W = await J(`(() => { const L = TLX.lights, R = L.route("kinnarodden"), q = L.drv(), s = Math.min(R.len - 300, q.p + 420), p = L.posAt(R, s); let sd = 1; if (isSea(p.x + p.tz * 9, p.z - p.tx * 9) || obNear(p.x + p.tz * 9, p.z - p.tx * 9, 1)) sd = -1; return { s, x: p.x, z: p.z, ox: p.x + p.tz * 9 * sd, oz: p.z - p.tx * 9 * sd }; })()`);
await stand(W.ox, W.oz, 0); await fixCam(W.ox, W.oz, 4); await sleep(300); await rec(true);
for (let i = 0; i < 400; i++) { const s = await J(`TLX.lights.sled().al`); if (s > W.s - 110) break; await sleep(80); }
await ev(`WX.at = () => 1; true`);
let stopped = false; for (let i = 0; i < 200 && !stopped; i++) { stopped = await J(`TLX.lights.sled().rest && TLX.lights.drv().held === true`); await sleep(100); }
await sleep(1500); const sAt = await J(`TLX.lights.sled().al`);
await calm();
let began = false; for (let i = 0; i < 200 && !began; i++) { began = await J(`!!TLX.lights.sled().go`); if (!began) await sleep(40); }
gone = await watch((m, st, go) => !go, 700);
await sleep(600); fr = await frames();
{ const iH = fr.findIndex(f => f.held), iG = fr.findIndex((f, i) => i > iH && f.go), mv = fr.slice(Math.max(0, iG - 3)), dv = drive(mv), first = drive(mv.filter(f => f.t - mv[0].t < 1.1)), end = fr[fr.length - 1], lastW = dv.w.slice(-3).map(w => w[1]);
  console.log("D", JSON.stringify({ stopped, began, sAt: +sAt.toFixed(1), iH, iG }), fx(dv)); if (process.env.DBG) console.log(JSON.stringify(dv.w));
  ok(stopped && began && iG > 0 && Math.abs(fr[iG].al - sAt) < 1.5, `D: the weather stops it on the trail, and it sets off again from where it stood (${Math.abs(fr[iG].al - sAt).toFixed(2)} m)`);
  ok(first.vMax < 3 && dv.acc < 3.4 && dv.jump < 0.05 && dv.vMax < 14.4 * 1.2 + 1.2, `D: from rest (${first.vMax.toFixed(2)} m/s over its first second), pace gathered at ${dv.acc.toFixed(2)} m/s2 at most, no jump, never over ${dv.vMax.toFixed(1)} m/s`);
  ok(gone && !end.go && lastW.every(v => v > 12.3 && v < 16.5), `D: then the clock's place and the trip's pace again (${lastW.map(v => v.toFixed(1)).join(", ")} m/s)`); }
await done(fails ? 1 : 0);
