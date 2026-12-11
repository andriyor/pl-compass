import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
const SP = process.env.MEMTEST_DIR || `${process.env.TMPDIR || "/tmp"}/memtest`; // throwaway profile lives here
const PROFILE = `${SP}/ff-profile`, FF = "/Applications/Firefox.app/Contents/MacOS/firefox", PORT = 9447;
const N = +(process.argv[2] || 200), SLOW = process.argv[3] !== "fast";
const sleep = s => new Promise(r => setTimeout(r, s * 1000));

function launch() {
  const p = spawn(FF, ["-profile", PROFILE, "-no-remote", "--remote-debugging-port", String(PORT)], { stdio: "ignore" });
  return p;
}
async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const ws = new WebSocket(`ws://127.0.0.1:${PORT}/session`);
      await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
      let id = 0; const pending = new Map();
      ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
      const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
      const s = await send("session.new", { capabilities: {} });
      if (s.type === "error") throw new Error(s.message);
      return { send, ws };
    } catch { await sleep(1); }
  }
  throw new Error("no BiDi");
}
function measure(_root, label, loaded) {
  const root = +execFileSync("pgrep", ["-f", "MacOS/firefox -profile " + PROFILE]).toString().trim().split("\n")[0];
  const rows = execFileSync("ps", ["-A", "-o", "pid=,ppid="]).toString().trim().split("\n").map(l => l.trim().split(/\s+/).map(Number));
  const kids = {}; for (const [p, pp] of rows) (kids[pp] ||= []).push(p);
  const pids = [], st = [root]; while (st.length) { const p = st.pop(); pids.push(p); st.push(...(kids[p] || [])); }
  const fp = execFileSync("footprint", pids.flatMap(p => ["-p", String(p)])).toString();
  const m = fp.match(/Summary Footprint:\s+([\d.]+)\s+(KB|MB|GB)/);
  const mb = m ? +m[1] * { KB: 1 / 1024, MB: 1, GB: 1024 }[m[2]] : -1;
  console.log(JSON.stringify({ label, processes: pids.length, loaded_contexts: loaded, footprint_MB: Math.round(mb) }));
}
// mozlz4 = "mozLz40\0" + u32 size + raw lz4 block
function mozlz4(path) {
  const b = fs.readFileSync(path), out = Buffer.alloc(b.readUInt32LE(8)); let i = 12, o = 0;
  while (i < b.length) {
    const t = b[i++]; let lit = t >> 4;
    if (lit === 15) { let x; do { x = b[i++]; lit += x; } while (x === 255); }
    b.copy(out, o, i, i + lit); i += lit; o += lit; if (i >= b.length) break;
    const off = b.readUInt16LE(i); i += 2; let ml = t & 15;
    if (ml === 15) { let x; do { x = b[i++]; ml += x; } while (x === 255); }
    ml += 4; for (let k = 0; k < ml; k++, o++) out[o] = out[o - off];
  }
  return JSON.parse(out.toString());
}
const tabCount = f => mozlz4(f).windows.reduce((n, w) => n + w.tabs.length, 0);
const contexts = async c => (await c.send("browsingContext.getTree", {})).result.contexts.length;

fs.rmSync(PROFILE, { recursive: true, force: true }); fs.mkdirSync(PROFILE, { recursive: true });
fs.writeFileSync(`${PROFILE}/user.js`, [
  ["browser.startup.page", 3], ["app.update.auto", false], ["remote.prefs.recommended", false], ["browser.shell.checkDefaultBrowser", false],
  ["browser.aboutwelcome.enabled", false], ["datareporting.policy.dataSubmissionPolicyBypassNotification", true],
  ["browser.startup.homepage_override.mstone", "ignore"], ["trailhead.firstrun.didSeeAboutWelcome", true],
].map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join("\n"));

let p = launch(), c = await connect();
await sleep(SLOW ? 20 : 5); measure(p.pid, "A: 1 empty tab", await contexts(c));
for (let i = 0; i < N; i++) {
  const r = await c.send("browsingContext.create", { type: "tab", background: true });
  c.send("browsingContext.navigate", { context: r.result.context, url: "https://en.wikipedia.org/wiki/Special:Random", wait: "none" });
  await sleep(0.3);
}
await sleep(SLOW ? 90 : 10); measure(p.pid, `B: ${N} tabs loaded (+90s)`, await contexts(c));
if (SLOW) { await sleep(60); measure(p.pid, `B: ${N} tabs loaded (+150s)`, await contexts(c)); }
await sleep(16); c.ws.close(); p.kill("SIGTERM"); await new Promise(r => p.on("exit", r)); await sleep(2);
const rec = `${PROFILE}/sessionstore-backups/recovery.jsonlz4`;
console.log(JSON.stringify({ saved_tabs: tabCount(rec), session_KB: Math.round(fs.statSync(rec).size / 1024) }));
p = launch(); c = await connect();
for (const t of SLOW ? [20, 60, 180] : [10]) {
  await sleep(t === 20 || !SLOW ? t : t === 60 ? 40 : 120);
  measure(p.pid, `C: restored after restart (+${t}s)`, await contexts(c));
}
await sleep(16); // sessionstore writes recovery.jsonlz4 every 15s
console.log(JSON.stringify({ restored_tabs: tabCount(`${PROFILE}/sessionstore-backups/recovery.jsonlz4`) }));
c.send("browser.close"); await new Promise(r => p.on("exit", r));
