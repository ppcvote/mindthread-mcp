// The README's first command needs no key, and its install buttons carry the config we mean to ship.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findClient } from "../dist/setup.js";
import { cursorConfig, cursorLink, vscodeConfig, vscodeLink } from "../scripts/install-links.mjs";

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");

test("the first code block connects without a key", () => {
  const first = readme.match(/```bash\n([\s\S]*?)```/)[1];
  assert.match(first, /^claude mcp add --transport http mindthread https:\/\/mindthread\.tw\/api\/mcp\n/);
  assert.doesNotMatch(first, /Authorization|API_KEY|mt_(live|test)_/);
});

test("README and setup use the same keyless client configs and package version", () => {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));
  assert.ok(readme.includes(`mindthread-mcp ${version}`));
  for (const [id, heading] of Object.entries({
    "claude-desktop": "Claude web and desktop", cursor: "Cursor", vscode: "VS Code", gemini: "Gemini CLI", cline: "Cline",
  })) {
    const section = readme.split("### " + heading + "\n")[1].split("\n### ")[0];
    const config = findClient(id).preview.split("\n\n")[1];
    assert.ok(section.includes(config), id);
    assert.doesNotMatch(config, /API_KEY|Authorization/);
  }
  assert.doesNotMatch(JSON.stringify([cursorConfig, vscodeConfig]), /API_KEY|Authorization/);
  assert.match(readme.split("## Connect your app")[0], /list_formulas.*[\s\S]*setup all/);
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
  // VS Code does not pass servers with a prompted key ("${input:...}") on to Copilot sessions
  assert.equal(vscodeConfig.inputs, undefined);
  assert.doesNotMatch(JSON.stringify(vscodeConfig), /\$\{input:/);
});

test("every JSON block in the README parses", () => {
  const blocks = [...readme.matchAll(/```json\n([\s\S]*?)```/g)];
  assert.ok(blocks.length >= 3);
  for (const b of blocks) JSON.parse(b[1]);
});

test("examples: versions match their README, tools exist, only the harmless ones run without asking", () => {
  const read = (f) => readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8");
  const guide = read("README.md");
  for (const f of ["openai_agents.py", "langchain_agent.py", "vercel-ai-sdk.mjs"]) {
    const code = read(f);
    const pins = f.endsWith(".py")
      ? [...code.match(/^# dependencies = \[(.*)\]$/m)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
      : code.match(/npm install (.+)/)[1].trim().split(" ");
    assert.ok(pins.length > 0);
    for (const pin of pins) {
      assert.match(pin, /(==|.@)\d+\.\d+\.\d+$/, `${f}: ${pin} is an exact version`);
      assert.ok(guide.includes(pin), `${f}: examples/README.md installs ${pin}`);
    }
    const list = (name) => JSON.parse(code.match(new RegExp(`${name} = (\\[.*?\\])`))[1]);
    assert.deepEqual(list("FREE"), ["list_accounts", "generate_posts"]);
    for (const tool of [...list("FREE"), ...list("GATED")]) assert.ok(readme.includes(`| \`${tool}\` |`), `${f}: ${tool} is in the tools table`);
  }
});
