/**
 * `mindthread-mcp setup [client]`: prints a config to paste for one MCP client.
 * It only prints. It never edits a file, never contacts the network, and never shows the key in MINDTHREAD_API_KEY.
 */
import { DOCS, KEY_PAGE, OFFICIAL_URL } from "./bridge.js";

/** Placeholder the user replaces; a real key is never printed, even when MINDTHREAD_API_KEY is set */
export const PLACEHOLDER = "mt_live_your_key";

const PREVIEW = { command: "npx", args: ["-y", "mindthread-mcp"] };
const STDIO = { ...PREVIEW, env: { MINDTHREAD_API_KEY: PLACEHOLDER } };
/** Short string lists stay on one line, as people write them */
const json = (v: unknown) => JSON.stringify(v, null, 2).replace(/\[\s+("[^\[\]{}]*")\s+\]/g, (_, items: string) => `[${items.replace(/\s*\n\s*/g, " ")}]`);
const mcpServers = (entry: unknown) => json({ mcpServers: { mindthread: entry } });

interface Client {
  id: string;
  name: string;
  aliases?: string[];
  /** Set when this client can sign in to MindThread, so no key is needed */
  signIn?: string;
  /** A keyless local config for browsing the catalog. */
  preview?: string;
  /** The key route: where it goes, and what to paste */
  key?: (platform: string) => string;
}

export const CLIENTS: Client[] = [
  {
    id: "claude-code",
    name: "Claude Code",
    aliases: ["claude"],
    signIn: `Run these two lines in a terminal. The second starts sign-in for account access:\n\nclaude mcp add --transport http mindthread ${OFFICIAL_URL}\nclaude mcp login mindthread`,
    // PowerShell drops a bare --; quoted, it reaches Claude Code from PowerShell and cmd alike
    key: (platform) => `Run this in a terminal:\n\nclaude mcp add --env MINDTHREAD_API_KEY=${PLACEHOLDER} --transport stdio mindthread ${platform === "win32" ? '"--"' : "--"} npx -y mindthread-mcp`,
  },
  {
    id: "claude-desktop",
    name: "Claude Desktop and claude.ai",
    signIn: `Settings > Connectors > Add custom connector, paste this address, then sign in:\n\n${OFFICIAL_URL}`,
    preview: `Claude Desktop: Settings > Developer > Edit Config (claude_desktop_config.json)\n\n${mcpServers(PREVIEW)}`,
    key: (platform) => `Claude Desktop only: Settings > Developer > Edit Config opens claude_desktop_config.json. Paste:\n\n${mcpServers(STDIO)}`
      + (platform === "win32" ? `\n\nIf Claude cannot find npx on Windows, use "command": "cmd" and "args": ["/c", "npx", "-y", "mindthread-mcp"].` : ""),
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    signIn: `On the web, open https://chatgpt.com/plugins, select the plus button, then Add custom MCP server. Choose OAuth, leave the client ID empty, paste this address, then sign in:\n\n${OFFICIAL_URL}\n\nAvailability depends on your account and workspace settings.`,
  },
  {
    id: "cursor",
    name: "Cursor",
    preview: `~/.cursor/mcp.json\n\n${mcpServers(PREVIEW)}`,
    key: () => `Paste into ~/.cursor/mcp.json (keep keys out of shared project files):\n\n${mcpServers(STDIO)}`,
  },
  {
    id: "vscode",
    name: "VS Code (GitHub Copilot)",
    aliases: ["vs-code", "copilot"],
    preview: `~/.copilot/mcp-config.json\n\n${mcpServers({ type: "stdio", ...PREVIEW, tools: ["*"] })}`,
    key: () => `Paste into ~/.copilot/mcp-config.json:\n\n${mcpServers({ type: "stdio", ...STDIO, tools: ["*"] })}`,
  },
  {
    id: "codex",
    name: "Codex",
    signIn: `Run this in a terminal. If asked, sign in. To sign in later, run codex mcp login mindthread.\n\ncodex mcp add mindthread --url ${OFFICIAL_URL}`,
    // Codex drops a server that takes over 10 s to start, without telling the model; the first npx run also downloads the package
    key: () => `Paste into ~/.codex/config.toml. The two timeouts matter: by default Codex gives up on a server after 10 seconds, and the first npx run downloads the package; writing several drafts can take over a minute.\n\n`
      + `[mcp_servers.mindthread]\ncommand = "npx"\nargs = ["-y", "mindthread-mcp"]\nenv = { MINDTHREAD_API_KEY = "${PLACEHOLDER}" }\nstartup_timeout_sec = 60\ntool_timeout_sec = 300`,
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    aliases: ["gemini-cli"],
    preview: `~/.gemini/settings.json\n\n${mcpServers(PREVIEW)}`,
    key: () => `Paste into ~/.gemini/settings.json:\n\n${mcpServers(STDIO)}\n\nIf "gemini mcp list" says Disabled, start gemini in a folder you trust, choose "Trust folder", and list again there.`,
  },
  {
    id: "cline",
    name: "Cline",
    preview: `MCP Servers > Configure > Configure MCP Servers (cline_mcp_settings.json)\n\n${mcpServers(PREVIEW)}`,
    key: () => `Paste into cline_mcp_settings.json:\n\n${mcpServers(STDIO)}`,
  },
  {
    id: "antigravity",
    name: "Antigravity CLI",
    aliases: ["agy"],
    key: () => `Run this in a terminal:\n\nagy mcp add --type http -H "Authorization: Bearer ${PLACEHOLDER}" mindthread ${OFFICIAL_URL}`,
  },
  {
    id: "other",
    name: "Any other MCP client",
    key: () => `If it starts servers with a command:\n\n${mcpServers(STDIO)}\n\nIf it takes a Streamable HTTP address:\n\n${OFFICIAL_URL}\nHeader: Authorization: Bearer ${PLACEHOLDER}`,
  },
];

