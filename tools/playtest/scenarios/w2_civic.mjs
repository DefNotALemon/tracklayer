// W2 (art & world lane, loop/ART.md item 2): Kjøllefjord's public buildings stand on plowed, paved ground that joins
// the street grid. The helsesenter has a forecourt and an access road to the nearest street, its helipad is a flat
// cleared disc with a windsock, and the church has a paved way from its door to its street, and a sign.
//   NOSTILLS=1 for the asserts only. Stills: w2_<place>_<view>.jpg (air from four sides + the walker's eye).
import { boot, ev, shot, sleep, done, OUT } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const STILLS = !process.env.NOSTILLS;

await boot();
await ev("tutSkip(); FOOT.on = false; VEH.cur = null; camMode = 0; camState.init = false; true");
await ev(`(() => {
  WX.at = () => 0; GS.storm = 0; GS.hour = (Math.floor(GS.hour / 24) + 120) * 24 + 12; GS.warmth = 100; updSky();
  const W = window.__w2 = {};
  /* a walk along a line: the worst snow standing on it (depth in metres) and whether the road kit paves it */
  W.walk = (ax, az, bx, bz) => { const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5)); let deep = 0, bare = 0, steep = 0;
    for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
      deep = Math.max(deep, surf(x, z) - groundAt(x, z)); if (!TLXRK.onRoad(x, z, 0)) bare++; steep = Math.max(steep, slopeAt(x, z, 3)); }
    return { n: n + 1, deep: +deep.toFixed(2), bare, steep: +steep.toFixed(2) }; };
  /* the nearest point on any town street's centre line */
  W.street = (x, z) => { let b = null; for (const l of TOWNG.lines) { const dx = l[2] - l[0], dz = l[3] - l[1], t = Math.max(0, Math.min(1, ((x - l[0]) * dx + (z - l[1]) * dz) / (dx * dx + dz * dz))), px = l[0] + dx * t, pz = l[1] + dz * t, d = Math.hypot(x - px, z - pz); if (!b || d < b.d) b = { d: +d.toFixed(1), x: px, z: pz, name: l[4] }; } return b; };
  /* over a disc: the spread of the surface height, the deepest snow, how much of it is paved */
  W.disc = (cx, cz, r) => { let lo = 1e9, hi = -1e9, deep = 0, n = 0, paved = 0; for (let u = -r; u <= r; u += 0.5) for (let v = -r; v <= r; v += 0.5) { if (u * u + v * v > r * r) continue; const s = surf(cx + u, cz + v); lo = Math.min(lo, s); hi = Math.max(hi, s); deep = Math.max(deep, s - groundAt(cx + u, cz + v)); n++; if (TLXRK.onRoad(cx + u, cz + v, 0)) paved++; } return { spread: +(hi - lo).toFixed(2), deep: +deep.toFixed(2), paved: +(paved / n).toFixed(2) }; };
  return true; })()`);
await sleep(1200);

const H = await J("{ x: HOSP.x, z: HOSP.z, ry: HOSP.ry, door: HOSP.door, pad: HOSP.pad ? { x: HOSP.pad.position.x, y: HOSP.pad.position.y, z: HOSP.pad.position.z } : null, sock: HOSP.sock ? { x: HOSP.sock.position.x, z: HOSP.sock.position.z } : null, civic: TOWNG.civic || null, yards: YARDS.length, depot: [depot.x, depot.z] }");
const CH = await J("(() => { const d = KIT.doors.filter(d => d.grid && d.d > 12).sort((a, b) => b.d - a.d)[0]; return d ? { x: d.x, z: d.z, nx: d.nx, nz: d.nz, d: d.d, grid: d.grid } : null; })()");
console.log("hosp", JSON.stringify(H)); console.log("church", JSON.stringify(CH));

