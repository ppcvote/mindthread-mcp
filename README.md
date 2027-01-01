# MindThread MCP

## Connect in one minute

Try a Threads writing formula without a MindThread key or a post. [繁體中文](#繁體中文)

1. **Connect.** Pick [Claude](#claude-code), [ChatGPT](#chatgpt), [Cursor](#cursor), [VS Code](#vs-code), [Gemini CLI](#gemini-cli), [Codex](#codex) or [Cline](#cline). Some hosted clients require sign-in. For Claude Code, run the command below.
2. **Open a new chat** and ask “Call MindThread’s `list_formulas`. Show one formula and explain when to use it. Do nothing else.”
3. **Look for a formula ID and description.** That confirms a tool call. For your own Threads accounts, [sign in or set a key](#api-keys), then ask for `get_me` to verify access.

```bash
claude mcp add --transport http mindthread https://mindthread.tw/api/mcp
```

**Print every configuration** with `npx -y mindthread-mcp setup all` in a terminal. Use `setup cursor` for one app. The command prints examples and leaves your files alone. This checkout targets **mindthread-mcp 0.3.0**. If your npm version lacks `setup`, use the snippets below or [run the checkout](#build-and-test-from-source).

## Connect your app

MindThread can draft, schedule and publish Threads posts, review replies and read account insights. The hosted server at `https://mindthread.tw/api/mcp` determines the available tools. This package connects clients that launch a local command to that server over stdio. It needs Node.js 18.17+ and has no runtime dependencies.

Choose **one** setup. If a file already has servers, merge the `mindthread` entry into the existing section. Restart the client after editing. The examples below omit secrets. A client that inherits `MINDTHREAD_API_KEY` will use it.

### Claude Code

```bash
claude mcp add --transport http mindthread https://mindthread.tw/api/mcp
```

Use `/mcp` to check the connection. If prompted or when you need account access, run `claude mcp login mindthread` and review the requested permissions. [Claude Code reference](https://code.claude.com/docs/en/mcp)

### Claude web and desktop

Open [Connectors](https://claude.ai/customize/connectors), choose **Add custom connector**, paste the URL and follow the sign-in prompt.

```text
https://mindthread.tw/api/mcp
```

For a local demo in Claude Desktop, open **Settings → Developer → Edit Config** and paste into `claude_desktop_config.json`.

```json
{
  "mcpServers": {
    "mindthread": {
      "command": "npx",
      "args": ["-y", "mindthread-mcp"]
    }
  }
}
```

If Windows cannot find `npx`, use `"command": "cmd"` and `"args": ["/c", "npx", "-y", "mindthread-mcp"]`.

### ChatGPT

On the web, open [Plugins](https://chatgpt.com/plugins), select **+ → Add custom MCP server** and name it **MindThread**. Paste the public endpoint below. Choose **OAuth**, leave the client ID and secret blank, review the warning and create the plugin. Install it, sign in and select MindThread with `@` in a new chat.

```text
https://mindthread.tw/api/mcp
```

If the option is missing, check [availability and workspace permissions](https://developers.openai.com/plugins/deploy/connect-chatgpt). ChatGPT uses the hosted URL directly.

### Cursor

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=mindthread&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIm1pbmR0aHJlYWQtbWNwIl19)

Use the button or paste into [Cursor’s](https://cursor.com/docs/context/mcp) `~/.cursor/mcp.json` for all projects or `.cursor/mcp.json` for this project.

```json
{
  "mcpServers": {
    "mindthread": {
      "command": "npx",
      "args": ["-y", "mindthread-mcp"]
    }
  }
}
```

### VS Code

[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_MindThread-0098FF)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522mindthread%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmindthread.tw%252Fapi%252Fmcp%2522%257D)

The button uses HTTP. For the local bridge in a Copilot session, paste into `~/.copilot/mcp-config.json` or the workspace root’s `.mcp.json`.

```json
{
  "mcpServers": {
    "mindthread": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "mindthread-mcp"],
      "tools": ["*"]
    }
  }
}
```

If editing VS Code’s own `mcp.json` through **MCP: Open User Configuration**, use its `servers` format instead. [VS Code reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)

```json
{
  "servers": {
    "mindthread": {
      "type": "http",
      "url": "https://mindthread.tw/api/mcp"
    }
  }
}
```

### Gemini CLI

Paste into [Gemini CLI’s](https://geminicli.com/docs/tools/mcp-server/) `~/.gemini/settings.json`, restart Gemini and run `gemini mcp list`. If disabled, check the folder trust setting.

```json
{
  "mcpServers": {
    "mindthread": {
      "command": "npx",
      "args": ["-y", "mindthread-mcp"]
    }
  }
}
```

For account access with the [extension](GEMINI.md), remove any duplicate MindThread entry and run the following command once the extension is available on the repository’s default branch. It asks for a key. Update the key with `gemini extensions config mindthread MINDTHREAD_API_KEY`.

```bash
gemini extensions install https://github.com/ppcvote/mindthread-mcp
```

### Codex

```bash
codex mcp add mindthread --url https://mindthread.tw/api/mcp
```

Review any sign-in prompt. To sign in later, run `codex mcp login mindthread`. Check `codex mcp list` and start a new session. [Codex reference](https://developers.openai.com/codex/mcp)

### Cline

Open **MCP Servers → Configure → Configure MCP Servers**. In the CLI, edit `~/.cline/data/settings/cline_mcp_settings.json`.

```json
{
  "mcpServers": {
    "mindthread": {
      "command": "npx",
      "args": ["-y", "mindthread-mcp"]
    }
  }
}
```

Without Node.js, use [Cline’s Streamable HTTP format](https://docs.cline.bot/mcp/mcp-overview). Keep the explicit transport type.

```json
{
  "mcpServers": {
    "mindthread": {
      "type": "streamableHttp",
      "url": "https://mindthread.tw/api/mcp"
    }
  }
}
```

### Other clients

- **Antigravity CLI** can use `agy mcp add --type http mindthread https://mindthread.tw/api/mcp`. Check `/mcp` in the app.
- **OpenCode** can use `opencode mcp add mindthread --url https://mindthread.tw/api/mcp`, then `opencode mcp list`.
- **Meta Muse** can use the [hosted connector with OAuth](https://mindthread.tw/developers#muse-oauth). Check permissions before requesting changes.
- **n8n** supports the [MCP Client and MCP Client Tool nodes](integrations/n8n/). Select HTTP Streamable and store your key in a Bearer Auth credential.
- **Other stdio clients** can run `npx` with arguments `["-y", "mindthread-mcp"]`. A terminal running this command waits for JSON-RPC on stdin. Use Ctrl+C and run `npx -y mindthread-mcp setup` to pick a configuration.

### API keys

With no key, try `list_formulas` or `get_playbook` after `initialize` and `tools/list`. For account access, use your app’s OAuth sign-in or [create an API key](https://mindthread.tw/login?next=/settings/developers). Keep the key out of chat and version control.

For stdio, add this property alongside `command` and `args` in your private server entry. Replace the placeholder locally. For direct HTTP with a key, configure the client’s secret header as `Authorization: Bearer <key>`.

```json
{ "env": { "MINDTHREAD_API_KEY": "REPLACE_LOCALLY" } }
```

- A test key (`mt_test_`) can read real account data. Drafts are placeholders and writes are simulated. Approval notifications may still arrive.
- A live key (`mt_live_`) can change real data. Review permissions before enabling writes.

Restart the app and ask “Call `get_me` and summarize my permissions. List my Threads accounts with `list_accounts` and wait for me to choose.” If no account is linked, connect it on [MindThread](https://mindthread.tw) and check again.

## From draft to publication

> Read the selected account’s voice and write one draft introducing my brand. Show it to me without saving, scheduling or publishing it.

`generate_posts` drafts text. To save it privately, explicitly use `add_library` with `status=draft`. Omitting the status can queue it for automatic publication. Confirm the account, text, date and time zone with the user before scheduling.

| Result | What to tell the user |
|---|---|
| `draft` | The draft is ready. Nothing is scheduled or public. |
| `approval_required` or a pending approval | Waiting for you. Show the user `human_url`. Never confirm for them or resend the request. |
| `scheduled` | The post has a scheduled time. Verify it with `list_schedules`. Publication is still pending. |
| `published` | The post went live on Threads. |

Check `get_approval` with the original `approval_id`. An approved request can still fail. After execution, check `result.data` for the actual outcome and report any failure. For a held post, inspect `held_reason` before taking action.

Check for errors and `persisted: false` before reporting a change. The bridge adds short usage notes to recognized tools and status hints to some replies. Read the original `structuredContent` or JSON text for the actual result.

## Tools

This table is a snapshot of the public catalog on 2027-01-02. Check `tools/list` for current names and schemas. Direct HTTP clients receive the hosted descriptions.

<!-- TOOLS:START -->
| Tool | Title | Kind | What it does |
|------|-------|------|--------------|
| `get_me` | My plan and key | read | Verify the MindThread connection and permissions after client sign-in or API key setup without posting. Use list_accounts to check Threads accounts or connect_account_link to link one. |
| `list_accounts` | List connected accounts | read | List linked Threads accounts and confirm the target account_id without posting. Use get_me for permissions or connect_account_link for a missing account. |
| `get_material` | Get brand material | read | Read existing brand material and sourced facts without posting. Use build_material only to rebuild them. |
| `build_material` | Build brand material | write | Rebuild brand material from the brand website and notes only on request, without publishing. Use get_material for research. |
| `get_account_settings` | Get account settings | read | Read one account's brand voice, posting times and rules without posting. Use update_account_settings only for requested changes. |
| `update_account_settings` | Update account settings | write | Change one account's rules or posting times, which can affect future posts without publishing now. Read get_account_settings before editing and preserve other rules when replacing content_rules. |
| `list_guardrail_changes` | Guardrail change history | read | Inspect guardrail history without publishing. Use get_account_settings for current rules. |
| `list_account_settings` | List account settings (bulk) | read | Compare settings across accounts without posting. Use get_account_settings for one account. |
| `preview_account_settings` | Preview bulk settings changes | read | Preview bulk changes without saving or posting. Use apply_account_settings only after review. |
| `apply_account_settings` | Apply bulk settings changes | write | Save bulk changes that can affect future posting without posting now. Use preview_account_settings for a dry run. |
| `revert_account_settings_batch` | Undo a bulk settings batch | write | Restore previous settings within 24 hours of a batch, affecting future posting without publishing now. Check get_account_settings_batch before reverting. |
| `get_account_settings_batch` | Get a bulk settings batch | read | Inspect a settings batch and whether it can be undone without changing settings or posting. Use revert_account_settings_batch to undo it. |
| `generate_posts` | Generate post drafts | write | Write 1 to 5 drafts in the account's voice without scheduling or publishing. To save existing text use add_library with status=draft, or use schedule_text for timed publication. |
| `publish` | Publish or schedule a post | write | Post publicly now with publish_now=true or schedule media such as a photo carousel with publish_at and a time zone offset. Use schedule_text for future text only or add_library with status=draft to save privately. |
| `schedule_text` | Schedule a text post | write | Schedule existing text for public posting with publish_at (ISO 8601 with offset) or auto_optimize_time=true, never both. Use publish for media or immediate posting, add_library for regular slots and generate_posts for drafts. |
| `list_schedules` | List scheduled posts | read | Check scheduled posts and times before planning or rescheduling, without publishing. Inspect held_reason for held posts before retrying and use cancel_schedule only to stop a schedule. |
| `cancel_schedule` | Cancel a scheduled post | write | Cancel a scheduled post by ID to prevent publication and keep a draft instead of deleting it with delete_library_item. To reschedule, save the original from list_schedules and confirm cancellation before schedule_text or publish. |
| `list_library` | List library items | read | Inspect drafts, queued items and published posts without posting. Use list_schedules for dated schedules. |
| `add_library` | Add library items | write | Save new content privately with status=draft because the default status=queued publishes automatically at regular slots. Use bulk_queue_library for existing drafts, schedule_text for exact text times or publish for immediate posts. |
| `delete_library_item` | Delete a library item | write | Permanently delete a library item without publishing it. Use cancel_schedule to keep a scheduled post as a draft. |
| `approve_library_item` | Approve a draft into the queue | write | Queue one draft for automatic publication at regular slots. Use bulk_queue_library for several drafts or update_library_item for edits. |
| `update_library_item` | Update a library item | write | Edit a library item or its position, keeping status=draft for private storage. Use approve_library_item only for automatic publication. |
| `get_cloud_patrol` | Get cloud patrol settings | read | Check cloud patrol status without sending replies or enabling patrol. OAuth cannot enable it through set_cloud_patrol, so ask the owner to enable it on the website. |
| `set_cloud_patrol` | Set cloud patrol | write | Check get_cloud_patrol before enabling outreach that can send public replies. OAuth cannot enable patrol, and patrol cannot rank competitors. |
| `cloud_patrol_log` | Cloud patrol reply log | read | Read sent patrol replies without posting. Use cloud_patrol_stats for performance. |
| `cloud_patrol_stats` | Cloud patrol results | read | Measure patrol reply performance without posting. Use cloud_patrol_log for reply text. |
| `list_pending_replies` | List drafted replies awaiting review | read | Review outreach replies waiting for approval without sending anything. Use approve_pending_reply only with permission to send or reject_pending_reply to discard. |
| `approve_pending_reply` | Send a drafted reply | write | Send a public outreach reply now only after confirming the draft and permission to send. For review use list_pending_replies, for dismissal use reject_pending_reply, and for comments on your own posts use neither. |
| `reject_pending_reply` | Reject a drafted reply | write | Reject an outreach draft without sending it. Review with list_pending_replies or send with approve_pending_reply. |
| `list_events` | List recent events | read | Check recent publication or failure events without posting. Use list_schedules for upcoming posts. |
| `get_top_posts` | Get top posts | read | Rank your own linked account's posts by engagement or views without posting. Competitor trends are unavailable, so use analytics_insights for account totals. |
| `save_brand_doc` | Save a brand document | write | Save a revised brand guide or content document without posting. Check the current version with get_brand_doc and use its version for conflict checks when supported. |
| `get_brand_doc` | Get a brand document | read | Read a saved brand guide and its version without editing or posting. Use save_brand_doc for revisions or get_account_settings for the active voice. |
| `analytics_insights` | Account insights | read | Read account metrics for 7d or 30d without posting and compare weeks only when both periods are available. Use get_top_posts for individual post rankings. |
| `list_formulas` | List content formulas | read | Browse writing formulas without drafting or posting. Use generate_posts to write drafts. |
| `get_playbook` | Operating playbook | read | Read operating instructions without posting. Use get_me to verify actual permissions. |
| `connect_account_link` | Get a link to connect a new account | write | Request a link to connect a new Threads account without posting after get_me verifies MindThread access. Once the user grants consent in their browser, verify the account with list_accounts. |
| `disable_this_key` | Disable this connection | write | Permanently revoke this connection without posting. Use get_me to inspect access before revoking. |
| `get_my_usage` | My usage and call log | read | Read this connection's usage and call log without posting. Use get_me for permissions. |
| `get_approval` | Check a confirmation request | read | Check a pending request with the original approval_id without executing or publishing anything. Check the execution result and list_schedules after approval without resubmitting or confirming for the user. |
| `bulk_archive_library` | Archive library items in bulk | write | Archive library items without publishing. Use bulk_delete_library only for permanent removal. |
| `bulk_delete_library` | Delete library items in bulk | write | Permanently remove library items without posting. Use bulk_archive_library to archive instead. |
| `bulk_queue_library` | Queue library items in bulk | write | Queue existing drafts by ID for automatic publication at regular posting times. Use add_library for new content or approve_library_item for one draft. |
<!-- TOOLS:END -->

## Configuration

- `MINDTHREAD_API_KEY` is optional. The bridge sends it as a Bearer token to the configured endpoint. Logs show the type and length.
- `MINDTHREAD_MCP_URL` overrides the destination for **all requests and the key**. Use a trusted HTTPS endpoint. HTTP is limited to localhost. The bridge refuses redirects.
- Diagnostic output goes to stderr. In bridge mode stdout carries JSON-RPC messages.

## Troubleshooting

| What you see | Next step |
|---|---|
| No output after starting `npx` | The bridge is waiting for a client. [Pick a configuration](#connect-your-app) and try `list_formulas`. |
| `MINDTHREAD_API_KEY is not set` or `Unauthorized` | [Sign in or configure a key](#api-keys), restart and call `get_me`. A tool list does not prove account access. |
| Rejected or malformed key | [Check the key](https://mindthread.tw/login?next=/settings/developers), remove spaces or replace a revoked key, then restart. |
| `insufficient_scope` | Review the returned permission and the [key settings](https://mindthread.tw/login?next=/settings/developers) with the owner. |
| `rate_limit_exceeded` | Wait for `reset_at` and reduce polling. After a daily limit the bridge holds affected calls, including batch members, until reset. See [limits](https://mindthread.tw/developers). |
| Network error, redirect or incomplete response | Reset the URL to `https://mindthread.tw/api/mcp`, check connectivity and verify any prior write before retrying. |

## Build and test from source

```bash
npm ci
npm run build
node dist/index.js setup all
npm test
```

To use this build, replace `npx` with `node` and use the absolute path to `dist/index.js` as the sole argument. `npm test` runs offline. `npm run test:live` sends read requests to MindThread. `npm run tools-table -- --write` refreshes the public catalog.

[Examples](examples/) · [Agent install guide](llms-install.md) · [Multiple accounts](docs/multi-account.md) · [REST API](https://mindthread.tw/developers) · [CLI](https://github.com/ppcvote/mindthread-cli)

## 繁體中文

### 一分鐘接上

1. 從[用戶端清單](#connect-your-app)選你用的工具，或在終端機執行 `npx -y mindthread-mcp setup all`，複製對應的設定。桌面版用本機指令時需要 Node.js 18.17 以上，部分遠端連線會請你登入。
2. 重新開啟用戶端，對 AI 說「請用 MindThread 的 `list_formulas` 列出一種寫作公式，說明適合用在哪裡，先不要發文。」看到公式代號和說明，就代表工具能用。
3. 要用自己的帳號時，請登入或到[金鑰頁](https://mindthread.tw/login?next=/settings/developers)建立金鑰，在用戶端私下設定 `MINDTHREAD_API_KEY`。重新啟動後，請 AI 用 `get_me` 確認權限，再用 `list_accounts` 列出帳號讓你選。

測試金鑰可能讀到真實帳號資料，草稿是範例文字，寫入只會模擬，你仍可能收到確認通知。使用正式金鑰時，可以說「先寫一篇品牌介紹草稿給我看，不要排程或發布。」用 `add_library` 存草稿要指定 `status=draft`，省略可能會自動排入發文佇列。

收到確認連結代表還在等你核准。你確認後，請 AI 用原本的 `approval_id` 查 `get_approval` 的執行結果。已排程的貼文還沒公開，請確認回傳狀態為 `published`。另見[多帳號操作說明](docs/multi-account.zh-TW.md)。

## License

MIT © Ultra Lab
