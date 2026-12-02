// Beta: does the Plow/Garage/Staff tablet app open at home and abroad (proving ground)? The 0448 run of
// x4_blade_abroad_beta showed dataset.app "home" for all three abroad: find out whether that is the app list or a bug.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot();
await ev(`tutSkip(); crashCancel(); FOOT.on = true; GS.cash = 30000; TUT.stage = 99; true`); await sleep(600);
await ev(`TLXV.buy("pickup"); true`); await sleep(300);
const uid = JSON.stringify(await ev(`TLXV.state().owned[0].uid`));
await ev(`TLXPL.fit(${uid}, "b23"); save(); true`); await sleep(500);
const ids = async () => J(`(typeof TABLET.apps !== "undefined" ? Object.keys(TABLET.apps) : (TABLET.list ? TABLET.list.map(a => a.id) : null))`);
console.log("home app ids", JSON.stringify(await ids()));
const probe = async tag => {
  const out = {};
  for (const app of ["plow", "garage", "staff", "map", "jobs"]) {
    await ev(`TABLET.toggle(true, ${JSON.stringify(app)}); true`); await sleep(500);
    out[app] = await J(`({ app: $("tabS").dataset.app, n: ($("tabS").textContent || "").length, t: ($("tabS").textContent || "").replace(/\\s+/g, " ").slice(120, 220) })`);
    await ev(`TABLET.toggle(false); true`); await sleep(150);
  }
  console.log(tag, JSON.stringify(out));
  return out;
};
const h = await probe("home");
const cur = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
const away = JSON.parse(JSON.stringify(cur)); away.x = away.x || {}; away.x.region = "proving";
await reload(away); await sleep(2500); errors.length = 0;
await ev(`FOOT.on = true; true`);
const a = await probe("abroad");
for (const app of ["plow", "garage", "staff"]) console.log(app, h[app].app === a[app].app ? "same" : "DIFFERS home->abroad", h[app].app, "->", a[app].app); // info: Plow is hidden abroad (own machines stay in their land)
for (const app of ["garage"]) ok(h[app].app === a[app].app, `${app}: same app id home (${h[app].app}) and abroad (${a[app].app})`);
ok(errors.length === 0, "no page errors " + JSON.stringify(errors.slice(0, 2)));
await done(fails ? 1 : 0);
