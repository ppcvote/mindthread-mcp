// Contract tests for the stdio bridge against a local mock of https://mindthread.tw/api/mcp.
// Runs the built dist/index.js as a child process, exactly as an MCP client would.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { startCli } from "./cli.mjs";
const FAKE_KEY = "mt_test_FAKEKEY0000000000000000abcd";

/** Mock MCP endpoint: records every request, answers like the hosted server */
async function mockServer(handler) {
  const calls = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const json = body ? JSON.parse(body) : null;
      calls.push({ method: req.method, url: req.url, headers: req.headers, body: json });
      const out = handler(json, req) ?? defaultAnswer(json, req);
      if (out.status === 202) { res.writeHead(202).end(); return; }
      res.writeHead(out.status ?? 200, { "Content-Type": out.type ?? "application/json", ...(out.headers ?? {}) });
      res.end(typeof out.body === "string" ? out.body : JSON.stringify(out.body));
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${server.address().port}/api/mcp`, calls, close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }) };
}

function defaultAnswer(msg, req) {
  const one = (m) => {
    if (m.id === undefined) return null;
    if (m.method === "initialize") return { jsonrpc: "2.0", id: m.id, result: { protocolVersion: "2025-06-18", capabilities: { tools: { listChanged: false } }, serverInfo: { name: "mindthread", version: "1.16.1" } } };
    if (m.method === "tools/list") return { jsonrpc: "2.0", id: m.id, result: {
      tools: ["get_me", "list_formulas", "get_playbook", "new_remote_tool"].map(name => ({ name, inputSchema: { type: "object" } })),
    } };
    if (m.method === "tools/call") {
      if (m.params.name === "list_formulas" || m.params.name === "get_playbook") {
        const data = m.params.name === "list_formulas" ? { formulas: [{ id: "demo", description: "A question" }] } : { guide: "Sample" };
        const payload = { ok: true, data };
        return { jsonrpc: "2.0", id: m.id, result: { content: [{ type: "text", text: JSON.stringify(payload) }], structuredContent: payload } };
      }
      if (!req.headers.authorization) return { jsonrpc: "2.0", id: m.id, error: { code: -32001, message: "Unauthorized. Connect your MindThread account with OAuth…", data: { error: "unauthorized" } } };
      return { jsonrpc: "2.0", id: m.id, result: { content: [{ type: "text", text: "{\"ok\":true}" }] } };
    }
    return { jsonrpc: "2.0", id: m.id, result: {} };
  };
  if (Array.isArray(msg)) return { body: msg.map(one).filter(Boolean) };
  if (msg && msg.id === undefined) return { status: 202 };
  const a = one(msg);
  const unauth = a && a.error && a.error.code === -32001;
  return { status: unauth ? 401 : 200, body: a };
}

/** Start the bridge, send lines, collect stdout lines until `expect` responses arrived and stdin is closed */
function runBridge(env, lines, { closeStdin = true } = {}) {
  return new Promise((resolve, reject) => {
    const child = startCli([], env);
    let out = "", err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stdout: out, stderr: err, messages: out.split("\n").filter(Boolean).map((l) => JSON.parse(l)) }));
    for (const l of lines) child.stdin.write((typeof l === "string" ? l : JSON.stringify(l)) + "\n");
    if (closeStdin) child.stdin.end();
  });
}

const INIT = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } } };

test("forwards initialize, tools/list and tools/call with the key; notifications produce no output", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url, MINDTHREAD_API_KEY: FAKE_KEY }, [
      INIT,
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { jsonrpc: "2.0", id: 2, method: "tools/list" },
      { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_me", arguments: {} } },
    ]);
    assert.equal(r.code, 0);
    const byId = Object.fromEntries(r.messages.map((x) => [x.id, x]));
    assert.deepEqual(Object.keys(byId).sort(), ["1", "2", "3"]);
    assert.equal(byId[1].result.serverInfo.name, "mindthread");
    assert.equal(byId[2].result.tools[0].name, "get_me");
    assert.ok(byId[3].result);
    assert.equal(m.calls.length, 4);
    for (const c of m.calls) {
      assert.equal(c.method, "POST");
      assert.equal(c.headers.authorization, `Bearer ${FAKE_KEY}`);
      assert.match(c.headers["user-agent"], /^mindthread-mcp\/\d+\.\d+\.\d+/);
      assert.match(c.headers.accept, /application\/json/);
    }
    // initialize goes out without a protocol header; everything after it carries the negotiated version
    assert.equal(m.calls[0].body.method, "initialize");
    assert.equal(m.calls[0].headers["mcp-protocol-version"], undefined);
    for (const c of m.calls.slice(1)) assert.equal(c.headers["mcp-protocol-version"], "2025-06-18");
    assert.ok(!r.stdout.includes(FAKE_KEY) && !r.stderr.includes(FAKE_KEY), "the full key must never be printed");
    assert.match(r.stderr, /key: mt_test_ type, 35 characters/);
    assert.ok(!r.stderr.includes("abcd") && !r.stderr.includes("FAKE"), "no character after the prefix is printed");
  } finally { await m.close(); }
});

test("keyless startup names both demo tools on stderr and initializes over stdio", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [INIT, { jsonrpc: "2.0", method: "notifications/initialized" }]);
    assert.equal(r.code, 0);
    assert.match(r.stderr, /list_formulas.*get_playbook.*https:\/\/mindthread\.tw/);
    assert.equal(r.messages.length, 1);
    assert.equal(r.messages[0].result.serverInfo.name, "mindthread");
    assert.equal(m.calls[1].headers["mcp-protocol-version"], "2025-06-18");
    assert.ok(m.calls.every(c => !c.headers.authorization));
  } finally { await m.close(); }
});

test("keyless tools/list follows the server, including unfamiliar tools", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await stepBridge({ MINDTHREAD_MCP_URL: m.url }, [INIT, { jsonrpc: "2.0", id: 2, method: "tools/list" }]);
    assert.deepEqual(r.messages[1].result.tools.map(t => t.name), ["get_me", "list_formulas", "get_playbook", "new_remote_tool"]);
    assert.ok(m.calls.every(c => !c.headers.authorization));
  } finally { await m.close(); }
});

test("keyless calls preserve the hosted formula and playbook payloads", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await stepBridge({ MINDTHREAD_MCP_URL: m.url }, [INIT, tcall(2, "list_formulas"), tcall(3, "get_playbook")]);
    assert.deepEqual(r.messages[1].result.structuredContent.data.formulas, [{ id: "demo", description: "A question" }]);
    assert.equal(r.messages[2].result.structuredContent.data.guide, "Sample");
    for (const { result } of r.messages.slice(1)) {
      assert.ok(!result.isError);
      assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
    }
    assert.ok(m.calls.every(c => !c.headers.authorization));
  } finally { await m.close(); }
});

test("a gateway 401 with no RPC body still explains key setup", async () => {
  const m = await mockServer(() => ({ status: 401, type: "text/html", body: "private gateway error" }));
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [tcall(1, "get_me")]);
    assert.equal(r.messages[0].error.code, -32001);
    assert.match(r.messages[0].error.message, /MINDTHREAD_API_KEY.*restart.*get_me.*https:\/\/mindthread\.tw/);
    assert.doesNotMatch(r.stdout, /private gateway error/);
  } finally { await m.close(); }
});

test("without a key: tools/list works, tools/call gets an actionable 401 message", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [INIT, { jsonrpc: "2.0", id: 2, method: "tools/list" }, { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_me", arguments: {} } }]);
    const byId = Object.fromEntries(r.messages.map((x) => [x.id, x]));
    assert.ok(byId[2].result.tools.length >= 1);
    assert.equal(byId[3].error.code, -32001);
    assert.match(byId[3].error.message, /MINDTHREAD_API_KEY is not set.*list_formulas.*env.*restart.*get_me/);
    assert.ok(byId[3].error.message.endsWith("https://mindthread.tw/login?next=/settings/developers"), "links straight to the key page");
    assert.match(byId[3].error.message, /Claude, ChatGPT and Codex can sign in instead, without a key/);
    assert.equal(byId[3].error.data.error, "unauthorized", "server data is kept");
    assert.equal(m.calls[0].headers.authorization, undefined);
  } finally { await m.close(); }
});

test("a rejected key says so instead of asking for OAuth", async () => {
  const m = await mockServer((msg) => (msg.method === "tools/call" ? { status: 401, body: { jsonrpc: "2.0", id: msg.id, error: { code: -32001, message: "Unauthorized", data: { error: "key_disabled" } } } } : null));
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url, MINDTHREAD_API_KEY: FAKE_KEY }, [INIT, { jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "get_me", arguments: {} } }]);
    const e = r.messages.find((x) => x.id === 9).error;
    assert.match(e.message, /rejected the key/);
    assert.ok(e.message.endsWith("https://mindthread.tw/login?next=/settings/developers"), "links straight to the key page");
    assert.equal(e.data.error, "key_disabled");
  } finally { await m.close(); }
});

test("batches go up as one POST and come back as one array", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url, MINDTHREAD_API_KEY: FAKE_KEY }, [[{ jsonrpc: "2.0", id: 5, method: "ping" }, { jsonrpc: "2.0", id: 6, method: "ping" }]]);
    assert.equal(m.calls.length, 1);
    assert.ok(Array.isArray(r.messages[0]));
    assert.deepEqual(r.messages[0].map((x) => x.id), [5, 6]);
  } finally { await m.close(); }
});

test("SSE answers are unwrapped into plain JSON lines", async () => {
  const m = await mockServer((msg) => (msg.method === "tools/list" ? { type: "text/event-stream", body: `event: message\ndata: ${JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { tools: [] } })}\n\n` } : null));
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [{ jsonrpc: "2.0", id: 7, method: "tools/list" }]);
    assert.deepEqual(r.messages, [{ jsonrpc: "2.0", id: 7, result: { tools: [] } }]);
  } finally { await m.close(); }
});

test("network failure and non-JSON answers become JSON-RPC errors for the waiting request", async () => {
  const dead = await runBridge({ MINDTHREAD_MCP_URL: "http://127.0.0.1:9/private-path/api/mcp" }, [{ jsonrpc: "2.0", id: 11, method: "tools/list" }, { jsonrpc: "2.0", method: "notifications/initialized" }]);
  assert.equal(dead.messages.length, 1, "a notification never gets an answer, even an error");
  assert.equal(dead.messages[0].id, 11);
  assert.equal(dead.messages[0].error.code, -32603);
  assert.match(dead.messages[0].error.message, /^Cannot reach MindThread at 127\.0\.0\.1: /);
  assert.ok(!dead.stdout.includes("private-path") && !dead.stdout.includes(":9/"), "the client gets the host name only, not the endpoint URL");

  const m = await mockServer(() => ({ status: 502, type: "text/html", body: "<html>Bad gateway at proxy-internal-7</html>" }));
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [{ jsonrpc: "2.0", id: 12, method: "tools/list" }]);
    assert.equal(r.messages[0].error.code, -32603);
    assert.deepEqual(r.messages[0].error.data, { status: 502 }, "only the status, not the body");
    assert.ok(!r.stdout.includes("proxy-internal-7") && !r.stderr.includes("proxy-internal-7"), "the body of a non-JSON answer is not passed on");
  } finally { await m.close(); }
});

test("every request gets an answer with its id when the server sends JSON that is not JSON-RPC, or SSE without a message", async () => {
  const m = await mockServer((msg) => (msg.id === 21
    ? { status: 500, body: { error: "boom" } }
    : msg.id === 22 ? { type: "text/event-stream", body: ": keep-alive\n\n" }
    : { body: [{ hello: "not json-rpc" }, { jsonrpc: "2.0", id: msg[0].id, result: {} }] }));
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [
      { jsonrpc: "2.0", id: 21, method: "tools/list" },
      { jsonrpc: "2.0", id: 22, method: "tools/list" },
      [{ jsonrpc: "2.0", id: 23, method: "ping" }, { jsonrpc: "2.0", id: 24, method: "ping" }],
    ]);
    assert.ok(!r.stdout.includes("boom") && !r.stdout.includes("not json-rpc"), "objects that are not JSON-RPC never reach stdout");
    const single = Object.fromEntries(r.messages.filter((x) => !Array.isArray(x)).map((x) => [x.id, x]));
    for (const [id, status] of [[21, 500], [22, 200]]) {
      assert.equal(single[id].error.code, -32603);
      assert.match(single[id].error.message, new RegExp(`HTTP ${status} without a JSON-RPC answer for this request`));
    }
    const batch = r.messages.find(Array.isArray);
    assert.deepEqual(batch.map((x) => x.id).sort(), [23, 24]);
    assert.deepEqual(batch.find((x) => x.id === 23).result, {});
    assert.equal(batch.find((x) => x.id === 24).error.code, -32603, "the batch member the server skipped gets an error inside the same array");
  } finally { await m.close(); }
});

test("an answer cut off mid-body is reported as cut off, not as an empty body", async () => {
  const server = createServer((req, res) => {
    req.resume();
    req.on("end", () => { res.writeHead(200, { "Content-Type": "application/json", "Content-Length": "500" }); res.write('{"jsonrpc":"2.0","id":31,'); setTimeout(() => res.destroy(), 20); });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: `http://127.0.0.1:${server.address().port}/api/mcp` }, [{ jsonrpc: "2.0", id: 31, method: "tools/list" }]);
    assert.equal(r.messages[0].id, 31);
    assert.match(r.messages[0].error.message, /answer was cut off: the connection closed before the end/);
  } finally { await new Promise((r) => server.close(r)); }
});

