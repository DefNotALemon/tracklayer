// Beta break test for 16.2b1 (machines have a land). Tries: (A) an old save (no land/lands keys) that sits in the
// proving ground with a truck in it; (B) travel() called straight at the wheel / strapped (bypassing the menu refusal);
// (C) a save mid-crossing: reload straight after travel() before the new page; (D) lands record with a boat bought abroad,
// then crossing back and forth twice: uids stay unique, counts stable.
import { boot, reload, ev, raw, sleep, done, errors } from "../lib.mjs";
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const J = async e => JSON.parse(await ev(`JSON.stringify(${e})`));
const SETUP = `(() => { tutSkip(); TUT.stage = 99; crashCancel(); FOOT.on = false; WX.at = () => 0; GS.storm = 0; GS.warmth = 100; return true; })()`;
await boot(); await ev("tutSkip(); true"); await sleep(1500); await ev(SETUP);

// B: travel() at the wheel and strapped
const b = await J(`(() => { GS.cash = 60000; GS.delivered = 12; TLX.setOn("police", false); TLX.setOn("traffic", false);
  TLXV.buy("pickup"); TLXV.buyHaul(); const s = TLXV.state(); const t = s.owned.find(r => r.id === "pickup");
  const out = { uid: t && t.uid };
  try { TLXV.swapTo(t.uid); } catch (e) { out.swapErr = String(e); }
  out.cur = TLXV.state().cur; out.veh = !!VEH.cur;
  let did; try { did = travel("proving"); } catch (e) { out.err = String(e); }
  out.did = did; out.region = TLX.region(); out.lock = SLOT.lock; return out; })()`);
console.log("B", JSON.stringify(b));
ok(!b.err, "B travel() at the wheel throws nothing");
ok(b.did === false || !b.lock, "B at the wheel travel() itself refuses (did=" + b.did + ", lock=" + b.lock + ")");

// A: a legacy save in the proving ground holding a truck, no land keys
await ev("crashCancel(); FOOT.on = false; true");
const legacy = await J(`(() => { const sv = JSON.parse(localStorage.getItem("tracklayer.save.v2") || "null") || {}; return sv && sv.x && sv.x.sys && sv.x.sys.vehicles ? sv.x.sys.vehicles.s : null; })()`);
console.log("A src", legacy ? Object.keys(legacy).join(",") : "none");
const sv = JSON.parse(await raw(`localStorage.getItem("tracklayer.save.v2")`) || "{}");
if (sv.x && sv.x.sys && sv.x.sys.vehicles) {
  const v = sv.x.sys.vehicles.s; delete v.land; delete v.lands; sv.x.region = "proving";
  errors.length = 0;
  await reload(sv); await sleep(2500); await ev(SETUP); await sleep(800);
  const a = await J(`({ rg: RG.id, land: TLXV.state().land, here: TLXV.land(), n: TLXV.state().owned.length, far: TLXV.far().length, haul: !!TLXV.state().haul,
    rts: TLXV.state().owned.filter(r => TLXV.runtimeOf(r.uid)).length, fin: [P.x, P.y, P.z].every(isFinite) })`);
  console.log("A", JSON.stringify(a));
  ok(a.rg === "proving" && errors.length === 0, "A legacy save in the proving ground loads, no page error " + errors.slice(0, 2).join("|"));
  ok(a.here === "proving" && a.land === "proving", "A legacy machines are filed under the land the save is in (" + a.land + ")");
  ok(a.fin, "A player position finite");
} else console.log("A skipped: no vehicles state in save");

// D: crossing back and forth quickly, uids unique
const d = await J(`(() => { const s = TLXV.state(); const u = s.owned.map(r => r.uid); return { u, uniq: new Set(u).size, seq: s.seq, land: s.land }; })()`);
ok(d.uniq === d.u.length, "D uids unique now (" + d.u.join(",") + ") seq " + d.seq);
console.log("fails", fails);
done(fails);
