/**
 * stdio <-> MindThread hosted MCP bridge.
 *
 * Every JSON-RPC message an MCP client writes to stdin is POSTed to the hosted
 * MindThread MCP endpoint (Streamable HTTP, stateless request/response), and the
 * answer is written back to stdout as one line. The bridge adds usage hints and status text to hosted responses.
 */

import { explainResult } from "./guidance.js";

export interface BridgeOptions {
  /** Hosted MCP endpoint, e.g. https://mindthread.tw/api/mcp */
  url: string;
  /** mt_live_ / mt_test_ key; optional (initialize, tools/list, get_playbook and list_formulas work without one) */
  apiKey?: string;
  /** Package version, sent in the User-Agent */
  version: string;
  /** Writes one line (without the trailing newline) to the MCP client */
  write: (line: string) => void;
  /** Diagnostics; must never go to stdout */
  log?: (message: string) => void;
  fetchImpl?: typeof fetch;
  /** Per-request timeout. The hosted server allows up to 300 s for the slowest tools */
  timeoutMs?: number;
}

type Id = string | number | null;
type Message = { jsonrpc?: string; id?: Id; method?: string; result?: unknown; error?: unknown; [k: string]: unknown };

/** Opens the API key page; signs the user in first when needed */
export const KEY_PAGE = "https://mindthread.tw/login?next=/settings/developers";
export const OFFICIAL_URL = "https://mindthread.tw/api/mcp";
export const DOCS = "https://mindthread.tw/developers";
export const NO_KEY_HINT =
  "MINDTHREAD_API_KEY is not set. Try list_formulas without a key. For account access, set MINDTHREAD_API_KEY in this server's env, restart the client and call get_me." +
  " Claude, ChatGPT and Codex can sign in instead, without a key. Add this remote server in your app: " + OFFICIAL_URL + ". Create a key at " + KEY_PAGE;
export const BAD_KEY_HINT =
  "MindThread rejected the key in MINDTHREAD_API_KEY (wrong, revoked or disabled)." +
  " Put a new key in the env of this MCP server in your client config, restart the client and call get_me. Create a key at " + KEY_PAGE;

export const KEY_FORMAT_HINT =
  "MINDTHREAD_API_KEY contains spaces or characters that are not plain ASCII, so it cannot be sent." +
  " Copy the whole key again and restart the client, or create a new key at " + KEY_PAGE;

const isRequest = (m: unknown): m is Message =>
  !!m && typeof m === "object" && typeof (m as Message).method === "string" && (m as Message).id !== undefined && (m as Message).id !== null;

const isObject = (m: unknown): m is Message => !!m && typeof m === "object" && !Array.isArray(m);

/** What a client may send: a request or notification (string method), or a response to a server request (result or error) */
const isValidInbound = (m: unknown): boolean => isObject(m) && (typeof m.method === "string" || "result" in m || "error" in m);

/** A JSON-RPC error object: at least a numeric code */
const isErrorObject = (e: unknown): boolean => isObject(e) && typeof e.code === "number";

/**
 * A JSON-RPC message from the server: a response (id plus result or error), or a server request or notification.
 * A response that leaves out `jsonrpc` (some gateways drop it) is still the answer to its id when it has a result or
 * an error object with a code, so the client gets it instead of a -32603; a different `jsonrpc` value is not accepted.
 */
const isRpcFromServer = (m: unknown): m is Message =>
  isObject(m) && (
    (m.jsonrpc === "2.0" && (typeof m.method === "string" || (m.id !== undefined && ("result" in m || "error" in m))))
    || isResponseWithoutVersion(m));

const isResponseWithoutVersion = (m: Message): boolean =>
  m.jsonrpc === undefined && m.method === undefined && (typeof m.id === "string" || typeof m.id === "number")
  && ("result" in m || ("error" in m && isErrorObject(m.error)));

/** A printable ASCII token, which is what an HTTP header value can carry */
export const isPrintableKey = (key: string): boolean => /^[\x21-\x7e]+$/.test(key);

function rpcError(id: Id, code: number, message: string, data?: unknown): Message {
  return { jsonrpc: "2.0", id, error: data === undefined ? { code, message } : { code, message, data } };
}

/** JSON-RPC 2.0 Invalid Request; keeps the id only when it is a valid id */
function invalidRequest(m: unknown, detail = "expected a JSON-RPC request, notification or response object"): Message {
  const id = isObject(m) && (typeof m.id === "string" || typeof m.id === "number") ? m.id : null;
  return rpcError(id, -32600, `Invalid Request: ${detail}. Send one JSON-RPC message per line. See ${DOCS}`);
}

const REDIRECTS = new Set([301, 302, 303, 307, 308]);