test("empty batch, null and other non-objects get -32600 Invalid Request and are not sent", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, ["[]", "null", "{}", "[1, null]", "7"]);
    assert.equal(m.calls.length, 0);
    assert.equal(r.messages.length, 5);
    const [empty, nul, obj, arr, num] = r.messages;
    for (const e of [empty, nul, obj, num]) {
      assert.ok(!Array.isArray(e), "an empty batch or a single invalid value gets one error object, not an array");
      assert.equal(e.id, null);
      assert.equal(e.error.code, -32600);
    }
    assert.match(empty.error.message, /empty batch/);
    assert.ok(Array.isArray(arr) && arr.length === 2, "a batch of invalid members gets one error per member");
    for (const e of arr) assert.deepEqual([e.id, e.error.code], [null, -32600]);
  } finally { await m.close(); }
});

test("a key with spaces or non-ASCII characters gets a key-format error instead of 'cannot reach'", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url, MINDTHREAD_API_KEY: "mt_live_你的金鑰" }, [INIT]);
    assert.equal(m.calls.length, 0);
    assert.equal(r.messages[0].id, 1);
    assert.match(r.messages[0].error.message, /MINDTHREAD_API_KEY contains spaces or characters that are not plain ASCII/);
    assert.ok(!r.stderr.includes("你的金鑰"), "the key itself is not printed");
  } finally { await m.close(); }
});

