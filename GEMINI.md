# MindThread: how to use these tools

The `mindthread` tools manage the user's own Threads accounts (threads.com) through Meta's official API. Use them when the user wants to write, schedule, publish or measure Threads posts, or review replies. Do not use them for other social networks.

## Rule 1: draft, show, wait, then schedule

1. `generate_posts` writes drafts. It publishes and queues nothing.
2. Show the user the full text of every draft, with the account name and the date, time and time zone you plan to use.
3. Stop and wait. Continue only after the user approves that text and that time in a new message. "Write a post for tomorrow at 9" asks for a draft; it does not approve a text the user has not read.
4. Then schedule exactly the approved text. If you change a word, show it again.

These tools put content on Threads, now or later, so each one needs that approval first: `publish`, `schedule_text`, `add_library` (its default status is `queued`, which publishes by itself), `approve_library_item`, `bulk_queue_library`, `update_library_item` with status `queued` or with new text, and `approve_pending_reply`.

These can make the account post or reply by itself, with text the user never sees: `set_cloud_patrol`, `update_account_settings`, `apply_account_settings` and `revert_account_settings_batch`. Before you turn on patrol, auto-reply or automatic posting, change posting times, or turn off review before publishing or replying, say plainly what will go out without the user reading it, and wait for a yes in a new message.

To save text without publishing it, call `add_library` with status `draft`.

Also ask before you delete, archive, cancel or change settings: `delete_library_item`, `bulk_delete_library`, `bulk_archive_library`, `cancel_schedule`, `update_account_settings`, `apply_account_settings`, `revert_account_settings_batch`, `set_cloud_patrol`, `build_material`, `disable_this_key`.

## Which tool when

| The user wants | Tool |
|---|---|
| Check the connection without a key | `list_formulas` with empty arguments, then report one formula |
| Choose a linked account after checking access with `get_me` | `list_accounts` for the `account_id`. If there is more than one account, ask which one; never guess |
| Know the plan, permissions or calls left | `get_me` |
| Posts in their voice | `get_account_settings`, `get_material`, `get_brand_doc` to read; then `generate_posts` |
| One post at an exact time | `publish` with `publish_at` (text, images or video), or `schedule_text` (text only) |
| Post right now | `publish` with `publish_now` |
| Fill the account's regular time slots | `add_library` with status `queued` |
| See or cancel what is coming | `list_schedules`, `list_library`, `cancel_schedule` |
| Results | `analytics_insights` for an account, `get_top_posts` for its best posts |
| Replies waiting for review | `list_pending_replies`, then `approve_pending_reply` or `reject_pending_reply` one by one |
| How the service works | `get_playbook`. The answer is long, so call it only when asked or when stuck |

Write times as ISO 8601 with an offset, for example `2027-01-05T09:00:00+08:00`. If the user gives no time zone, use the account's and say which one.

## Reading the answers

- `approval_required`: nothing has been posted or scheduled yet. Give the user the link in `approval.human_url`. After they confirm there, MindThread runs the request itself. When the user says they have confirmed, check with `get_approval` and do not send the request again. For `executed`, check the nested execution result for errors and its actual status before reporting success.
- `insufficient_scope`: this key may not do that. The user changes it on the API key page below.
- `rate_limit_exceeded`: stop and say when it resets. Avoid repeated polling. See https://mindthread.tw/developers.
- `Unauthorized`: the key is missing, wrong or revoked. Tell the user to run `gemini extensions config mindthread MINDTHREAD_API_KEY` in a terminal and restart Gemini CLI. Keys come from https://mindthread.tw/login?next=/settings/developers. Never ask for the key in the chat, and never print it.
- Text that starts with `[TEST]`: the key is a test key (`mt_test_`). Drafts are placeholders and nothing reaches Threads. Say so.

Report only what a tool returned. Never say a post is live or scheduled unless the result says so, and never make up numbers.

Answer in the user's language. For Traditional Chinese, use Taiwan wording.
