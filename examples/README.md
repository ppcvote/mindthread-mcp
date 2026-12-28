# Examples: MindThread in your own agent

Three small programs, one file each. Each one does the same job:

1. lists your MindThread accounts,
2. writes one draft for the first account,
3. shows you the post and waits. Only if you type `y` does it ask MindThread to schedule it, 24 hours from now.

| File | Framework | Needs |
|---|---|---|
| [`openai_agents.py`](openai_agents.py) | OpenAI Agents SDK 0.30.0 | Python 3.10+ |
| [`langchain_agent.py`](langchain_agent.py) | LangChain 1.7.1 | Python 3.11+ |
| [`vercel-ai-sdk.mjs`](vercel-ai-sdk.mjs) | Vercel AI SDK 7.1.21 | Node.js 22+ |

## Run one

Set two keys: a MindThread key ([how to create one](../README.md#api-keys)) and an OpenAI key.

```bash
export MINDTHREAD_API_KEY=mt_test_your_key
export OPENAI_API_KEY=your_openai_key
```

In PowerShell: `$env:MINDTHREAD_API_KEY = "mt_test_your_key"`.

Start with a **test key** (`mt_test_`). It reads your real accounts, the draft is placeholder text, and scheduling is only simulated: the agent may say "scheduled", but nothing is saved. Switch to a live key when you want a real draft and a real schedule.

**OpenAI Agents SDK**

```bash
pip install openai-agents==0.30.0
python openai_agents.py "why I started my bakery"
```

**LangChain**

```bash
pip install "langchain[mcp]==1.7.1" langchain-openai==1.8.11
python langchain_agent.py "why I started my bakery"
```

LangChain prints a warning that `langchain.mcp` is in beta. That is expected.

**Vercel AI SDK**

```bash
npm install ai@7.1.21 @ai-sdk/mcp@2.0.122 @ai-sdk/openai@4.0.145
node vercel-ai-sdk.mjs "why I started my bakery"
```

With [uv](https://docs.astral.sh/uv/) you can skip `pip install`: `uv run openai_agents.py "..."` reads the versions from the top of the file.

## What you see

```text
The agent wants to call publish:
  account_id: acc_demo_1
  publish_at: 2026-12-29T04:21:52.677Z
  text: I burned the first forty loaves. ...
Go ahead? [y/N]
```

Read it before you type `y`: the agent fills in these values, and they decide which account the post goes to and when. Anything other than `y` means no, and nothing is sent.

## Two separate checks

- **In your program.** The model only gets three tools. `list_accounts` and `generate_posts` run on their own; `publish` always stops for you. This is code, not a prompt, so the model cannot skip it.
- **On MindThread.** New live keys also ask on the website before scheduling. After you type `y`, the agent then gives you a link, and the post is scheduled once you confirm there. You can change this per key in Settings → API keys.

## Change it

- **Another OpenAI model:** set `MODEL` (default `gpt-5.6-luna`).
- **More tools:** add names to `FREE` (runs on its own) or `GATED` (asks first). All tools are listed in the [main README](../README.md#tools). Keep anything that posts, replies or changes settings in `GATED`.
- **Traces:** the OpenAI Agents SDK sends run traces, including the draft text, to your OpenAI account. Set `OPENAI_AGENTS_DISABLE_TRACING=1` to turn that off.