test("bad input lines get a parse error; responses from the client are not forwarded", async () => {
  const m = await mockServer(() => null);
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, ["{not json", { jsonrpc: "2.0", id: 1, result: {} }]);
    assert.equal(r.messages.length, 1);
    assert.equal(r.messages[0].error.code, -32700);
    assert.equal(m.calls.length, 0);
  } finally { await m.close(); }
});

test("refuses a non-https endpoint and prints help/version", async () => {
  const bad = await runBridge({ MINDTHREAD_MCP_URL: "http://example.com/api/mcp" }, []);
  assert.equal(bad.code, 2);
  assert.match(bad.stderr, /not a valid https URL/);
  const v = startCli(["--version"]);
  let out = "";
  v.stdout.on("data", (d) => (out += d));
  await new Promise((r) => v.on("close", r));
  assert.match(out.trim(), /^\d+\.\d+\.\d+$/);
});

// ── 0.2.1: after a daily 429 the bridge stops sending tool calls until reset_at (every call before then fails too) ──
import { dailyLimitHold, taipeiTime } from "../dist/bridge.js";

/** Start the bridge and send lines one at a time, each after the previous answer arrived */
async function stepBridge(env, lines) {
  const child = startCli([], env);
  let buf = "", err = "";
  const got = [];
  const waiters = [];
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); if (l) { got.push(JSON.parse(l)); waiters.splice(0).forEach((w) => w()); } }
  });
  child.stderr.on("data", (d) => (err += d));
  for (const l of lines) {
    // a number is a pause in milliseconds
    if (typeof l === "number") { await new Promise((r) => setTimeout(r, l)); continue; }
    const before = got.length;
    child.stdin.write(JSON.stringify(l) + "\n");
    const expectsAnswer = Array.isArray(l) ? l.some((x) => x.id !== undefined) : l.id !== undefined;
    if (expectsAnswer) while (got.length === before) await new Promise((r) => waiters.push(r));
  }
  child.stdin.end();
  await new Promise((r) => child.on("close", r));
  return { messages: got, stderr: err };
}

