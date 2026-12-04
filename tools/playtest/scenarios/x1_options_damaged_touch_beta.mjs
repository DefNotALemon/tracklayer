// Beta: damaged x / x.opt in the save, then the Options page under touch. Each variant must load (no page errors),
// default sensibly, and a touch tap must flip the row and save a real boolean.
import { boot, reload, ev, raw, sleep, done, send } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); save(); true`); await sleep(400);
const base = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
const variants = {
  optArray: x => { x.opt = [true, false]; },
  optNull: x => { x.opt = null; },
  optString: x => { x.opt = "wounds"; },
  woundsStr: x => { x.opt = { wounds: "no" }; },
  woundsZero: x => { x.opt = { wounds: 0 }; },
  unknownIds: x => { x.opt = { zzz: false, "": true, wounds: false }; },
  xString: null, xArray: null,
};
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
for (const name in variants) {
  const s = JSON.parse(JSON.stringify(base));
  if (name === "xString") s.x = "broken"; else if (name === "xArray") s.x = [1, 2]; else { s.x = s.x || { v: 1 }; variants[name](s.x); }
  await reload(s); await ev(`SLOT.lock = false; tutSkip(); FOOT.on = false; crashCancel(); SET.touch = "on"; setTouchUI(); true`); await sleep(500);
  const on0 = await J(`TLX.on("wounds")`);
  await ev(`toggleSettings(true); true`); await sleep(500);
  const has = await J(`!!document.querySelector('#optRows button[data-opt="wounds"]')`);
  if (!has) { ok(false, name + ": options row missing"); continue; }
  await ev(`document.querySelector('#optRows button[data-opt="wounds"]').scrollIntoView({block:"center"}); true`); await sleep(1500);
  const r = await J(`document.querySelector('#optRows button[data-opt="wounds"]').getBoundingClientRect().toJSON()`);
  const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx, y: cy }] }); await sleep(90);
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(500);
  const on1 = await J(`TLX.on("wounds")`);
  await ev(`save(); true`); await sleep(200);
  const sv = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
  const optOk = sv.x && typeof sv.x === "object" && !Array.isArray(sv.x) && (sv.x.opt == null || (typeof sv.x.opt === "object" && !Array.isArray(sv.x.opt) && Object.values(sv.x.opt).every(v => typeof v === "boolean")));
  console.log(name, "on0", on0, "tap->", on1, "saved opt", JSON.stringify(sv.x && sv.x.opt));
  ok(on1 === !on0, name + ": touch tap flips the option");
  ok(optOk, name + ": saved x.opt is clean booleans");
}
console.log("fails:", fails);
await done(fails ? 1 : 0);
