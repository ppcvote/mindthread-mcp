import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createBridge } from "../dist/bridge.js";

const intents = [
  ["幫我接上 MindThread。", { get_me: /connection and permissions.*sign-in or API key/, list_accounts: /linked Threads/ }],
  ["我現在連了哪幾個 Threads 帳號？", { list_accounts: /linked Threads accounts.*account_id/ }],
  ["看一下這個帳號的品牌語氣。", { get_account_settings: /Read.*brand voice/, get_brand_doc: /saved brand guide/ }],
  ["先寫三篇下週的文案，不要發。", { generate_posts: /1 to 5 drafts.*without scheduling or publishing/ }],
  ["把這段文字排在下週一 8:30 發。", { schedule_text: /existing text.*publish_at.*offset/ }],
  ["這篇幫我存起來，先不要發。", { add_library: /privately with status=draft.*default status=queued publishes automatically/ }],
  ["幫我排下週的 Threads。", { list_accounts: /confirm the target/, list_schedules: /before planning/, get_account_settings: /posting times/, generate_posts: /drafts/, schedule_text: /publish_at/ }],
  ["把這三篇丟到平常的發文時段就好。", { add_library: /queued.*regular slots/, bulk_queue_library: /existing drafts.*automatic publication/ }],
  ["目前排了哪些文？", { list_schedules: /scheduled posts and times.*held_reason/ }],
  ["週三那篇改到週五同一時間。", { list_schedules: /rescheduling/, cancel_schedule: /reschedule.*confirm cancellation before schedule_text or publish/, schedule_text: /publish_at/ }],
  ["Post this exact text now.", { publish: /publicly now with publish_now=true/ }],
  ["Schedule this photo carousel for Friday.", { publish: /schedule media.*photo carousel.*publish_at/ }],
  ["Which of my posts performed best?", { get_top_posts: /your own linked account.*posts.*engagement or views/ }],
  // No matching tool. Both likely false positives must explicitly rule this out.
  ["Find the trending posts from my competitors.", { get_top_posts: /Competitor trends are unavailable/, set_cloud_patrol: /cannot rank competitors/ }],
  ["Compare this week with the previous week.", { analytics_insights: /compare weeks only when both periods are available/ }],
  ["Show me the outreach replies waiting for review.", { list_pending_replies: /outreach replies waiting.*without sending/ }],
  ["Approve that comment.", { approve_pending_reply: /Send a public outreach reply.*permission to send.*own posts/ }],
  ["Is my scheduling request still waiting for approval?", { get_approval: /pending request.*original approval_id.*execution result/ }],
  ["Save my revised brand guide.", { get_brand_doc: /version/, save_brand_doc: /revised brand guide.*version.*get_brand_doc/ }],
  ["Turn on cloud patrol through ChatGPT.", { get_cloud_patrol: /status.*OAuth cannot enable.*website/, set_cloud_patrol: /OAuth cannot enable/ }],
];

async function call(method, name, result, apiKey) {
  let answer;
  const bridge = createBridge({
    url: "https://mock.invalid", version: "test", apiKey,
    fetchImpl: async () => Response.json({ jsonrpc: "2.0", id: 1, result }),
    write: line => { answer = JSON.parse(line).result; },
  });
  await bridge.handleLine(JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { name } }));
  return answer;
}

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const rows = [...readme.matchAll(/^\| `(\w+)` \|[^|]+\| (?:read|write) \| (.+) \|$/gm)];
const tools = rows.map(([, name]) => ({ name, description: "Hosted details.", inputSchema: { type: "object" } }));
tools.push({ name: "future_tool", description: "New tool." });
const catalog = await call("tools/list", undefined, { tools });
const descriptions = new Map(catalog.tools.map(t => [t.name, t.description.split("\n\n")[0]]));

test("catalog preserves hosted details, schemas and unknown tools and matches README", () => {
  assert.equal(intents.length, 20);
  assert.deepEqual(catalog.tools, tools.map((t, i) => rows[i] ? { ...t, description: rows[i][2] + "\n\n" + t.description } : t));
  for (const [, name, intro] of rows) assert.ok(intro.split(/\. /).length <= 2, name);
});
for (const [prompt, expected] of intents) {
  test(prompt, () => {
    for (const [name, pattern] of Object.entries(expected)) assert.match(descriptions.get(name), pattern, name);
  });
}

for (const [name, body, pattern] of [
  ["generate_posts", { data: { status: "draft" } }, /Draft only/],
  ["generate_posts", { data: { posts: [] } }, /Drafting only/],
  ["schedule_text", { error: { code: "approval_required" } }, /Waiting.*never confirm or resubmit/],
  ["get_approval", { status: "pending" }, /Waiting for human approval/],
  ["get_approval", { status: "approved" }, /Execution is unconfirmed/],
  ["get_approval", { status: "executed", result: { data: { status: "scheduled" } } }, /Scheduled for later/],
  ["get_approval", { status: "failed" }, /did not complete/],
  ["get_approval", { status: "executed", result: { ok: false, data: { status: "published" } } }, /Execution failed/],
  ["publish", { status: "published" }, /Published on Threads/],
  ["add_library", { status: "queued" }, /Queued for automatic/],
  ["publish", { status: "published", persisted: false }, /does not confirm/],
]) {
  test(name + " " + JSON.stringify(body), async () => {
    const content = [{ type: "text", text: JSON.stringify(body) }];
    for (const structuredContent of [undefined, body]) {
      const result = await call("tools/call", name, { content, structuredContent, isError: !!body.error });
      assert.deepEqual(result.structuredContent, structuredContent);
      assert.deepEqual(result.content[0], content[0]);
      assert.match(result.content[1].text, pattern);
    }
  });
}

test("never infer publication from a test key, conflicting text or an error", async () => {
  const content = [{ type: "text", text: '{"status":"published"}' }];
  const simulated = await call("tools/call", "publish", { content }, "mt_test_mock");
  assert.match(simulated.content[1].text, /does not confirm/);
  const failed = await call("tools/call", "publish", { content, isError: true });
  assert.deepEqual(failed.content[0], content[0]);
  assert.match(failed.content[1].text, /Check the returned error.*https:\/\/mindthread\.tw/);
  assert.doesNotMatch(failed.content[1].text, /Published on Threads/);
  const unknown = await call("tools/call", "publish", { content, structuredContent: { status: "unknown" } });
  assert.deepEqual(unknown.content, content);
});