test("dailyLimitHold reads a daily rate_limit_exceeded tool result; other errors do not hold", () => {
  const now = Date.parse("2026-11-02T03:00:00Z");
  const err = { code: "rate_limit_exceeded", window: "daily", limit: 50, used: 50, reset_at: "2026-11-02T16:00:00Z", retry_after_seconds: 46800 };
  const h = dailyLimitHold({ result: { isError: true, structuredContent: { error: err } } }, now);
  assert.equal(h.untilMs, Date.parse("2026-11-02T16:00:00Z"));
  assert.equal(dailyLimitHold({ result: { isError: true, structuredContent: { error: { ...err, window: "minute" } } } }, now), null);
  assert.equal(dailyLimitHold({ result: { isError: false, structuredContent: { error: err } } }, now), null);
  assert.equal(dailyLimitHold({ result: { isError: true, structuredContent: { error: { ...err, reset_at: "2026-11-02T02:00:00Z", retry_after_seconds: 0 } } } }, now), null, "already reset");
  assert.equal(taipeiTime(Date.parse("2026-11-02T16:00:00Z")), "2026-11-03 00:00 Asia/Taipei");
});

test("after a daily 429, tool calls are answered locally until reset_at; exempt tools and tools/list still go through", async () => {
  const reset = new Date(Date.now() + 3600_000).toISOString();
  const limited = { code: "rate_limit_exceeded", message: "Daily API limit reached.", window: "daily", limit: 50, used: 50, reset_at: reset, retry_after_seconds: 3600 };
  const m = await mockServer((msg) => (msg && msg.method === "tools/call" && msg.params.name === "list_events"
    ? { body: { jsonrpc: "2.0", id: msg.id, result: { isError: true, content: [{ type: "text", text: JSON.stringify({ error: limited }) }], structuredContent: { error: limited } } } }
    : null));
  try {
    const call = (id, name) => ({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: {} } });
    const r = await stepBridge({ MINDTHREAD_MCP_URL: m.url, MINDTHREAD_API_KEY: FAKE_KEY }, [
      INIT, call(2, "list_events"), call(3, "list_events"), call(4, "get_me"), call(5, "get_approval"), { jsonrpc: "2.0", id: 6, method: "tools/list" },
    ]);
    const byId = Object.fromEntries(r.messages.map((x) => [x.id, x]));
    const sent = m.calls.map((c) => c.body?.params?.name ?? c.body?.method);
    assert.deepEqual(sent, ["initialize", "list_events", "get_approval", "tools/list"], "ids 3 and 4 never reached MindThread");
    for (const id of [3, 4]) {
      assert.equal(byId[id].result.isError, true);
      const e = byId[id].result.structuredContent.error;
      assert.equal(e.code, "rate_limit_exceeded");
      assert.equal(e.window, "daily");
      assert.equal(e.held_locally, true);
      assert.equal(e.reset_at, reset);
      assert.ok(e.retry_after_seconds > 3500 && e.retry_after_seconds <= 3600);
      assert.match(e.message, /did not send this call: every call before .* Asia\/Taipei \(in (0h 59m|1h 0m)\) would get 429 too/);
    }
    assert.match(r.stderr, /Daily API limit reached \(50\/50\)\. Holding tool calls until .* Asia\/Taipei, when the quota resets/);
  } finally { await m.close(); }
});