// ---- 1. the helsesenter: forecourt, access road, sign
const hs = await J(`__w2.street(${H.door.x}, ${H.door.z})`);
console.log("nearest street to the helsesenter's door", JSON.stringify(hs));
const C = H.civic || {};
ok(!!C.hosp, "the helsesenter has an access road in the road kit" + (C.hosp ? ` (${C.hosp.len} m to ${C.hosp.to})` : ""));
if (C.hosp) {
  const P = C.hosp.pts; let deep = 0, bare = 0, n = 0, steep = 0;
  for (let i = 0; i + 1 < P.length; i++) { const w = await J(`__w2.walk(${P[i][0]}, ${P[i][1]}, ${P[i + 1][0]}, ${P[i + 1][1]})`); deep = Math.max(deep, w.deep); bare += w.bare; n += w.n; steep = Math.max(steep, w.steep); }
  ok(deep <= 0.12, `1a the access road's centre line holds no standing snow (deepest ${deep} m)`);
  ok(bare <= 2, `1b it is paved by the road kit along its whole length (${bare} of ${n} samples off the kit)`);
  ok(steep <= 0.2, `1c it is no steeper than a town street may be (steepest ${steep})`);
  const e = P[0]; const st = await J(`__w2.street(${e[0]}, ${e[1]})`);
  ok(st.d <= 0.6, `1d it leaves a street at its centre line (${st.d} m from ${st.name})`);
  const fc = await J(`__w2.disc(${H.door.x}, ${H.door.z}, 7)`);
  const near = await J(`(() => { let b = 99; for (let a = 0; a < 6.283; a += 0.1) for (let r = 0; r < 12; r += 0.25) { if (TLXRK.onRoad(${H.door.x} + Math.cos(a) * r, ${H.door.z} + Math.sin(a) * r, 0)) { b = Math.min(b, r); break; } } return b; })()`);
  ok(fc.deep <= 0.12 && near <= 4, `1e the forecourt under the canopy is cleared (deepest snow ${fc.deep} m) and the drive's asphalt passes ${near} m from the door`);
}
// ---- 2. the helipad: a flat cleared disc, the painted H lying on it, a windsock beside it
if (H.pad) {
  const pd = await J(`__w2.disc(${H.pad.x}, ${H.pad.z}, 6.5)`);
  ok(pd.spread <= 0.25, `2a the pad's disc is flat (surface spread ${pd.spread} m over 13 m)`);
  ok(pd.deep <= 0.12, `2b and cleared (deepest snow ${pd.deep} m)`);
  const lift = await J(`+(HOSP.pad.position.y - surf(${H.pad.x}, ${H.pad.z})).toFixed(3)`);
  ok(lift > 0 && lift < 0.15, `2c the painted H lies on the surface (${lift} m above it)`);
  const sd = H.sock ? Math.hypot(H.sock.x - H.pad.x, H.sock.z - H.pad.z) : 99;
  ok(sd > 6.5 && sd < 14, `2d a windsock stands beside the pad (${sd.toFixed(1)} m from its centre)`);
  let wd = 9; if (C.pad && C.pad.way) { wd = 0; for (let i = 0; i + 1 < C.pad.way.length; i++) wd = Math.max(wd, (await J(`__w2.walk(${C.pad.way[i][0]}, ${C.pad.way[i][1]}, ${C.pad.way[i + 1][0]}, ${C.pad.way[i + 1][1]})`)).deep); }
  ok(wd <= 0.15, `2e a stretcher's way from the pad round the gable to the drive is cleared (deepest snow ${wd} m)`);
  const clr = await J(`(() => { let b = 1e9; for (const d of KIT.doors) { if (d.d > 12) b = Math.min(b, Math.hypot(Math.max(0, Math.abs(${H.pad.x} - d.x) - 4.5), Math.max(0, Math.abs(${H.pad.z} - d.z) - d.d / 2))); } const c = Math.cos(HOSP.ry), s = Math.sin(HOSP.ry), rx = ${H.pad.x} - HOSP.x, rz = ${H.pad.z} - HOSP.z, u = c * rx - s * rz, v = s * rx + c * rz; return [+(b - 7).toFixed(1), +(Math.hypot(Math.max(0, Math.abs(u) - HOSP.W / 2), Math.max(0, Math.abs(v) - HOSP.D / 2)) - 7).toFixed(1)]; })()`);
  ok(clr[0] >= 8 && clr[1] >= 6, `2f the pad's edge stands clear of the church (${clr[0]} m) and of the helsesenter (${clr[1]} m)`);
  // seen from far off (the fine snow patch elsewhere) the disc rides on the far terrain instead of lying buried under it
  const padTop = `(() => { const p = HOSP.pad.geometry.attributes.position; let worst = 9; for (let i = 0; i < p.count; i += 7) { const x = HOSP.pad.position.x + p.getX(i), z = HOSP.pad.position.z + p.getZ(i); worst = Math.min(worst, HOSP.pad.position.y + p.getY(i) - Math.max(surf(x, z), FAR)); } return +worst.toFixed(3); })()`;
  await ev(`P.x = ${H.pad.x} + 260; P.z = ${H.pad.z} + 40; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); true`); await sleep(1500);
  const far = await J(padTop.replace("FAR", "farMeshY(x, z)"));
  ok(far >= 0.03, `2g with the rider 260 m away the disc lies on the far terrain's snow (lowest point ${far} m above it)`);
  await ev(`P.x = HOSP.park.x; P.z = HOSP.park.z; P.y = surf(P.x, P.z) + 0.3; P.yaw = HOSP.park.yaw; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); true`); await sleep(1500);
  const nearY = await J(padTop.replace("FAR", "-1e9"));
  ok(nearY >= 0.03 && nearY <= 0.08, `2h and with the rider at the door it lies on the cleared ground again (${nearY} m above it)`);
} else ok(false, "2 the helipad exists");
// ---- 3. the church: a paved way from the door to its street, and a sign
if (CH) {
  const fx = CH.x + CH.nx * (CH.d / 2 + 1), fz = CH.z + CH.nz * (CH.d / 2 + 1);
  const w = await J(`__w2.walk(${fx}, ${fz}, ${CH.grid[0]}, ${CH.grid[1]})`);
  ok(w.deep <= 0.12, `3a the way from the church door to the street holds no standing snow (deepest ${w.deep} m)`);
  const gap = Math.hypot(fx - CH.grid[0], fz - CH.grid[1]) - 2.4;
  const yd = await J(`(() => { let lo = 1; for (let t = 0; t <= 1; t += 0.1) lo = Math.min(lo, yardAt(${fx} + (${CH.grid[0]} - ${fx}) * t, ${fz} + (${CH.grid[1]} - ${fz}) * t)); return +lo.toFixed(2); })()`);
  ok(gap <= 8 && yd >= 0.8, `3b the church stands on its street: ${gap.toFixed(1)} m of plowed, packed way from the steps to the asphalt (least plowing ${yd}, ${w.bare} of ${w.n} samples off the kit)`);
  ok(!!C.church && !!C.church.sign, "3c the church has a sign by its way in");
} else ok(false, "3 the church exists");
ok(!!C.hosp && !!C.hosp.sign, "1f a road sign for the helsesenter stands where its road leaves the street");

