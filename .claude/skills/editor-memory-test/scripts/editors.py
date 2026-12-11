import subprocess, time, re, json, sys, os
G = os.path.expanduser(os.environ.get("PROJECTS_DIR", "~/git/personal"))
PROJECTS = [("obsidian-tasks", "src/Api/TasksApiV1.ts"), ("jest2vitest", "src/addImports.ts"),
    ("obsidian-switcher-plus", "src/Handlers/__tests__/bookmarksHandler.test.ts"), ("node-modules-inspector", "node-modules-inspector.config.ts"),
    ("Obsidian-Big-Calendar", "src/App.tsx"), ("vite-react-pragmatic-dnd", "src/App.tsx"), ("obsidian-style-settings", "src/ExportModal.ts"),
    ("cjs2mjsExport", "src/helpers.ts"), ("ts-tree", "src/fileGraph.ts"), ("default2namedExport", "src/index.ts")]
EDITORS = {
  "zed": {"cli": "/Applications/Zed Preview.app/Contents/MacOS/cli", "main": r"Zed Preview\.app/Contents/MacOS/zed$", "wait": 90,
          "open": lambda c, d, f: [[c, "-n", d], [c, f"{d}/{f}"]]},
  "vscode": {"cli": "/opt/homebrew/bin/code", "main": r"Visual Studio Code\.app/Contents/MacOS/Code( |$)", "wait": 120,
          "open": lambda c, d, f: [[c, "-n", d, f"{d}/{f}"]]},
  "insiders": {"cli": "/Applications/Visual Studio Code - Insiders.app/Contents/Resources/app/bin/code", "main": r"Code - Insiders\.app/Contents/MacOS/Code - Insiders( |$)", "wait": 120,
          "open": lambda c, d, f: [[c, "-n", d, f"{d}/{f}"]]},
  "webstorm": {"cli": os.path.expanduser("~/Applications/WebStorm.app/Contents/MacOS/webstorm"), "main": r"^/\S*WebStorm\.app/Contents/MacOS/webstorm( |$)", "wait": 240,
          "open": lambda c, d, f: [[c, d], [c, f"{d}/{f}"]]},
}
def main_pid(pat):
    for line in subprocess.run(["ps", "-A", "-o", "pid=,command="], capture_output=True, text=True).stdout.splitlines():
        pid, cmd = line.strip().split(None, 1)
        if re.search(pat, cmd): return int(pid)
def measure(pat, label):
    root = main_pid(pat)
    rows = [l.split(None, 2) for l in subprocess.run(["ps", "-A", "-o", "pid=,ppid=,command="], capture_output=True, text=True).stdout.splitlines()]
    kids, cmd = {}, {}
    for pid, ppid, c in rows: kids.setdefault(int(ppid), []).append(int(pid)); cmd[int(pid)] = c
    tree, st = [], [root]
    while st: p = st.pop(); tree.append(p); st += kids.get(p, [])
    fp = subprocess.run(["footprint", *sum([["-p", str(p)] for p in tree], [])], capture_output=True, text=True).stdout
    per = re.findall(r"^.+? \[(\d+)\]: \d+-bit\s+Footprint: ([\d.]+) (KB|MB|GB)", fp, re.M)
    mult = {"KB": 1/1024, "MB": 1, "GB": 1024}
    main = sum(float(v) * mult[u] for p, v, u in per if int(p) == root)
    helpers = {}
    for p, v, u in per:
        if int(p) == root: continue
        c = cmd[int(p)].split(" --")[0]
        name = os.path.basename(c) if ".app/" in c else os.path.basename(c.split()[0])
        helpers[name] = helpers.get(name, 0) + float(v) * mult[u]
    total = sum(float(v) * mult[u] for _, v, u in per)
    print(json.dumps({"label": label, "total_MB": round(total), "main_MB": round(main), "helpers_MB": {k: round(v) for k, v in sorted(helpers.items(), key=lambda x: -x[1])}, "processes": len(tree)}), flush=True)
def run(name):
    e = EDITORS[name]; opened = 0
    for step in [s for s in (1, 5, 10) if s <= int(os.environ.get("MAX", 10))]:
        for d, f in PROJECTS[opened:step]:
            for argv in e["open"](e["cli"], f"{G}/{d}", f):
                subprocess.Popen(argv, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(3 if name == "zed" else 8)
        opened = step
        time.sleep(e["wait"]); measure(e["main"], f"{name}: {step} project(s) (+{e['wait']}s)")
        time.sleep(60); measure(e["main"], f"{name}: {step} project(s) (+{e['wait'] + 60}s)")
run(sys.argv[1])
if int(os.environ.get("MAX", 10)) >= 10:  # one more reading to see if 10 projects settled
    time.sleep(180); measure(EDITORS[sys.argv[1]]["main"], f"{sys.argv[1]}: 10 project(s) (+{EDITORS[sys.argv[1]]['wait'] + 240}s)")
