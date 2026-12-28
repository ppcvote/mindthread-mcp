# MindThread in n8n

Two ways to use MindThread from n8n. Neither needs a community node.

## 1. Use MindThread's tools (MCP)

Run in n8n 2.50.20 with a placeholder key; both nodes below called a tool.

1. In **Credentials**, create a **Bearer Auth** credential named `MindThread API key`. Paste only the key: n8n adds the word Bearer. Create the key on the [API key page](https://mindthread.tw/login?next=/settings/developers); start with a test key (`mt_test_`), which simulates every write.
2. Choose a node:
   - **MCP Client** runs one tool as a workflow step. Pick the tool from the **Tool** list.
   - **MCP Client Tool** goes under an **AI Agent** node's **Tool** connector, and the model picks the tool. In **Tools to Include**, choose **Selected** and tick only what the workflow needs (for example `list_accounts`, `generate_posts`, `publish`, `list_schedules`).
3. Set the same values in either node:
   - Endpoint (called **MCP Endpoint URL** in MCP Client): `https://mindthread.tw/api/mcp`
   - Server Transport: **HTTP Streamable**
   - Authentication: **Bearer Auth**, credential `MindThread API key`
4. Test it with `list_accounts`. You should see your own Threads account. A filled **Tool** list is not proof, because MindThread lists its tools even with a wrong key.

If you see only **SSE Endpoint**, the MCP Client Tool node is an old version: delete it and add it again. If the run fails with `Unauthorized. AI assistants (Claude, ChatGPT, Muse)…`, the key is missing, wrong or revoked.

## 2. Call the REST API with HTTP Request nodes

Import [`mindthread-schedule-post.workflow.json`](mindthread-schedule-post.workflow.json) (**Workflows → Import from file**), create a **Header Auth** credential (Name `Authorization`, Value `Bearer ` followed by your key), select it on both HTTP Request nodes, and run it. It lists your accounts and schedules a post on the first account one hour from now.

Useful endpoints (base `https://mindthread.tw/api/v1`, all with the same credential):

| Goal | Method and path | Body or query |
|------|-----------------|---------------|
| List accounts | `GET /accounts` | |
| Draft posts | `POST /content/generate` | `{ "topic": "…", "account_id": "…", "count": 3 }` |
| Publish now or schedule | `POST /content/publish` | `{ "account_id": "…", "text": "…", "publish_now": true }` or `"publish_at": "2026-11-01T09:00:00+08:00"`; images with `"media_urls": [ … ]` |
| Add to the queue | `POST /library` | `{ "account_id": "…", "items": [ { "text": "…" } ] }` |
| Scheduled posts | `GET /schedules?account_id=…` | |
| Replies waiting for review | `GET /patrol/cloud/pending?account_id=…` | |
| Insights | `GET /analytics/insights?account_id=…&period=7d` | |
| Events (poll instead of webhooks) | `GET /events?since=<iso>` | |

Responses are `{ "ok": true, "data": … }`; errors are `{ "error": { "code", "message", "request_id" } }`. A `403` with `approval_required` means the account owner has to confirm the action on mindthread.tw; `error.approval.human_url` is the link to send them. Full spec: https://mindthread.tw/api/v1/openapi.json
