#!/usr/bin/env node
/**
 * mindthread-mcp: run MindThread's hosted MCP server (https://mindthread.tw/api/mcp)
 * as a local stdio server, for MCP clients that start servers with a command.
 *
 * Env:
 *   MINDTHREAD_API_KEY  mt_live_… or mt_test_… key (https://mindthread.tw/login?next=/settings/developers)
 *   MINDTHREAD_MCP_URL  override the endpoint (default https://mindthread.tw/api/mcp)
 */
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import { createBridge, isPrintableKey, KEY_FORMAT_HINT, KEY_PAGE, OFFICIAL_URL, DOCS } from "./bridge.js";
import { runSetup } from "./setup.js";

const { version } = createRequire(import.meta.url)("../package.json") as { version: string };

const HELP = `mindthread-mcp ${version}
Threads scheduler for AI agents: MindThread's MCP server over stdio.

Usage:
  npx -y mindthread-mcp setup            pick your client, get a config to paste (prints only, changes no file)
  npx -y mindthread-mcp setup cursor     same, for one client (setup all prints every client)

In an MCP client config:
  command: npx   args: ["-y", "mindthread-mcp"]
  Ask for list_formulas or get_playbook without a key. For account access, set the key and call get_me.

Env:
  MINDTHREAD_API_KEY   API key from ${KEY_PAGE}
  MINDTHREAD_MCP_URL   endpoint override (default ${OFFICIAL_URL})

Clients that speak Streamable HTTP can skip this package and connect to
${OFFICIAL_URL} directly. Docs: https://github.com/ppcvote/mindthread-mcp`;

const arg = process.argv[2];
if (arg === "--help" || arg === "-h") { process.stdout.write(HELP + "\n"); process.exit(0); }
if (arg === "--version" || arg === "-v") { process.stdout.write(version + "\n"); process.exit(0); }

if (arg === "setup") {
  // Ask only when a person is at the terminal; an agent or a script gets the list and an example instead
  const ask = process.stdin.isTTY && process.stdout.isTTY
    ? (question: string) => new Promise<string>((resolve) => {
      const q = createInterface({ input: process.stdin, output: process.stdout });
      let answer = "";
      q.on("close", () => resolve(answer));
      q.question(question, (a) => { answer = a; q.close(); });
    })
    : undefined;
  const code = await runSetup(process.argv.slice(3), { out: (t) => process.stdout.write(t + "\n"), err: (t) => process.stderr.write(t + "\n"), ask });
  // Flush before exiting. Not writeSync: it garbles non-ASCII characters in Windows consoles
  await new Promise<void>((r) => process.stdout.write("", () => r()));
  await new Promise<void>((r) => process.stderr.write("", () => r()));
  process.exit(code);
}

const log = (m: string) => process.stderr.write(`[mindthread-mcp] ${m}\n`);
if (arg) {
  log("Unknown command. Run npx -y mindthread-mcp setup all or see " + DOCS);
  process.exit(2);
}
const url = (process.env.MINDTHREAD_MCP_URL || OFFICIAL_URL).trim();
let host = "";
let local = false;
let shownUrl = "";
try {
  const u = new URL(url);
  // fetch refuses an address with a user name or password, so it could never connect; it is refused here, before anything is logged or sent
  if (u.username || u.password) throw new Error("must not contain a user name or password");
  // What the log may show: scheme, host and path (no credentials, query or fragment)
  shownUrl = `${u.protocol}//${u.host}${u.pathname}`;
  host = u.hostname;
  local = ["localhost", "127.0.0.1", "[::1]"].includes(host);
  if (u.protocol !== "https:" && !(local && u.protocol === "http:")) throw new Error("must be https");
} catch {
  // Print only what is safe: a URL may carry a user name and password
  const shown = (() => { try { return new URL(url).host; } catch { return "(not a URL)"; } })();
  log(`MINDTHREAD_MCP_URL is not a valid https URL without a user name or password (host: ${shown}). Remove MINDTHREAD_MCP_URL to use ${OFFICIAL_URL} and restart.`);
  process.exit(2);
}

const apiKey = (process.env.MINDTHREAD_API_KEY || "").trim() || undefined;
// MINDTHREAD_MCP_URL decides where the key goes: say so when that is not MindThread or this machine
const ours = host === "mindthread.tw" || host.endsWith(".mindthread.tw");
if (apiKey && !ours && !local) log(`MINDTHREAD_API_KEY will be sent to ${host} (set by MINDTHREAD_MCP_URL), not to mindthread.tw. Remove the override to use ${OFFICIAL_URL}.`);
const keyType = apiKey ? /^mt_(live|test|oat)_/.exec(apiKey)?.[0] : undefined;
if (apiKey && !keyType) log("MINDTHREAD_API_KEY does not look like a MindThread key (expected mt_live_… or mt_test_…). Check the key at " + KEY_PAGE);
if (apiKey && !isPrintableKey(apiKey)) log(KEY_FORMAT_HINT);
// Never print any character of the key: only which known prefix it has and its length
const keyLabel = apiKey ? `key: ${keyType ? `${keyType} type` : "unknown type"}, ${apiKey.length} characters` : "";
log(`${version} → ${shownUrl} (${apiKey ? keyLabel : "no MINDTHREAD_API_KEY: try list_formulas or get_playbook. Set a key for get_me at " + KEY_PAGE})`);

if (process.stdin.isTTY) log("Waiting for an MCP client on stdin. To connect a client, press Ctrl+C and run: npx -y mindthread-mcp setup");

const bridge = createBridge({ url, apiKey, version, write: (line) => process.stdout.write(line + "\n"), log });
const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => { void bridge.handleLine(line); });
// stdin closed: answer what is still in flight, then let the process end on its own (no process.exit, so stdout is flushed)
rl.on("close", () => { void bridge.idle(); });
