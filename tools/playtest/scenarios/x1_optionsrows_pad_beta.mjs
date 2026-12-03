// Beta 1.x: every option row in Settings is reachable by d-pad, A toggles it, state matches TLX.on, survives reload; also at 640x360.
import { boot, ev, sleep, reload, done, errors, padSet, padOff, shot, raw } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot({ width: 640, height: 360 });
await ev(`tutSkip(); true`); await sleep(500);
await ev(`toggleSettings(true); true`); await sleep(400);
const ids = await J(`TLX.options.map(o => o.id)`);
const rows = await J(`[...document.querySelectorAll('#optRows button[data-opt]')].map(b => b.dataset.opt)`);
ok(rows.length === ids.length, `rows ${rows.length} == options ${ids.length}`);
const press = async (n, ms = 130) => { await padSet({ [n]: 1 }); await sleep(ms); await padSet(); await sleep(ms); };
const reached = new Set(); let toggled = 0, trap = 0;
await sleep(300);
await press(13); // first focus
for (let i = 0; i < 80 && reached.size < rows.length; i++) {
  const f = await J(`(() => { const a = document.activeElement; return a && a.dataset ? { opt: a.dataset.opt || null, id: a.id, vis: (() => { const r = a.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })() } : null })()`);
  if (f && f.opt && !reached.has(f.opt)) {
    reached.add(f.opt);
    const before = await J(`TLX.on(${JSON.stringify(f.opt)})`);
    await press(0, 160);
    const after = await J(`TLX.on(${JSON.stringify(f.opt)})`);
    if (after !== before) toggled++; else console.log("no toggle:", f.opt);
    await press(0, 160); // back
    ok((await J(`TLX.on(${JSON.stringify(f.opt)})`)) === before, `${f.opt} toggles back`);
  }
  await press(13);
}
ok(reached.size === rows.length, `d-pad reached ${reached.size}/${rows.length} option rows`);
ok(toggled === reached.size, `A toggled ${toggled}/${reached.size}`);
// leave two off, close with B, reload, check
await ev(`TLX.setOn(${JSON.stringify(ids[0])}, false); TLX.setOn(${JSON.stringify(ids[ids.length - 1])}, false); optSync(); save && save(); true`);
await shot("opts_640");
await press(1, 200);
ok(await J(`$("settings").hidden`), "B closes settings");
await padOff();
const snap = await J(`Object.fromEntries(TLX.options.map(o => [o.id, TLX.on(o.id)]))`);
const base = JSON.parse(await ev(`JSON.stringify(JSON.parse(localStorage.getItem("tracklayer.save.v2")))`));
await reload(base); await sleep(1500);
const after = await J(`Object.fromEntries(TLX.options.map(o => [o.id, TLX.on(o.id)]))`);
const diff = Object.keys(snap).filter(k => snap[k] !== after[k]);
ok(diff.length === 0, "options survive reload " + diff.join(","));
await ev(`toggleSettings(true); true`); await sleep(400);
const txt = await J(`[...document.querySelectorAll('#optRows button[data-opt]')].map(b => b.textContent.endsWith(TLX.on(b.dataset.opt) ? 'on' : 'off'))`);
ok(txt.every(Boolean), "row labels match state after reload");
ok(errors.length === 0, "page errors: " + (errors.length ? errors.slice(0, 3).join(" | ") : "none"));
await done(fails ? 1 : 0);
