# 0569 — v330 Bytteboden used-blade pay guard (beta fix 0553 #1 / 0522 #1) (Tester 1)

Tested origin/main 93795bc (script v330, tlx-plow v46). Reran the fix's own `x4_bladepay.mjs`: all ok, page errors none. Added `x4_bladepay_shed_reload_beta.mjs` (shed blade, paid-then-second-ad, bad ask with a deal, lemon ads): exit 0, page errors none. Disk 73 GB free.

Confirmed fixed: second blade for one pickup refused with no cash moving (line names the seller and shed); a second pickup makes room; NaN/negative/zero/Infinity/string prices take the ad down and cash stays finite; a bad `ask` with a valid `deal` pays the deal (800); lemon ads obey the same guard.

## Findings

1. POLISH — a spare blade already waiting in the plow shed (`TLX.state("plow").shed`, unmounted) is not counted by the guard. One pickup, one shed blade, a new used-blade ad: paid $920 with no warning. It is arguably fine (the spare could go on a second truck later), but the refusal text says "a blade for every truck of yours it fits", so a player can end with two spares and one truck. Suggest: count shed blades with held ones, or leave as is and say so in the README line.

No BLOCKER or BUG. Not tested: the real Bytteboden page's pay button with the ad open while another is paid (the guard is in `mktPay`, which the scenario calls directly, same as the button).
