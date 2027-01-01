# /// script
# requires-python = ">=3.11"
# dependencies = ["langchain[mcp]==1.7.1", "langchain-openai==1.8.11"]
# ///
"""MindThread + LangChain: list accounts, write one draft, wait for your yes.

    uv run langchain_agent.py "why I started my bakery"

With no topic or --demo, run the public Node.js preview without keys.
For the SDK path, see README.md in this folder.
"""
import asyncio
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
    from fastmcp import Client
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.mcp import MCPAdapter
    from langchain_openai import ChatOpenAI
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.types import Command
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

    # Writing a draft can take a while, hence the timeout.
    client = Client(URL, auth=os.environ["MINDTHREAD_API_KEY"], timeout=300)
    async with MCPAdapter(client) as mindthread:
        tools = [t for t in await mindthread.list_tools() if t.name in FREE + GATED]
        agent = create_agent(
            ChatOpenAI(model=MODEL, use_responses_api=True),  # newer models need this API to use tools
            tools,
            system_prompt=(
                "List the accounts and use the first one. Call generate_posts with count 1. "
                "Then call publish once with that exact text and the publish_at you were given. "
                "A person approves the publish call; if they say no, stop. "
                "If the answer is approval_required, give the person its human_url."
            ),
            middleware=[
                HumanInTheLoopMiddleware(
                    interrupt_on={name: {"allowed_decisions": ["approve", "reject"]} for name in GATED}
                )
            ],
            checkpointer=InMemorySaver(),  # keeps the paused run in memory
        )
        config = {"configurable": {"thread_id": "one-post"}}
        step = {"messages": [{"role": "user", "content": f"Topic: {topic}\npublish_at: {when}"}]}

        while True:
            result = await agent.ainvoke(step, config=config, version="v2")
            if not result.interrupts:
                break
            decisions = []
            for call in result.interrupts[0].value["action_requests"]:
                print(f"\nThe agent wants to call {call['name']}:")
                for name, value in call["args"].items():
                    print(f"  {name}: {value}")
                if input("Go ahead? [y/N] ").strip().lower() == "y":
                    decisions.append({"type": "approve"})
                else:
                    decisions.append({"type": "reject", "message": "The person said no. Do not try again."})
            step = Command(resume={"decisions": decisions})

        print("\n" + result.value["messages"][-1].text)


asyncio.run(main())
