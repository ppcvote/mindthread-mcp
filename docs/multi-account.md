# One AI assistant, several Threads accounts

[繁體中文](multi-account.zh-TW.md) · [Back to the README](../README.md)

A weekly routine for people who run more than one Threads account: check results on Monday, write three posts per account, approve them, and look at the replies on Friday. Paste one sentence at a time into Claude, ChatGPT, Codex or any other assistant that is connected to MindThread. Not connected yet? [Pick your app](../README.md#connect-your-app).

The examples use three made-up accounts: `@example_cafe`, `@example_yoga` and `@example_books`. Replace them with your own handles. The tool names are there so you can check what your assistant did; you never have to type them.

## Before you start: see your accounts

> List my MindThread accounts in a table: handle, display name, and whether each one is connected. Then tell me if this connection has to ask me before it schedules a post.

Tools: `list_accounts`, `get_me`

The second answer should be yes. In `get_me` it is the permission `content:schedule`, which also covers the posting queue, and it should say `ask`. If it says `allow`, there is no confirmation page: posts are scheduled as soon as the assistant sends them. Fix that before you go on. With an API key, go to **Settings → API keys**, press **Edit permissions and name** on that key and set it to **Ask me**. If you signed in instead, connect MindThread again from your assistant and choose **Standard**. If you see **Also allow writing**, tick it, or the assistant can only read.

An account is missing? Connect it on [mindthread.tw](https://mindthread.tw) first.

## Monday: check last week

> For each of my three accounts, get the posts from the last 7 days, up to 50, with views, likes and replies. One table per account, with the handle as the title. Then name the best post on each account.

Tool: `get_top_posts`, once per account, with `days: 7`

Ask for posts, not for account totals. `analytics_insights` also has a 7-day setting, but its views are the account's all-time total, so they cannot tell you how last week went.

## Monday: write three posts per account

> Use MindThread to write 3 drafts for each account, one account at a time, in that account's own voice. @example_cafe: our winter menu, with ginger latte and sweet potato cake. @example_yoga: stretching at your desk. @example_books: reading short books in January. Put the handle above every draft. Don't save or schedule anything yet.

Tool: `generate_posts`, once per account, with `count: 3`

Keep "Use MindThread" in the sentence, or the assistant may write the posts itself and skip the voice you set for each account. Give it real details, such as what is on the menu, so it has no reason to make them up.

Read the drafts and ask for changes. When you are happy, save them:

> Save each draft to the library of the account it was written for, as a draft, not queued. Then read the drafts back from each account and show me only the ones you just saved, numbered under its handle, with the full text.

Tools: `add_library` with `status: draft`, then `list_library`, each once per account

Keep the words "as a draft, not queued". Without a status, `add_library` puts posts in the queue. The second half matters too: you now see what is stored under each account, not what the assistant remembers. Drafts you didn't use stay in the library, so say "the ones you just saved". Otherwise next week's draft 1 could be an old one.

## Approve the posts

Do this once per account.

> Put drafts 1 and 3 of @example_cafe, from the ones you just saved, into its posting queue. Only this account in this request. Then give me the confirmation link.

Tool: `bulk_queue_library`

Nothing is queued yet. Open the link yourself. The page shows the account's handle and the full text of every post. Check both, then press **Allow once**. Don't press **Always allow this permission**: after that, nothing on this connection asks you before it schedules. Back in the chat:

> I allowed it. Check the result, then show me what is queued for @example_cafe and when each post goes out.

Tools: `get_approval`, `list_library`

Queued posts go out at the posting times set for that account. If no time is shown, the account either posts at random times or has no posting times yet. Check its settings in MindThread.

**For an exact time**, schedule the draft instead of queuing it:

> Schedule draft 2 of @example_yoga, from the ones you just saved, for Friday at 20:00 Taipei time. Use the saved text as it is. Then give me the confirmation link.

Tool: `schedule_text`

Check the page and press **Allow once** again. Then:

> I allowed it. Check that it is scheduled. If it is, archive that draft so it can't go out twice.

Tools: `get_approval`, then `update_library_item` or `bulk_archive_library`

## Friday: look at the replies

> For each account, list the posts from the last 7 days, newest first, up to 50, with the number of replies and the link. Mark the ones that have replies.

Tool: `get_top_posts`, once per account, with `sort: newest`

You get the number of replies and a link, not what people wrote. Open the link and answer on Threads yourself. The numbers are stored copies; `metrics_fetched_at` says when they were read.

> Which posts failed to go out in the last 7 days? Look only at the events for failed posts. Tell me the account and the reason.

Tool: `list_events` with `types: post.failed`

## How to avoid posting to the wrong account

**What the server can catch, and what it can't.** Every account has an id. The assistant gets it from `list_accounts` (the field `id`) and sends it as `account_id`. A handle such as `@example_cafe` is not an id: sent as `account_id`, it is refused with `account_not_found`. The id of an account that isn't yours is refused too. But if the assistant picks the wrong one of your own accounts, the id is valid and the server accepts it. So these checks are yours:

1. **List the accounts first**, in every new chat. The assistant should copy the id from the list, not guess it.
2. **Say the handle every time.** "Queue drafts 1 and 3 of @example_cafe", never "queue those two" or "post it on the other one".
3. **Have the handle printed above every draft**, and read the drafts back from the library before you approve. `generate_posts` also works without an `account_id`; the drafts then ignore the account's voice. If all three accounts sound the same, ask which account was used.
4. **One account per confirmation.** `bulk_queue_library` takes draft ids and would accept drafts from several accounts at once, but the confirmation page names only one account. Keep them apart, and the handle on the page is the right one for every post on it.
5. **Compare handle and text on the page** before you press **Allow once**. If they don't belong together, press **Deny**. Nothing goes out.

Noticed it after you allowed it? For a post with an exact time:

> Look up the scheduled posts of @example_yoga. Cancel the one on Friday at 20:00, and tell me the handle and the text of what you cancelled.

Tools: `list_schedules`, `cancel_schedule`

For a queued post, name it by its first words. New posts usually join the end of the queue, so "the first one" may be an older post that was fine:

> List everything queued for @example_cafe with the full text. Turn the one that starts with "The ginger latte is back" into a draft again, then show me the queue once more.

Tools: `list_library`, `update_library_item`

If it is already public, delete it on Threads. MindThread has no tool for that.

## Two things to keep in mind

- **Write separate posts for each account.** Don't put the same text on all of them, and don't have your accounts like, repost or answer each other. Platforms can treat that as manipulation.
- **Calls add up.** Most steps run once per account, and each run counts toward your daily calls. Going through every sentence on this page once, with three accounts, took 33 calls in our test. `get_me` shows how many are left today.

Works with the hosted server and with `mindthread-mcp` 0.2.0 from npm. Tool names checked against the live server on 31 December 2026.