if (STILLS) {
  await ev(`(() => { QG.on = false; QG.apply(0); renderer.setPixelRatio(1.5); if (window.TLXPOST && TLXPOST.resize) TLXPOST.resize();
    if (!window.__camHk) { window.__camHk = 1; const rr = renderer.render.bind(renderer); renderer.render = (s, c) => { if (window.camOv && s === scene) window.camOv(c); rr(s, c); }; }
    __w2.cam = (x, z, h, lx, lz, lh) => { window.camOv = c => { c.position.set(x, surf(x, z) + h, z); c.lookAt(lx, surf(lx, lz) + lh, lz); }; };
    const css = document.createElement("style"); css.textContent = "body > *:not(#gl):not(canvas) { visibility: hidden !important; }"; document.head.appendChild(css);
    P.x = HOSP.park.x; P.z = HOSP.park.z; P.y = surf(P.x, P.z) + 0.3; P.yaw = HOSP.park.yaw; P.vx = P.vy = P.vz = 0; CRASH.cool = 1; recenter(P.x, P.z, true); true; })()`);
  await sleep(2500);
  const snap = async (name, x, z, h, lx, lz, lh) => { await ev(`__w2.cam(${x}, ${z}, ${h}, ${lx}, ${lz}, ${lh}); CRASH.cool = 1; GS.warmth = 100; true`); await sleep(700); await shot(name); };
  const mx = (H.x + (H.pad ? H.pad.x : H.x)) / 2, mz = (H.z + (H.pad ? H.pad.z : H.z)) / 2;
  const fxh = Math.sin(H.ry), fzh = Math.cos(H.ry);
  for (const cond of (process.env.CONDS || "day,night").split(",")) {
    await ev(`GS.hour = Math.floor(GS.hour / 24) * 24 + ${cond === "night" ? 23 : 12}; updSky(); true`); await sleep(1500);
    await snap(`w2_hosp_front_${cond}`, mx + fxh * 62, mz + fzh * 62, 30, mx, mz, 1);
    await snap(`w2_hosp_back_${cond}`, mx - fxh * 55, mz - fzh * 55, 34, mx, mz, 1);
    await snap(`w2_hosp_eye_${cond}`, H.door.x + fxh * 24 + fzh * 6, H.door.z + fzh * 24 - fxh * 6, 1.7, H.x, H.z, 3);
    if (H.pad) await snap(`w2_pad_eye_${cond}`, H.pad.x + fxh * 16, H.pad.z + fzh * 16, 1.9, H.pad.x, H.pad.z, 0.3);
    if (H.pad) await snap(`w2_pad_air_${cond}`, H.pad.x + fxh * 20, H.pad.z + fzh * 20, 16, H.pad.x, H.pad.z, 0);
    if (CH) { await snap(`w2_church_air_${cond}`, CH.x + CH.nx * 45 + CH.nz * 14, CH.z + CH.nz * 45 - CH.nx * 14, 26, CH.x, CH.z, 3);
      await snap(`w2_church_eye_${cond}`, CH.grid[0] + CH.nx * 8 + CH.nz * 5, CH.grid[1] + CH.nz * 8 - CH.nx * 5, 1.7, CH.x, CH.z, 5); }
    await snap(`w2_town_air_${cond}`, H.depot[0] + 10, H.depot[1] - 150, 110, (H.x + H.depot[0]) / 2, (H.z + H.depot[1]) / 2, 0);
  }
}
console.log(fails ? `FAILS ${fails}` : "all ok");
await done(fails ? 1 : 0);
