# Installing MindThread in an MCP client (for AI agents)

MindThread writes, schedules and publishes Threads posts through Meta's official Threads API. This package, `mindthread-mcp`, is a small stdio bridge to the hosted server at `https://mindthread.tw/api/mcp`. There is nothing to clone or build.

## Steps

1. Check that Node.js 18.17 or newer is installed: `node --version`.
2. Run `npx -y mindthread-mcp setup all` to find the right configuration or use the [client guide](README.md#connect-your-app). A public demo needs no key.
3. For clients that use `mcpServers`, merge this entry into existing settings. Keep other servers intact.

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

Cline settings file: in the editor, MCP Servers > Configure > Configure MCP Servers. In the CLI, `~/.cline/data/settings/cline_mcp_settings.json`.

If the client cannot find `npx` on Windows, use `"command": "cmd"` and `"args": ["/c", "npx", "-y", "mindthread-mcp"]`.

## Check that it works

1. Restart the client and call `list_formulas` with `{}`. Look for a formula ID and description. For more guidance call `get_playbook`. It needs no account and shows that the server is reachable.
2. For account access, let the user sign in via OAuth or set `MINDTHREAD_API_KEY` in the server's private environment and restart. Keys are available at https://mindthread.tw/login?next=/settings/developers. Never request or print a secret in chat.
3. Check `get_me` for permissions. Use `list_accounts` to let the user choose a linked account. If unauthorized, check the key or sign in again. The catalog is public.

Do not write, schedule or publish anything as part of the installation.

## Without Node.js

Use the hosted server. In Cline, keep the `type` line:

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