/** Mock that answers list_events with a daily 429 resetting at `reset` */
async function limitedServer(reset, retryAfter) {
  const limited = { code: "rate_limit_exceeded", message: "Daily API limit reached.", window: "daily", limit: 50, used: 50, reset_at: reset, retry_after_seconds: retryAfter };
  const one = (x) => (x.method === "tools/call" && x.params.name === "list_events"
    ? { jsonrpc: "2.0", id: x.id, result: { isError: true, content: [{ type: "text", text: JSON.stringify({ error: limited }) }], structuredContent: { error: limited } } }
    : null);
  return mockServer((msg) => (Array.isArray(msg)
    ? { body: msg.filter((x) => x.id !== undefined).map((x) => one(x) ?? { jsonrpc: "2.0", id: x.id, result: { content: [{ type: "text", text: "{\"ok\":true}" }] } }) }
    : msg && one(msg) ? { body: one(msg) } : null));
}
const tcall = (id, name) => ({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: {} } });

test("the daily hold covers tool calls inside a batch; the batch still gets one array with every id", async () => {
  const reset = new Date(Date.now() + 3600_000).toISOString();
  const m = await limitedServer(reset, 3600);
  try {
    const r = await stepBridge({ MINDTHREAD_MCP_URL: m.url, MINDTHREAD_API_KEY: FAKE_KEY }, [
      INIT, tcall(2, "list_events"),
      [tcall(3, "list_events"), tcall(4, "get_approval"), { jsonrpc: "2.0", method: "notifications/progress", params: {} }],
      [tcall(5, "get_me"), tcall(6, "list_events")],
    ]);
    const sent = m.calls.map((c) => (Array.isArray(c.body) ? c.body.map((x) => x.params?.name ?? x.method) : c.body?.params?.name ?? c.body?.method));
    assert.deepEqual(sent, ["initialize", "list_events", ["get_approval", "notifications/progress"]], "held batch members never reached MindThread; a batch of only held calls sent nothing");
    const [, , mixed, allHeld] = r.messages;
    assert.ok(Array.isArray(mixed) && Array.isArray(allHeld), "each batch is answered with one array");
    const mixedById = Object.fromEntries(mixed.map((x) => [x.id, x]));
    assert.deepEqual(Object.keys(mixedById).sort(), ["3", "4"]);
    assert.equal(mixedById[3].result.structuredContent.error.held_locally, true);
    assert.equal(mixedById[4].result.content[0].text, "{\"ok\":true}", "an exempt tool in the same batch still went through");
    assert.deepEqual(allHeld.map((x) => [x.id, x.result.structuredContent.error.held_locally]), [[5, true], [6, true]]);
  } finally { await m.close(); }
});

test("the hold ends at reset_at: the next tool call goes to MindThread again", async () => {
  const reset = new Date(Date.now() + 1000).toISOString();
  const m = await limitedServer(reset, 1);
  try {
    const r = await stepBridge({ MINDTHREAD_MCP_URL: m.url, MINDTHREAD_API_KEY: FAKE_KEY }, [
      INIT, tcall(2, "list_events"), tcall(3, "get_me"), 1600, tcall(4, "get_me"),
    ]);
    const sent = m.calls.map((c) => c.body?.params?.name ?? c.body?.method);
    assert.deepEqual(sent, ["initialize", "list_events", "get_me"], "id 3 was held, id 4 after reset_at was sent");
    const byId = Object.fromEntries(r.messages.map((x) => [x.id, x]));
    assert.equal(byId[3].result.structuredContent.error.held_locally, true);
    assert.equal(byId[4].result.content[0].text, "{\"ok\":true}");
  } finally { await m.close(); }
});

// ── the startup line shows which kind of key is set and its length, never any character of the key ──
test("the startup line never prints a character of the key, whatever its length or prefix", async () => {
  const cases = [
    ["mt_live_wxyz", /key: mt_live_ type, 12 characters/, ["wxyz"]],
    ["mt_oat_Q7" + "0".repeat(26) + "beef", /key: mt_oat_ type, 39 characters/, ["Q7", "beef"]],
    ["sk-abc123xyz", /key: unknown type, 12 characters/, ["sk-", "abc", "xyz"]],
  ];
  for (const [key, shown, hidden] of cases) {
    const s = await runBridge({ MINDTHREAD_MCP_URL: "http://127.0.0.1:9/api/mcp", MINDTHREAD_API_KEY: key }, []);
    assert.match(s.stderr, shown);
    for (const part of hidden) assert.ok(!s.stderr.includes(part), `"${part}" of a ${key.length}-character key must not be printed`);
  }
});

// ── review follow-ups (2026-12-18) ──
test("an endpoint that is not mindthread.tw or this machine: the startup log says the key goes there, without the key", async () => {
  const s = await runBridge({ MINDTHREAD_MCP_URL: "https://mcp.example.invalid/api/mcp", MINDTHREAD_API_KEY: FAKE_KEY }, []);
  assert.match(s.stderr, /MINDTHREAD_API_KEY will be sent to mcp\.example\.invalid/);
  assert.ok(!s.stderr.includes("FAKEKEY"), "the key itself is never printed");
  for (const env of [
    { MINDTHREAD_MCP_URL: "http://127.0.0.1:9/api/mcp", MINDTHREAD_API_KEY: FAKE_KEY },
    { MINDTHREAD_MCP_URL: "https://mindthread.tw/api/mcp", MINDTHREAD_API_KEY: FAKE_KEY },
    { MINDTHREAD_MCP_URL: "https://mcp.example.invalid/api/mcp" },
  ]) {
    const quiet = await runBridge(env, []);
    assert.ok(!quiet.stderr.includes("will be sent to"), JSON.stringify(env));
  }
});

