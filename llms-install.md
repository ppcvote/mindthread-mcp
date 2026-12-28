# Installing MindThread in an MCP client (for AI agents)

MindThread writes, schedules and publishes Threads posts through Meta's official Threads API. This package, `mindthread-mcp`, is a small stdio bridge to the hosted server at `https://mindthread.tw/api/mcp`. There is nothing to clone or build.

## Steps

1. Check that Node.js 18.17 or newer is installed: `node --version`.
2. Ask the user for their MindThread API key. They create one at https://mindthread.tw/login?next=/settings/developers (free plan available). A test key starts with `mt_test_` and never posts to Threads; drafts made with it are placeholder text, not AI writing. A live key starts with `mt_live_`. Do not invent a key, and do not print it back.
3. Add this entry to the client's MCP settings, keep every server that is already there, and put the user's key in place of `mt_live_your_key`:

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

Cline settings file: in the editor, MCP Servers > Configure > Configure MCP Servers. In the CLI, `~/.cline/data/settings/cline_mcp_settings.json`.

If the client cannot find `npx` on Windows, use `"command": "cmd"` and `"args": ["/c", "npx", "-y", "mindthread-mcp"]`.

## Check that it works

1. Call `get_playbook`. It needs no account and shows that the server is reachable.
2. Call `list_accounts`. It should name the user's own Threads account. A list of tools alone is not proof: tools are listed even with a wrong key. `MINDTHREAD_API_KEY is not set` or `MindThread rejected the key` means the key is missing or wrong.

Do not write, schedule or publish anything as part of the installation.

## Without Node.js

Use the hosted server. In Cline, keep the `type` line:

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
