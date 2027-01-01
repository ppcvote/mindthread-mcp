/** Short introductions for the stdio catalog and README. Keep the hosted details after them. */
export const guidance: Record<string, string> = {
  get_me: "Verify the MindThread connection and permissions after client sign-in or API key setup without posting. Use list_accounts to check Threads accounts or connect_account_link to link one.",
  list_accounts: "List linked Threads accounts and confirm the target account_id without posting. Use get_me for permissions or connect_account_link for a missing account.",
  connect_account_link: "Request a link to connect a new Threads account without posting after get_me verifies MindThread access. Once the user grants consent in their browser, verify the account with list_accounts.",
  get_material: "Read existing brand material and sourced facts without posting. Use build_material only to rebuild them.",
  build_material: "Rebuild brand material from the brand website and notes only on request, without publishing. Use get_material for research.",
  get_account_settings: "Read one account's brand voice, posting times and rules without posting. Use update_account_settings only for requested changes.",
  update_account_settings: "Change one account's rules or posting times, which can affect future posts without publishing now. Read get_account_settings before editing and preserve other rules when replacing content_rules.",
  list_guardrail_changes: "Inspect guardrail history without publishing. Use get_account_settings for current rules.",
  list_account_settings: "Compare settings across accounts without posting. Use get_account_settings for one account.",
  preview_account_settings: "Preview bulk changes without saving or posting. Use apply_account_settings only after review.",
  apply_account_settings: "Save bulk changes that can affect future posting without posting now. Use preview_account_settings for a dry run.",
  revert_account_settings_batch: "Restore previous settings within 24 hours of a batch, affecting future posting without publishing now. Check get_account_settings_batch before reverting.",
  get_account_settings_batch: "Inspect a settings batch and whether it can be undone without changing settings or posting. Use revert_account_settings_batch to undo it.",
  generate_posts: "Write 1 to 5 drafts in the account's voice without scheduling or publishing. To save existing text use add_library with status=draft, or use schedule_text for timed publication.",
  publish: "Post publicly now with publish_now=true or schedule media such as a photo carousel with publish_at and a time zone offset. Use schedule_text for future text only or add_library with status=draft to save privately.",
  schedule_text: "Schedule existing text for public posting with publish_at (ISO 8601 with offset) or auto_optimize_time=true, never both. Use publish for media or immediate posting, add_library for regular slots and generate_posts for drafts.",
  list_schedules: "Check scheduled posts and times before planning or rescheduling, without publishing. Inspect held_reason for held posts before retrying and use cancel_schedule only to stop a schedule.",
  cancel_schedule: "Cancel a scheduled post by ID to prevent publication and keep a draft instead of deleting it with delete_library_item. To reschedule, save the original from list_schedules and confirm cancellation before schedule_text or publish.",
  list_library: "Inspect drafts, queued items and published posts without posting. Use list_schedules for dated schedules.",
  add_library: "Save new content privately with status=draft because the default status=queued publishes automatically at regular slots. Use bulk_queue_library for existing drafts, schedule_text for exact text times or publish for immediate posts.",
  delete_library_item: "Permanently delete a library item without publishing it. Use cancel_schedule to keep a scheduled post as a draft.",
  approve_library_item: "Queue one draft for automatic publication at regular slots. Use bulk_queue_library for several drafts or update_library_item for edits.",
  update_library_item: "Edit a library item or its position, keeping status=draft for private storage. Use approve_library_item only for automatic publication.",
  get_cloud_patrol: "Check cloud patrol status without sending replies or enabling patrol. OAuth cannot enable it through set_cloud_patrol, so ask the owner to enable it on the website.",
  set_cloud_patrol: "Check get_cloud_patrol before enabling outreach that can send public replies. OAuth cannot enable patrol, and patrol cannot rank competitors.",
  cloud_patrol_log: "Read sent patrol replies without posting. Use cloud_patrol_stats for performance.",
  cloud_patrol_stats: "Measure patrol reply performance without posting. Use cloud_patrol_log for reply text.",
  list_pending_replies: "Review outreach replies waiting for approval without sending anything. Use approve_pending_reply only with permission to send or reject_pending_reply to discard.",
  approve_pending_reply: "Send a public outreach reply now only after confirming the draft and permission to send. For review use list_pending_replies, for dismissal use reject_pending_reply, and for comments on your own posts use neither.",
  reject_pending_reply: "Reject an outreach draft without sending it. Review with list_pending_replies or send with approve_pending_reply.",
  list_events: "Check recent publication or failure events without posting. Use list_schedules for upcoming posts.",
  get_top_posts: "Rank your own linked account's posts by engagement or views without posting. Competitor trends are unavailable, so use analytics_insights for account totals.",
  save_brand_doc: "Save a revised brand guide or content document without posting. Check the current version with get_brand_doc and use its version for conflict checks when supported.",
  get_brand_doc: "Read a saved brand guide and its version without editing or posting. Use save_brand_doc for revisions or get_account_settings for the active voice.",
  analytics_insights: "Read account metrics for 7d or 30d without posting and compare weeks only when both periods are available. Use get_top_posts for individual post rankings.",
  list_formulas: "Browse writing formulas without drafting or posting. Use generate_posts to write drafts.",
  get_playbook: "Read operating instructions without posting. Use get_me to verify actual permissions.",
  disable_this_key: "Permanently revoke this connection without posting. Use get_me to inspect access before revoking.",
  get_my_usage: "Read this connection's usage and call log without posting. Use get_me for permissions.",
  get_approval: "Check a pending request with the original approval_id without executing or publishing anything. Check the execution result and list_schedules after approval without resubmitting or confirming for the user.",
  bulk_archive_library: "Archive library items without publishing. Use bulk_delete_library only for permanent removal.",
  bulk_delete_library: "Permanently remove library items without posting. Use bulk_archive_library to archive instead.",
  bulk_queue_library: "Queue existing drafts by ID for automatic publication at regular posting times. Use add_library for new content or approve_library_item for one draft.",
};

