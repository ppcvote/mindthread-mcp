# MindThread MCP: the Threads scheduler built for AI agents

[![ppcvote/mindthread-mcp MCP server](https://glama.ai/mcp/servers/ppcvote/mindthread-mcp/badges/score.svg)](https://glama.ai/mcp/servers/ppcvote/mindthread-mcp)
[![MindThread MCP connector](https://glama.ai/mcp/connectors/io.github.ppcvote/mindthread/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.ppcvote/mindthread)

Connect in one minute, no API key. First sign up at [mindthread.tw](https://mindthread.tw) and connect a Threads account. Then, in your terminal, for Claude Code:

```bash
claude mcp add --transport http mindthread https://mindthread.tw/api/mcp
claude mcp login mindthread
```

The second line opens your browser: sign in to MindThread and press **Allow**. (Inside Claude Code you can also run `/mcp`, pick `mindthread` and sign in there.)

**Other apps:** [Claude web and desktop](#claude-web-and-desktop) · [ChatGPT](#chatgpt) · [Codex](#codex) · [Cursor](#cursor) · [VS Code](#vs-code-github-copilot) · [Cline](#cline) · [Gemini CLI and Antigravity CLI](#gemini-cli-and-antigravity-cli) · [Meta Muse](#meta-muse) · [anything else](#any-other-mcp-client)

One-click install for editors (these two ask for a [free API key](#api-keys)):

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=mindthread&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIm1pbmR0aHJlYWQtbWNwIl0sImVudiI6eyJNSU5EVEhSRUFEX0FQSV9LRVkiOiJQQVNURV9ZT1VSX0tFWSJ9fQ%3D%3D) [![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_MindThread-0098FF)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522mindthread%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmindthread.tw%252Fapi%252Fmcp%2522%252C%2522headers%2522%253A%257B%2522Authorization%2522%253A%2522Bearer%2520PASTE_YOUR_KEY%2522%257D%257D)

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

## Your first post

1. Sign up at [mindthread.tw](https://mindthread.tw) and connect a Threads account.
2. Connect your app: [find it below](#connect-your-app).
3. Ask for a post:

> List my MindThread accounts. Then write a short post about why I started my business, show it to me, and schedule it on my account for tomorrow at 9:00 Taipei time.

The agent calls `list_accounts`, `generate_posts`, then `publish` with `publish_at`. With the Standard permission set (the default when you sign in and for a new live key), scheduling waits for you: the agent gives you a link, and the post is scheduled after you confirm it on mindthread.tw. Check the result with "show my scheduled posts" (`list_schedules`).

## Connect your app

Every app reaches the same server, `https://mindthread.tw/api/mcp`. Some can sign in with your MindThread account; the others need an [API key](#api-keys). `npx -y mindthread-mcp setup` prints the config for most of these apps and changes no file (for Cline, OpenCode and n8n, use the sections below).

| App | How | Sign in or key |
|-----|-----|----------------|
| [Claude Code](#claude-code) | two commands | sign in |
| [Claude web and desktop](#claude-web-and-desktop) | custom connector | sign in |
| [ChatGPT](#chatgpt) (web) | custom MCP server | sign in |
| [Codex](#codex) | one command | sign in |
| [Meta Muse](#meta-muse) | custom connector | sign in |
| [Cursor](#cursor) | install button | key |
| [VS Code](#vs-code-github-copilot) | install button | key |
| [Cline](#cline) | settings file | key |
| [Gemini CLI and Antigravity CLI](#gemini-cli-and-antigravity-cli) | one command | key |
| [OpenCode](#opencode) | one command | key |
| [n8n](#n8n) | MCP Client node | key |

**Check that it worked.** Ask your app: "List my MindThread accounts." The answer should name your own Threads account. A "Connected" label or a list of tools is not enough: MindThread shows its tools without a key, and with a wrong one. If you get `Unauthorized`, `MindThread rejected the key` or `MINDTHREAD_API_KEY is not set`, the key is missing or wrong, or you have not signed in yet.

### API keys

Skip this if your app signs in. Otherwise create one on the [API key page](https://mindthread.tw/login?next=/settings/developers):

- **Live key** (`mt_live_…`): real drafts, real schedules, real posts. Generating a draft does not publish it.
- **Test key** (`mt_test_…`): a safe place to try the calls. Reads show your real data, except `get_top_posts`, which returns three sample posts; writes are simulated and nothing reaches Threads. **Drafts from a test key are placeholder text**, such as `[TEST] Generated content #1 for topic: "coffee"`, not AI writing. To see what MindThread really writes, use a live key or sign in.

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

If the sign-in does not go through, update Codex (older versions use a callback address MindThread does not accept), or use a key. Save it in an environment variable called `MINDTHREAD_API_KEY`, open a new terminal, then run:

```bash
codex mcp add mindthread --url https://mindthread.tw/api/mcp --bearer-token-env-var MINDTHREAD_API_KEY
```

Codex reads the variable each time it starts. For the desktop app or the IDE extension, set it for your whole user account, not only in one terminal, then quit and reopen the app.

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

[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_MindThread-0098FF)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522mindthread%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmindthread.tw%252Fapi%252Fmcp%2522%252C%2522headers%2522%253A%257B%2522Authorization%2522%253A%2522Bearer%2520PASTE_YOUR_KEY%2522%257D%257D)

The button opens VS Code and shows the server; press **Install**. VS Code saves it in your user `mcp.json`: run **MCP: Open User Configuration** and replace `PASTE_YOUR_KEY` with your [API key](#api-keys). VS Code can pass servers in that file on to Copilot sessions, but recommends Copilot's own file for new setups, so use the steps below if MindThread does not show up.

For Copilot's own file, put this in `~/.copilot/mcp-config.json`, which Copilot sessions in VS Code and the Copilot CLI both read:

```json
{
  "mcpServers": {
    "mindthread": {
      "type": "http",
      "url": "https://mindthread.tw/api/mcp",
      "headers": { "Authorization": "Bearer mt_live_your_key" },
      "tools": ["*"]
    }
  }
}
```

Keep that file private. To leave the key out of it, write `Bearer ${MINDTHREAD_API_KEY}`, set that environment variable, then quit VS Code completely and open it again.

Older guides use `.vscode/mcp.json` with a prompt for the key (`${input:…}`). Copilot sessions reject that form, and VS Code says it will remove the Local mode that accepts it in February 2027 ([VS Code reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)).

Signing in without a key is not available in VS Code yet. Reference: [VS Code MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration).

### Cline

In the editor, click the **MCP Servers** icon in the Cline panel, open **Configure**, then **Configure MCP Servers**. In the Cline CLI, the file is `~/.cline/data/settings/cline_mcp_settings.json`. Add `mindthread` next to any server already there:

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

Replace `mt_live_your_key` with your [API key](#api-keys). This needs Node.js 18.17 or newer. Without Node.js, use the hosted address and keep the `type` line, because Cline treats an address without it as the older SSE transport, which MindThread does not serve:

```json
{
  "mcpServers": {
    "mindthread": {
      "type": "streamableHttp",
      "url": "https://mindthread.tw/api/mcp",
      "headers": { "Authorization": "Bearer mt_live_your_key" }
    }
  }
}
```

Signing in without a key is not available in Cline yet. Reference: [Cline MCP docs](https://docs.cline.bot/mcp/mcp-overview).

### Gemini CLI and Antigravity CLI

Google moved free, AI Pro and AI Ultra accounts from Gemini CLI to Antigravity CLI in June 2026. If you are on one of those, use the Antigravity line below.

**Gemini CLI**: install the extension with one line. It needs `git`.

```bash
gemini extensions install https://github.com/ppcvote/mindthread-mcp
```

It asks you to confirm, then asks for your [API key](#api-keys). Paste the key there: it is hidden as you type and saved in your system's keychain, or in an encrypted file if there is none. The extension connects the tools and gives the model [instructions](https://github.com/ppcvote/mindthread-mcp/blob/master/GEMINI.md): show you each draft, wait for your OK, and only then schedule.

**Check that it worked:** start `gemini` and ask "List my MindThread accounts." The answer should name your own Threads account. `gemini extensions list` should show `mindthread`, and `gemini mcp list` should say **Connected**, but both look the same with a wrong key. If you get `Unauthorized`, set the key again and restart Gemini CLI:

```bash
gemini extensions config mindthread MINDTHREAD_API_KEY
```

- If `gemini mcp list` says **Disabled** and calls the folder untrusted, start `gemini` in a folder you trust, choose **Trust folder**, and run the list again there.
- If you added MindThread with `gemini mcp add` before, remove that entry first (`gemini mcp remove --scope user mindthread`). Gemini CLI uses it instead of the extension's.
- Update with `gemini extensions update mindthread`, remove with `gemini extensions uninstall mindthread`.
- Without the extension: `gemini mcp add --scope user --transport http --header "Authorization: Bearer mt_live_your_key" mindthread https://mindthread.tw/api/mcp`

**Antigravity CLI**:

```bash
agy mcp add --type http -H "Authorization: Bearer mt_live_your_key" mindthread https://mindthread.tw/api/mcp
```

To check, start `agy` and type `/mcp` (`agy mcp list` shows only what is saved, not whether it connects).

Signing in without a key is not available in either yet. Reference: [Gemini CLI](https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md) and [Antigravity](https://antigravity.google/docs/mcp) MCP docs.

### OpenCode

Save your key in an environment variable called `MINDTHREAD_API_KEY`, open a new terminal, then run:

```bash
opencode mcp add mindthread --url https://mindthread.tw/api/mcp --header "Authorization=Bearer {env:MINDTHREAD_API_KEY}"
opencode mcp list
```

Type the header with `=`, not `:`. Reference: [OpenCode MCP docs](https://opencode.ai/docs/mcp-servers).

### n8n

Add an **MCP Client** node (one tool as a workflow step), or an **MCP Client Tool** node under an AI Agent (the model picks the tool). In both: endpoint `https://mindthread.tw/api/mcp`, Server Transport **HTTP Streamable**, Authentication **Bearer Auth**, and only your key in the credential, because n8n adds the word Bearer. Details and a REST example: [integrations/n8n](https://github.com/ppcvote/mindthread-mcp/tree/master/integrations/n8n).

### Any other MCP client

- Streamable HTTP: `https://mindthread.tw/api/mcp`, header `Authorization: Bearer <key>` (also accepted as `X-API-Key`).
- stdio, for clients that only start servers with a command: command `npx`, args `-y mindthread-mcp`, env `MINDTHREAD_API_KEY`. This package forwards every message to the same endpoint, so the tools are identical.

Without a key, `initialize`, `tools/list`, `get_playbook` and `list_formulas` still work, so you can look around first.

### What we tested

On 28 December 2026, on Windows, with a placeholder key, through a local relay that checked the key header, removed it and passed requests on to MindThread. "Tool call" means the app sent the key as set up above and ran `get_playbook`, which needs no account. We have not yet repeated this with a real key. Cline CLI was also given only this README and a placeholder key, and wrote the first setup itself.

| App | Version | Result |
|-----|---------|--------|
| Claude Code, with a key | 2.1.358 | tool call |
| Codex, with a key | 0.180.0 | tool call |
| Copilot CLI (`~/.copilot/mcp-config.json`) | 1.0.129 | tool call |
| Cline CLI, both setups above | 3.0.77 | tool call |
| n8n, both nodes | 2.50.20 | tool call |
| OpenCode | 1.19.6 | connected, tools listed |
| Antigravity CLI | 1.6.4 | connected, tools listed |
| Gemini CLI, extension | 0.66.0, 0.74.1 | tool call (*) |
| Gemini CLI, `gemini mcp add` | 0.74.1 | connected |

(*) 0.74.1 installed from GitHub with the line above plus `--ref`, connected to MindThread itself; 0.66.0 from a local folder through the relay. A small local program answered in place of the Gemini model.

Written from each vendor's documentation, not run by us yet: Cursor, the Cline editor extension, the VS Code window and its install button, ChatGPT, Claude on the web and desktop, and every sign-in flow. If a step does not match what you see, please [open an issue](https://github.com/ppcvote/mindthread-mcp/issues).

## Example prompts

- "What can MindThread do? Read the playbook first." (`get_playbook`)
- "Write 3 posts about saving for a first home in @mybrand's voice. Don't post anything yet." (`generate_posts`)
- "Queue posts 1 and 3; schedule post 2 for Friday 20:00." (`add_library`, `publish`)
- "Any drafted replies waiting for me? Show them one by one." (`list_pending_replies`, `approve_pending_reply`, `reject_pending_reply`)
- "How did @mybrand do in the last 7 days compared with the 7 days before?" (`analytics_insights`)
- "Rank the 20 best posts of @mybrand by engagement and summarize my core ideas and voice into a content document." (`get_top_posts`, `save_brand_doc`)
- Three Traditional Chinese prompt templates (best posts, brand interview, content map): [mindthread-cli README](https://github.com/ppcvote/mindthread-cli#research-plan-and-schedule-in-claude) and [mindthread.tw/developers#prompt-templates](https://mindthread.tw/developers#prompt-templates).
- "Set cloud patrol keywords to 'first home', 'mortgage', 'rent vs buy', at most 10 replies a day, and hold every reply for my review." (`set_cloud_patrol`)

## Tools

The set any client sees before signing in, generated from the live server with `npm run tools-table`. The server is the source of truth: when it adds a tool, this package exposes it without an update.

This table was last generated on 2026-12-18 (43 tools). Your client's `tools/list` always shows the server's current set.

<!-- TOOLS:START -->
| Tool | Title | Kind | What it does |
|------|-------|------|--------------|
| `get_me` | My plan and key | read | Returns the current plan, this connection's identity and permissions (each permission is allow, ask or deny), remaining daily calls in this … |
| `list_accounts` | List connected accounts | read | Lists the Threads accounts connected to this MindThread member, with the id to pass as account_id to every other tool. |
| `get_material` | Get brand material | read | Returns the account's material digest (who the brand is, what it sells, claims, experiences, FAQ, sourced numbers, voice) that every … |
| `build_material` | Build brand material | write | Builds or rebuilds the account's material digest from up to 8 https pages of the brand's own website, optional notes with real cases and … |
| `get_account_settings` | Get account settings | read | Returns one account's persona, schedule_times, review_before_publish, auto_reply_enabled, auto_thread, content_rules, and the guardrails … |
| `update_account_settings` | Update account settings | write | Changes an account's persona (up to 4,000 characters), schedule_times (comma-separated HH:MM in the account time zone, up to 8), … |
| `list_guardrail_changes` | Guardrail change history | read | Lists an account's guardrail revisions, newest first (limit 1 to 50, default 20; before for the next page). |
| `list_account_settings` | List account settings (bulk) | read | Lists every connected Threads account of this member with the settings of the MindThread bulk settings sheet (run mode, auto-posting, review … |
| `preview_account_settings` | Preview bulk settings changes | read | Shows what a batch of settings changes would do and writes nothing: for each account and cell the current value and the new value, warnings … |
| `apply_account_settings` | Apply bulk settings changes | write | Writes a batch of settings changes to up to 100 accounts, each account in its own transaction, and returns a per-row result (ok, unchanged, … |
| `revert_account_settings_batch` | Undo a bulk settings batch | write | Restores the values that one batch changed, within 24 hours of the batch. |
| `get_account_settings_batch` | Get a bulk settings batch | read | Returns one batch by batch_id: when it was sent and from where (website, API or MCP), counts, whether it can still be reverted, and each … |
| `generate_posts` | Generate post drafts | write | Generates 1 to 5 post drafts about a topic using a content formula (auto, or an id from list_formulas), the account persona and material, … |
| `publish` | Publish or schedule a post | write | Publishes a post to Threads now (publish_now:true) or at publish_at (ISO 8601 with offset). |
| `schedule_text` | Schedule a text post | write | Schedules an existing text (up to 500 characters) at publish_at, or at the next best slot with auto_optimize_time:true (the two are mutually … |
| `list_schedules` | List scheduled posts | read | Lists scheduled posts, optionally filtered by account_id, with status, publish_at, and held_reason when a post was held (for example … |
| `cancel_schedule` | Cancel a scheduled post | write | Cancels a scheduled post by id. |
| `list_library` | List library items | read | Lists an account's library items by status (queued, draft, published, failed; limit up to 200). |
| `add_library` | Add library items | write | Adds up to 20 items (text, optional public https images) to an account's library as queued (default; they publish automatically at … |
| `delete_library_item` | Delete a library item | write | Permanently deletes one queued, draft or archived library item by id. |
| `approve_library_item` | Approve a draft into the queue | write | Moves one draft into the publishing queue by id. |
| `update_library_item` | Update a library item | write | Changes one library item by id: status (archived, draft, queued), text (checked against content_rules), or its place in the queue (position … |
| `get_cloud_patrol` | Get cloud patrol settings | read | Returns an account's cloud patrol configuration and status: keywords, daily cap, replies sent today, review_before_reply, last scan time. |
| `set_cloud_patrol` | Set cloud patrol | write | Creates or updates an account's cloud patrol: keywords (1 to 10; a "#tag" entry searches a topic tag), reply persona, daily_cap (1 to 50 on … |
| `cloud_patrol_log` | Cloud patrol reply log | read | Lists replies sent by cloud patrol for an account in the last 1 to 7 days, with the target post and the reply text. |
| `cloud_patrol_stats` | Cloud patrol results | read | Returns views and likes earned by cloud patrol replies for an account over 1 to 14 days, with the top replies. |
| `list_pending_replies` | List drafted replies awaiting review | read | Lists cloud patrol reply drafts for an account by status (pending by default; also sent, rejected, expired). |
| `approve_pending_reply` | Send a drafted reply | write | Approves one drafted cloud patrol reply by id and sends it to Threads now, optionally with an edited reply text that passes the same quality … |
| `reject_pending_reply` | Reject a drafted reply | write | Rejects one drafted cloud patrol reply by id with an optional note. |
| `list_events` | List recent events | read | Returns the member's event feed for the last 7 days, newest first (limit 1 to 200): post.published, post.failed, reply.sent, patrol.reply, … |
| `get_top_posts` | Get top posts | read | Returns the best posts of a Threads account this member connected, ranked by engagement (likes + replies + reposts + quotes) or by views, … |
| `save_brand_doc` | Save a brand document | write | Saves a brand, content or content-map document (Markdown or plain text, up to 50,000 characters) under a doc_id such as brand, content or … |
| `get_brand_doc` | Get a brand document | read | Returns one saved document by doc_id (latest, or an earlier version), or lists all documents when doc_id is omitted. |
| `analytics_insights` | Account insights | read | Returns views, likes, replies and followers for one account over a period (7d, 30d; default 30d). |
| `list_formulas` | List content formulas | read | Lists the content formulas that generate_posts accepts, with id and a short description of each. |
| `get_playbook` | Operating playbook | read | Returns the operating playbook for running an account through this server: the daily loop, how confirmation requests work, quotas, and the … |
| `connect_account_link` | Get a link to connect a new account | write | Returns a Threads OAuth link for the user to open in a browser to connect a new Threads account to this member. |
| `disable_this_key` | Disable this connection | write | Permanently disables the key or connection making this call. |
| `get_my_usage` | My usage and call log | read | Returns this connection's own usage for the last 1 to 30 days (days=1 is today since 00:00 Asia/Taipei): summary (calls, units, errors, … |
| `get_approval` | Check a confirmation request | read | Returns one confirmation request created by this connection, by id (apr_...): status (pending, approved, executed, failed, denied, expired, … |
| `bulk_archive_library` | Archive library items in bulk | write | Archives up to 50 library items by id in one call. |
| `bulk_delete_library` | Delete library items in bulk | write | Permanently deletes up to 50 queued, draft or archived library items by id in one call. |
| `bulk_queue_library` | Queue library items in bulk | write | Moves up to 50 drafts into the publishing queue by id in one call; they publish automatically at the account's schedule_times. |
<!-- TOOLS:END -->

## Safety and control

- **Permissions per key.** Each permission (read, write drafts, schedule, publish now, send replies, turn cloud patrol on, connect accounts, loosen guardrails, webhooks) is `allow`, `ask` or `deny`, set in Settings → API keys. `ask` means the agent receives `approval_required` with a link for you; the action runs only after you confirm on mindthread.tw.
- **Things only you do on the website.** Undoing a guardrail change is always yours. Turning cloud patrol on is never granted to a connection that signs in (Claude, ChatGPT, Codex, Muse), and an API key needs that permission set explicitly.
- **Content rules run in code.** `enforce: "block"` makes the server refuse a post that breaks the rules, whatever the model wrote.
- **Kill switch.** `disable_this_key` permanently disables the key in use. You can also revoke keys and connections in Settings.
- **Official API only.** Posting and replies go through Meta's official Threads API. MindThread never asks for your Threads password.
- **Your key stays local.** In stdio mode the key is read from the `MINDTHREAD_API_KEY` environment variable and sent only to `mindthread.tw`, or to the endpoint in `MINDTHREAD_MCP_URL` if you set one. When that endpoint is not `mindthread.tw` or this machine, the first log line says so: `MINDTHREAD_API_KEY will be sent to <host>`. It is never printed: logs show only its type and length (for example `key: mt_live_ type, N characters`). Version 0.2.0 printed the first 8 and last 4 characters, so update if you still run it.

## Configuration

| Variable | Required | Meaning |
|----------|----------|---------|
| `MINDTHREAD_API_KEY` | for any tool that touches your accounts | `mt_live_…` or `mt_test_…` |
| `MINDTHREAD_MCP_URL` | no | Endpoint override, default `https://mindthread.tw/api/mcp`. Use exactly that address (no `www.`, no user name or password); a redirect is reported, not followed |

Requires Node.js 18.17 or newer. No runtime dependencies.

## Troubleshooting

- **"MINDTHREAD_API_KEY is not set"**: create a key on the [API key page](https://mindthread.tw/login?next=/settings/developers), add it to the `env` block of this server in your client config (`npx -y mindthread-mcp setup` prints it), then restart the client.
- **"MindThread rejected the key"**: the key is wrong, revoked or disabled. Create a new one on the [API key page](https://mindthread.tw/login?next=/settings/developers).
- **"Unauthorized. AI assistants (Claude, ChatGPT, Muse): connect MindThread with OAuth…"**: this comes from the hosted address. With a key: it is missing, wrong or revoked, or the environment variable that holds it is not set where your app runs. With sign-in: sign in again. Your app can still say "Connected" in this state.
- **`approval_required`**: working as intended. Open the link the agent shows you, confirm, and the post goes out.
- **`insufficient_scope`**: that permission is set to `deny` for this key. The error's `fix` field names the setting to change.
- **`rate_limit_exceeded`**: daily or per-minute limit reached; the error says when it resets. Every tool call counts against the key's daily quota, polls included (`list_events`, `list_pending_replies`): on the free plan (50 calls a day) poll every 30 minutes or slower, or use a webhook. After a daily limit the bridge holds tool calls, single or in a batch, until the reset (00:00 Asia/Taipei) and answers them itself with the same error (`held_locally: true`), so an agent loop cannot keep hitting MindThread; `get_playbook`, `list_formulas`, `get_approval` and `disable_this_key` still go through.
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

## Also available

- **CLI** for scripts and agents that prefer shell commands: [mindthread-cli](https://github.com/ppcvote/mindthread-cli) (`npx mindthread-cli`).
- **REST API**: OpenAPI 3.1 at [mindthread.tw/api/v1/openapi.json](https://mindthread.tw/api/v1/openapi.json), docs at [mindthread.tw/developers](https://mindthread.tw/developers), agent guide at [mindthread.tw/llms.txt](https://mindthread.tw/llms.txt).

## 繁體中文

MindThread 是給 AI agent 用的 Threads 排程器。接上之後，Claude、ChatGPT、Cursor 或任何支援 MCP 的工具，都能替你的 Threads 帳號寫文、排程、發文（文字、單圖、輪播、影片）、審核雲端海巡的回覆草稿、看觀看與互動數據。全程走 Meta 官方 Threads API，不需要你的 Threads 密碼。

一分鐘接上，不用金鑰。先到 [mindthread.tw](https://mindthread.tw) 註冊並連接 Threads 帳號，然後打開終端機，貼這兩行接上 Claude Code：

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
- **要金鑰**：[Cursor](#cursor) 與 [VS Code](#vs-code-github-copilot) 有一鍵安裝鈕，[Cline](#cline) 是貼一段設定，[Gemini CLI](#gemini-cli-and-antigravity-cli) 一行裝好擴充（指令在下面），[Antigravity CLI](#gemini-cli-and-antigravity-cli)、[OpenCode](#opencode) 是一行指令，[n8n](#n8n) 用 MCP Client 節點。金鑰在[金鑰頁](https://mindthread.tw/login?next=/settings/developers)建立。
- **Gemini CLI**（電腦要有 `git`）：如果你的 Google 帳號是免費版、AI Pro 或 AI Ultra，Google 已經把它移到 Antigravity CLI，請改用 [Antigravity CLI 的指令](#gemini-cli-and-antigravity-cli)。
  ```bash
  gemini extensions install https://github.com/ppcvote/mindthread-mcp
  ```
  它會先請你確認，再問你要金鑰，貼上按 Enter 就好，畫面不會顯示。裝好後打開 `gemini`，問「列出我的 MindThread 帳號」，看到自己的 Threads 帳號才算接上。金鑰貼錯就執行 `gemini extensions config mindthread MINDTHREAD_API_KEY` 重填，再重開 Gemini CLI。
- **不確定要貼什麼**：執行 `npx -y mindthread-mcp setup`，選好工具就印出設定，不會改你的檔案（Cline、OpenCode 和 n8n 不在清單裡，照上面的連結做）。

**怎麼確認真的接上**：問它「列出我的 MindThread 帳號」，回答裡要有你自己的 Threads 帳號。只看到「Connected」或一排工具不算，因為沒有金鑰、金鑰貼錯，MindThread 也會列出工具。看到 `Unauthorized`、`MindThread rejected the key` 或 `MINDTHREAD_API_KEY is not set`，就是金鑰沒帶到、貼錯，或還沒登入。

金鑰有兩種。正式金鑰（`mt_live_` 開頭）的草稿、排程、發文都是真的；只產生草稿不會發布。測試金鑰（`mt_test_` 開頭）讀到的是真資料（最佳貼文 `get_top_posts` 例外，會回三篇示範貼文），寫入只模擬、不會發到 Threads，**寫出來的草稿是假文字**，像 `[TEST] Generated content #1 for topic: "咖啡"`。想看 MindThread 真的會怎麼寫，請用正式金鑰，或直接登入。

接好之後，對 AI 說：「列出我的 MindThread 帳號，幫我寫一篇介紹我為什麼創業的短文，給我看過之後，排在明天早上 9 點發。」權限是「標準」的話（登入接上和新建的正式金鑰預設都是），排程前會先給你一個確認連結，你按了才會排。

你保有控制權：每把金鑰的每項權限都能設成「允許」「先問我」「拒絕」。設成「先問我」時，AI 會拿到一個確認連結交給你，你在 mindthread.tw 按下確認才會發出。字數、禁用詞、只能用你列的數字這些內容規則，由伺服器以程式檢查，可以設成直接擋下。

在 Claude 裡直接研究、規劃、排程你的 Threads：把 MindThread MCP 接上 Claude 或 ChatGPT 之後，get_top_posts 會從你自己連結的帳號抓出互動最好的貼文（Threads 官方 API 只開放讀授權者本人的成效，讀不到別人的帳號），save_brand_doc 和 get_brand_doc 幫你把品牌文件、內容文件、內容地圖存在 MindThread（保留最近 20 版），generate_posts 照你的人設起草，schedule_text 或 add_library 排進發文時段。整理、規劃、起草、排程，都在同一段對話裡完成；每一步要不要存、要不要排，由你決定。三個繁中提示詞範本（整理最佳貼文、品牌訪談、內容地圖）見 [mindthread.tw/developers#prompt-templates](https://mindthread.tw/developers#prompt-templates)。

## License

MIT © Ultra Lab
