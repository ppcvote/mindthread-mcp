# Changelog

## 0.3.0 (January 2027)

- Try `list_formulas` without a key. The setup guide, CLI and install buttons support public discovery. The bridge also adds context to known tool descriptions and distinguishes drafts, approvals and publication.

- New command `npx -y mindthread-mcp setup`: pick your client and get a config to paste, for Claude Code, Claude Desktop and claude.ai, ChatGPT, Cursor, VS Code, Codex, Gemini CLI, Cline, Antigravity CLI and any other client (`setup cursor` for one, `setup all` for every one). It only prints: it changes no file, sends nothing, and shows a placeholder even when `MINDTHREAD_API_KEY` is set.
- The Codex config that `setup codex` prints allows 60 seconds to start. Codex gives up after 10 by default, and the first `npx` run also downloads the package, so the tools could be missing with no explanation.
- The messages for a missing, rejected or badly pasted key link straight to the API key page (`https://mindthread.tw/login?next=/settings/developers`, which signs you in first), instead of the general settings page. The missing-key message also says that Claude, ChatGPT and Codex can sign in without a key.
- Started by hand in a terminal, the bridge says that it is waiting for an MCP client and points to `setup`, instead of sitting silent.
- The name in the official MCP Registry is now `io.github.ppcvote/mindthread-threads-scheduler`. The npm package name is unchanged, so existing client configs keep working.
- The bridge does not follow redirects. A 301, 302, 303, 307 or 308 from the endpoint used to be followed by the runtime, and a 307 or 308 resent the request body (the tool arguments) to the other address. It now stops with a -32603 error that says the server answered with a redirect, to which host (host only, no path or query), and that `MINDTHREAD_MCP_URL` should be set to the correct address, `https://mindthread.tw/api/mcp`. A `www.` address such as `https://www.mindthread.tw/api/mcp` is redirected by the server, so it needs that change.
- An address in `MINDTHREAD_MCP_URL` that contains a user name or password is refused at startup (exit code 2, host only in the log). It could never connect, because the runtime's `fetch` rejects such addresses, and the startup line used to print it as typed. The startup line now shows scheme, host and path only.
- An invalid `MINDTHREAD_MCP_URL` is reported with its host only, and a user name or password inside the address is hidden in network errors.
- The startup line on stderr shows only the key type and length (`key: mt_live_ type, N characters`) and no character of the key. It used to show the first 8 and last 4 characters, which is the whole key when it has 12 characters or fewer, and one secret character of an `mt_oat_` key.
- The daily quota hold now also covers `tools/call` inside a JSON-RPC batch. Held members are answered locally, the rest of the batch is sent, and the client still gets one array with every id. A batch of only held calls sends nothing.
- Error messages sent to the MCP client name only the endpoint's host, not the full `MINDTHREAD_MCP_URL`, and no longer include the first 300 characters of a non-JSON answer (`error.data` keeps the HTTP status).
- Every request gets an answer with its id: when the server answers with JSON that is not JSON-RPC (a proxy's `{"error": …}`, for example) or with an SSE stream that has no message, the request gets a -32603 error instead of no answer, and the non-JSON-RPC object is no longer written to stdout.
- An empty batch, `null`, `{}` or any other value that is not a JSON-RPC message gets -32600 Invalid Request, as the JSON-RPC 2.0 spec requires (one error with id `null` for an empty batch or a single invalid value, one per member inside a batch).
- An answer cut off mid-body (connection closed or timeout while reading) is reported as cut off instead of as an empty body.
- A key with spaces or characters that are not plain ASCII gets a message saying so, instead of "Cannot reach MindThread … Check the network".
- `server.json` marks `MINDTHREAD_API_KEY` as not required, matching the README: `initialize`, `tools/list`, `get_playbook` and `list_formulas` work without it.
- An answer without `"jsonrpc": "2.0"` (some gateways drop the field) is passed to the client as the answer to its id, with the field added, when it has a `result` or an `error` object with a `code`. It used to be dropped and replaced by a -32603 error. Any other `jsonrpc` value is still dropped. The stderr log counts both cases.
- A second answer for the same id, in a batch or in an SSE stream, is ignored (the first one wins), so the client never gets two responses to one request.
- When `MINDTHREAD_MCP_URL` points to a host other than `mindthread.tw` (or a subdomain) or this machine, and a key is set, the startup log says `MINDTHREAD_API_KEY will be sent to <host>`. The key itself is never printed.
- A response body that stalls longer than the timeout is reported as not complete in time on Node.js 18.17 too, where it was reported as a closed connection.
- README: the first command connects without an API key. Install buttons for Cursor and VS Code, setup for ChatGPT, Codex, Gemini CLI, Antigravity CLI and Meta Muse, `~/.copilot/mcp-config.json` for Copilot sessions in VS Code, and a plain warning that drafts from a test key are placeholder text. `test/readme.test.mjs` checks the buttons.
- The Cursor and VS Code buttons omit key placeholders for a public demo. Added setup notes for OpenCode, n8n and Gemini folder trust.
- README: setup for Cline, run with Cline CLI 3.0.77, and `llms-install.md` for agents that install the server themselves. Cline needs `"type": "streamableHttp"` with the hosted address: without it, Cline uses the older SSE transport and finds no tools.
- Gemini CLI extension: `gemini extensions install https://github.com/ppcvote/mindthread-mcp` connects the hosted server, asks for the key and stores it as a secret. `GEMINI.md` tells the model which tool to use when, and to wait for your approval before it schedules or publishes a draft. These two files are in the repository, not in the npm package.
- README: the Tools table is regenerated from the live server (43 tools, now with `get_top_posts`, `save_brand_doc` and `get_brand_doc`).
- README: a Build and test from source section, and a note that a key goes to `MINDTHREAD_MCP_URL` when you set it.

## 0.2.1 (2026-11-02, not published to npm)

- After a daily `rate_limit_exceeded`, the bridge stops sending tool calls until `reset_at` (00:00 Asia/Taipei): each call before then would get 429 again and still be logged. It answers them itself with the same error object (`held_locally: true`, `retry_after_seconds` counting down) and prints one line to stderr. `get_playbook`, `list_formulas`, `get_approval` and `disable_this_key` use no daily quota and still go through; `tools/list` and `initialize` are never held.
- Every tool call counts against the key's daily quota, polls included; the hosted `list_events` and `list_pending_replies` descriptions now say so (free plan: 50 calls a day, poll every 30 minutes or slower, or use a webhook).

## 0.2.0 (2026-10-26)

First npm release.

- Renamed the package to `mindthread-mcp` (bin `mindthread-mcp`).
- Rewritten as a zero-dependency stdio bridge to MindThread's hosted MCP server at `https://mindthread.tw/api/mcp`. Every tool, description and permission check now comes from the live server (40+ tools: posts, scheduling, library queue, cloud patrol review, insights, events, approvals, bulk account settings), so the package no longer drifts from the API.
- Discovery works without a key (`initialize`, `tools/list`, `get_playbook`, `list_formulas`); other tools explain how to set `MINDTHREAD_API_KEY` when it is missing or rejected.
- Network failures and non-JSON answers come back as JSON-RPC errors instead of a crash. The full key is never printed.
- Added `server.json` for the official MCP Registry (`io.github.ppcvote/mindthread`, npm package plus the hosted remote) and `glama.json`.
- Setup guides for Claude Code, Claude Desktop, Cursor and VS Code.

## 0.1.0 (2026-03-18)

Unreleased prototype with 14 locally defined tools.
