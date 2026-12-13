#!/usr/bin/env python3
"""regress.py: run many scenarios and keep one table of how each came out (written for expansion 16.5c).

  tools/playtest/regress.py run  <table.tsv> [--jobs 3] [--budget 2400] [--src DIR] <name or glob>...
  tools/playtest/regress.py base <table.tsv> <older checkout dir> [--budget 1200]
  tools/playtest/regress.py show <table.tsv>
  tools/playtest/regress.py drop <table.tsv> <name>...
  tools/playtest/regress.py recheck <table.tsv> [--jobs 2] [--budget 2400]

recheck  One more run of every FAIL row that has no 'older' cell and was not rechecked yet. For a batch whose
      rows were written while other lanes were gating (ten browsers on the GPU): "alone" there meant alone in
      this tool only. Clean now: the row becomes LOAD and its note keeps what failed; else it stays FAIL with
      "rechecked:" in the note, and `base` is its next step.

run   Runs every named scenario (names without .mjs; globs such as 'x2_*' are matched against scenarios/)
      that has no row in the table yet, --jobs at a time, through run.sh. A run that does not come out clean
      (exit 0, no line starting FAIL) is run again ALONE once the others are done, because a dozen headless
      browsers at once fail lines that pass by themselves. A row is written the moment its result is known, so
      a run that is cut off loses nothing: start it again and it carries on. --budget is wall seconds after
      which no new run is started (rows not reached stay out of the table).
      Row: scenario, state, exit, fails, page-errors-none count, seconds, commit, older, note.
        PASS   clean the first time
        LOAD   failed beside the others, clean alone (the note holds what failed the first time)
        FAIL   failed both times (the note holds the first FAIL lines of the run alone)
base  For every FAIL row whose 'older' cell is empty: runs the OLDER checkout's own copy of that scenario on
      the older checkout (its run.sh, its file), alone, and writes pass / fail / absent in the 'older' cell.
      A scenario that fails today and failed there too is not a regression of what came between.
show  Prints the counts and the rows that are not PASS.
drop  <table.tsv> <name>...: takes rows out, so the next `run` runs them again (a row that died of the harness,
      such as a timeout under another lane's load; do not use it to hunt a pass out of a real FAIL).
      A run alone that ends exit 13 with no FAIL line (run.sh: "script(s) failed to load") is repeated, twice
      at most, before its row is written.

Each run's full output: ~/.hermes/cache/scratch/tlloop/regress/<table name>/<scenario>.log (.solo.log, .base.log).
Stills are switched off where a scenario knows NOSTILLS. Nothing here edits the game.
"""
import concurrent.futures as cf, fnmatch, os, signal, subprocess, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
COLS = ["scenario", "state", "exit", "fails", "pe", "secs", "commit", "older", "note"]
LIMIT = 420            # one run's wall seconds before it is killed (run.sh says keep scenarios under ~6 min)
LOCK = threading.Lock()


def load(path):
    rows = {}
    if os.path.exists(path):
        for ln in open(path).read().split("\n")[1:]:
            if ln.strip():
                c = ln.split("\t")
                c += [""] * (len(COLS) - len(c))
                rows[c[0]] = dict(zip(COLS, c))
    return rows


def dump(path, rows):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w") as f:
        f.write("\t".join(COLS) + "\n")
        for k in sorted(rows):
            f.write("\t".join(str(rows[k].get(c, "")) for c in COLS) + "\n")
    os.replace(tmp, path)


def logdir(table):
    d = os.path.expanduser("~/.hermes/cache/scratch/tlloop/regress/" + os.path.basename(table).rsplit(".", 1)[0])
    os.makedirs(d, exist_ok=True)
    return d