export const findClient = (name: string): Client | undefined => {
  const n = name.trim().toLowerCase();
  return CLIENTS.find((c) => c.id === n || c.aliases?.includes(n));
};

/** What to paste for one client */
export function setupText(c: Client, platform: string = process.platform): string {
  const out = [`MindThread for ${c.name}`];
  if (c.preview) out.push("For a read-only demo, use this config with Node.js 18.17+ and no key.\n" + c.preview);
  if (c.signIn) out.push(`${c.key ? "Sign in without an API key\n" : "No API key needed. "}${c.signIn}`);
  if (c.key) {
    out.push(`For account access with a key, use this instead.\n${c.key(platform)}`);
    out.push(`Replace ${PLACEHOLDER} with your key. Get one here: ${KEY_PAGE}\n`
      + (c.id === "claude-code" || c.id === "antigravity" ? "" : "If the file already has other servers, add only the mindthread entry. Keep files with a key out of git.\n")
      + "With a test key (mt_test_...), reads may show real data and drafts are placeholder text. Keep keys out of chat.");
  }
  out.push("Restart the client or open a new chat. Ask: Call list_formulas and show one formula. Do not post." +
    "\nAfter signing in or setting a key, call get_me to verify permissions, then list_accounts to choose an account. See " + DOCS);
  return out.join("\n\n");
}

export function clientList(): string {
  const w = Math.max(...CLIENTS.map((c) => c.id.length));
  return CLIENTS.map((c, i) => `  ${i + 1}. ${c.id.padEnd(w)}  ${c.name}`).join("\n");
}

/** Accepts a number from the list or a client name */
export const pickClient = (answer: string): Client | undefined =>
  /^\d+$/.test(answer.trim()) ? CLIENTS[Number(answer.trim()) - 1] : findClient(answer);

export interface SetupIo {
  out: (text: string) => void;
  err: (text: string) => void;
  /** Asks one question; undefined when nobody is there to answer (an agent or a script) */
  ask?: (question: string) => Promise<string>;
}

/** Returns the exit code */
export async function runSetup(args: string[], io: SetupIo): Promise<number> {
  const wanted = args.find((a) => !a.startsWith("-"));
  if (wanted?.toLowerCase() === "all") {
    io.out(CLIENTS.map((c) => setupText(c)).join("\n\n----------------------------------------\n\n"));
    return 0;
  }
  let client = wanted === undefined ? undefined : findClient(wanted);
  if (wanted !== undefined && !client) {
    io.err(`Unknown client "${wanted}". Choose one of these:\n${clientList()}\n\nRun npx -y mindthread-mcp setup all or see ${DOCS}`);
    return 2;
  }
  if (!client) {
    const menu = `Which client do you use?\n${clientList()}`;
    if (!io.ask) {
      io.out(`${menu}\n\nRun it again with a name, for example: npx -y mindthread-mcp setup cursor\nOr print every config: npx -y mindthread-mcp setup all`);
      return 0;
    }
    client = pickClient(await io.ask(`${menu}\n\nNumber or name: `));
    if (!client) { io.err("Not in the list. Nothing was changed. Run npx -y mindthread-mcp setup all or see " + DOCS); return 2; }
    io.out("");
  }
  io.out(setupText(client));
  return 0;
}
