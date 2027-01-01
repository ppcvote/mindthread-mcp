// `mindthread-mcp setup`: prints configs only, never the user's key, and every snippet parses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startCli } from "./cli.mjs";
import { once } from "node:events";
import { mkdtempSync, readdirSync, rmdirSync } from "node:fs";
import { join } from "node:path";
import { CLIENTS, findClient, pickClient, runSetup, setupText } from "../dist/setup.js";
import { KEY_PAGE, OFFICIAL_URL } from "../dist/bridge.js";

const SECRET = "mt_live_SECRETSECRETSECRET1234";
async function run(args, env) {
  const child = startCli(args, env);
  let stdout = "", stderr = "";
  child.stdout.on("data", chunk => stdout += chunk);
  child.stderr.on("data", chunk => stderr += chunk);
  child.stdin.end();
  const [status] = await once(child, "close");
  return { stdout, stderr, status };
}
/** The JSON blocks inside a printed text */
const jsonBlocks = (text) => [...text.matchAll(/^\{\n[\s\S]*?^\}/gm)].map((m) => JSON.parse(m[0]));

test("every client prints a snippet that starts this package or points at the hosted server", () => {
  for (const c of CLIENTS) for (const platform of ["win32", "linux"]) {
    const text = setupText(c, platform);
    assert.ok(c.signIn || c.key, `${c.id} has a way to connect`);
    assert.match(text, /^[\x0a\x20-\x7e]+$/, `${c.id} prints ASCII only, so a pipe in a Windows console cannot garble it`);
    if (c.signIn) assert.ok(text.includes(OFFICIAL_URL), `${c.id} shows the address`);
    if (c.key) {
      assert.ok((text.includes("mindthread-mcp") || c.id === "antigravity") && text.includes("mt_live_your_key") && text.includes(KEY_PAGE), `${c.id} shows package, placeholder and key page`);
      assert.match(text, /drafts are placeholder text/, "test keys are explained");
    }
    for (const [i, j] of jsonBlocks(text).entries()) {
      const s = j.mcpServers.mindthread;
      assert.equal(s.command, "npx");
      assert.deepEqual(s.args, ["-y", "mindthread-mcp"]);
      if (c.preview && i === 0) assert.equal(s.env, undefined);
      else assert.equal(s.env.MINDTHREAD_API_KEY, "mt_live_your_key");
    }
  }
  for (const id of ["claude-desktop", "cursor", "vscode", "gemini", "cline"]) assert.equal(jsonBlocks(setupText(findClient(id), "linux")).length, 2, `${id} has preview and account configurations`);
});

test("Claude Code: the two dashes are quoted on Windows, where PowerShell would drop them", () => {
  assert.match(setupText(findClient("claude-code"), "win32"), / mindthread "--" npx -y mindthread-mcp/);
  assert.match(setupText(findClient("claude-code"), "linux"), / mindthread -- npx -y mindthread-mcp/);
});

test("Codex: the config allows a slow first start, because Codex gives up after 10 seconds by default", () => {
  assert.match(setupText(findClient("codex")), /^startup_timeout_sec = 60\ntool_timeout_sec = 300$/m);
});

test("setup never prints the key in the environment and writes no file", async () => {
  const previous = process.cwd();
  const dir = mkdtempSync(join(previous, "dist", "mt-setup-"));
  try {
    process.chdir(dir);
    for (const args of [["setup"], ["setup", "all"], ["setup", "codex"], ["setup", "nope"]]) {
      const r = await run(args, { MINDTHREAD_API_KEY: SECRET });
      assert.ok(!(r.stdout + r.stderr).includes("SECRET"), args.join(" "));
    }
    assert.deepEqual(readdirSync(dir), []);
  } finally {
    process.chdir(previous);
    rmdirSync(dir);
  }
});

test("without a terminal: setup lists the clients and exits instead of waiting; an unknown client exits 2", async () => {
  const list = await run(["setup"]);
  assert.equal(list.status, 0);
  for (const c of CLIENTS) assert.ok(list.stdout.includes(c.id));
  assert.match(list.stdout, /setup cursor/);
  const bad = await run(["setup", "nope"]);
  assert.equal(bad.status, 2);
  assert.equal(bad.stdout, "");
  assert.match(bad.stderr, /Unknown client "nope"/);
});

test("setup works whatever MINDTHREAD_MCP_URL says", async () => {
  const r = await run(["setup", "cursor"], { MINDTHREAD_MCP_URL: "not a url" });
  assert.equal(r.status, 0);
  assert.equal(jsonBlocks(r.stdout).length, 2);
});

test("the menu takes a number, a name or an alias; anything else changes nothing", async () => {
  assert.equal(pickClient("1").id, "claude-code");
  assert.equal(pickClient(String(CLIENTS.length)).id, "other");
  assert.equal(pickClient(" Cursor ").id, "cursor");
  assert.equal(pickClient("copilot").id, "vscode");
  for (const x of ["0", "99", "", "x"]) assert.equal(pickClient(x), undefined);
  const say = async (answer) => { let out = "", err = ""; const code = await runSetup([], { out: (t) => (out += t), err: (t) => (err += t), ask: async () => answer }); return { code, out, err }; };
  assert.match((await say("6")).out, /config\.toml/);
  const none = await say("");
  assert.equal(none.code, 2);
  assert.match(none.err, /Nothing was changed/);
});
