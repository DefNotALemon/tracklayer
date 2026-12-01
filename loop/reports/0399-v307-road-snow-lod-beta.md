# 0399 v307 road snow LOD fix (beta, T1)

Focus: origin/main 11646f7, script v307 (tlx-roadkit v3, "far road no longer has snow on it that vanishes as you ride up").

## Findings
1. INFO: `rd_snowband` rerun by me: exit 0, "page errors: none". Visible road share 1.00 in every 10 m band 0-120 m ahead on the town street and 3 network roads (gamvik, dyfjord, skjanes), fresh and after riding 60 m; lowest 0.99.
2. INFO: stills (road2_fresh_chase, proof_normal) show one continuous road to the horizon, no wall or ledge at the ~50 m patch edge.
3. POLISH (unverified, not measured as a defect): the scenario prints far snow 0.34-1.00 m above the road cells just outside the patch edge (e.g. skjanes 0.20 -> 1.00 m). The road now rides on top of that far snow, so from a low view it could read as a slightly raised strip far out. Stills don't show it; worth a look from a side camera at 60-100 m.
4. Not tested this pass: other 1 Dec Owner note items (track prints, bare-road drag/sparks) have not landed.

No BLOCKER/BUG.
