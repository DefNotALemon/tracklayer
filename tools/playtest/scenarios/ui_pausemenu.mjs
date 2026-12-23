// The escape menu and the on-foot touch sets (Lemon, 19 Dec 2026: "an escape menu that can kick you to the main
// tracklayer menu or the defnotalemon site ... and then another button for the settings menu"; "when you're off the
// sled the touch controls need a different set of controls, just walking, getting on the sled, and pulling out your
// gun, then when you have your gun out you just aim and fire it with a button to put it away").
// Asserts:
//  A. Esc while riding opens the escape menu (Resume / Settings / Main menu / Quit), the game takes no input under it;
//     Settings opens the settings page with a back arrow; Esc goes back to the menu, Esc again resumes.
//  B. Pad Menu opens it, B closes it; from the settings page B goes back to the menu.
//  C. Main menu reloads onto the title (SLOT.reload), Quit leaves for the site; toggleSettings(true) still deep-links
//     to the settings page.
//  D. Touch: a MENU button opens it; on foot the set is the walk stick, GET ON by the sled and GUN (the big button when
//     nothing else is offered); the gun-wheel and camera chips are gone from the screen and sit in the MORE sheet.
//  E. Touch, rifle up: FIRE and PUT AWAY only (no GET ON), the stick reads AIM, a drag on the right swings the aim
//     without moving the camera; PUT AWAY slings it. No visible touch buttons overlap or leave the screen at three sizes.
// Run: tools/playtest/run.sh tools/playtest/scenarios/ui_pausemenu.mjs [outdir]   (NOSTILLS=1 skips the stills)
import { boot, ev, send, sleep, shot, reload, tap, padSet, padOff, done } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const still = async n => { if (!process.env.NOSTILLS) await shot(n); };
await boot({ width: 1280, height: 720 });
await ev(`tutSkip(); FOOT.on = false; VEH.cur = null; window.__noReload = true; GS.warmth = 100; true`); await sleep(800);
const M = () => J(`({ open: !$("settings").hidden, menu: !$("pauseMenu").hidden, body: !$("setBody").hidden, title: $("setTitle").textContent, back: !$("setBack").hidden, nc: noControl(),
  btns: [...$("pauseMenu").querySelectorAll("button")].filter(b => !b.hidden).map(b => b.textContent) })`);
