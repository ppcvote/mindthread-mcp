# MindThread MCP: the Threads scheduler built for AI agents

## Your first draft in three steps

1. **Connect your AI app.** [Choose your app](#connect-your-app) and sign in to MindThread or configure an API key. Verify access with `get_me`. Anyone can browse the tool list.
2. **Link your Threads account.** Check `list_accounts`. If the account is missing, link it on [mindthread.tw](https://mindthread.tw) or open the link from `connect_account_link` yourself. Confirm the handle and `account_id`.
3. **Write one draft.** Use `generate_posts` to draft without publishing. To save existing text privately with `add_library`, specify `status=draft`. The default `queued` publishes automatically.

Paste these prompts into your AI app one at a time.

> Check my MindThread connection and show me what you have permission to do.

> List my linked Threads accounts and let me choose one. If none are linked, show me how to connect one.

> Read my chosen account's voice and write one draft introducing my brand. Show it to me without queuing, scheduling or publishing it.

[![ppcvote/mindthread-mcp MCP server](https://glama.ai/mcp/servers/ppcvote/mindthread-mcp/badges/score.svg)](https://glama.ai/mcp/servers/ppcvote/mindthread-mcp)
[![MindThread MCP connector](https://glama.ai/mcp/connectors/io.github.ppcvote/mindthread/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.ppcvote/mindthread)

For Claude Code, sign up at [mindthread.tw](https://mindthread.tw) and run these commands to connect without an API key.

```bash
claude mcp add --transport http mindthread https://mindthread.tw/api/mcp
claude mcp login mindthread
```

The second line opens your browser: sign in to MindThread and press **Allow**. (Inside Claude Code you can also run `/mcp`, pick `mindthread` and sign in there.)

**Other apps:** [Claude web and desktop](#claude-web-and-desktop) · [ChatGPT](#chatgpt) · [Codex](#codex) · [Cursor](#cursor) · [VS Code](#vs-code-github-copilot) · [Gemini CLI and Antigravity CLI](#gemini-cli-and-antigravity-cli) · [Meta Muse](#meta-muse) · [anything else](#any-other-mcp-client)

One-click install for editors (these two ask for a [free API key](#api-keys)):

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=mindthread&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIm1pbmR0aHJlYWQtbWNwIl0sImVudiI6eyJNSU5EVEhSRUFEX0FQSV9LRVkiOiJQQVNURV9ZT1VSX0tFWSJ9fQ%3D%3D) [![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_MindThread-0098FF)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522mindthread%2522%252C%2522type%2522%253A%2522stdio%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522mindthread-mcp%2522%255D%252C%2522env%2522%253A%257B%2522MINDTHREAD_API_KEY%2522%253A%2522%2524%257Binput%253Amindthread-key%257D%2522%257D%252C%2522inputs%2522%253A%255B%257B%2522type%2522%253A%2522promptString%2522%252C%2522id%2522%253A%2522mindthread-key%2522%252C%2522description%2522%253A%2522MindThread%2520API%2520key%2522%252C%2522password%2522%253Atrue%257D%255D%257D)

MindThread lets Claude, ChatGPT, Cursor or any MCP client write, schedule and publish Threads posts, review drafted replies and read insights for your accounts, through Meta's official Threads API. 40+ tools, and permission controls so the agent asks before it posts.

[繁體中文說明在下方](#繁體中文)

## What your agent can do

- **Write**: generate 1 to 5 drafts in the account's voice (persona, brand material, content formulas), or threads of 2 to 10 parts.
- **Schedule and publish**: text, single image, carousel (2 to 10 images) or video, now or at an exact time; or drop posts into a queue that publishes at the account's own time slots.
- **Stay on-brand in code**: content rules (length, banned phrases, no hashtags, only numbers from your fact list) are enforced by the server, not just suggested in a prompt.
- **Reply where it matters**: cloud patrol searches Threads for your keywords and drafts replies; your agent lists the drafts and approves or rejects each one.
- **Measure**: views, likes, replies and followers per account, plus the results of patrol replies.
- **Research and plan** (MindThread API 1.22.0): rank the best posts of an account you connected (`get_top_posts`; the Threads API only returns insights for the authorized user's own posts, so other people's accounts cannot be read) and keep brand, content and content-map documents on MindThread (`save_brand_doc`, `get_brand_doc`, last 20 versions kept).
- **Stay in control**: every key has per-permission `allow`, `ask` or `deny`. With `ask`, the post waits until you confirm it on mindthread.tw, and the agent gets a link to hand you instead of posting.

## From draft to publication

Confirm the account, text, date and time zone before scheduling. Check `get_me` for this connection's permissions. Use `schedule_text` for timed text or `publish` for media or immediate publication. Read `structuredContent` first, falling back to JSON in `content`. Check errors and `persisted: false` before reporting success.

| Result | What to tell the user |
|---|---|
| `draft` | The draft is ready. Nothing is scheduled or public. |
| `approval_required` or a pending approval | Waiting for you. Show the user `human_url`. Never confirm for them or resend the request. |
| `scheduled` | The post has a scheduled time. Verify it with `list_schedules`. Publication is still pending. |
| `published` | The post went live on Threads. |

Check `get_approval` with the original `approval_id`. An approved request can still fail. After execution, check `result.data` for the actual outcome and report any failure. For a held post, inspect `held_reason` before taking action.

## Connect your app

Every app reaches the same server, `https://mindthread.tw/api/mcp`. Some can sign in with your MindThread account; the others need an [API key](#api-keys).

| App | How | Sign in or key |
|-----|-----|----------------|
| [Claude Code](#claude-code) | two commands | sign in |
| [Claude web and desktop](#claude-web-and-desktop) | custom connector | sign in |
| [ChatGPT](#chatgpt) (web) | custom MCP server | sign in |
| [Codex](#codex) | one command | sign in |
| [Meta Muse](#meta-muse) | custom connector | sign in |
| [Cursor](#cursor) | install button | key |
| [VS Code](#vs-code-github-copilot) | install button | key |
| [Gemini CLI and Antigravity CLI](#gemini-cli-and-antigravity-cli) | one command | key |

### API keys

Skip this if your app signs in. Otherwise open **Settings → API keys** on [mindthread.tw](https://mindthread.tw) and create one:

- **Live key** (`mt_live_…`): real drafts, real schedules, real posts. Generating a draft does not publish it.
- **Test key** (`mt_test_…`): a safe place to try the calls. Reads can show real data. Writes are simulated and nothing reaches Threads, though approval notifications may still arrive. **Drafts from a test key are placeholder text**, such as `[TEST] Generated content #1 for topic: "coffee"`, not AI writing. To see what MindThread really writes, use a live key or sign in.

Every plan includes API access (October 2026: free plan 50 calls a day per live key; test keys share a 500-a-day sandbox). Current limits: [mindthread.tw/developers](https://mindthread.tw/developers).

In the examples below, replace `mt_live_your_key` with your key.

### Claude Code

```bash
claude mcp add --transport http mindthread https://mindthread.tw/api/mcp
claude mcp login mindthread
```

This adds MindThread to the current project. Put `--scope user` after `add` to have it in every project. With an API key instead of signing in:

```bash
claude mcp add --transport http mindthread https://mindthread.tw/api/mcp --header "Authorization: Bearer mt_live_your_key"
```

Reference: [Claude Code MCP docs](https://code.claude.com/docs/en/mcp).

### Claude web and desktop

1. Open [Connectors](https://claude.ai/customize/connectors) and choose **Add → Add custom connector**.
2. Enter `https://mindthread.tw/api/mcp`, press **Continue**, then **Add**.
3. Sign in to MindThread and press **Allow**.

Custom connectors work on every Claude plan; the Free plan is limited to one. On Team and Enterprise, an owner adds the connector first, then each member presses **Connect**. Reference: [Claude Help Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).

To run it locally in Claude Desktop with a key instead, edit `claude_desktop_config.json` (Settings → Developer → Edit Config):

```json
{
  "mcpServers": {
    "mindthread": {
      "command": "npx",
      "args": ["-y", "mindthread-mcp"],
      "env": { "MINDTHREAD_API_KEY": "mt_live_your_key" }
    }
  }
}
```

On Windows, if Claude cannot find `npx`, use `"command": "cmd"` and `"args": ["/c", "npx", "-y", "mindthread-mcp"]`.

### ChatGPT

On the web (custom MCP servers cannot be added on mobile):

1. Open [ChatGPT Plugins](https://chatgpt.com/plugins), select the plus button, then **Add custom MCP server**.
2. Name it `MindThread` and enter `https://mindthread.tw/api/mcp` as the server URL.
3. Choose **OAuth** for authentication. Leave the client ID and secret empty.
4. Read the risk warning, select **I understand and want to continue**, then **Create as a plugin**.
5. Install the plugin, sign in to MindThread and press **Allow**. In a new chat, type `@` and pick MindThread.

Not every ChatGPT account can add one: OpenAI lists Business, Enterprise and Edu, where admins control who may do it. Reference: [OpenAI's guide](https://developers.openai.com/api/docs/guides/custom-mcp-server) and [availability](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).

### Codex

```bash
codex mcp add mindthread --url https://mindthread.tw/api/mcp
```

Codex detects the sign-in and opens your browser: sign in to MindThread and press **Allow**. The page says `chatgpt.com` wants to connect, and names the app as Codex: that is the one you just started. To sign in later, run `codex mcp login mindthread`. The Codex CLI, its IDE extension and the ChatGPT desktop app share this setup.

If the sign-in does not go through, update Codex (older versions use a callback address MindThread does not accept), or use a key:

```bash
codex mcp add mindthread --env MINDTHREAD_API_KEY=mt_live_your_key -- npx -y mindthread-mcp
```

Reference: [Codex MCP docs](https://developers.openai.com/codex/mcp).

### Meta Muse

Ask Muse to create a custom connector for `https://mindthread.tw/api/mcp` with OAuth sign-in. If it asks for a client ID, enter `meta-muse` (there is no secret). Then open the MindThread sign-in link Muse gives you and press **Allow**. Muse connections are read only by default. To write or schedule, ask Muse to reconnect with write access, then tick **Also allow writing** on the MindThread page. Steps: [mindthread.tw/developers#muse-oauth](https://mindthread.tw/developers#muse-oauth).

### Cursor

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=mindthread&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIm1pbmR0aHJlYWQtbWNwIl0sImVudiI6eyJNSU5EVEhSRUFEX0FQSV9LRVkiOiJQQVNURV9ZT1VSX0tFWSJ9fQ%3D%3D)

The button opens Cursor and shows the server before installing it. Replace `PASTE_YOUR_KEY` with your [API key](#api-keys), there or afterwards in `~/.cursor/mcp.json`. The button uses the local package, so it needs Node.js 18.17 or newer.

Without Node.js, put this in `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "mindthread": {
      "url": "https://mindthread.tw/api/mcp",
      "headers": { "Authorization": "Bearer mt_live_your_key" }
    }
  }
}
```

Signing in without a key is not available in Cursor yet. Reference: [Cursor MCP docs](https://cursor.com/docs/context/mcp) (they now use the name Grok Build).

### VS Code (GitHub Copilot)

[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_MindThread-0098FF)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522mindthread%2522%252C%2522type%2522%253A%2522stdio%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522mindthread-mcp%2522%255D%252C%2522env%2522%253A%257B%2522MINDTHREAD_API_KEY%2522%253A%2522%2524%257Binput%253Amindthread-key%257D%2522%257D%252C%2522inputs%2522%253A%255B%257B%2522type%2522%253A%2522promptString%2522%252C%2522id%2522%253A%2522mindthread-key%2522%252C%2522description%2522%253A%2522MindThread%2520API%2520key%2522%252C%2522password%2522%253Atrue%257D%255D%257D)

The button opens VS Code and shows the server before installing it. VS Code then asks for your [API key](#api-keys). The button uses the local package, so it needs Node.js 18.17 or newer.

Without Node.js, put this in `.vscode/mcp.json`. It asks for the key too:

```json
{
  "inputs": [
    { "type": "promptString", "id": "mindthread-key", "description": "MindThread API key", "password": true }
  ],
  "servers": {
    "mindthread": {
      "type": "http",
      "url": "https://mindthread.tw/api/mcp",
      "headers": { "Authorization": "Bearer ${input:mindthread-key}" }
    }
  }
}
```

Signing in without a key is not available in VS Code yet. Reference: [VS Code MCP docs](https://code.visualstudio.com/docs/agent-customization/mcp-servers).

### Gemini CLI and Antigravity CLI

```bash
# Gemini CLI
gemini mcp add --scope user --transport http --header "Authorization: Bearer mt_live_your_key" mindthread https://mindthread.tw/api/mcp

# Antigravity CLI
agy mcp add --type http -H "Authorization: Bearer mt_live_your_key" mindthread https://mindthread.tw/api/mcp
```

Google moved free, AI Pro and AI Ultra accounts from Gemini CLI to Antigravity CLI in June 2026, so use the second line if you are on one of those. Check with `gemini mcp list` or `agy mcp list`. Signing in without a key is not available in either yet. Reference: [Gemini CLI](https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md) and [Antigravity](https://antigravity.google/docs/mcp) MCP docs.

### Any other MCP client

- Streamable HTTP: `https://mindthread.tw/api/mcp`, header `Authorization: Bearer <key>` (also accepted as `X-API-Key`).
- stdio, for clients that only start servers with a command: command `npx`, args `-y mindthread-mcp`, env `MINDTHREAD_API_KEY`. This package forwards every message to the same endpoint, so the tools are identical.

Without a key, `initialize`, `tools/list`, `get_playbook` and `list_formulas` still work, so you can look around first.

## Example prompts

- "What can MindThread do? Read the playbook first." (`get_playbook`)
- "Write 3 posts about saving for a first home in @mybrand's voice. Don't post anything yet." (`generate_posts`)
- "Queue new posts 1 and 3 for my usual slots and schedule text 2 for Friday at 20:00 Taipei time." (`add_library`, `schedule_text`)
- "Any drafted replies waiting for me? Show them one by one." (`list_pending_replies`)
- "How did @mybrand do in the last 7 days compared with the 7 days before?" (`analytics_insights`)
- "Rank the 20 best posts of @mybrand by engagement and summarize my core ideas and voice into a content document." (`get_top_posts`, `save_brand_doc`)
- Three Traditional Chinese prompt templates (best posts, brand interview, content map): [mindthread-cli README](https://github.com/ppcvote/mindthread-cli#research-plan-and-schedule-in-claude) and [mindthread.tw/developers#prompt-templates](https://mindthread.tw/developers#prompt-templates).
- "Set cloud patrol keywords to 'first home', 'mortgage', 'rent vs buy', at most 10 replies a day, and hold every reply for my review." (`set_cloud_patrol`)

## Tools

This public catalog snapshot uses the same short descriptions as the stdio bridge. Run `npm run tools-table` to refresh the table. Direct HTTP clients receive the hosted descriptions. Check the signed-in tool list for available tools and parameters.

The public tool list was captured on 2026-12-18 (43 tools). Your client's `tools/list` always shows the server's current set.

<!-- TOOLS:START -->
| Tool | Title | Kind | What it does |
|------|-------|------|--------------|
| `get_me` | My plan and key | read | Verify the MindThread connection and permissions after client sign-in or API key setup without posting. Use list_accounts to check Threads accounts or connect_account_link to link one. |
| `list_accounts` | List connected accounts | read | List linked Threads accounts and confirm the target account_id without posting. Use get_me for permissions or connect_account_link for a missing account. |
| `get_material` | Get brand material | read | Read existing brand material and sourced facts without posting. Use build_material only to rebuild them. |
| `build_material` | Build brand material | write | Rebuild brand material from the brand website and notes only on request, without publishing. Use get_material for research. |
| `get_account_settings` | Get account settings | read | Read one account's brand voice, posting times and rules without posting. Use update_account_settings only for requested changes. |
| `update_account_settings` | Update account settings | write | Change one account's rules or posting times, which can affect future posts without publishing now. Read get_account_settings first and preserve other rules when replacing content_rules. |
| `list_guardrail_changes` | Guardrail change history | read | Inspect guardrail history without publishing. Use get_account_settings for current rules. |
| `list_account_settings` | List account settings (bulk) | read | Compare settings across accounts without posting. Use get_account_settings for one account. |
| `preview_account_settings` | Preview bulk settings changes | read | Preview bulk changes without saving or posting. Use apply_account_settings only after review. |
| `apply_account_settings` | Apply bulk settings changes | write | Save bulk changes that can affect future posting without posting now. Use preview_account_settings for a dry run. |
| `revert_account_settings_batch` | Undo a bulk settings batch | write | Restore previous settings within 24 hours of a batch, affecting future posting without publishing now. Check get_account_settings_batch first. |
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
| `get_top_posts` | Get top posts | read | Rank your own linked account's best posts by engagement or views without posting. Competitor trends are unavailable, so use analytics_insights for account totals. |
| `save_brand_doc` | Save a brand document | write | Save a revised brand guide or content document without posting. Check the current version with get_brand_doc first and use its version for conflict checks when supported. |
| `get_brand_doc` | Get a brand document | read | Read a saved brand guide and its version without editing or posting. Use save_brand_doc for revisions or get_account_settings for the active voice. |
| `analytics_insights` | Account insights | read | Read account metrics for 7d or 30d without posting and compare weeks only when both periods are available. Use get_top_posts for individual post rankings. |
| `list_formulas` | List content formulas | read | Browse writing formulas without drafting or posting. Use generate_posts to write drafts. |
| `get_playbook` | Operating playbook | read | Read operating instructions without posting. Use get_me to verify actual permissions. |
| `connect_account_link` | Get a link to connect a new account | write | Request a link to connect a new Threads account without posting after get_me verifies MindThread access. Once the user grants consent in their browser, verify the account with list_accounts. |
| `disable_this_key` | Disable this connection | write | Permanently revoke this connection without posting. Use get_me to inspect access first. |
| `get_my_usage` | My usage and call log | read | Read this connection's usage and call log without posting. Use get_me for permissions. |
| `get_approval` | Check a confirmation request | read | Check a pending request with the original approval_id without executing or publishing anything. Check the execution result and list_schedules after approval without resubmitting or confirming for the user. |
| `bulk_archive_library` | Archive library items in bulk | write | Archive library items without publishing. Use bulk_delete_library only for permanent removal. |
| `bulk_delete_library` | Delete library items in bulk | write | Permanently remove library items without posting. Use bulk_archive_library to archive instead. |
| `bulk_queue_library` | Queue library items in bulk | write | Queue existing drafts by ID for automatic publication at regular posting times. Use add_library for new content or approve_library_item for one draft. |
<!-- TOOLS:END -->

## Safety and control

- **Permissions per key.** Each permission (read, write drafts, schedule, publish now, send replies, turn cloud patrol on, connect accounts, loosen guardrails, webhooks) is `allow`, `ask` or `deny`, set in Settings → API keys. `ask` means the agent receives `approval_required` with a link for you; the action runs only after you confirm on mindthread.tw.
- **Things only you do on the website.** Undoing a guardrail change is always yours. Turning cloud patrol on is never granted to a connection that signs in (Claude, ChatGPT, Codex, Muse), and an API key needs that permission set explicitly.
- **Content rules run in code.** `enforce: "block"` makes the server refuse a post that breaks the rules, whatever the model wrote.
- **Kill switch.** `disable_this_key` permanently disables the key in use. You can also revoke keys and connections in Settings.
- **Official API only.** Posting and replies go through Meta's official Threads API. MindThread never asks for your Threads password.
- **Your key stays local.** In stdio mode the key is read from the `MINDTHREAD_API_KEY` environment variable and sent only to `mindthread.tw`, or to the endpoint in `MINDTHREAD_MCP_URL` if you set one. When that endpoint is not `mindthread.tw` or this machine, the first log line says so: `MINDTHREAD_API_KEY will be sent to <host>`. It is never printed: logs show only its type and length (for example `key: mt_live_ type, N characters`). 0.2.0 on npm shows the first 8 and last 4 characters instead.

## Configuration

| Variable | Required | Meaning |
|----------|----------|---------|
| `MINDTHREAD_API_KEY` | for any tool that touches your accounts | `mt_live_…` or `mt_test_…` |
| `MINDTHREAD_MCP_URL` | no | Endpoint override, default `https://mindthread.tw/api/mcp`. Use exactly that address (no `www.`, no user name or password); a redirect is reported, not followed |

Requires Node.js 18.17 or newer. No runtime dependencies.

## Troubleshooting

- **"MINDTHREAD_API_KEY is not set"**: add the key to the `env` block of this server in your client config, then restart the client.
- **"MindThread rejected the key"**: the key is wrong, revoked or disabled. Create a new one in Settings → API keys.
- **`approval_required`** means the request is waiting for you. Review the link yourself, then ask the agent to [check the outcome](#from-draft-to-publication).
- **`insufficient_scope`**: that permission is set to `deny` for this key. The error's `fix` field names the setting to change.
- **`rate_limit_exceeded`**: daily or per-minute limit reached; the error says when it resets. Most tool calls count against the key's daily quota, including polls (`list_events`, `list_pending_replies`): on the free plan (50 calls a day) poll every 30 minutes or slower, or use a webhook. After a daily limit the bridge (0.2.1 and later) holds tool calls until the reset (00:00 Asia/Taipei) and answers them itself with the same error (`held_locally: true`), so an agent loop cannot keep hitting MindThread; `get_playbook`, `list_formulas`, `get_approval` and `disable_this_key` still go through. 0.2.1 (not on npm yet) holds only single calls: a `tools/call` inside a JSON-RPC batch is still sent. Holding calls inside a batch too is in this repository (Unreleased), not yet on npm.
- **"MINDTHREAD_API_KEY contains spaces or characters that are not plain ASCII"**: the key was pasted with a space, a full-width character or a placeholder. Copy it again from Settings → API keys.
- **"Cannot reach MindThread at <host>"**: the network or `MINDTHREAD_MCP_URL`. The message names only the host; the startup log line shows the endpoint without any query.
- **"MindThread at <host> answered HTTP 308, a redirect to <other host>"**: the server was reached, but the address in `MINDTHREAD_MCP_URL` is not the one it serves. The bridge never follows a redirect (it would resend your tool arguments to the new address), so nothing was sent there. The usual cause is a `www.` address such as `https://www.mindthread.tw/api/mcp`. Set `MINDTHREAD_MCP_URL` to `https://mindthread.tw/api/mcp`, or remove the variable (that address is the default), and restart your MCP client.
- **"MINDTHREAD_MCP_URL is not a valid https URL without a user name or password"**: the address must not contain `user:password@`. Remove that part; the key goes in `MINDTHREAD_API_KEY`.
- Logs go to stderr (Claude Desktop: Settings → Developer → Open Logs Folder). stdout carries only MCP messages.

## Build and test from source

```bash
git clone https://github.com/ppcvote/mindthread-mcp
cd mindthread-mcp
npm ci          # dev dependencies only: TypeScript and Node types
npm run build   # tsc, writes dist/
npm test        # builds, then runs the offline tests against a local mock server
```

`npm test` sends nothing to mindthread.tw. Two scripts do call the live server: `npm run test:live` (read-only checks through the built bridge) and `npm run tools-table` (regenerates the Tools table from `tools/list`).

To use your build in a client, replace `npx -y mindthread-mcp` with `node /path/to/mindthread-mcp/dist/index.js`, for example `"command": "node", "args": ["/path/to/mindthread-mcp/dist/index.js"]`.

## Versions

`npx -y mindthread-mcp` runs the version on npm, which is currently 0.2.0. This README describes the code in this repository (0.2.1 plus the changes listed under Unreleased in [CHANGELOG.md](CHANGELOG.md)), which is not published yet. The tools are the same on both because they come from the hosted server. What 0.2.0 does not have: holding tool calls locally after a daily rate limit (`held_locally`), so each further call still reaches MindThread and gets 429; and the Unreleased fixes (the startup log shows only the key type and length, a hold also covers batches, error messages name only the endpoint's host). To run this repository's code instead, see [Build and test from source](#build-and-test-from-source).

## Also available

- **CLI** for scripts and agents that prefer shell commands: [mindthread-cli](https://github.com/ppcvote/mindthread-cli) (`npx mindthread-cli`).
- **Several Threads accounts, one assistant**: a weekly routine to copy, and how to avoid posting to the wrong account. [English](docs/multi-account.md) · [繁體中文](docs/multi-account.zh-TW.md)
- **Examples for your own agent**: one-file programs for the OpenAI Agents SDK, LangChain and the Vercel AI SDK, in [examples/](examples/).
- **REST API**: OpenAPI 3.1 at [mindthread.tw/api/v1/openapi.json](https://mindthread.tw/api/v1/openapi.json), docs at [mindthread.tw/developers](https://mindthread.tw/developers), agent guide at [mindthread.tw/llms.txt](https://mindthread.tw/llms.txt).

## 繁體中文

MindThread 是給 AI agent 用的 Threads 排程器。接上之後，Claude、ChatGPT、Cursor 或任何支援 MCP 的工具，都能替你的 Threads 帳號寫文、排程、發文（文字、單圖、輪播、影片）、審核雲端海巡的回覆草稿、看觀看與互動數據。全程走 Meta 官方 Threads API，不需要你的 Threads 密碼。

如果你用 Claude Code，可以直接登入，不用金鑰。先到 [mindthread.tw](https://mindthread.tw) 註冊，接著在終端機貼上這兩行。登入後，再到 MindThread 綁定你要使用的 Threads 帳號。

```bash
claude mcp add --transport http mindthread https://mindthread.tw/api/mcp
claude mcp login mindthread
```

第二行會打開瀏覽器，登入 MindThread、按「允許」就接好了。

其他工具：

- **不用金鑰，登入就能接**：[Claude 網頁版與桌面版](#claude-web-and-desktop)、[ChatGPT 網頁版](#chatgpt)（要看你的方案能不能新增自訂 MCP 伺服器）、[Meta Muse](#meta-muse)（預設只能讀；要寫文排程，請 Muse 重新連線並申請寫入權限，再勾「也允許寫入」），還有 Codex：
  ```bash
  codex mcp add mindthread --url https://mindthread.tw/api/mcp
  ```
  瀏覽器會自己打開，登入後按「允許」。頁面標題寫的是「chatgpt.com 想連接你的 MindThread」，下面自稱 Codex，就是你剛啟動的那個。
- **要金鑰**：[Cursor](#cursor) 與 [VS Code](#vs-code-github-copilot) 有一鍵安裝鈕，[Gemini CLI 與 Antigravity CLI](#gemini-cli-and-antigravity-cli) 是一行指令。金鑰在 MindThread 的「設定 → API 金鑰」建立。

金鑰有兩種。正式金鑰（`mt_live_` 開頭）的草稿、排程、發文都是真的；只產生草稿不會發布。測試金鑰（`mt_test_` 開頭）讀到的是真資料，寫入只模擬、不會發到 Threads，**寫出來的草稿是假文字**，像 `[TEST] Generated content #1 for topic: "咖啡"`。想看 MindThread 真的會怎麼寫，請用正式金鑰，或直接登入。

接好之後，對 AI 說「列出我已綁定的 Threads 帳號，等我選好帳號再寫一篇品牌介紹草稿，先不要排程或發文。」用 `add_library` 只存草稿時要指定 `status=draft`，省略就會加入自動發文佇列。

每把金鑰的每項權限都能設成「允許」「先問我」「拒絕」。收到確認連結代表還在等你核准。你確認後，請 AI 用原本的 `approval_id` 查 `get_approval` 的執行結果。已排程的貼文還沒公開，看到 `published` 才代表已發出。字數、禁用詞、只能用你列的數字這些內容規則，由伺服器以程式檢查，可以設成直接擋下。

在 Claude 裡直接研究、規劃、排程你的 Threads：把 MindThread MCP 接上 Claude 或 ChatGPT 之後，get_top_posts 會從你自己連結的帳號抓出互動最好的貼文（Threads 官方 API 只開放讀授權者本人的成效，讀不到別人的帳號），save_brand_doc 和 get_brand_doc 幫你把品牌文件、內容文件、內容地圖存在 MindThread（保留最近 20 版），generate_posts 照你的人設起草，schedule_text 或 add_library 排進發文時段。整理、規劃、起草、排程，都在同一段對話裡完成；每一步要不要存、要不要排，由你決定。三個繁中提示詞範本（整理最佳貼文、品牌訪談、內容地圖）見 [mindthread.tw/developers#prompt-templates](https://mindthread.tw/developers#prompt-templates)。

自己寫 agent 的話，[examples/](examples/) 有三個可以直接跑的單檔程式：OpenAI Agents SDK、LangChain、Vercel AI SDK。列帳號、寫一篇草稿，你按 `y` 才送去排程。

## License

MIT © Ultra Lab
