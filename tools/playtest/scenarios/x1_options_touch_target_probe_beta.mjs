// Probe: after a reload on a planted save, which Options row does a touch tap at the wounds row's centre land on?
import { boot, reload, ev, raw, sleep, done, send } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); save(); true`); await sleep(400);
const base = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
for (const mode of ["boot", "reload"]) {
  if (mode === "reload") { await reload(JSON.parse(JSON.stringify(base))); }
  await ev(`SLOT.lock = false; tutSkip(); FOOT.on = false; crashCancel(); SET.touch = "on"; setTouchUI(); toggleSettings(true); true`);
  for (const wait of [400, 1500]) {
    await ev(`document.querySelector('#optRows button[data-opt="wounds"]').scrollIntoView({block:"center"}); true`); await sleep(wait);
    const o = await J(`(() => { const b = document.querySelector('#optRows button[data-opt="wounds"]'); const r = b.getBoundingClientRect(); const cx = r.x + r.width/2, cy = r.y + r.height/2; const e = document.elementFromPoint(cx, cy); return { cx, cy, vh: innerHeight, vw: innerWidth, hit: e && (e.dataset.opt || e.id || e.tagName), txt: e && e.textContent.slice(0,40), sy: document.querySelector('#optRows').scrollTop, ph: (document.querySelector('#settings')||{}).scrollTop }; })()`);
    console.log(mode, "wait", wait, JSON.stringify(o));
  }
  await ev(`toggleSettings(false); true`);
}
await done(0);