def once(name, src, log, shots):
    """One run of <src>/tools/playtest/scenarios/<name>.mjs through that checkout's run.sh."""
    env = dict(os.environ, NOSTILLS="1")
    for k in ("TL_SRC", "TL_WT", "ONLY", "OUT"):
        env.pop(k, None)
    t0 = time.time()
    cmd = ["bash", src + "/tools/playtest/run.sh", src + "/tools/playtest/scenarios/" + name + ".mjs", shots]
    with open(log, "w") as f:
        p = subprocess.Popen(cmd, stdout=f, stderr=subprocess.STDOUT, env=env, cwd=src, start_new_session=True)
        try:
            rc = p.wait(timeout=LIMIT)
        except subprocess.TimeoutExpired:
            try:
                os.killpg(p.pid, signal.SIGTERM)       # run.sh's trap takes its own browser and server down
            except ProcessLookupError:
                pass
            try:
                p.wait(timeout=15)
            except subprocess.TimeoutExpired:
                try:
                    os.killpg(p.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            rc = "timeout"
    out = open(log, errors="replace").read().split("\n")
    fails = [l for l in out if l.startswith("FAIL")]
    pe = sum(1 for l in out if "page errors: none" in l)
    bad = [l for l in out if l.startswith(("PAGE ERRORS", "EXC", "ERR ")) or "failed to load" in l]
    note = " | ".join((fails + bad)[:3]).replace("\t", " ")[:300]
    return {"exit": rc, "fails": len(fails), "pe": pe, "secs": int(time.time() - t0), "note": note,
            "clean": rc == 0 and not fails}


def alone(name, src, log, shots):
    """once(), again (twice at most) while the run dies of the harness's own flake: exit 13 with no FAIL line
    is run.sh's "script(s) failed to load" (the throwaway http.server reset a fetch), not the game."""
    r = once(name, src, log, shots)
    for _ in range(2):
        if r["exit"] != 13 or r["fails"]:
            break
        r = once(name, src, log, shots)
    return r


def names_of(args, src):
    have = sorted(f[:-4] for f in os.listdir(src + "/tools/playtest/scenarios") if f.endswith(".mjs"))
    out = []
    for a in args:
        hit = [n for n in have if fnmatch.fnmatchcase(n, a)]
        if not hit:
            sys.exit("no scenario matches " + a)
        out += [n for n in hit if n not in out]
    return out


def opt(argv, flag, default):
    if flag in argv:
        i = argv.index(flag)
        v = argv[i + 1]
        del argv[i:i + 2]
        return v
    return default


def cmd_run(argv):
    jobs = int(opt(argv, "--jobs", 3)); budget = float(opt(argv, "--budget", 2400)); src = opt(argv, "--src", ROOT)
    table = argv[0]; rows = load(table); ld = logdir(table); t0 = time.time()
    commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=src, capture_output=True, text=True).stdout.strip()
    todo = [n for n in names_of(argv[1:], src) if n not in rows]
    print("to run:", len(todo), "| in the table already:", len(rows), "| commit", commit, flush=True)
    again = []

    def first(n):
        if time.time() - t0 > budget:
            return
        r = once(n, src, ld + "/" + n + ".log", ld + "/shots/" + n)
        with LOCK:
            if r["clean"]:
                rows[n] = dict(scenario=n, state="PASS", commit=commit, older="", **{k: r[k] for k in ("exit", "fails", "pe", "secs", "note")})
                dump(table, rows)
            else:
                again.append((n, r))
            print(n, "ok" if r["clean"] else "again", r["exit"], r["fails"], r["secs"], flush=True)

    with cf.ThreadPoolExecutor(jobs) as ex:
        list(ex.map(first, todo))
    for n, r1 in again:                                    # alone, whatever the budget: a row is owed
        r = alone(n, src, ld + "/" + n + ".solo.log", ld + "/shots/" + n)
        if r["clean"]:
            st = "LOAD"; note = "beside the others: exit %s, fails %s: %s" % (r1["exit"], r1["fails"], r1["note"])
        else:
            st = "FAIL"; note = r["note"]
        rows[n] = dict(scenario=n, state=st, commit=commit, older="", exit=r["exit"], fails=r["fails"], pe=r["pe"], secs=r["secs"], note=note[:300])
        dump(table, rows)
        print(n, st, r["exit"], r["fails"], r["secs"], flush=True)
    left = [n for n in todo if n not in rows]
    print("done. not reached:", len(left), flush=True)
    cmd_show([table])


def cmd_base(argv):
    budget = float(opt(argv, "--budget", 1200)); table, old = argv[0], os.path.abspath(argv[1])
    rows = load(table); ld = logdir(table); t0 = time.time()
    for n in sorted(rows):
        r = rows[n]
        if r["state"] != "FAIL" or r["older"] or time.time() - t0 > budget:
            continue
        if not os.path.exists(old + "/tools/playtest/scenarios/" + n + ".mjs"):
            r["older"] = "absent"
        else:
            b = alone(n, old, ld + "/" + n + ".base.log", ld + "/shots/base_" + n)
            r["older"] = "pass" if b["clean"] else "fail (exit %s, fails %s)" % (b["exit"], b["fails"])
        dump(table, rows)
        print(n, "older:", r["older"], flush=True)


def cmd_show(argv):
    rows = load(argv[0]); c = {}
    for r in rows.values():
        c[r["state"]] = c.get(r["state"], 0) + 1
    print(len(rows), "rows:", ", ".join("%s %d" % kv for kv in sorted(c.items())))
    for n in sorted(rows):
        r = rows[n]
        if r["state"] != "PASS":
            print("%-44s %-5s exit %s fails %s older[%s] %s" % (n, r["state"], r["exit"], r["fails"], r["older"], r["note"][:160]))


def cmd_recheck(argv):
    """FAIL rows written while other lanes were gating: one more run each, --jobs at a time (default 2)."""
    jobs = int(opt(argv, "--jobs", 2)); budget = float(opt(argv, "--budget", 2400)); src = opt(argv, "--src", ROOT)
    table = argv[0]; rows = load(table); ld = logdir(table); t0 = time.time()
    commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=src, capture_output=True, text=True).stdout.strip()
    todo = [n for n in sorted(rows) if rows[n]["state"] == "FAIL" and not rows[n]["older"] and "rechecked" not in rows[n]["note"]]
    print("to recheck:", len(todo), flush=True)

    def one(n):
        if time.time() - t0 > budget:
            return
        r = alone(n, src, ld + "/" + n + ".re.log", ld + "/shots/" + n)
        with LOCK:
            old = rows[n]
            if r["clean"]:
                note = "rechecked clean; failed twice at %s: %s" % (old["commit"], old["note"])
                rows[n] = dict(scenario=n, state="LOAD", commit=commit, older="", exit=r["exit"], fails=r["fails"], pe=r["pe"], secs=r["secs"], note=note[:300])
            else:
                rows[n] = dict(scenario=n, state="FAIL", commit=commit, older="", exit=r["exit"], fails=r["fails"], pe=r["pe"], secs=r["secs"], note=("rechecked: " + r["note"])[:300])
            dump(table, rows)
            print(n, rows[n]["state"], r["exit"], r["fails"], r["secs"], flush=True)

    with cf.ThreadPoolExecutor(jobs) as ex:
        list(ex.map(one, todo))
    cmd_show([table])


def cmd_drop(argv):
    table = argv[0]; rows = load(table)
    for n in argv[1:]:
        print(n, "dropped" if rows.pop(n, None) else "not in the table")
    dump(table, rows)


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("run", "base", "show", "drop", "recheck"):
        sys.exit(__doc__)
    {"run": cmd_run, "base": cmd_base, "show": cmd_show, "drop": cmd_drop, "recheck": cmd_recheck}[sys.argv[1]](sys.argv[2:])
