import { spawn } from "node:child_process";
import { Worker } from "node:worker_threads";
import { fileURLToPath } from "node:url";

const bin = fileURLToPath(new URL("../dist/index.js", import.meta.url));

// Keep normal runs on real subprocesses. The single-process test runner can
// exercise the same entry point and stdio streams where spawn is unavailable.
export function startCli(args = [], overrides = {}) {
  const env = { ...process.env, MINDTHREAD_API_KEY: "", MINDTHREAD_MCP_URL: "", ...overrides };
  if (!process.execArgv.includes("--experimental-test-isolation=none")) {
    return spawn(process.execPath, [bin, ...args], { env });
  }
  const worker = new Worker(bin, { argv: args, env, stdin: true, stdout: true, stderr: true });
  worker.once("exit", code => worker.emit("close", code));
  return worker;
}
