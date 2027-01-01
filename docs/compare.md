# Social publishing through MCP

Checked **2027-01-02** against public documentation, READMEs, pricing pages and directory listings. No accounts, keys, form submissions or live tool calls were used.

If you post on Threads, [MindThread][read] can hold a post until you approve it. [MindThread's platform guide][mt] lists Instagram and Facebook as internal tests. Members can currently publish only to Threads. For a keyword comment that should trigger a private message, check the DM column separately.

## Comparison

Select a product for its named tools, platform details and setup steps. **查不到** means the linked sources did not establish the answer. The feature may still exist.

- **Tools** counts documented MCP names for the specified client or server, including non-publishing tools. Counts can vary by client and permissions. [Late became Zernio][late] and shares its entry.
- **Steps** counts the actions in one documented route from no service account through a successful read or validation, assuming you have the client. The breakdowns below preserve numbered setup steps and add any separate prerequisites and test call. No setup was timed. An empty account list can be a successful read.
- **Approval** distinguishes a service hold from optional review, client settings and instructions to an assistant. Approving an OAuth connection alone does not approve a post.
- **Comment to DM** means a comment automatically triggers a private message. This includes product features outside MCP. A public reply or a manual DM alone does not qualify.
- **Price** shows a free plan where listed and the starting recurring price per month, before discounts, in the displayed currency. A trial is temporary. Entry prices do not guarantee every listed feature.
- **AI files** shows `llms.txt` links. An `AGENTS.md` link identifies a related repository and applies to that repository. Where the column shows only `llms.txt`, the result for `AGENTS.md` is **查不到** in the material reviewed.

| Service | Platforms in scope | MCP tools | Auth and steps | Before publishing | Comment to DM | Price | AI files |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [MindThread](#mindthread) | [Threads only][mt] | [43 named][mttools], [50 full][mt] | [OAuth or key, 2 public or 3 with account][read] | [Server waits on `ask`][read] | [查不到][read] | [Free, NT$990][mtp] | [llms.txt][mt] |
| [Postiz](#postiz) | [Threads, Instagram and more][d0] | [22 listed][bldt] | [OAuth][d0] or [key][bldt], [5][d0] | [Plan approval described][ai0], [per-post hold 查不到][potools2] | [查不到][bldt] | [$29][p0] | [llms.txt][ai0] |
| [Blotato](#blotato) | [13 incl. Threads and Instagram][ai1] | [36 in README][d1], [35 in guide][bref] | [OAuth or key, 5][d1] | [Skills require approval, client prompts configurable][d1] | [Instagram, Facebook][d1] | [$29][p1] | [llms.txt][ai1], [ContentSkills AGENTS.md][bagt] |
| [Zernio and Late](#zernio-and-late) | [Threads, Instagram and more][zplat] | [47 in v2][d2] | [OAuth or key][zm], [4][zguide] | [Optional API review][zpr] | [Yes, via automations][ai2] | [2 accounts free, then $6 per added account through 10][p2] | [llms.txt][ai2] |
| [Ayrshare](#ayrshare) | [13 incl. Threads and Instagram][aap] | [35][ayat] | [OAuth or key, 5][ay] | [Optional API hold][aap] | [Instagram, Facebook Pages][aydm] | [$149][p3] | [llms.txt][ai3] |
| [Buffer](#buffer) | [13 incl. Threads and Instagram][d4] | [20][d4] | [OAuth or key][d4], [4][bf] | [Client prompts][d4], [role-based review][bu] | [查不到][d4] | [Free, $5 per channel billed annually][p4] or [$6 monthly][bpri] | [llms.txt][ai4] |
| [Typefully](#typefully) | [5 in MCP guide][d5], [Instagram also in product index][ai5] | [29][typed] | [OAuth or key, 5][d5] | [Claude plugin asks before immediate publishing][typed] | [查不到][d5] | [Free, paid amount 查不到][p5] | [llms.txt][ai5], [agent-skills AGENTS.md][tagt] |
| [CommentKeyword](#commentkeyword) | [Instagram automations, no publishing][ck] | [11][d6] | [OAuth or token, 5][d6] | [No posts][ck], [instructions ask before activation][d6] | [Instagram][d6] | [Free, $12][p6] | [llms.txt][ai6] |
| [SuperProfile](#superprofile) | [Instagram, Facebook Pages, LinkedIn][sup] | [299 across products][sp] | [OAuth, 4][d7] | [Publishing permission][d7] and [approval instruction][sps] | [Instagram and Messenger][sup] | [Free, $29][p7] | [llms.txt][ai7] |
| [Inrō](#inro) | [Instagram][d8] | [49 in help][d8], [51 on Glama][ing] | [OAuth or token, 6][d8] | [Client tool permissions][d8] | [Instagram][inr] | [Free, €12.99][p8] | [llms.txt][ai8] |
| [Ravenpost](#ravenpost) | [13 incl. Threads and Instagram][ai10] | [26][d10] | [OAuth or token, 2 public][d10] | [Server holds immediate posts and schedules under 15 minutes away][d10] | [Instagram and Telegram automation][ai10] | [Free, $14][p10] | [llms.txt][ai10] |
| [PostEverywhere](#posteverywhere) | [13 incl. Threads and Instagram][per] | [46 full][pet2] | [OAuth or key, 7][d12] | [Optional reviewer workflow][d12] | [Instagram, Facebook Pages][pedm] | [$9][p12] | [llms.txt][ai12] |
| [mcpware Instagram](#mcpware-instagram) | [Instagram][d11] | [23][d11] | [Meta token, 12][d11] | [查不到][d11] | [查不到][d11] | [查不到][d11] | [查不到][d11] |

## How the additional servers were selected

For each directory the searches covered `social`, `threads` and `instagram`. The sample includes three early results with documented publishing tools, excluding duplicates and read-only viewers. These are snapshots of different searches. There is no combined ranking.

- The official MCP Registry returned public metadata for [social](https://registry.modelcontextprotocol.io/v0.1/servers?search=social), [threads](https://registry.modelcontextprotocol.io/v0/servers?limit=100&search=threads) and [instagram](https://registry.modelcontextprotocol.io/v0/servers?search=instagram). Results included multiple versions of the same server.
- Glama showed [social](https://glama.ai/mcp/servers?query=social), [threads](https://glama.ai/mcp/servers?query=threads) and [instagram](https://glama.ai/mcp/servers?query=instagram) results. **mcpware** appeared second among the Instagram server results, after a public profile reader. Some “threads” results concerned conversations on other services.
- Smithery and mcp.so search pages were inaccessible directly. The comparison uses indexed listings with the query `site:<domain> <term> MCP server social publishing`. Positions here refer to web results for that query. Native ranks are **查不到**.
- Smithery examples were [PostPulse for social](https://www.smithery.ai/servers/post-pulse/mcp-server), [Ravenpost for threads](https://smithery.ai/servers/murat-k14b/ravenpost) and [Instagram](https://smithery.ai/servers/instagram). **Ravenpost** appeared at position 1 for threads and 3 for social.
- mcp.so examples were [SocialFaktory for social](https://mcp.so/servers/socialfaktory-b87655), [SurgeMesh for threads](https://mcp.so/servers/surgemesh-de3cd3) and [PostEverywhere for instagram](https://mcp.so/servers/posteverywhere). **PostEverywhere** appeared at position 1 for instagram, 2 for threads and 4 for social.

## Setup paths and tool names

For each service, **public** means an MCP tool callable without signing in or supplying credentials. Counts exclude protocol methods and actions nested inside a tool. The named example at the end of each path is included in the total.

### MindThread

[Member platform][mt] · Threads. The cloud patrol posts public replies. The index links to a guide about DMs. Neither source lists a comment-to-DM tool.

[Public, 2][read] · Add the server without a key → call `get_playbook` or `list_formulas`. The README also documents anonymous `initialize` and `tools/list`. [Account, 3][read] · Register and link Threads → connect the client → ask for accounts (`list_accounts`). The README groups registration and linking, and counts client setup as one step. Its Claude Code version uses two commands and browser consent. Standard permissions hold scheduling for a human confirmation link. Test keys simulate writes.

[README snapshot, 2026-12-18][read] · 43 names. [The service index][mt] reports 50 full and 43 directory tools. The other seven names are **查不到** in these two sources.

[Tool names][read] (43)

- `get_me`, `list_accounts`, `get_material`, `build_material`, `get_account_settings`, `update_account_settings`
- `list_guardrail_changes`, `list_account_settings`, `preview_account_settings`, `apply_account_settings`, `revert_account_settings_batch`, `get_account_settings_batch`
- `generate_posts`, `publish`, `schedule_text`, `list_schedules`, `cancel_schedule`, `list_library`
- `add_library`, `delete_library_item`, `approve_library_item`, `update_library_item`, `get_cloud_patrol`, `set_cloud_patrol`
- `cloud_patrol_log`, `cloud_patrol_stats`, `list_pending_replies`, `approve_pending_reply`, `reject_pending_reply`, `list_events`
- `get_top_posts`, `save_brand_doc`, `get_brand_doc`, `analytics_insights`, `list_formulas`, `get_playbook`
- `connect_account_link`, `disable_this_key`, `get_my_usage`, `get_approval`, `bulk_archive_library`, `bulk_delete_library`
- `bulk_queue_library`

### Postiz

[Channels][d0] · X, LinkedIn, Instagram, Facebook, Threads, Reddit, YouTube, TikTok, Pinterest, Bluesky, Discord, Slack, Google Business Profile, Telegram, Mastodon, Dribbble, WordPress, Medium, Hashnode, DEV, Twitch, Kick, Warpcast, Nostr, Lemmy, VK, MeWe, Whop, Skool and Listmonk.

[Setup, 5][d0] · Create an account → copy the URL → add it → authorize → list channels with [`integrationList`][bldt]. This adds signup to the four documented steps. Link a channel for real publishing. [Public][bldt] · 查不到.

[OAuth catalog][bldt] · The table lists 22 names. The guide also mentions `ask_postiz` for the separate key endpoint. The [Claude directory version][d0] omits generation and clipping. The [reference][potools2] includes drafts and immediate publishing.

[Tool names][bldt] (22)

- `integrationList`, `groupList`, `integrationConnectTool`, `integrationSchema`, `triggerTool`, `integrationSchedulePostTool`
- `postsListTool`, `postSettingsTool`, `postAttachmentsTool`, `deletePostTool`, `integrationAnalyticsTool`, `postAnalyticsTool`
- `mediaListTool`, `uploadFromUrlTool`, `mediaStatusTool`, `generateImageTool`, `generateVideoOptions`, `videoFunctionTool`
- `generateVideoTool`, `videoStatusTool`, `clippingTool`, `clippingStatusTool`

### Blotato

[Publishing][ai1] · X, LinkedIn, Facebook, Instagram, Pinterest, TikTok, Threads, Bluesky, YouTube, Slack, Discord, Google Business Profile and Telegram.

[Claude Code, 5][d1] · Register → link a social account → add the server → authorize with `/mcp` → call `blotato_list_accounts`. This includes the README's publishing prerequisite, which can be deferred for a connection check. [Public][d1] · 查不到. The approval instruction applies to the bundled skills. Scheduled posts and enabled DM rules can run later without another prompt.

[The help guide][bref] lists 35. The [README][d1] also includes `blotato_upload_media`. The [service index][ai1] explicitly documents that difference.

[Tool names][d1] (36)

- `blotato_get_user`, `blotato_list_accounts`, `blotato_list_pinterest_boards`, `blotato_get_credits`, `blotato_create_post`, `blotato_get_post_status`
- `blotato_list_posts`, `blotato_list_schedules`, `blotato_get_schedule`, `blotato_update_schedule`, `blotato_delete_schedule`, `blotato_list_top_posts`
- `blotato_get_post_analytics`, `blotato_list_comments`, `blotato_get_comment`, `blotato_post_comment`, `blotato_list_conversations`, `blotato_get_conversation`
- `blotato_list_messages`, `blotato_get_message`, `blotato_send_message`, `blotato_create_automation`, `blotato_list_automations`, `blotato_update_automation`
- `blotato_update_automation_trigger`, `blotato_delete_automation`, `blotato_list_automation_runs`, `blotato_list_automation_logs`, `blotato_get_automation_analytics`, `blotato_create_source`
- `blotato_get_source_status`, `blotato_list_design_templates`, `blotato_create_design`, `blotato_get_design_status`, `blotato_create_presigned_upload_url`, `blotato_upload_media`

### Zernio and Late

[Publishing index][ai2] · TikTok, Instagram, Facebook, YouTube, LinkedIn, X, Threads, Pinterest, Bluesky, Google Business Profile, Telegram, Snapchat, Discord and Slack. The [platform guide][zplat] marks Snapchat as closed beta. The [post reference][zpr] also covers Reddit with your own app. Messaging integrations include WhatsApp, RCS, iMessage, Google Chat, Microsoft Teams, LINE and WeChat.

[OAuth setup][zm] and [validation example][zguide], 4 · Register → add the v2 URL → authorize → use `call_operation` with `validatePost`. This example needs no social account ID. [Public][zm] · 查不到. [`requiresApproval`][zpr] holds a post for review. The API permits approval by request, so the reviewer’s identity matters.

[Tool map][d2] · 42 pinned operations, three help tools and two discovery and execution tools. Operations reached through `call_operation` do not add names.

[Tool names][d2] (47)

- `docs_search`, `zernio_overview`, `support_ask`, `list_posts`, `get_post`, `create_post`
- `delete_post`, `validate_post_job`, `create_post_retry`, `list_profiles`, `list_accounts`, `get_account`
- `list_conversations`, `list_conversation_messages`, `send_message`, `list_post_comments`, `list_commented_posts`, `create_comment_reply`
- `get_post_metrics`, `get_account_metrics`, `get_metrics_catalog`, `get_job`, `get_job_result`, `validate_media`
- `create_media_upload`, `complete_media_upload`, `create_media_upload_link`, `get_media_upload_link`, `list_managed_ad_accounts`, `open_managed_ad_account`
- `get_managed_ad_budget`, `list_creator_campaigns`, `create_creator_campaign`, `invite_creator_campaign_participant`, `list_imessage_senders`, `order_imessage_sender`
- `create_imessage_opt_in_link`, `list_email_messages`, `get_email_message`, `send_email_message`, `reply_to_email_message`, `list_whats_app_templates`
- `create_whats_app_template`, `create_broadcast`, `create_feedback`, `search_operations`, `call_operation`

### Ayrshare

[Post destinations][aap] · Bluesky, Facebook, Google Business Profile, Instagram, LinkedIn, Pinterest, Reddit, Snapchat, Telegram, Threads, TikTok, X and YouTube. [X calls][ay] also need X app credentials.

[Claude, 5][ay] · Create an account → add the connector → sign in → review and approve access → check [`get_connection_info`][ayat]. [Public action tools][ay] · Requests without credentials return 401. [Optional review][aap] can be released by API. [Comment-triggered DMs][aydm] are automation rules, distinct from a DM auto-response.

[Tool names][ayat] (35)

- `create_post`, `validate_post`, `get_post`, `update_post`, `retry_post`, `get_post_history`
- `get_platform_history`, `get_post_analytics`, `get_post_analytics_by_social_id`, `get_social_network_analytics`, `get_comments`, `add_comment`
- `reply_comment`, `get_messages`, `send_message`, `get_auto_response`, `set_auto_response`, `list_profiles`
- `get_connection_info`, `create_profile`, `generate_jwt_social_linking_url`, `validate_media`, `generate_post`, `recommend_hashtags`
- `register_webhook`, `unregister_webhook`, `list_webhooks`, `list_ad_accounts`, `search_ad_targeting`, `list_ads`
- `update_ad`, `get_ad_history`, `boost_post`, `create_audience`, `explain_error`

### Buffer

[Create post][d4] · Instagram, Facebook, X, LinkedIn, Pinterest, YouTube, Google Business Profile, Mastodon, TikTok, Threads, Bluesky, Substack and Start Page.

[Remote connection][bf] and [setup guide][cb], 4 · Register → add the URL → authorize → read [`get_account`][d4]. [Public][d4] · 查不到. The MCP guide describes client prompts. [Workspace roles][bu] can require approval for contributors. The guide does not establish that every MCP write enters that queue.

[Tool names][d4] (20)

- `get_account`, `list_channels`, `get_channel`, `list_posts`, `get_post`, `create_post`
- `edit_post`, `delete_post`, `get_aggregated_post_metrics`, `list_ideas`, `list_idea_groups`, `create_idea`
- `upload_asset`, `upload_client_file`, `list_assets`, `list_post_templates`, `get_post_template`, `create_post_template`
- `update_post_template`, `delete_post_template`

### Typefully

[MCP guide][d5] · X, LinkedIn, Threads, Bluesky and Mastodon. [The product index][ai5] also lists Instagram. Instagram publishing through this MCP route is **查不到** in the guide.

[Claude, 5][d5] · Register → copy URL → add connector → authorize → ask for account details (`get_me`). [Public MCP tools][d5] · 查不到. A [shared draft][tp] can be read separately as Markdown. [Plugin confirmation][typed] applies to immediate publication. The [pricing page][p5] lists a free tier in the indexed copy, but the paid figure was missing from the readable page.

[Claude listing][typed] · 29, with a truncated preview. [The connector directory][tyfinal] supplies the full names for the same URL.

[Tool names][tyfinal] (29)

- `engagements_detach_engagement`, `get_draft`, `get_engagement_parent`, `get_me`, `get_media_status`, `get_queue`
- `list_comments`, `list_drafts`, `list_engagements`, `list_social_sets`, `list_tags`, `comments_add_comment_to_thread`
- `comments_resolve_thread`, `create_comment`, `create_draft`, `create_engagement`, `create_media_upload`, `create_tag`
- `edit_draft`, `get_queue_schedule`, `get_social_set_details`, `linkedin_resolve_linkedin_organization_from_url`, `queue_put_queue_schedule`, `update_comment`
- `update_engagement`, `update_media`, `delete_comment`, `delete_draft`, `delete_thread`

### CommentKeyword

[Scope][ck] · Instagram Business or Creator. No post publishing. The [automation instructions][d6] ask the assistant to show the target, keyword and message before activation. The live rule then responds automatically.

[Claude Code, 5][d6] · [Register and link a professional account][ck] (two actions) → add the server → sign in and authorize → call `list_keywords`. [Public][ck] · 查不到. The local route uses an API token.

[Tool names][d6] (11)

- `create_keyword`, `update_keyword`, `list_keywords`, `get_keyword`, `delete_keyword`, `list_agents`
- `get_keyword_stats`, `get_stats_overview`, `get_usage`, `list_conversations`, `get_conversation`

### SuperProfile

[Scheduling][sup] · Instagram, Facebook Pages and LinkedIn profiles. [Auto-DM][sup] covers Instagram and Messenger. Paid Telegram community management is a separate product.

[Setup, 4][d7] · Register → connect the app → authorize selected permissions → ask for [`get_instagram_schedule_context`][sup]. Select social accounts separately for Auto-DM. [Public][sup] · 查不到.

[Catalog dated 2026-11-18][sp] · The 299 names span 16 areas, including shortcuts. Clients may show a subset. The [scheduling guide][sps] tells the assistant to obtain approval for the text and time. Draft-only permission blocks scheduling.

[Tool names][sp] (299)

<details>
<summary>Show all 16 groups</summary>

- **Auto-DM (Instagram and Messenger)** (18) · `activate_automation`, `begin_account_connection`, `compare_analytics`, `delete_automation`, `duplicate_automation`, `get_analytics`, `get_autodm_send_failures`, `get_automation`, `get_context`, `get_diagnostics`, `list_automations`, `list_content`, `list_destinations`, `pause_automation`, `prepare_automation`, `save_auto_dm_automation`, `save_automation_draft`, `suggest_autodm_text_variations`
- **Instagram DM features (menu, ice breakers, Story mention reply)** (2) · `get_instagram_dm_features`, `set_instagram_dm_feature`
- **Comment moderation** (5) · `delete_moderated_comment`, `get_comment_moderation`, `list_moderated_comments`, `set_comment_moderation`, `unhide_moderated_comment`
- **Brand Collab** (4) · `get_brand_collab_setup`, `list_brand_collab_requests`, `record_brand_collab_feedback`, `set_brand_collab_setup`
- **Scheduling (Instagram, Facebook Page, LinkedIn)** (17) · `attach_auto_dm_to_scheduled_post`, `cancel_scheduled_post`, `confirm_scheduled_post_media`, `create_caption`, `delete_caption`, `duplicate_scheduled_post`, `get_instagram_grid_preview`, `get_instagram_schedule_context`, `get_scheduled_post`, `get_scheduled_post_insights`, `list_saved_captions`, `list_scheduled_posts`, `prepare_scheduled_post`, `prepare_scheduled_post_media_upload`, `reschedule_scheduled_posts`, `schedule_post`, `update_caption`
- **Digital products and payment pages** (34) · `activate_product_email`, `apply_product_edit`, `create_product_bump_offer`, `create_product_email`, `delete_product`, `delete_product_bump_offer`, `delete_product_email`, `duplicate_product`, `edit_product_bump_offer`, `edit_product_email`, `export_orders`, `export_product_data`, `find_buyer_orders`, `get_product`, `get_product_analytics`, `get_product_bump_offer`, `get_product_context`, `get_product_emails`, `get_product_items`, `get_product_sales`, `get_product_store_placement`, `get_sales_summary`, `list_product_bump_offers`, `list_product_customers`, `list_product_resources`, `list_products`, `manage_product_email`, `pause_product_email`, `prepare_product`, `prepare_product_item`, `publish_product`, `save_product_draft`, `set_product_store_placement`, `unpublish_product`
- **Courses** (40) · `activate_course_email`, `apply_course_edit`, `create_course_bump_offer`, `create_course_email`, `delete_course`, `delete_course_bump_offer`, `delete_course_email`, `duplicate_course`, `edit_course_bump_offer`, `edit_course_email`, `export_course_data`, `get_course`, `get_course_analytics`, `get_course_assessment`, `get_course_assessment_insights`, `get_course_assessment_submission`, `get_course_bump_offer`, `get_course_context`, `get_course_emails`, `get_course_lesson`, `get_course_sales`, `get_course_store_placement`, `grade_course_assignment`, `list_course_assessment_submissions`, `list_course_assessments`, `list_course_bump_offers`, `list_course_customers`, `list_course_lessons`, `list_course_modules`, `list_course_resources`, `list_courses`, `manage_course_email`, `pause_course_email`, `prepare_course`, `prepare_course_curriculum`, `publish_course`, `save_course_assessment`, `save_course_draft`, `set_course_store_placement`, `unpublish_course`
- **Locked content** (23) · `activate_locked_content_email`, `apply_locked_content_edit`, `create_locked_content_email`, `delete_locked_content`, `delete_locked_content_email`, `duplicate_locked_content`, `edit_locked_content_email`, `export_locked_content_data`, `get_locked_content`, `get_locked_content_analytics`, `get_locked_content_context`, `get_locked_content_emails`, `get_locked_content_sales`, `get_locked_content_store_placement`, `list_locked_content`, `list_locked_content_customers`, `manage_locked_content_email`, `pause_locked_content_email`, `prepare_locked_content`, `publish_locked_content`, `save_locked_content_draft`, `set_locked_content_store_placement`, `unpublish_locked_content`
- **Lead magnets** (25) · `activate_lead_magnet_email`, `apply_lead_magnet_edit`, `clone_lead_magnet_template`, `create_lead_magnet_email`, `delete_lead_magnet`, `delete_lead_magnet_email`, `duplicate_lead_magnet`, `edit_lead_magnet_email`, `export_lead_magnet_data`, `get_lead_magnet`, `get_lead_magnet_analytics`, `get_lead_magnet_context`, `get_lead_magnet_emails`, `get_lead_magnet_store_placement`, `get_lead_magnet_template`, `list_lead_magnet_responses`, `list_lead_magnet_templates`, `list_lead_magnets`, `manage_lead_magnet_email`, `pause_lead_magnet_email`, `prepare_lead_magnet`, `publish_lead_magnet`, `save_lead_magnet_draft`, `set_lead_magnet_store_placement`, `unpublish_lead_magnet`
- **Webinars and events** (39) · `activate_webinar_email`, `apply_webinar_edit`, `begin_webinar_zoom_connection`, `cancel_webinar`, `check_in_webinar_attendee`, `create_webinar_bump_offer`, `create_webinar_email`, `delete_webinar`, `delete_webinar_bump_offer`, `delete_webinar_email`, `duplicate_webinar`, `edit_webinar_bump_offer`, `edit_webinar_email`, `get_webinar`, `get_webinar_analytics`, `get_webinar_attendee`, `get_webinar_bump_offer`, `get_webinar_context`, `get_webinar_emails`, `get_webinar_guest`, `get_webinar_insights`, `get_webinar_provider_operation`, `get_webinar_store_placement`, `list_webinar_attendees`, `list_webinar_bump_offers`, `list_webinar_guests`, `list_webinar_resources`, `list_webinars`, `manage_webinar_email`, `pause_webinar_email`, `prepare_webinar`, `publish_webinar`, `recover_webinar_provider_operation`, `remove_webinar_store_placement`, `save_webinar_draft`, `set_webinar_store_placement`, `undo_webinar_checkin`, `unpublish_webinar`, `verify_webinar_checkin`
- **1:1 sessions (bookings)** (22) · `apply_booking_session_edit`, `create_booking_coupon`, `delete_booking_coupon`, `delete_booking_session`, `duplicate_booking_session`, `edit_booking_coupon`, `get_booking`, `get_booking_analytics`, `get_booking_context`, `get_booking_response_analytics`, `get_booking_session`, `get_booking_settings`, `list_booking_responses`, `list_booking_schedules`, `list_booking_sessions`, `list_bookings`, `prepare_booking_session`, `publish_booking_session`, `reorder_booking_sessions`, `save_booking_session_draft`, `unpublish_booking_session`, `update_booking_settings`
- **Paid Telegram communities** (30) · `add_telegram_community_member`, `begin_telegram_connection`, `cancel_telegram_community_autopay`, `create_telegram_community_coupon`, `delete_telegram_community`, `delete_telegram_community_coupon`, `edit_telegram_community_coupon`, `edit_telegram_community_member`, `export_telegram_community_data`, `find_telegram_member`, `get_telegram_community`, `get_telegram_community_analytics`, `get_telegram_community_context`, `get_telegram_community_sales`, `get_telegram_community_store_placement`, `list_telegram_communities`, `list_telegram_community_members`, `list_telegram_groups`, `manage_telegram_community_plan`, `manage_telegram_community_question`, `prepare_telegram_community`, `publish_telegram_community`, `remove_telegram_community_member`, `republish_telegram_community`, `resend_telegram_community_invite`, `set_telegram_community_affiliate`, `set_telegram_community_store_placement`, `unpublish_telegram_community`, `update_telegram_community_details`, `update_telegram_community_settings`
- **Files and uploads** (9) · `cancel_asset_upload`, `cancel_product_asset_upload`, `list_asset_uploads`, `list_assets`, `list_product_asset_uploads`, `list_product_assets`, `prepare_asset_upload`, `prepare_learning_asset_upload`, `prepare_product_asset_upload`
- **Shortcuts across product types** (20) · `apply_offer_edit`, `create_bump_offer`, `delete_bump_offer`, `delete_offer`, `duplicate_offer`, `edit_bump_offer`, `export_offer_data`, `get_bump_offer`, `get_offer_analytics`, `get_offer_sales`, `get_offer_store_placement`, `list_bump_offers`, `list_offer_customers`, `list_offer_resources`, `manage_telegram_community_coupon`, `publish_offer`, `save_caption`, `save_offer_draft`, `set_offer_store_placement`, `unpublish_offer`
- **General** (4) · `get_input_schema`, `get_operation`, `list_public_links`, `report_missing_capability`
- **Lead Qualifier** (7) · `answer_lead_question`, `get_lead`, `get_lead_qualifier`, `get_leads_report`, `list_lead_questions`, `list_leads`, `set_lead_qualifier`

</details>

### Inro

[Inrō for Instagram][d8] · Posts, stories, contacts, inbox and automations. The [README][inr] documents comment-triggered DMs.

[Claude custom connector, 6][d8] · Create an Inrō account → open connector settings → add the URL → authorize → set tool permissions → ask for recent `contacts`. This counts the account plus the five Claude headings. [Public][d8] · 查不到. The client can ask before writes or remember permission.

[Help][d8] says 49, the [README][inr] says 44 and [Glama][ing] shows 51. Below is the Glama list for the regular connector. An exact 49-name list matching the help page is **查不到**.

[Tool names][ing] (51)

- `agent`, `agent_manage`, `batch_tasks`, `campaign_folders`, `campaign_folders_manage`, `campaigns`
- `campaigns_manage`, `contact_properties`, `contact_properties_manage`, `contacts`, `contacts_manage`, `conversations`
- `conversations_manage`, `conversion_links`, `conversion_links_manage`, `executions`, `executions_manage`, `folders`
- `folders_manage`, `get_action_types`, `get_contact_filter_types`, `get_organization_info`, `get_trigger_types`, `icebreakers`
- `icebreakers_manage`, `media_files`, `media_files_manage`, `media_folders`, `media_folders_manage`, `medias`
- `medias_manage`, `persistent_menu`, `persistent_menu_manage`, `preview_agent_reply`, `scenario_folders`, `scenario_folders_manage`
- `scenarios`, `scenarios_manage`, `search_product_knowledge`, `search_templates`, `segments`, `segments_manage`
- `send_message`, `settings`, `settings_manage`, `show_campaign`, `show_scenario`, `stories`
- `stories_manage`, `webhook_subscriptions`, `webhook_subscriptions_manage`

### Ravenpost

[Publishing][ai10] · Instagram, TikTok, X, Telegram, LinkedIn, Threads, Bluesky, Discord, Mastodon, YouTube, Pinterest, DEV and Hashnode. The index places DM automation in the paid web dashboard.

[Public, 2][d10] · Add the URL → call `platform_limits`. You can also list tools and call `image_formats` and `list_video_templates` anonymously. For account tools, use OAuth or a personal token. The service asks you to confirm immediate publishing on a card or dashboard. Later schedules outside the documented hold window need no extra step. The reference also names `confirm_publish`, reserved for the human-facing button and excluded from the 26 model tools.

[Tool names][d10] (26)

- `list_workspaces`, `list_accounts`, `list_posts`, `get_post`, `preview_post`, `create_post`
- `update_post`, `delete_post`, `schedule_post`, `publish_post`, `upload_media`, `create_media_upload`
- `attach_media`, `create_variants`, `list_media`, `image_formats`, `list_video_templates`, `create_video`
- `get_video`, `capture_screenshot`, `import_app_screenshots`, `get_analytics`, `list_audio`, `list_boards`
- `list_queue_slots`, `platform_limits`

### PostEverywhere

[Publishing][per] · Instagram, TikTok, YouTube, LinkedIn, Facebook, X, Threads, Bluesky, Telegram, Discord, Pinterest, WordPress and Google Business Profile.

[Claude custom connector, 7][d12] · [Start an account][p12] → open Connectors → choose custom → enter URL → add → authorize → call `list_accounts`. This includes the five numbered connector steps. [Public][d12] · 查不到. Reviewers can approve a draft or request changes. Scheduling is a separate action.

[Full server][pet2] · 46. Claude's directory omits `generate_image` and `connect_credential_account`. The ChatGPT listing omits `create_webhook` and `connect_credential_account`. The [integration guide][d12] separately names `search_instagram_audio` for the full server and Claude. It is missing from the 46-name table. The current combined count is **查不到**.

[Tool names][pet2] (46)

- `create_post`, `schedule_post`, `bulk_create_posts`, `get_post`, `list_posts`, `list_posts_advanced`
- `update_post`, `delete_post`, `get_post_results`, `retry_failed_post`, `retry_failed_posts`, `approve_post`
- `request_post_changes`, `list_accounts`, `get_account`, `get_account_health`, `get_me`, `list_workspaces`
- `get_analytics_summary`, `get_account_insights`, `create_connect_link`, `create_reconnect_link`, `connect_credential_account`, `upload_media_from_url`
- `create_media_upload`, `complete_media_upload`, `get_media`, `list_media`, `delete_media`, `generate_caption`
- `generate_image`, `get_queue`, `get_best_times`, `get_brand`, `get_platform_rules`, `create_campaign`
- `get_campaign`, `list_campaigns`, `update_campaign`, `delete_campaign`, `create_webhook`, `get_webhook`
- `list_webhooks`, `update_webhook`, `delete_webhook`, `test_webhook`

### mcpware Instagram

[README][d11] · Instagram Graph API. The account setup uses a Facebook Page. DM access requires additional Meta approval. A separate `send_dm` tool does not establish an automatic trigger.

[Python walkthrough, 12][d11] · Six credential sections (business account and Page, app, credentials, API access, token, long-lived token) + four installation steps (clone, dependencies, environment, server configuration) + client configuration + profile query (`get_profile_info`). Assumes the listed developer account and Python prerequisites. The repository description also mentions npm. A complete zero-prerequisite count for that route is **查不到**. [Public][d11] · 查不到. Meta login can supply the token. A separate MCP OAuth flow is **查不到**.

[Tool names][d11] (23)

- `get_profile_info`, `get_account_pages`, `get_account_insights`, `validate_access_token`, `get_media_posts`, `get_media_insights`
- `publish_media`, `publish_carousel`, `publish_reel`, `get_content_publishing_limit`, `get_comments`, `post_comment`
- `reply_to_comment`, `delete_comment`, `hide_comment`, `get_conversations`, `get_conversation_messages`, `send_dm`
- `search_hashtag`, `get_hashtag_media`, `get_stories`, `get_mentions`, `business_discovery`

[read]: ../README.md
[mt]: https://mindthread.tw/llms.txt
[mtp]: https://mindthread.tw/pricing
[mttools]: https://github.com/ppcvote/mindthread-mcp#tools
[d0]: https://postiz.com/mcp
[d1]: https://github.com/blotato/blotato-mcp
[d2]: https://docs.zernio.com/mcp/tools
[d4]: https://developers.buffer.com/guides/integrations/mcp.html
[d5]: https://support.typefully.com/en/articles/13128440-typefully-mcp-server
[d6]: https://commentkeyword.com/instagram-mcp-server
[d7]: https://superprofile.bio/mcp
[d8]: https://help.inro.social/en/articles/14024801-connect-your-ai-agent-to-inro-with-the-mcp-server
[d10]: https://ravenpo.st/docs/mcp/
[d11]: https://github.com/mcpware/instagram-mcp
[d12]: https://posteverywhere.ai/docs/integrations/mcp
[bldt]: https://docs.postiz.com/mcp/introduction.md
[potools2]: https://docs.postiz.com/mcp/tools
[zplat]: https://docs.zernio.com/platforms
[zpr]: https://docs.zernio.com/v2/posts/create-post
[zm]: https://docs.zernio.com/mcp/setup
[ay]: https://www.ayrshare.com/docs/additional/mcp-action-connect
[ayat]: https://www.ayrshare.com/docs/additional/mcp-action-tools
[aap]: https://app.ayrshare.com/docs/apis/post/overview
[bpri]: https://support.buffer.com/en-us/articles/buffer-pricing-and-features-6pJrOPuzIt
[cb]: https://developers.buffer.com/guides/mcp-setup.md
[tyfinal]: https://versatile.sh/connectors/typefully
[typed]: https://claude.com/marketplace/plugins/typefully
[tp]: https://typefully.com/ai-agents.md
[ck]: https://github.com/commentkeyword/instagram-mcp-server
[sp]: https://superprofile.bio/mcp/tools
[sup]: https://mcp.superprofile.bio/docs
[inr]: https://github.com/inro-app/instagram-mcp/blob/main/README.md
[ing]: https://glama.ai/mcp/connectors/social.inro.api/inro-mcp-for-instagram
[pet2]: https://posteverywhere.ai/mcp
[pedm]: https://posteverywhere.ai/help/platforms/automatic-replies-comment-to-message
[per]: https://github.com/posteverywhere/mcp/blob/main/README.md
[ai10]: https://ravenpo.st/llms.txt
[p10]: https://ravenpo.st/pricing/
[bf]: https://buffer.com/mcp
[zguide]: https://docs.zernio.com/mcp
[late]: https://zernio.com/rebrand
[aydm]: https://www.ayrshare.com/docs/apis/automations/overview
[bu]: https://support.buffer.com/articles/managing-and-approving-draft-posts-57li7M8tDA
[ai12]: https://posteverywhere.ai/llms.txt
[p12]: https://posteverywhere.ai/pricing
[p0]: https://postiz.com/pricing
[ai0]: https://postiz.com/llms.txt
[p1]: https://www.blotato.com/pricing
[ai1]: https://www.blotato.com/llms.txt
[p2]: https://zernio.com/pricing
[ai2]: https://zernio.com/llms.txt
[p3]: https://www.ayrshare.com/pricing
[ai3]: https://www.ayrshare.com/llms.txt
[p4]: https://buffer.com/pricing
[ai4]: https://buffer.com/llms.txt
[p5]: https://typefully.com/pricing
[ai5]: https://typefully.com/llms.txt
[p6]: https://commentkeyword.com/pricing
[ai6]: https://commentkeyword.com/llms.txt
[p7]: https://superprofile.bio/pricing
[ai7]: https://superprofile.bio/llms.txt
[p8]: https://www.inro.social/pricing
[ai8]: https://www.inro.social/llms.txt
[bagt]: https://github.com/blotato/contentskills/blob/main/AGENTS.md
[tagt]: https://github.com/typefully/agent-skills/blob/main/AGENTS.md
[bref]: https://help.blotato.com/start-with-an-ai-agent/mcp/tools.md
[sps]: https://superprofile.bio/guides/schedule-instagram-posts-from-claude-chatgpt
