// Shared no-key preview. No SDK, model request or credentials, even if keys are set.
const endpoint = "https://mindthread.tw/api/mcp";

async function request(message, protocol) {
  const response = await fetch(endpoint, {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...(protocol && { "MCP-Protocol-Version": protocol }),
    },
    body: JSON.stringify({ jsonrpc: "2.0", ...message }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (message.id === undefined) return;
  const { result, error } = await response.json();
  if (error || result?.isError || !result) throw new Error("Unexpected MCP response");
  return result;
}

async function demo() {
  try {
    const { protocolVersion } = await request({
      id: 1, method: "initialize",
      params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "mindthread-preview", version: "1" } },
    });
    await request({ method: "notifications/initialized" }, protocolVersion);
    const result = await request({ id: 2, method: "tools/call", params: { name: "list_formulas", arguments: {} } }, protocolVersion);
    const payload = result.structuredContent ?? JSON.parse(result.content[0].text);
    const formula = payload.data.formulas[0];
    if (!formula?.id || !formula.description) throw new Error("Expected a formula");
    console.log(`list_formulas: ${formula.id} | ${formula.description}`);
    console.log("For account access, configure your keys as described in examples/README.md and check get_me.");
  } catch (e) {
    console.error(`Preview failed (${e.message}). Check your connection and try again. See https://mindthread.tw/developers`);
    process.exitCode = 1;
  }
}

await demo();
