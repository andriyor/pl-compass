import subprocess, time, json, urllib.request, re, sys, os, signal
SP = os.environ.get("MEMTEST_DIR", os.path.join(os.environ.get("TMPDIR", "/tmp"), "memtest"))  # throwaway profiles live here
PROFILE = os.environ.get("PROFILE", f"{SP}/profile")
EDGE = os.environ.get("BROWSER", "/Applications/Microsoft Edge Dev.app/Contents/MacOS/Microsoft Edge Dev")
PORT = 9333
N = int(sys.argv[1]) if len(sys.argv) > 1 else 200

def launch(*extra):
    p = subprocess.Popen([EDGE, f"--user-data-dir={PROFILE}", f"--remote-debugging-port={PORT}",
                          "--no-first-run", "--no-default-browser-check", *extra],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try: urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/version", timeout=1); break
        except Exception: time.sleep(1)
    return p

def tree(root):
    out = subprocess.run(["ps", "-A", "-o", "pid=,ppid=,command="], capture_output=True, text=True).stdout
    kids, cmd = {}, {}
    for line in out.splitlines():
        pid, ppid, c = line.split(None, 2)
        kids.setdefault(int(ppid), []).append(int(pid)); cmd[int(pid)] = c
    res, stack = [], [root]
    while stack:
        p = stack.pop(); res.append(p); stack += kids.get(p, [])
    return res, cmd

def measure(root, label):
    pids, cmd = tree(root)
    rss = subprocess.run(["ps", "-o", "rss=", "-p", ",".join(map(str, pids))], capture_output=True, text=True).stdout
    rss_mb = sum(int(x) for x in rss.split()) / 1024
    fp = subprocess.run(["footprint", *sum([["-p", str(p)] for p in pids], [])], capture_output=True, text=True).stdout
    m = re.findall(r"Summary Footprint:\s+([\d.]+)\s+(KB|MB|GB)", fp)
    mult = {"KB": 1/1024, "MB": 1, "GB": 1024}
    fp_mb = sum(float(v) * mult[u] for v, u in m)
    renderers = sum(1 for p in pids if "--type=renderer" in cmd.get(p, "") and "--top-chrome-webui" not in cmd.get(p, "") and "--extension-process" not in cmd.get(p, ""))
    tabs = [t for t in json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/list")) if t["type"] == "page" and not t["url"].startswith(("edge://", "chrome"))]
    print(json.dumps({"label": label, "processes": len(pids), "renderers": renderers, "page_targets": len(tabs),
                      "footprint_MB": round(fp_mb), "rss_MB": round(rss_mb), "footprint_parsed": len(m)}), flush=True)

stage = sys.argv[2] if len(sys.argv) > 2 else "all"
if stage == "all":
    subprocess.run(["rm", "-rf", PROFILE])
    p = launch("--restore-last-session", "about:blank")
    time.sleep(20); measure(p.pid, "A: 1 empty tab")
    for i in range(N):
        req = urllib.request.Request(f"http://127.0.0.1:{PORT}/json/new?https://en.wikipedia.org/wiki/Special:Random", method="PUT")
        urllib.request.urlopen(req).read(); time.sleep(0.3)
    time.sleep(90); measure(p.pid, f"B: {N} tabs loaded (+90s)")
    time.sleep(60); measure(p.pid, f"B: {N} tabs loaded (+150s)")
    os.kill(p.pid, signal.SIGTERM); p.wait(timeout=60); time.sleep(3)
    sess = subprocess.run(["du", "-sk", f"{PROFILE}/Default/Sessions"], capture_output=True, text=True).stdout.split()[0]
    print(json.dumps({"sessions_dir_KB": int(sess)}), flush=True)
    p = launch("--restore-last-session")
    for t in (20, 60, 180):
        time.sleep(t - (0 if t == 20 else [20, 60][[60, 180].index(t)]))
        measure(p.pid, f"C: restored after restart (+{t}s)")
    os.kill(p.pid, signal.SIGTERM); p.wait(timeout=60)
