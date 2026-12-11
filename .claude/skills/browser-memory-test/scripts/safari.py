import subprocess, time, json, re, sys
N = int(sys.argv[1]) if len(sys.argv) > 1 else 200
SLOW = len(sys.argv) < 3
def osa(script): return subprocess.run(["osascript", "-e", script], capture_output=True, text=True, check=True).stdout.strip()
def pids(pattern):
    r = subprocess.run(["pgrep", "-f", pattern], capture_output=True, text=True).stdout.split()
    return set(map(int, r))
WEBKIT = "com.apple.WebKit|com.apple.Safari"
baseline = pids(WEBKIT)  # other apps' WebKit processes, excluded below
def measure(label):
    ps = (pids(WEBKIT) | pids("Safari.app/Contents/MacOS/Safari")) - baseline
    fp = subprocess.run(["footprint", *sum([["-p", str(p)] for p in ps], [])], capture_output=True, text=True).stdout
    m = re.search(r"Summary Footprint:\s+([\d.]+)\s+(KB|MB|GB)", fp)
    mb = float(m.group(1)) * {"KB": 1/1024, "MB": 1, "GB": 1024}[m.group(2)] if m else -1
    tabs = osa('tell application "Safari" to set n to 0\ntell application "Safari" to repeat with w in windows\nset n to n + (count tabs of w)\nend repeat\nreturn n')
    wc = sum(1 for p in ps if "WebContent" in subprocess.run(["ps", "-o", "command=", "-p", str(p)], capture_output=True, text=True).stdout)
    print(json.dumps({"label": label, "processes": len(ps), "webcontent": wc, "tabs": int(tabs), "footprint_MB": round(mb)}), flush=True)

subprocess.run(["open", "-a", "Safari"]); time.sleep(5)
osa('tell application "Safari" to close every window'); time.sleep(2)
osa('tell application "Safari" to make new document with properties {URL:"about:blank"}')
time.sleep(20 if SLOW else 5); measure("A: 1 empty tab (+ start window)")
osa(f'''tell application "Safari"
  set w to front window
  repeat {N} times
    set t to make new tab at end of tabs of w with properties {{URL:"https://en.wikipedia.org/wiki/Special:Random"}}
    set current tab of w to t
    delay 0.5
  end repeat
end tell''')
time.sleep(90 if SLOW else 10); measure(f"B: {N} tabs loaded (+90s)")
if SLOW: time.sleep(60); measure(f"B: {N} tabs loaded (+150s)")
osa('tell application "Safari" to quit'); time.sleep(5)
subprocess.run(["open", "-a", "Safari"]); time.sleep(5)
n = int(osa('tell application "Safari" to set n to 0\ntell application "Safari" to repeat with w in windows\nset n to n + (count tabs of w)\nend repeat\nreturn n'))
print(json.dumps({"tabs_right_after_launch": n}), flush=True)
if n < N:
    osa('tell application "System Events" to tell process "Safari" to click menu item "Reopen All Windows from Last Session" of menu "History" of menu bar 1')
for t in ([20, 60, 180] if SLOW else [10]):
    time.sleep(t if t == 20 or not SLOW else (40 if t == 60 else 120)); measure(f"C: restored after restart (+{t}s)")
