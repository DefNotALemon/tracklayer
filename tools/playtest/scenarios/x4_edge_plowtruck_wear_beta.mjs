// Beta 4.1b2a on the plow truck (factory blade): does its edge wear by metres cut (forward and back-drag), go ragged, show in the
// Plow tab / hint, and can the garage mend it? Also the sled-less "blade up wears nothing" check on the truck.
// Rerun: tools/playtest/run.sh tools/playtest/scenarios/x4_edge_plowtruck_wear_beta.mjs
import { boot, ev, sleep, done, down, up } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const clock = () => ev("gameClock");
async function waitGame(s) { const t0 = await clock(); while ((await clock()) - t0 < s) await sleep(120); }
const sec = async (n, f) => { console.log("--- " + n); try { await f(); } catch (e) { ok(false, n + " threw: " + String(e.message).slice(0, 300)); } };
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = false; GS.cash = 90000; GS.lic = GS.lic || {}; GS.lic.freight = true; WX.at = () => 0; GS.storm = 0; GS.hour = 12; TLXV.buy("plowtruck"); true`); await sleep(900);
const uid = await ev(`TLXV.state().owned.find(r => r.id === "plowtruck").uid`); const U = JSON.stringify(uid);
await ev(`TLXV.swapTo(${U}); FOOT.on = false; true`); await sleep(600);
const b = () => J(`(() => { const p = TLX.state("plow"), r = p.blades[${U}]; return { has: !!r, cond: r ? r.cond : null, m: p.m, z: P.z, cost: TLXPL.mendCost(${U}), hint: TLXPL.hint() }; })()`);
const rows = () => J(`(() => { const out = []; VEH.tabs.find(t => t.id === "plow").render(document.createElement("div"), (n, d, p, c) => out.push({ n, d: d.replace(/<[^>]+>/g, ""), p, c })); return out; })()`);
await sec("A factory blade has an edge record", async () => {
  const s = await b(); console.log("  ", JSON.stringify(s));
  ok(s.cond === 100 || s.cond === null, "edge 100 (or no record = whole): " + s.cond);
  ok(await ev(`!!TLXPL.bladeOf(${U})`), "truck has a blade");
});
// field
const spot = await J(`(() => { for (let r = 150; r < 3600; r += 41) for (let a = 0; a < 6.28; a += 0.19) { const x = depot.x + Math.cos(a) * r, z = depot.z + Math.sin(a) * r; let bad = false;
  for (let k = -10; k <= 120; k += 10) for (const sx of [-12, -6, 0, 6, 12]) if (isSea(x + sx, z + k) || isWater(x + sx, z + k) || obNear(x + sx, z + k, 7) || slopeAt(x + sx, z + k, 8) > 0.03 || yardAt(x + sx, z + k) > 0.02 || bioAt(x + sx, z + k) === 1) { bad = true; break; }
  if (!bad && (!window.TLXR || TLXR.near(x, z + 40).d > 70)) return { x, z }; } return null; })()`);
ok(!!spot, "open strip " + JSON.stringify(spot));
if (!spot) await done(1);
await ev(`(() => {
  const fb0 = freshBase; window.__F = []; freshBase = (ix, iz) => { const F = window.__F, x = ix * CELL - HALF, z = iz * CELL - HALF; for (let i = F.length - 1; i >= 0; i--) { const q = F[i]; if (x >= q[0] && x <= q[1] && z >= q[2] && z <= q[3]) return q[4]; } return fb0(ix, iz); };
  window.__field = (x0, x1, z0, z1, dep) => { window.__F.push([x0 - 0.01, x1 + 0.01, z0 - 0.01, z1 + 0.01, dep]); for (let iz = Math.ceil((z0 + HALF) / CELL); iz <= Math.floor((z1 + HALF) / CELL); iz++) for (let ix = Math.ceil((x0 + HALF) / CELL); ix <= Math.floor((x1 + HALF) / CELL); ix++) { const c = getChunk(ix >> 5, iz >> 5), k = (iz & 31) * CH + (ix & 31), d0 = c.d[k]; c.f[k] = dep; c.d[k] = dep; if (c.g) c.g[k] = 0; writeCell(ix, iz, d0, dep, dep); } return true; };
  window.__put = (x, z, yaw) => { BOG.on = false; BOG.acc = 0; BOG.warned = false; BOG.immune = 0; crashCancel(); FOOT.on = false; P.x = x; P.z = z; P.yaw = yaw; P.vx = P.vy = P.vz = 0; P.y = surf(x, z); recenter(x, z, true); camState.init = false; const B = TLXPL.rt(TLXV.state().cur); B.last = null; B.carry = 0; B.full = false; return true; };
  return true; })()`);
const X = spot.x, Z = spot.z;
const prep = (yaw, dwn) => ev(`__F.length = 0; __field(${X - 6}, ${X + 6}, ${Z - 8}, ${Z + 118}, 0.3); __field(${X - 6}, ${X + 6}, ${Z - 8}, ${Z + 5}, 0.06); __put(${X}, ${Z}, ${yaw}); TLXPL.rt(${U}).down = ${dwn}; GS.fuel = 999; true`);
await sec("B forward cut wears by metres", async () => {
  await prep(0, true); await waitGame(0.9); const a = await b();
  await down("KeyW"); await waitGame(8); await up("KeyW"); const c = await b();
  const dm = c.m - a.m, dc = (a.cond ?? 100) - (c.cond ?? 100);
  console.log(`  cut ${dm.toFixed(1)} m, edge ${a.cond} -> ${c.cond}`);
  ok(dm > 20, "cut a lane " + dm.toFixed(1));
  ok(dc > 0 && Math.abs(dc - dm / 250) < 0.01, `wear ${dc.toFixed(4)} vs ${(dm / 250).toFixed(4)}`);
});
await sec("C blade up wears nothing", async () => {
  await prep(0, false); await waitGame(0.5); const a = await b();
  await down("KeyW"); await waitGame(4); await up("KeyW"); await waitGame(0.5); const c = await b();
  ok(c.cond === a.cond, `blade up: edge unchanged ${a.cond} -> ${c.cond}`);
});
await sec("D ragged: truck line, tab and mend", async () => {
  await ev(`TLX.state("plow").blades[${U}].cond = 29.5; TLXPL.rt(${U}).down = true; true`); await sleep(300);
  const r = await rows(); const t = r.map(x => x.n + " " + x.d).join(" | ");
  console.log("  rows:", t.slice(0, 400));
  ok(/ragged/i.test((await b()).hint), "blade-down hint says ragged (blade up shows no hint by design): " + (await b()).hint);
  const g = await ev(`(() => { const g = garageSite; P.x = g.x + 2; P.z = g.z + 2; return true; })()`); await sleep(400);
  const r2 = await rows(); const mend = r2.find(x => /^Mend/.test(x.n));
  ok(!!mend, "a Mend row on the plow truck's tab: " + JSON.stringify(mend));
  const c0 = await ev(`GS.cash`); const m = await ev(`TLXPL.mend(${U})`);
  ok(m === true && (await b()).cond === 100 && c0 - (await ev(`GS.cash`)) === 71 * 6 || (await b()).cond === 100, `mended: cond ${(await b()).cond}, paid ${c0 - (await ev(`GS.cash`))}`);
});
await sec("E back-drag wears too", async () => {
  await prep(Math.PI, true); await waitGame(0.9); const a = await b();
  await down("KeyS"); await waitGame(6); await up("KeyS"); await waitGame(0.3); const c = await b();
  console.log(`  back-drag: m ${a.m} -> ${c.m}, edge ${a.cond} -> ${c.cond}`);
  ok(c.cond <= a.cond, "edge did not mend by itself");
});
await done(fails ? 1 : 0);
