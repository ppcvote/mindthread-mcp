// The README's first command needs no key, and its install buttons carry the config we mean to ship.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cursorConfig, cursorLink, vscodeConfig, vscodeLink } from "../scripts/install-links.mjs";

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");

test("the first code block connects without a key", () => {
  const first = readme.match(/```bash\n([\s\S]*?)```/)[1];
  assert.match(first, /^claude mcp add --transport http mindthread https:\/\/mindthread\.tw\/api\/mcp\n/);
  assert.doesNotMatch(first, /Authorization|API_KEY|mt_(live|test)_/);
});

test("Cursor button", () => {
  assert.ok(readme.includes(`](${cursorLink})`), "run node scripts/install-links.mjs and paste the first link");
  const config = new URL(cursorLink).searchParams.get("config");
  assert.deepEqual(JSON.parse(Buffer.from(config, "base64").toString()), cursorConfig);
});

test("VS Code button", () => {
  assert.ok(readme.includes(`](${vscodeLink})`), "run node scripts/install-links.mjs and paste the second link");
  const target = new URL(vscodeLink).searchParams.get("url");
  assert.ok(target.startsWith("vscode:mcp/install?"));
  assert.deepEqual(JSON.parse(decodeURIComponent(target.slice("vscode:mcp/install?".length))), vscodeConfig);
  // VS Code refuses a prompted key ("${input:...}") for Copilot Global, the file Copilot sessions read
  assert.equal(vscodeConfig.inputs, undefined);
  assert.doesNotMatch(JSON.stringify(vscodeConfig), /\$\{input:/);
});

test("every JSON block in the README parses", () => {
  const blocks = [...readme.matchAll(/```json\n([\s\S]*?)```/g)];
  assert.ok(blocks.length >= 3);
  for (const b of blocks) JSON.parse(b[1]);
});
