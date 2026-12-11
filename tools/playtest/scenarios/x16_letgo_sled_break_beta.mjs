// Beta break try for 16.3b3c: a sled parked on pressed snow at the landing; walker goes 9 km out, snow let go, walker returns.
// Does the sled stay put, sit on the snow (not floating/buried), and can it be got on?
import { boot, ev, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
await boot(); await ev("tutSkip(); true"); await sleep(1200);
const a = await J("(() => { FOOT.on = false; GS.warmth = 100; for (let k=-6;k<=6;k+=1) stampAt(P.x+k,P.z+3,1,0); return {x:P.x,z:P.z,y:P.y,s:surf(P.x,P.z),rg:RG.id,stream:RG.stream}; })()");
console.log(JSON.stringify(a));
await ev("(() => { dismount && 0; FOOT.on = true; FOOT.x = P.x + 2; FOOT.z = P.z; FOOT.y = surf(FOOT.x,FOOT.z); true })()");
await sleep(800);
for (const x of [3000, 9000, 9000]) { await ev(`(() => { FOOT.x = ${a.x + 0} + ${x}; FOOT.z = ${a.z}; FOOT.y = surf(FOOT.x, FOOT.z); GS.warmth = 100; true })()`); await sleep(4000); }
await ev(`(() => { FOOT.x = ${a.x + 3}; FOOT.z = ${a.z}; FOOT.y = surf(FOOT.x, FOOT.z); true })()`);
await sleep(5000);
const b = await J("(() => ({x:P.x,z:P.z,y:P.y,s:surf(P.x,P.z),vis:V.body?V.body.visible:null,foot:FOOT.on}))()");
console.log(JSON.stringify(b));
ok(Math.hypot(b.x - a.x, b.z - a.z) < 0.5, "sled kept its place: " + Math.hypot(b.x - a.x, b.z - a.z).toFixed(2) + " m");
ok(b.y - b.s > -0.5 && b.y - b.s < 1.2, "sled height vs snow top: " + (b.y - b.s).toFixed(2) + " m (was " + (a.y - a.s).toFixed(2) + ")");
console.log(errors.length ? errors.slice(0,3).join("|") : "no page errors");
ok(!errors.length, "no page error");
await done(); process.exit(fails ? 1 : 0);