// A
await tap("Escape"); await sleep(300);
let m = await M(); console.log("A", JSON.stringify(m));
ok(m.open && m.menu && !m.body && m.title === "Paused" && m.nc, "A: Esc opens the escape menu, Settings rows hidden, the game takes no input");
ok(JSON.stringify(m.btns) === JSON.stringify(["Resume", "Settings", "Main menu", "Quit to DefNotALemon"]), "A: Resume, Settings, Main menu, Quit to DefNotALemon");
await still("pm_menu");
await ev(`$("pmSettings").click(); true`); await sleep(250); m = await M();
ok(m.open && !m.menu && m.body && m.title === "Settings" && m.back, "A: Settings opens the settings page with a back arrow");
await still("pm_settings");
await tap("Escape"); await sleep(250); m = await M(); ok(m.open && m.menu, "A: Esc on the settings page goes back to the menu");
await tap("Escape"); await sleep(250); m = await M(); ok(!m.open && !m.nc, "A: Esc on the menu resumes");
await tap("Escape"); await sleep(250); await ev(`$("pmResume").click(); true`); await sleep(200); m = await M(); ok(!m.open, "A: Resume closes it");
// B
await padSet({ 9: 1 }); await sleep(250); await padSet({}); await sleep(250); m = await M(); ok(m.open && m.menu, "B: pad Menu opens the escape menu");
await ev(`$("pmSettings").click(); true`); await sleep(250);
await padSet({ 1: 1 }); await sleep(250); await padSet({}); await sleep(250); m = await M(); ok(m.open && m.menu, "B: pad B on the settings page goes back to the menu");
await padSet({ 1: 1 }); await sleep(250); await padSet({}); await sleep(250); m = await M(); ok(!m.open, "B: pad B on the menu closes it");
await padOff();
// C
await tap("Escape"); await sleep(250);
await ev(`window.__reloadAsked = 0; $("pmTitle").click(); true`); await sleep(200);
ok((await ev("window.__reloadAsked")) === 1, "C: Main menu reloads the page onto the title menu");
await ev(`window.__quitAsked = 0; $("pmQuit").click(); true`); await sleep(200);
ok((await ev("window.__quitAsked")) === 1 && (await ev("SITE_URL")) === "https://defnotalemon.github.io/", "C: Quit leaves for defnotalemon.github.io");
await ev(`toggleSettings(false); toggleSettings(true); true`); await sleep(200); m = await M();
ok(m.open && !m.menu && m.body && !m.back, "C: toggleSettings(true) deep-links to the settings page (no back arrow)");
await ev(`toggleSettings(false); true`);
// D: touch, landscape phone
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
const view = async (w, h) => { await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await ev(`dispatchEvent(new Event("resize")); true`); await sleep(500); };
await view(852, 393);
await ev(`SET.touch = "on"; setTouchUI(); INP.dev = "touch"; true`); await sleep(600);
const tp = id => ev(`(() => { const b = $("${id}"); b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, pointerType: "touch" })); b.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7, pointerType: "touch" })); return true; })()`);
ok(await J(`!$("tcPause").hidden && $("tcPause").offsetParent !== null`), "D: a MENU button on the touch screen");
await tp("tcPause"); await sleep(300); m = await M(); ok(m.open && m.menu, "D: tapping MENU opens the escape menu");
await still("pm_touch_menu");
await ev(`$("pmResume").click(); true`); await sleep(200);
// out on the fell with a rifle, off the sled beside it
const spot = await J(`(() => { for (let i = 0; i < 4000; i++) { const x = SPAWN.x + (Math.random() - 0.5) * 3000, z = SPAWN.z + (Math.random() - 0.5) * 3000;
  if (!isSea(x, z) && !isWater(x, z) && !obNear(x, z, 40) && slopeAt(x, z, 8) < 0.05 && !townWarmAt(x, z)) return { x, z }; } return null; })()`);