test("an answer without \"jsonrpc\" is still the answer to its id; another jsonrpc value is not", async () => {
  const m = await mockServer((msg) => {
    if (msg.id === 41) return { body: { id: 41, result: { tools: [] } } };
    if (msg.id === 42) return { body: { id: 42, error: { code: -32602, message: "bad params" } } };
    if (msg.id === 43) return { body: { jsonrpc: "1.0", id: 43, result: {} } };
    return null;
  });
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [41, 42, 43].map((id) => ({ jsonrpc: "2.0", id, method: "tools/list" })));
    const byId = Object.fromEntries(r.messages.map((x) => [x.id, x]));
    assert.deepEqual(byId[41], { jsonrpc: "2.0", id: 41, result: { tools: [] } });
    assert.deepEqual(byId[42], { jsonrpc: "2.0", id: 42, error: { code: -32602, message: "bad params\nCheck tools/list for available names and input schemas. See https://mindthread.tw/developers" } });
    assert.equal(byId[43].error.code, -32603);
    assert.match(r.stderr, /without "jsonrpc": "2.0"/);
  } finally { await m.close(); }
});

test("a second answer for the same id is ignored, in a batch and in an SSE stream", async () => {
  const m = await mockServer((msg) => {
    if (Array.isArray(msg)) return { body: [{ jsonrpc: "2.0", id: 51, result: { n: 1 } }, { jsonrpc: "2.0", id: 51, result: { n: 2 } }, { jsonrpc: "2.0", id: 52, result: {} }] };
    if (msg.id === 53) {
      const ev = (n) => `event: message\ndata: ${JSON.stringify({ jsonrpc: "2.0", id: 53, result: { n } })}\n\n`;
      return { type: "text/event-stream", body: ev(1) + ev(2) };
    }
    return null;
  });
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [
      [{ jsonrpc: "2.0", id: 51, method: "tools/list" }, { jsonrpc: "2.0", id: 52, method: "tools/list" }],
      { jsonrpc: "2.0", id: 53, method: "tools/list" },
    ]);
    const batch = r.messages.find(Array.isArray);
    assert.deepEqual(batch.map((x) => x.id), [51, 52]);
    assert.deepEqual(batch[0].result, { n: 1 }, "the first answer wins");
    const single = r.messages.filter((x) => !Array.isArray(x) && x.id === 53);
    assert.equal(single.length, 1);
    assert.deepEqual(single[0].result, { n: 1 });
    assert.match(r.stderr, /ignored 1 repeated answer/);
  } finally { await m.close(); }
});

