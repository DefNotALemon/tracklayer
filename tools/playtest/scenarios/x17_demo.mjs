// Demo build gate: with TL_DEMO set the board is courier parcels only - the contract board is
// empty (no grooming/freight/priority/expedition/fell/tonne/clean-air/rescue/tours), the garage,
// Bytteboden, tutorial and mod menu are off. Env is set here so the gate runs it like any scenario.
process.env.TL_DEMO = "1";
import { boot, ev, sleep, done } from "../lib.mjs";
await boot();
await sleep(400);
const r = await ev(`(() => {
  makeJobs(depot); makeContracts(depot);
  const out = { demo: TL_DEMO === true, contracts: (GS.contracts || []).length, jobs: (GS.jobs || []).length };
  openGarage(); out.garageBlocked = !GS.garageOpen;
  toggleGod(); out.godBlocked = !godOpen;
  out.tourSync = tourSync();
  out.rankText = rankOpens(RANKS[3]);
  return out;
})()`);
const v = typeof r === "string" ? JSON.parse(r) : r;
console.log("demo assert:", JSON.stringify(v));
const pass = v && v.demo === true && v.contracts === 0 && v.jobs > 0 &&
  v.garageBlocked === true && v.godBlocked === true && v.tourSync === false && v.rankText === "";
console.log(pass ? "DEMO GATE OK" : "DEMO GATE FAIL");
await done(pass ? 0 : 1);