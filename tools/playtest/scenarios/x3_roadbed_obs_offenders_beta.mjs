// 3.1 beta: which obstacles near the roads moved with the road bed (x3_roadbed "stand where they did" fail), by size.
import { boot, ev, done } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
const rows = await J(`(() => {
  const g0 = (x, z) => { const fx = (x + HALF) / GRES, fz = (z + HALF) / GRES, i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, h = (a, b) => baseH(a * GRES - HALF, b * GRES - HALF);
    const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1); return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz; };
  const nearLake = (x, z) => LAKES.some(L => L.ok && Math.hypot(x - L.x, z - L.z) < L.r * 1.8);
  const out = []; const seen = new Set();
  for (const r of TLXR.routes) for (let i = 0; i < r.pts.length; i += 3) { const [x, z] = r.pts[i];
    for (const o of obstaclesNear(x, z, 26)) { if (seen.has(o) || o.log || o.tree !== undefined || Math.hypot(o.x - x, o.z - z) > 26 || nearLake(o.x, o.z) || !(o.top > 0.3)) continue; seen.add(o);
      const dd = Math.abs(groundAt(o.x, o.z) - g0(o.x, o.z)); if (dd > 0.05) out.push({ route: r.id, i, x: Math.round(o.x), z: Math.round(o.z), dd: +dd.toFixed(2), top: +(o.top || 0).toFixed(1), keys: Object.keys(o).join(",") }); } }
  out.sort((a, b) => b.dd - a.dd); return { n: out.length, seen: seen.size, rows: out.slice(0, 12) };
})()`);
console.log(JSON.stringify(rows, null, 1));
await done();
