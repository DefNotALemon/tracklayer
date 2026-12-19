// TRACK rename (19 Dec 2026): the title screen shows the TRACK logo picture, it loads, fits the column and keeps clear
// of the menu at desktop, short-landscape (the 640x360 embed) and portrait-phone sizes; the credits panel shows it too;
// no player-facing "TRACKLAYER" / "Tracklayer" text is left in the page.
import { boot, ev, shot, sleep, send, done, errors } from "../lib.mjs";
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
let fails = 0; const chk = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
await boot({ width: 1280, height: 720, launch: false });
await sleep(1500);
const sizes = [[1280, 720], [1920, 1080], [640, 360], [390, 844], [1024, 1366]];
const probe = `(() => { const i = document.querySelector('#tLogo img'), r = i.getBoundingClientRect();
  const m = [...document.querySelectorAll('#tMenu .ti')].map(b => b.getBoundingClientRect());
  const tag = document.getElementById('tTag').getBoundingClientRect();
  return { ok: i.complete && i.naturalWidth > 0, nw: i.naturalWidth, l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height,
    menuTop: m.length ? Math.min(...m.map(x => x.top)) : null, tagTop: tag.height ? tag.top : null, vw: innerWidth, vh: innerHeight }; })()`;
for (const [w, h] of sizes) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < h });
  await ev("titleLayout(); true"); await sleep(700);
  const p = await J(probe);
  console.log(w + "x" + h, JSON.stringify(p));
  chk(p.ok && p.nw >= 1000, `${w}x${h} logo image loaded (${p.nw} px wide)`);
  chk(p.w > 150 && p.l >= -12 && p.r <= p.vw + 1 && p.t >= 0, `${w}x${h} logo ${p.w.toFixed(0)}x${p.h.toFixed(0)} inside the screen`);
  chk(p.menuTop == null || p.b <= p.menuTop + 1, `${w}x${h} logo bottom ${p.b.toFixed(0)} above the menu ${p.menuTop && p.menuTop.toFixed(0)}`);
  chk(p.tagTop == null || p.b <= p.tagTop + 1, `${w}x${h} logo clears the tagline`);
  await shot(`title_${w}x${h}`);
}
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await ev("titleLayout(); titlePanel('credits'); true"); await sleep(900);
const c = await J(`(() => { const i = document.querySelector('#tPanel .plogo img'); return i ? { ok: i.complete && i.naturalWidth > 0, w: i.getBoundingClientRect().width } : null; })()`);
chk(c && c.ok && c.w > 100, "credits panel shows the logo " + JSON.stringify(c));
await shot("credits");
const left = await J(`(() => { const t = document.title + ' ' + document.body.innerText; return (t.match(/tracklayer/gi) || []).length; })()`);
chk(left === 0, `no "Tracklayer" in the page text (${left})`);
chk((await J("document.title")) === "TRACK", "tab title is TRACK");
await ev("titleLaunch(); true"); await sleep(3000);
await ev("toggleSettings(true); true"); await sleep(500);
chk(/^TRACK$/.test(await J(`document.querySelector('#settings .brand').textContent`)), "settings header brand reads TRACK");
await shot("settings");
console.log("errors", JSON.stringify(errors));
console.log(fails ? "FAILS " + fails : "all ok");
await done(fails ? 1 : 0);