/** Host (with port) of a redirect's Location, resolved against the endpoint; "another address" when it is missing or not a URL */
function redirectHost(location: string | null, base: string): string {
  try { return location ? new URL(location, base).host || "another address" : "another address"; } catch { return "another address"; }
}

function endpointHost(url: string): string {
  try { return new URL(url).hostname || "the configured endpoint"; } catch { return "the configured endpoint"; }
}

/** Pull the JSON payloads out of an SSE body (the hosted server answers JSON today; this keeps the bridge working if it starts streaming) */
function parseSse(text: string): unknown[] {
  const out: unknown[] = [];
  for (const block of text.split(/\r?\n\r?\n/)) {
    const data = block.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n");
    if (!data) continue;
    try { out.push(JSON.parse(data)); } catch { /* ignore keep-alives and partial events */ }
  }
  return out;
}

/**
 * Daily quota hold (0.2.1, 2026-11-02). Every tool call that reaches MindThread counts against the key's daily quota,
 * polls included (free keys: 50 calls a day). After a daily 429 every call until reset_at (00:00 Asia/Taipei) gets 429
 * again, so the bridge stops forwarding tools/call until then and answers them itself with the same error.
 * Tools that use no daily quota still go through.
 */
export const HOLD_EXEMPT_TOOLS = new Set(["get_playbook", "list_formulas", "get_approval", "disable_this_key"]);

/** reset_at (epoch ms) when a tools/call result is a daily-window rate_limit_exceeded, else null */
export function dailyLimitHold(m: Message, nowMs = Date.now()): { untilMs: number; error: Record<string, unknown> } | null {
  const r = m?.result as { isError?: boolean; structuredContent?: { error?: Record<string, unknown> } } | undefined;
  const err = r?.isError ? r.structuredContent?.error : undefined;
  if (!err || err.code !== "rate_limit_exceeded" || err.window !== "daily") return null;
  const reset = typeof err.reset_at === "string" ? Date.parse(err.reset_at) : NaN;
  const retry = Number(err.retry_after_seconds) || 0;
  const untilMs = Math.max(Number.isFinite(reset) ? reset : 0, nowMs + retry * 1000);
  return untilMs > nowMs ? { untilMs, error: err } : null;
}

