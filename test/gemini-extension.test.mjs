// gemini-extension.json is what `gemini extensions install https://github.com/ppcvote/mindthread-mcp` reads.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const text = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const raw = text("../gemini-extension.json");
const ext = JSON.parse(raw);
const pkg = JSON.parse(text("../package.json"));

test("the manifest matches the package and the hosted address", () => {
  assert.equal(ext.name, "mindthread");
  assert.equal(ext.version, pkg.version);
  assert.equal(ext.mcpServers.mindthread.httpUrl, "https://mindthread.tw/api/mcp");
});

test("the key is asked for, stored as a secret, and never shipped", () => {
  const key = ext.settings.find((s) => s.envVar === "MINDTHREAD_API_KEY");
  assert.equal(key.sensitive, true);
  assert.equal(ext.mcpServers.mindthread.headers.Authorization, "Bearer ${MINDTHREAD_API_KEY}");
  assert.doesNotMatch(raw, /mt_(live|test|oat)_[A-Za-z0-9]/);
});

test("the model instructions name only tools that exist", () => {
  const guide = text("../" + ext.contextFileName);
  const readme = text("../README.md");
  const tools = new Set([...readme.split("## Tools")[1].split("\n## ")[0].matchAll(/^\| `([a-z_]+)`/gm)].map((m) => m[1]));
  assert.ok(tools.size >= 40, `read ${tools.size} tools from the README table`);
  const notTools = new Set(["mindthread", "account_id", "publish_at", "publish_now", "queued", "draft", "executed", "approval_required", "insufficient_scope", "rate_limit_exceeded"]);
  const named = [...guide.matchAll(/`([a-z]+(?:_[a-z]+)*)`/g)].map((m) => m[1]).filter((n) => !notTools.has(n));
  assert.ok(named.length > 20);
  for (const n of named) assert.ok(tools.has(n), `${n} is not in the README tools table`);
});