test("a body that stalls longer than timeoutMs is reported as not complete in time", async () => {
  const { createBridge } = await import("../dist/bridge.js");
  const server = createServer((req, res) => {
    req.resume();
    req.on("end", () => { res.writeHead(200, { "Content-Type": "application/json" }); res.write('{"jsonrpc":"2.0","id":61,'); });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const lines = [], logs = [];
  try {
    const bridge = createBridge({
      url: `http://127.0.0.1:${server.address().port}/api/mcp`, version: "test", timeoutMs: 300,
      write: (l) => lines.push(JSON.parse(l)), log: (l) => logs.push(l),
    });
    const started = Date.now();
    await bridge.handleLine(JSON.stringify({ jsonrpc: "2.0", id: 61, method: "tools/list" }));
    assert.ok(Date.now() - started < 5000, "the timeout ends the read");
    assert.equal(lines.length, 1);
    assert.equal(lines[0].id, 61);
    assert.equal(lines[0].error.code, -32603);
    assert.match(lines[0].error.message, /answer was cut off: not complete within 0 s/);
    assert.deepEqual(lines[0].error.data, { status: 200 });
    assert.ok(logs.some((l) => /reading the answer failed \(HTTP 200\): TimeoutError/.test(l)), logs.join("\n"));
  } finally {
    server.closeAllConnections?.();
    await new Promise((r) => server.close(r));
  }
});

// ── review follow-ups, round 2 (2026-12-19) ──
test("a redirect is not followed: the tool arguments never reach the other host, and the error says why", async () => {
  for (const status of [301, 302, 303, 307, 308]) {
    const other = await mockServer(() => ({ status: 200, body: { jsonrpc: "2.0", id: 71, result: {} } }));
    const first = await mockServer(() => ({ status, headers: { Location: `${other.url}/deep/path?token=QSECRET` }, body: "" }));
    try {
      const r = await runBridge({ MINDTHREAD_MCP_URL: first.url, MINDTHREAD_API_KEY: FAKE_KEY }, [
        { jsonrpc: "2.0", id: 71, method: "tools/call", params: { name: "get_me", arguments: { text: "private post text" } } },
      ]);
      assert.equal(first.calls.length, 1, `HTTP ${status}: the first host was asked once`);
      assert.equal(other.calls.length, 0, `HTTP ${status}: the redirect target received nothing`);
      assert.equal(r.messages.length, 1);
      assert.equal(r.messages[0].id, 71);
      assert.equal(r.messages[0].error.code, -32603);
      const msg = r.messages[0].error.message;
      const otherHost = new URL(other.url).host;
      assert.match(msg, new RegExp(`^MindThread at 127\\.0\\.0\\.1 answered HTTP ${status}, a redirect to ${otherHost.replace(/\./g, "\\.")}\\. The bridge does not follow redirects`));
      assert.ok(msg.includes("https://mindthread.tw/api/mcp"), "the message names the official address");
      assert.match(msg, /Set MINDTHREAD_MCP_URL to the correct address/);
      assert.ok(!/Cannot reach|Check the network/.test(msg), `the server was reached, so the message does not blame the network: ${msg}`);
      assert.deepEqual(r.messages[0].error.data, { status });
      assert.ok(!r.stdout.includes("private post text") && !r.stdout.includes("deep/path") && !r.stdout.includes("QSECRET") && !r.stdout.includes(other.url), "the answer shows the target's host only, not its path or query, and not the arguments");
    } finally { await first.close(); await other.close(); }
  }
});

test("a redirect to the same host (trailing slash, relative path) or without a usable Location gets the same explanation, nothing is followed", async () => {
  for (const location of ["/api/mcp/", "/moved/api/mcp", undefined, "http://[bad"]) {
    const first = await mockServer(() => ({ status: 308, headers: location === undefined ? {} : { Location: location }, body: "" }));
    try {
      const r = await runBridge({ MINDTHREAD_MCP_URL: first.url, MINDTHREAD_API_KEY: FAKE_KEY }, [{ jsonrpc: "2.0", id: 72, method: "tools/list" }]);
      assert.equal(first.calls.length, 1, `${location}: not followed`);
      const msg = r.messages[0].error.message;
      const target = location === "/api/mcp/" || location === "/moved/api/mcp" ? "127\\.0\\.0\\.1:\\d+" : "another address";
      assert.match(msg, new RegExp(`answered HTTP 308, a redirect to ${target}\\. The bridge does not follow redirects`), `${location}: ${msg}`);
      assert.ok(!/Check the network/.test(msg), msg);
    } finally { await first.close(); }
  }
});

test("only an official mindthread.tw host counts as official: look-alike hosts get the key notice, real subdomains do not", async () => {
  for (const url of [
    "https://notmindthread.tw/api/mcp",
    "https://evilmindthread.tw/api/mcp",
    "https://mindthread.tw.evil.example/api/mcp",
    "https://mindthread.tw-evil.example/api/mcp",
    "https://mindthread.twx/api/mcp",
    "https://evil.example/mindthread.tw/api/mcp",
  ]) {
    const s = await runBridge({ MINDTHREAD_MCP_URL: url, MINDTHREAD_API_KEY: FAKE_KEY }, []);
    assert.match(s.stderr, /MINDTHREAD_API_KEY will be sent to /, url);
    assert.match(s.stderr, new RegExp(`sent to ${new URL(url).hostname.replace(/\./g, "\\.")} `), url);
  }
  for (const url of ["https://mindthread.tw/api/mcp", "https://api.mindthread.tw/api/mcp", "https://MINDTHREAD.TW/api/mcp"]) {
    const s = await runBridge({ MINDTHREAD_MCP_URL: url, MINDTHREAD_API_KEY: FAKE_KEY }, []);
    assert.ok(!s.stderr.includes("will be sent to"), url);
  }
  // A user name placed to look like the official host does not make the real host official: an address with a user name is refused outright
  const tricky = await runBridge({ MINDTHREAD_MCP_URL: "https://mindthread.tw@evil.example/api/mcp", MINDTHREAD_API_KEY: FAKE_KEY }, []);
  assert.equal(tricky.code, 2);
  assert.match(tricky.stderr, /\(host: evil\.example\)/);
  assert.ok(!tricky.stderr.includes("mindthread.tw@"), tricky.stderr);
});

test("an invalid endpoint prints the host only, never a password in the URL", async () => {
  const s = await runBridge({ MINDTHREAD_MCP_URL: "http://user:PWSECRET@example.com/api/mcp", MINDTHREAD_API_KEY: FAKE_KEY }, []);
  assert.equal(s.code, 2);
  assert.match(s.stderr, /not a valid https URL/);
  assert.ok(!s.stderr.includes("PWSECRET") && !s.stderr.includes("user:"), s.stderr);
  const junk = await runBridge({ MINDTHREAD_MCP_URL: "not a url PWSECRET", MINDTHREAD_API_KEY: FAKE_KEY }, []);
  assert.equal(junk.code, 2);
  assert.ok(!junk.stderr.includes("PWSECRET"), junk.stderr);
});

test("an endpoint with a user name or password is refused at startup, and the startup log never shows the password", async () => {
  for (const url of ["https://user:PWSECRET@mindthread.invalid/api/mcp", "https://user:PWSECRET@Mindthread.Invalid", "https://onlyuser@mindthread.invalid/api/mcp", "https://:PWSECRET@mindthread.invalid/api/mcp"]) {
    const s = await runBridge({ MINDTHREAD_MCP_URL: url, MINDTHREAD_API_KEY: FAKE_KEY }, [{ jsonrpc: "2.0", id: 81, method: "tools/list" }]);
    assert.equal(s.code, 2, url);
    assert.match(s.stderr, /without a user name or password \(host: mindthread\.invalid\)/, s.stderr);
    assert.ok(!/PWSECRET|user/.test(s.stderr.replace("user name or password", "")), s.stderr);
    assert.equal(s.stdout, "", "no request was answered or sent");
  }
});

test("the startup line shows scheme, host and path only: no query, and a custom path is kept", async () => {
  const m = await mockServer(() => null);
  try {
    const s = await runBridge({ MINDTHREAD_MCP_URL: `${m.url}?token=QSECRET#FRAGSECRET`, MINDTHREAD_API_KEY: FAKE_KEY }, []);
    assert.match(s.stderr, /→ http:\/\/127\.0\.0\.1:\d+\/api\/mcp \(key: mt_test_ type/);
    assert.ok(!/QSECRET|FRAGSECRET/.test(s.stderr), s.stderr);
  } finally { await m.close(); }
});

test("0.0.0.0 is not a local address: plain http to it is refused", async () => {
  for (const url of ["http://0.0.0.0:9/api/mcp", "http://127.0.0.2:9/api/mcp", "http://foo.localhost:9/api/mcp"]) {
    const s = await runBridge({ MINDTHREAD_MCP_URL: url, MINDTHREAD_API_KEY: FAKE_KEY }, []);
    assert.equal(s.code, 2, url);
    assert.match(s.stderr, /not a valid https URL/);
  }
});

test("the error shown to the client names the host only: not the path or query of the endpoint, even when the runtime's message repeats them", async () => {
  const { createBridge } = await import("../dist/bridge.js");
  const lines = [];
  const url = "https://mindthread.invalid/private/path?token=QSECRET";
  const bridge = createBridge({
    url, version: "test",
    fetchImpl: async () => { throw new Error(`connect failed for ${url}`); },
    write: (l) => lines.push(JSON.parse(l)), log: () => {},
  });
  await bridge.handleLine(JSON.stringify({ jsonrpc: "2.0", id: 83, method: "tools/list" }));
  assert.match(lines[0].error.message, /^Cannot reach MindThread at mindthread\.invalid: connect failed for mindthread\.invalid\./);
  assert.ok(!/private\/path|QSECRET/.test(lines[0].error.message), lines[0].error.message);
});

test("a network error that repeats the address in another form still does not show the password", async () => {
  const { createBridge } = await import("../dist/bridge.js");
  const lines = [];
  const bridge = createBridge({
    url: "https://user:PWSECRET@mindthread.invalid", version: "test",
    fetchImpl: async () => { throw new Error("connect failed for https://user:PWSECRET@MINDTHREAD.invalid:443/ (retry https://user:PWSECRET@mindthread.invalid/api/mcp)"); },
    write: (l) => lines.push(JSON.parse(l)), log: () => {},
  });
  await bridge.handleLine(JSON.stringify({ jsonrpc: "2.0", id: 82, method: "tools/list" }));
  assert.equal(lines.length, 1);
  assert.equal(lines[0].error.code, -32603);
  assert.ok(!JSON.stringify(lines[0]).includes("PWSECRET"), JSON.stringify(lines[0]));
  assert.match(lines[0].error.message, /Cannot reach MindThread at mindthread\.invalid/);
});

test("a server answer is accepted only with a numeric error code and a string or number id", async () => {
  const m = await mockServer((msg) => {
    if (msg.id === 91) return { body: { id: 91, error: { message: "no code here" } } };
    if (msg.id === 92) return { body: { id: 92, error: { code: "-32602", message: "code is a string" } } };
    if (msg.id === 93) return { body: { id: true, result: {} } };
    if (msg.id === 94) return { body: { id: { a: 1 }, result: {} } };
    if (msg.id === 95) return { body: { id: 95, error: { code: -32602, message: "fine" } } };
    return null;
  });
  try {
    const r = await runBridge({ MINDTHREAD_MCP_URL: m.url }, [91, 92, 93, 94, 95].map((id) => ({ jsonrpc: "2.0", id, method: "tools/list" })));
    assert.equal(r.messages.length, 5, "one line per request, and the odd server answers are not passed on");
    assert.ok(r.messages.every((x) => typeof x.id === "number"), JSON.stringify(r.messages.map((x) => x.id)));
    const by = Object.fromEntries(r.messages.map((x) => [x.id, x]));
    for (const id of [91, 92, 93, 94]) {
      assert.equal(by[id].error.code, -32603, `id ${id} gets the bridge's own error`);
      assert.match(by[id].error.message, /without a JSON-RPC answer/);
    }
    assert.equal(by[95].error.code, -32602);
    assert.match(by[95].error.message, /^fine\n.*tools\/list.*https:\/\/mindthread\.tw/);
  } finally { await m.close(); }
});
