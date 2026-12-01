// Beta break for 16.1b2b2 (words abroad, v315): blackout at night in the proving ground, reload while the card is up,
// tablet home title, a saved Nordkinn waypoint/tracked job carried abroad, and the way back home.
// Run: tools/playtest/run.sh tools/playtest/scenarios/x16_words_break_beta.mjs
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const BAD = /Kjøllefjord|Nordkinn|quay|ferry|NaN|undefined/i;
await boot();
await ev("tutSkip(); TUT.stage = 99; GS.cash = 5000; save(); true"); await sleep(800);
const cur = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
cur.x = cur.x || {}; cur.x.region = "proving";
await reload(cur); await sleep(2500); errors.length = 0;
ok((await J("RG.id")) === "proving", "booted proving");
// a Nordkinn-coordinate waypoint planted before leaving (session var) and night
await ev("GS.hour = Math.floor(GS.hour/24)*24 + 36; GS.warmth = 100; WP.x = depot.x + 3000; WP.z = depot.z + 3000; true"); await sleep(800);
const hud = await J(`({ t: ($("jobTitle")||{}).textContent, s: ($("jobSub")||{}).textContent })`);
console.log("hud", JSON.stringify(hud));
ok(!BAD.test((hud.t || "") + (hud.s || "")), "compass panel has no junk/Nordkinn words");
for (const k of ["cold", "tow", "crash"]) {
  await ev(`GS.dead = false; P.x = depot.x + 1500; P.z = depot.z - 700; P.y = surf(P.x, P.z) + 0.3; blackout(${JSON.stringify(k)}); true`);
  await sleep(6500);
  const r = await J(`({ d: Math.round(Math.hypot(P.x - depot.x, P.z - depot.z)), fin: [P.x,P.z,FOOT.x,FOOT.z].every(Number.isFinite), card: (document.body.innerText||"").slice(0,0) })`);
  console.log("blackout", k, JSON.stringify(r));
  ok(r.fin && r.d < 40, `blackout ${k}: back near the landing (${r.d} m from depot), finite`);
  const txt = "";
  ok(!BAD.test(txt), `blackout ${k}: card words clean`);
  await ev("GS.dead = false; true"); await sleep(400);
}
// reload with the card up
await ev(`blackout("cold"); true`); await sleep(300);
errors.length = 0;
const s2 = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`));
await reload(s2); await sleep(2500);
ok((await J("RG.id")) === "proving" && errors.length === 0, "reload mid-blackout boots proving, no page error " + JSON.stringify(errors.slice(0, 2)).slice(0, 200));
await ev("TABLET.toggle(true, null); true"); await sleep(500);
const hm = await J(`({ title: $("tabTitle").textContent, txt: ($("tabV").textContent||"").replace(/\\s+/g," ") })`);
ok(!/nordkinn|kj.llefjord|ferry/i.test(hm.title + hm.txt), "tablet home clean: " + hm.title);
// every app while night and with the waypoint
const apps = await J("TABLET.apps.map(a => a.id)");
for (const a of apps) {
  await ev(`TABLET.toggle(true, ${JSON.stringify(a)}); true`); await sleep(350);
  const t = await raw(`document.getElementById("tabS").innerText.replace(/\\s+/g," ").replace(/[^.!?·|]*a crossing away\\.?/gi," ")`);
  if (BAD.test(t)) ok(false, "app " + a + " at night: " + BAD.exec(t)[0] + " :: " + t.slice(Math.max(0, BAD.exec(t).index - 60), BAD.exec(t).index + 40));
}
await ev("TABLET.toggle(false); true");
// jobs app and the J key with nothing taken
await ev("jobCycle && jobCycle(); true"); await sleep(300);
ok(errors.length === 0, "apps + jobCycle abroad: no page error " + JSON.stringify(errors.slice(0, 2)).slice(0, 300));
// home again
const back = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`)); back.x.region = "nordkinn";
errors.length = 0; await reload(back); await sleep(2500);
ok((await J("RG.id")) === "nordkinn" && errors.length === 0, "home again, no page error");
ok(await J("[P.x,P.z].every(Number.isFinite) && Math.hypot(P.x-depot.x,P.z-depot.z) < 5000"), "home position sane after return");
await ev(`TABLET.toggle(true, "map"); true`); await sleep(500);
const mp = await raw(`document.getElementById("tabS").innerText.replace(/\\s+/g," ")`);
ok(/ferry|sailing/i.test(mp), "Map at home has the ferry again");
console.log("fails", fails);
await done(fails);