await ev(`GS.cash += 5000; TLXGUN.takeCourse(); TLXGUN.buyRifle("bolt308"); TLXGUN.buyAmmo(); WX.at = () => 0; GS.storm = 0; true`);
await ev(`(() => { P.x = ${spot.x}; P.z = ${spot.z}; P.y = surf(P.x, P.z) + 0.3; P.vx = P.vz = 0; recenter(P.x, P.z, true); gameKey({ code: "KeyQ" }); return true; })()`);
for (let i = 0; i < 50; i++) { await sleep(300); if (await ev("FOOT.on && !DMT.on")) break; }
await ev(`GS.warmth = 100; INP.dev = "touch"; true`); await sleep(700);
const vis = () => J(`[...document.querySelectorAll("#touch .tc, #touch .pedal, #touch .gnb, #camChip")].filter(e => !e.hidden && e.offsetParent !== null && !e.closest("#tcSheet") && getComputedStyle(e).display !== "none").map(e => { const r = e.getBoundingClientRect(); return { id: e.id, t: e.textContent.trim(), x: r.left, y: r.top, w: r.width, h: r.height }; })`);
let v = await vis(); console.log("D near", JSON.stringify(v.map(e => e.id + ":" + e.t)));
const ids = v => v.map(e => e.id).filter(i => i !== "tcTablet" && i !== "tcMenu" && i !== "tcPause");
ok(JSON.stringify(ids(v).sort()) === JSON.stringify(["tcOn", "tcRifle"]) && v.find(e => e.id === "tcRifle").t === "GUN", "D: on foot by the sled: GET ON and GUN (plus TABLET / MORE / MENU), nothing else");
ok(await J(`$("tcStickCap").textContent.startsWith("WALK")`), "D: the stick walks");
const gun = v.find(e => e.id === "tcRifle"); ok(gun && gun.w >= 80 && gun.h >= 80, "D: GUN is the big button when nothing else is offered");
ok(await J(`!$("camChip") || getComputedStyle($("camChip")).display === "none"`) && await J(`getComputedStyle($("gnGun")).display === "none"`), "D: the CAMERA and gun-wheel chips are off the touch screen");
await tp("tcMenu"); await sleep(300);
ok(await J(`!$("tcParts").hidden && $("tcParts").offsetParent !== null`), "D: RIFLE PARTS sits in the MORE sheet");
await still("pm_foot_sheet");
await tp("tcParts"); await sleep(300); ok(await J(`TLXWHEEL.wheelOpen()`), "D: RIFLE PARTS opens the gun wheel"); await ev(`TLXWHEEL.close(); true`); await sleep(200);
await ev(`sheetOpen(false); true`);
await ev(`FOOT.x += 9; FOOT.z += 9; true`); await sleep(600);
v = await vis(); ok(JSON.stringify(ids(v)) === JSON.stringify(["tcRifle"]), "D: away from the sled only GUN: " + ids(v).join(","));
await still("pm_foot");
// E: rifle up
await tp("tcRifle"); for (let i = 0; i < 20; i++) { await sleep(200); if (await ev("TLXGUN.AIM.on && TLXGUN.AIM.t >= 1")) break; }
await ev(`FOOT.x -= 9; FOOT.z -= 9; true`); await sleep(600);   // back beside the sled: GET ON must still stay away while aiming
v = await vis(); console.log("E aim", JSON.stringify(v.map(e => e.id + ":" + e.t)));
ok(JSON.stringify(ids(v).sort()) === JSON.stringify(["tcRifle", "tcUse"]) && v.find(e => e.id === "tcUse").t === "FIRE" && v.find(e => e.id === "tcRifle").t === "PUT AWAY", "E: rifle up: FIRE and PUT AWAY only, even beside the sled");
ok(await J(`$("tcStickCap").textContent === "AIM"`), "E: the stick reads AIM");
await still("pm_aim");
const y0 = await ev("FOOT.yaw"), c0 = await J(`[camera.position.x, camera.position.z]`);
await ev(`(() => { const g = $("gl"), o = { bubbles: true, pointerId: 21, pointerType: "touch", clientX: 600, clientY: 200 }; g.dispatchEvent(new PointerEvent("pointerdown", o)); g.dispatchEvent(new PointerEvent("pointermove", { ...o, clientX: 720 })); return true; })()`);
await sleep(2000);
const y1 = await ev("FOOT.yaw"); const cp = await J(`[CAMPAD.x, CAMPAD.y]`);
await ev(`$("gl").dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 21, pointerType: "touch", clientX: 720, clientY: 200 })); true`); await sleep(200);
console.log("E drag yaw", y0, "->", y1, "campad", cp);
ok(y1 < y0 - 0.05, `E: a drag to the right swings the aim right (yaw ${y0.toFixed(2)} -> ${y1.toFixed(2)})`);
ok(cp[0] === 0 && cp[1] === 0, "E: the drag doesn't move the look camera while aiming");
for (const [w, h] of [[852, 393], [667, 375], [390, 664]]) {
  await view(w, h); v = await vis(); const bad = [];
  const ov = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
  for (let i = 0; i < v.length; i++) { const a = v[i]; if (a.x < -1 || a.y < -1 || a.x + a.w > w + 1 || a.y + a.h > h + 1) bad.push("off " + a.id); for (let j = i + 1; j < v.length; j++) if (ov(a, v[j])) bad.push(a.id + "x" + v[j].id); }
  ok(!bad.length, `E: ${w}x${h} aiming: buttons clear of each other and the edges ${bad.join(" ")}`);
  if (w === 390) await still("pm_aim_portrait");
}
await view(852, 393);
await tp("tcRifle"); await sleep(400); ok(!(await ev("TLXGUN.AIM.on")) && (await J(`$("tcRifle").textContent`)) === "GUN", "E: PUT AWAY slings it, the button reads GUN again");
// portrait menu still
await view(390, 664); await tp("tcPause"); await sleep(300); await still("pm_menu_portrait"); await ev(`toggleSettings(false); true`);
await done(fails ? 1 : 0);
