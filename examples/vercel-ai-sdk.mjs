// MindThread + Vercel AI SDK: list accounts, write one draft, wait for your yes.
//
//   npm install ai@7.1.21 @ai-sdk/mcp@2.0.122 @ai-sdk/openai@4.0.145
//   node vercel-ai-sdk.mjs "why I started my bakery"
//
// Needs MINDTHREAD_API_KEY and OPENAI_API_KEY. See README.md in this folder.
import { createInterface } from "node:readline/promises";
import { createMCPClient } from "@ai-sdk/mcp";
import { openai } from "@ai-sdk/openai";
import { generateText, isStepCount } from "ai";

const URL = process.env.MINDTHREAD_MCP_URL || "https://mindthread.tw/api/mcp";
const MODEL = process.env.MODEL || "gpt-5.6-luna";
const FREE = ["list_accounts", "generate_posts"]; // run on their own: nothing is published or queued
const GATED = ["publish"]; // stops and asks you first

if (!process.env.MINDTHREAD_API_KEY) throw new Error("MINDTHREAD_API_KEY is not set");
const topic = process.argv.slice(2).join(" ") || "why I started my business";
const when = new Date(Date.now() + 24 * 3600_000).toISOString();

const mindthread = await createMCPClient({
  transport: {
    type: "http",
    url: URL,
    headers: { Authorization: `Bearer ${process.env.MINDTHREAD_API_KEY}` },
    redirect: "error",
  },
});
const terminal = createInterface({ input: process.stdin, output: process.stdout });

try {
  const all = await mindthread.tools();
  const tools = Object.fromEntries([...FREE, ...GATED].map((name) => [name, all[name]]));
  const messages = [{ role: "user", content: `Topic: ${topic}\npublish_at: ${when}` }];

  while (true) {
    const result = await generateText({
      model: openai(MODEL),
      instructions:
        "List the accounts and use the first one. Call generate_posts with count 1. " +
        "Then call publish once with that exact text and the publish_at you were given. " +
        "A person approves the publish call; if they say no, stop. " +
        "If the answer is approval_required, give the person its human_url.",
      messages,
      tools,
      toolApproval: ({ toolCall }) => (FREE.includes(toolCall.toolName) ? "not-applicable" : "user-approval"),
      stopWhen: isStepCount(10),
    });
    messages.push(...result.responseMessages);

    const requests = result.content.filter((part) => part.type === "tool-approval-request" && !part.isAutomatic);
    if (requests.length === 0) {
      console.log("\n" + result.text);
      break;
    }
    const answers = [];
    for (const { approvalId, toolCall } of requests) {
      console.log(`\nThe agent wants to call ${toolCall.toolName}:`);
      for (const [name, value] of Object.entries(toolCall.input)) console.log(`  ${name}: ${value}`);
      const approved = (await terminal.question("Go ahead? [y/N] ")).trim().toLowerCase() === "y";
      answers.push({
        type: "tool-approval-response",
        approvalId,
        approved,
        reason: approved ? undefined : "The person said no. Do not try again.",
      });
    }
    messages.push({ role: "tool", content: answers });
  }
} finally {
  terminal.close();
  await mindthread.close();
}
