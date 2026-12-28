// One-click install links for the README. test/readme.test.mjs checks that the README carries exactly these.
// Usage: node scripts/install-links.mjs
const PKG = ["-y", "mindthread-mcp"];

export const cursorConfig = { command: "npx", args: PKG, env: { MINDTHREAD_API_KEY: "PASTE_YOUR_KEY" } };
// No `inputs` prompt: VS Code refuses those for Copilot Global, the file Copilot sessions read.
export const vscodeConfig = {
  name: "mindthread",
  type: "http",
  url: "https://mindthread.tw/api/mcp",
  headers: { Authorization: "Bearer PASTE_YOUR_KEY" },
};

// GitHub and npm strip cursor: and vscode: links, so both go through the vendor's own https page.
export const cursorLink = `https://cursor.com/en/install-mcp?name=mindthread&config=${encodeURIComponent(Buffer.from(JSON.stringify(cursorConfig)).toString("base64"))}`;
export const vscodeLink = `https://vscode.dev/redirect?url=${encodeURIComponent(`vscode:mcp/install?${encodeURIComponent(JSON.stringify(vscodeConfig))}`)}`;

if (process.argv[1]?.endsWith("install-links.mjs")) console.log(`${cursorLink}\n\n${vscodeLink}`);