type Fields = Record<string, unknown>;
function fields(value: unknown): Fields {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Fields : {};
}

function responseBody(result: Fields): Fields {
  if (result.structuredContent != null) return fields(result.structuredContent);
  if (Array.isArray(result.content)) {
    for (const part of result.content) {
      if (part?.type !== "text") continue;
      try { return fields(JSON.parse(part.text)); } catch { /* Skip prose. */ }
    }
  }
  return {};
}

const help = "See https://mindthread.tw/developers";
const pending = "Waiting for human approval. Nothing has run yet. Give the user human_url, never confirm or resubmit, and check get_approval with the original approval_id. " + help;
const postTools = new Set(["generate_posts", "publish", "schedule_text", "add_library", "update_library_item",
  "approve_library_item", "bulk_queue_library", "cancel_schedule", "get_approval", "list_schedules", "list_library"]);

function statusNote(name: string, result: Fields, testKey: boolean): string | undefined {
  const body = responseBody(result);
  const data = fields(body.data ?? body);
  const error = fields(body.error ?? data.error);
  const code = error.code ?? body.code ?? data.code ?? body.error ?? data.error;
  const approval = name === "get_approval";
  if (code === "approval_required" || data.status === "approval_required" || data.approval_required === true ||
      (approval && data.status === "pending")) return pending;
  if (!postTools.has(name)) return;
  if (code === "approval_not_supported") return "Approval unsupported. Check the requested action before resubmitting. " + help;
  if (result.isError || [body, data].some(x => x.error || x.ok === false || x.success === false)) return;

  const execution = fields(data.result);
  const post = approval ? fields(execution.data ?? execution) : data;
  if (approval) {
    if (data.status === "approved") return "Approved. Execution is unconfirmed. Check get_approval again before reporting success.";
    if (["failed", "denied", "expired", "cancelled"].includes(String(data.status))) return "Request did not complete. Report the returned status and reason. " + help;
    if (data.status !== "executed") return;
    if ([execution, post].some(x => x.error || x.ok === false || x.success === false || x.status === "failed")) {
      return "Execution failed. Check the error before taking further action. " + help;
    }
  }
  if (!post.status && !approval && name !== "generate_posts") return;
  if (testKey || [body, data, execution, post].some(x => x.persisted === false)) {
    return "Test or non-persistent result. This does not confirm a live write or publication.";
  }
  switch (post.status) {
    case "draft": return "Draft only. Nothing is scheduled or published.";
    case "queued": return "Queued for automatic posting at regular slots. No publication confirmed yet.";
    case "scheduled": return "Scheduled for later. The post has not been published yet.";
    case "published": return "Published on Threads.";
    case "held": return "On hold. Check held_reason before creating another schedule. " + help;
    case "failed": return "Action failed. Check the reason before retrying. " + help;
    default:
      if (approval) return "Request executed. Check result.data and verify the outcome before claiming a schedule or publication.";
      if (name === "generate_posts") return "Drafting only. This tool does not schedule or publish posts.";
  }
}

/** Keep the original JSON text and structured fields intact for machine readers. */
export function explainResult(method: string, params: unknown, value: unknown, testKey: boolean) {
  const result = fields(value);
  if (method === "tools/list" && Array.isArray(result.tools)) {
    for (const tool of result.tools) {
      if (typeof tool?.name !== "string" || !Object.hasOwn(guidance, tool.name)) continue;
      const intro = guidance[tool.name];
      tool.description = tool.description ? intro + "\n\n" + tool.description : intro;
    }
  }
  const name = fields(params).name;
  if (method === "tools/call" && typeof name === "string" && Array.isArray(result.content)) {
    const note = statusNote(name, result, testKey);
    if (note) result.content.push({ type: "text", text: note });
    else if (result.isError) {
      result.content.push({ type: "text", text: "Check the returned error and tool parameters before retrying. Verify any write separately. " + help });
    }
  }
}