const pad2 = (n: number) => String(n).padStart(2, "0");
/** "2026-11-03 00:00 Asia/Taipei" */
export function taipeiTime(ms: number): string {
  const d = new Date(ms + 8 * 3600_000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())} Asia/Taipei`;
}
const hm = (sec: number) => `${Math.floor(sec / 3600)}h ${Math.floor((sec % 3600) / 60)}m`;

export function createBridge(o: BridgeOptions) {
  const doFetch = o.fetchImpl ?? fetch;
  const timeoutMs = o.timeoutMs ?? 310_000;
  const log = o.log ?? (() => {});
  let protocolVersion: string | undefined;
  let sessionId: string | undefined;
  const inflight = new Set<Promise<void>>();
  let initializing: Promise<void> | undefined;
  let hold: { untilMs: number; error: Record<string, unknown> } | undefined;

  /** The answer for a tools/call made while the daily quota is used up: same error shape as the server, nothing sent */
  function heldAnswer(req: Message): Message {
    const left = Math.max(1, Math.ceil((hold!.untilMs - Date.now()) / 1000));
    const error = {
      ...hold!.error,
      retry_after_seconds: left,
      held_locally: true,
      message: `Daily API limit reached. mindthread-mcp did not send this call: every call before ${taipeiTime(hold!.untilMs)} (in ${hm(left)}) would get 429 too. `
        + "Wait until reset_at and reduce polling. See " + DOCS,
    };
    const body = { error };
    return { jsonrpc: "2.0", id: req.id as Id, result: { content: [{ type: "text", text: JSON.stringify(body, null, 2) }], isError: true, structuredContent: body } };
  }

  function headers(): Record<string, string> {
    const h: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "User-Agent": `mindthread-mcp/${o.version} (+https://github.com/ppcvote/mindthread-mcp)`,
    };
    if (o.apiKey) h.Authorization = `Bearer ${o.apiKey}`;
    if (protocolVersion) h["MCP-Protocol-Version"] = protocolVersion;
    if (sessionId) h["Mcp-Session-Id"] = sessionId;
    return h;
  }

  /** Preserve the server code and data while adding a recovery step for stdio clients. */
  function explain(m: Message, status: number): Message {
    const err = m.error as { code?: number; message?: string } | undefined;
    if (!err) return m;
    if (err.code === -32001 || status === 401) {
      return { ...m, error: { ...err, message: o.apiKey ? BAD_KEY_HINT : NO_KEY_HINT } };
    }
    const step = err.code === -32602 || err.code === -32601
      ? "Check tools/list for available names and input schemas."
      : "Check the request and verify the outcome before retrying a write.";
    return { ...m, error: { ...err, message: `${err.message ?? "Request failed."}\n${step} See ${DOCS}` } };
  }

  /**
   * POST one stdin line upstream and write the answer. `local` holds answers the bridge made itself for other
   * members of the same batch (held tool calls, invalid members), so a batch still gets exactly one array back.
   * Every request gets an answer with its id, whatever the server sends.
   */
  async function forward(raw: unknown, requests: Message[], local: Message[] = []) {
    const batch = Array.isArray(raw);
    const answers: Message[] = [...local];
    const finish = () => {
      if (!answers.length) return;
      if (batch) o.write(JSON.stringify(answers));
      else for (const a of answers) o.write(JSON.stringify(a));
    };
    const failAll = (code: number, message: string, data?: unknown) => {
      if (!requests.length) log(message);
      for (const r of requests) answers.push(rpcError(r.id as Id, code, message, data));
      finish();
    };
    if (o.apiKey && !isPrintableKey(o.apiKey)) { failAll(-32603, KEY_FORMAT_HINT); return; }
    const host = endpointHost(o.url);
    let res: Response;
    const signal = AbortSignal.timeout(timeoutMs);
    try {
      // redirect "manual": a followed 307 or 308 would resend the request body (the tool arguments) to another host
      res = await doFetch(o.url, { method: "POST", headers: headers(), body: JSON.stringify(raw), signal, redirect: "manual" });
    } catch (e) {
      const reason = e instanceof Error ? (e.name === "TimeoutError" ? `no answer within ${Math.round(timeoutMs / 1000)} s` : e.message) : String(e);
      // The client sees the host name only; the full endpoint stays in the local stderr log
      failAll(-32603, `Cannot reach MindThread at ${host}: ${reason.split(o.url).join(host).replace(/\/\/[^/@\s]*@/g, "//")}. Check the network and MINDTHREAD_MCP_URL (default ${OFFICIAL_URL}). Verify the outcome before retrying a write.`);
      return;
    }
    if (REDIRECTS.has(res.status)) {
      await res.body?.cancel().catch(() => {});
      // The server was reached; it says the endpoint lives elsewhere. Only the target's host is shown, never its path, query or any user name
      failAll(
        -32603,
        `MindThread at ${host} answered HTTP ${res.status}, a redirect to ${redirectHost(res.headers.get("location"), o.url)}. The bridge does not follow redirects, so your request was not sent there. Set MINDTHREAD_MCP_URL to the correct address (the official one is ${OFFICIAL_URL}), or remove MINDTHREAD_MCP_URL to use it, then restart your MCP client.`,
        { status: res.status },
      );
      return;
    }
    const responseHint = "Check the endpoint and the outcome of any write before retrying. See " + DOCS;
    const sid = res.headers.get("mcp-session-id");
    if (sid) sessionId = sid;
    let text: string;
    try { text = await res.text(); } catch (e) {
      const timedOut = signal.aborted; // older Node 18 reports a timeout while reading the body under another name
      log(`reading the answer failed (HTTP ${res.status}): ${timedOut ? "TimeoutError" : e instanceof Error ? e.name : String(e)}`);
      failAll(-32603, `MindThread answered HTTP ${res.status} but the answer was cut off: ${timedOut ? `not complete within ${Math.round(timeoutMs / 1000)} s` : "the connection closed before the end"}. ${responseHint}`, { status: res.status });
      return;
    }
    // A gateway may replace a 401 with HTML, plain JSON or an empty response.
    const missingAnswer = (id: Id, detail: string) => res.status === 401
      ? rpcError(id, -32001, o.apiKey ? BAD_KEY_HINT : NO_KEY_HINT, { status: res.status })
      : rpcError(id, -32603, `MindThread answered HTTP ${res.status} ${detail}. ${responseHint}`, { status: res.status });
    const failResponse = (detail: string) => {
      for (const r of requests) answers.push(missingAnswer(r.id as Id, detail));
      if (!requests.length && res.status >= 400) log(`HTTP ${res.status}. ${responseHint}`);
      finish();
    };
    if (!text.trim()) {
      failResponse("with an empty body");
      return;
    }
    let payloads: unknown[];
    if ((res.headers.get("content-type") || "").includes("text/event-stream")) payloads = parseSse(text);
    else {
      try { payloads = [JSON.parse(text)]; } catch {
        // The body (an HTML error page from a proxy, for example) is not passed on: only the status
        log(`MindThread answered HTTP ${res.status} with ${text.length} bytes that are not JSON`);
        failResponse("that is not JSON-RPC");
        return;
      }
    }
    const answered = new Set<unknown>();
    let dropped = 0, repeated = 0, unversioned = 0;
    for (const p of payloads) {
      for (const raw of Array.isArray(p) ? p : [p]) {
        if (!isRpcFromServer(raw)) { dropped++; continue; }
        // A server notification or request (progress over SSE, for example) goes to the client as its own line
        if (typeof raw.method === "string") { o.write(JSON.stringify(raw)); continue; }
        // One answer per id: a second answer for the same id would leave the client with two responses to one request
        if (answered.has(raw.id)) { repeated++; continue; }
        if (raw.jsonrpc === undefined) unversioned++;
        const m: Message = raw.jsonrpc === undefined ? { jsonrpc: "2.0", ...raw } : raw;
        const h = dailyLimitHold(m);
        if (h && (!hold || h.untilMs > hold.untilMs)) {
          hold = h;
          log(`Daily API limit reached (${h.error.used ?? h.error.limit ?? "?"}/${h.error.limit ?? "?"}). Holding tool calls until ${taipeiTime(h.untilMs)}, when the quota resets. Reduce polling. See ${DOCS}`);
        }
        // Remember the negotiated protocol version: the server expects it on every later request
        const request = requests.find(r => r.id === m.id);
        if (request?.method) explainResult(request.method, request.params, m.result, !!o.apiKey?.startsWith("mt_test_"));
        const v = (m.result as { protocolVersion?: unknown } | undefined)?.protocolVersion;
        if (request?.method === "initialize" && typeof v === "string") protocolVersion = v;
        answered.add(m.id);
        answers.push(explain(m, res.status));
      }
    }
    if (dropped) log(`dropped ${dropped} message(s) in an HTTP ${res.status} answer that are not JSON-RPC`);
    if (repeated) log(`ignored ${repeated} repeated answer(s) for an id that was already answered in an HTTP ${res.status} answer`);
    if (unversioned) log(`passed on ${unversioned} answer(s) without "jsonrpc": "2.0" in an HTTP ${res.status} answer, with the field added`);
    for (const r of requests) {
      if (!answered.has(r.id)) answers.push(missingAnswer(r.id as Id, "without a JSON-RPC answer for this request"));
    }
    finish();
  }

  function handleLine(line: string): Promise<void> {
    const text = line.trim();
    if (!text) return Promise.resolve();
    let msg: unknown;
    try { msg = JSON.parse(text); } catch {
      o.write(JSON.stringify(rpcError(null, -32700, `Parse error: each line on stdin must be one JSON-RPC message. Check the JSON syntax. See ${DOCS}`)));
      return Promise.resolve();
    }
    const items: unknown[] = Array.isArray(msg) ? msg : [msg];
    const batch = Array.isArray(msg);
    // JSON-RPC 2.0: an empty batch is one Invalid Request answered with id null
    if (batch && !items.length) {
      o.write(JSON.stringify(invalidRequest(null, "empty batch")));
      return Promise.resolve();
    }
    // Anything that is not a request, notification or response (null, a number, {}) is an Invalid Request
    const local: Message[] = items.filter((m) => !isValidInbound(m)).map((m) => invalidRequest(m));
    // Only requests and notifications go upstream; the hosted server never sends requests to the client, so client responses have nowhere to go
    const outbound = items.filter((m): m is Message => isObject(m) && typeof m.method === "string");
    // Daily quota used up: answer tools/call locally until reset_at instead of hitting MindThread again, in a batch too
    if (hold && Date.now() >= hold.untilMs) hold = undefined;
    const isHeld = (m: Message) => !!hold && isRequest(m) && m.method === "tools/call"
      && !HOLD_EXEMPT_TOOLS.has(String((m.params as { name?: unknown } | undefined)?.name));
    for (const m of outbound) if (isHeld(m)) local.push(heldAnswer(m));
    const send = outbound.filter((m) => !isHeld(m));
    if (!send.length) {
      if (local.length) o.write(JSON.stringify(batch ? local : local[0]));
      else log("ignored a message without a method");
      return Promise.resolve();
    }
    const body = batch ? send : send[0];
    const requests = send.filter(isRequest);
    // Anything sent while initialize is still in flight waits for it, so it carries the negotiated MCP-Protocol-Version
    const gate = initializing;
    const p = (gate ? gate.then(() => forward(body, requests, local)) : forward(body, requests, local))
      .catch(() => log(`Bridge error. Check the client configuration and restart. See ${DOCS}`));
    if (requests.some((r) => r.method === "initialize")) {
      initializing = p;
      p.finally(() => { if (initializing === p) initializing = undefined; });
    }
    inflight.add(p);
    p.finally(() => inflight.delete(p));
    return p;
  }

  /** Resolves when every forwarded message has been answered */
  async function idle() {
    while (inflight.size) await Promise.allSettled([...inflight]);
  }

  return { handleLine, idle };
}
