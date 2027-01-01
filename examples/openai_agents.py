# /// script
# requires-python = ">=3.10"
# dependencies = ["openai-agents==0.30.0"]
# ///
"""MindThread + OpenAI Agents SDK: list accounts, write one draft, wait for your yes.

    uv run openai_agents.py "why I started my bakery"

With no topic or --demo, run the public Node.js preview without keys.
For the SDK path, see README.md in this folder.
"""
import asyncio
import json
import os
import sys
import subprocess
from pathlib import Path
from datetime import datetime, timedelta, timezone

if len(sys.argv) == 1 or "--demo" in sys.argv:
    try:
        sys.exit(subprocess.call(["node", str(Path(__file__).with_name("demo.mjs"))]))
    except FileNotFoundError:
        sys.exit("Install Node.js 18.17+ for the public preview. See https://nodejs.org/")

if not os.getenv("MINDTHREAD_API_KEY") or not os.getenv("OPENAI_API_KEY"):
    sys.exit("Set MINDTHREAD_API_KEY and OPENAI_API_KEY or run with --demo. See https://mindthread.tw/login?next=/settings/developers")

try:
    from agents import Agent, Runner
    from agents.mcp import MCPServerStreamableHttp, create_static_tool_filter
except ImportError as exc:
    sys.exit(f"Install the pinned SDK packages in examples/README.md ({exc.name}) or use --demo. See https://github.com/ppcvote/mindthread-mcp/tree/master/examples")

URL = os.environ.get("MINDTHREAD_MCP_URL") or "https://mindthread.tw/api/mcp"
MODEL = os.environ.get("MODEL") or "gpt-5.6-luna"
FREE = ["list_accounts", "generate_posts"]  # run on their own: nothing is published or queued
GATED = ["publish"]  # stops and asks you first


async def main() -> None:
    sys.stdout.reconfigure(errors="replace")  # an emoji must not crash an old Windows code page
    topic = " ".join(sys.argv[1:]) or "why I started my business"
    when = (datetime.now(timezone.utc) + timedelta(days=1)).isoformat(timespec="seconds")

    async with MCPServerStreamableHttp(
        name="mindthread",
        params={
            "url": URL,
            "headers": {"Authorization": f"Bearer {os.environ['MINDTHREAD_API_KEY']}"},
            "timeout": 300,
        },
        client_session_timeout_seconds=300,  # writing a draft can take a while
        tool_filter=create_static_tool_filter(allowed_tool_names=FREE + GATED),
        require_approval=lambda _ctx, _agent, tool: tool.name not in FREE,
    ) as mindthread:
        agent = Agent(
            name="Threads writer",
            model=MODEL,
            instructions=(
                "List the accounts and use the first one. Call generate_posts with count 1. "
                "Then call publish once with that exact text and the publish_at you were given. "
                "A person approves the publish call; if they say no, stop. "
                "If the answer is approval_required, give the person its human_url."
            ),
            mcp_servers=[mindthread],
        )
        result = await Runner.run(agent, f"Topic: {topic}\npublish_at: {when}")

        while result.interruptions:
            state = result.to_state()
            for call in result.interruptions:
                print(f"\nThe agent wants to call {call.name}:")
                for name, value in json.loads(call.arguments or "{}").items():
                    print(f"  {name}: {value}")
                if input("Go ahead? [y/N] ").strip().lower() == "y":
                    state.approve(call)
                else:
                    state.reject(call, rejection_message="The person said no. Do not try again.")
            result = await Runner.run(agent, state)

        print("\n" + str(result.final_output))


asyncio.run(main())
