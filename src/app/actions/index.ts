"use server";

import { revalidatePath } from "next/cache";

import {
  dashboardFollowUpSchema,
  ProspectInput,
  csvRowSchema,
  prospectSchema,
  quickActionSchema,
  settingsSchema,
  taskStatusSchema,
  timelineEntrySchema,
} from "@/lib/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeLinkedInUrl } from "@/lib/linkedin-url";
import { parseTags } from "@/lib/utils";

async function ensureProfile(userId: string, email?: string | null) {
  const supabase = await createSupabaseServerClient();
  const { data: existing, error: lookupError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (lookupError) throw new Error(lookupError.message);

  if (!existing) {
    const { error: insertError } = await supabase.from("profiles").insert({
      id: userId,
      full_name: email?.split("@")[0] ?? "New User",
    });

    if (insertError) throw new Error(insertError.message);
  }
}

async function logTimelineEntry(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  input: {
    userId: string;
    prospectId: string;
    type: "connection_request" | "message_sent" | "reply_received" | "follow_up" | "note" | "meeting_booked";
    channel: "linkedin" | "email" | "call" | "other";
    origin: "manual" | "quick_action" | "dashboard" | "task" | "system" | "import";
    content?: string | null;
    eventDate?: string;
  },
) {
  const { error } = await supabase.from("timeline_entries").insert({
    user_id: input.userId,
    prospect_id: input.prospectId,
    type: input.type,
    channel: input.channel,
    origin: input.origin,
    content: input.content ?? null,
    event_date: input.eventDate ?? new Date().toISOString(),
  });

  if (error) throw new Error(error.message);
}

function revalidateAppRoutes(prospectId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/prospects");
  revalidatePath("/analytics");
  revalidatePath("/settings");
  revalidatePath("/import");

  if (prospectId) {
    revalidatePath(`/prospects/${prospectId}`);
  }
}

function splitFullName(fullName: string) {
  const parts = fullName
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    firstName: parts[0] ?? "",
    lastName: parts.slice(1).join(" "),
  };
}

function normalizeImportDate(value?: string | null) {
  const trimmed = value?.trim();
  if (!trimmed) return null;

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return trimmed;

  return parsed.toISOString().slice(0, 10);
}

async function upsertOpenFollowUpTask(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  userId: string,
  prospectId: string,
  nextFollowUpDate: string,
) {
  const { data: openFollowUps, error: followUpLookupError } = await supabase
    .from("tasks")
    .select("id")
    .eq("user_id", userId)
    .eq("prospect_id", prospectId)
    .eq("task_type", "next_follow_up")
    .eq("status", "open")
    .order("created_at", { ascending: true });

  if (followUpLookupError) throw new Error(followUpLookupError.message);

  const [currentFollowUp, ...duplicateFollowUps] = openFollowUps ?? [];

  if (currentFollowUp) {
    const { error: updateFollowUpError } = await supabase
      .from("tasks")
      .update({ due_date: nextFollowUpDate })
      .eq("id", currentFollowUp.id)
      .eq("user_id", userId);

    if (updateFollowUpError) throw new Error(updateFollowUpError.message);

    if (duplicateFollowUps.length > 0) {
      const { error: cancelDuplicatesError } = await supabase
        .from("tasks")
        .update({ status: "cancelled" })
        .in("id", duplicateFollowUps.map((task) => task.id))
        .eq("user_id", userId);

      if (cancelDuplicatesError) throw new Error(cancelDuplicatesError.message);
    }

    return;
  }

  const nextFollowUpPayload = {
    user_id: userId,
    prospect_id: prospectId,
    title: "Next follow-up",
    task_type: "next_follow_up" as const,
    due_date: nextFollowUpDate,
    status: "open" as const,
  };

  const { error: createFollowUpError } = await supabase.from("tasks").insert(nextFollowUpPayload);

  if (createFollowUpError) throw new Error(createFollowUpError.message);
}

async function completeOpenFollowUpTasks(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  userId: string,
  prospectId: string,
) {
  const { error } = await supabase
    .from("tasks")
    .update({ status: "done" })
    .eq("user_id", userId)
    .eq("prospect_id", prospectId)
    .eq("task_type", "next_follow_up")
    .eq("status", "open");

  if (error) throw new Error(error.message);
}

export async function createOrUpdateProspect(input: ProspectInput, prospectId?: string) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  await ensureProfile(user.id, user.email);

  const existingProspect = prospectId
    ? await supabase
        .from("prospects")
        .select("status, next_follow_up_date")
        .eq("id", prospectId)
        .eq("user_id", user.id)
        .maybeSingle()
    : null;

  if (existingProspect?.error) throw new Error(existingProspect.error.message);

  const parsed = prospectSchema.parse(input);
  const { firstName, lastName } = splitFullName(parsed.full_name);
  let linkedinAccountId = parsed.linkedin_account_id;

  if (!linkedinAccountId && parsed.linkedin_account_name) {
    const { data: existingAccount, error: accountLookupError } = await supabase
      .from("linkedin_accounts")
      .select("id")
      .eq("user_id", user.id)
      .ilike("name", parsed.linkedin_account_name)
      .maybeSingle();

    if (accountLookupError) throw new Error(accountLookupError.message);

    if (existingAccount) {
      linkedinAccountId = existingAccount.id;
    } else {
      const { data: createdAccount, error: accountError } = await supabase
        .from("linkedin_accounts")
        .insert({
          user_id: user.id,
          name: parsed.linkedin_account_name,
          is_default: false,
        })
        .select("id")
        .single();

      if (accountError) throw new Error(accountError.message);

      linkedinAccountId = createdAccount?.id ?? null;
    }
  }

  const rest: Partial<typeof parsed> = { ...parsed };
  delete rest.linkedin_account_name;
  delete rest.full_name;

  const payload = {
    ...rest,
    user_id: user.id,
    tags: parsed.tags,
    first_name: firstName,
    last_name: lastName,
    linkedin_account_id: linkedinAccountId,
  };

  if (prospectId) {
    const { error } = await supabase.from("prospects").update(payload).eq("id", prospectId).eq("user_id", user.id);
    if (error) throw new Error(error.message);

    const previousStatus = existingProspect?.data?.status;
    const previousFollowUpDate = existingProspect?.data?.next_follow_up_date;
    const changes: string[] = [];

    if (previousStatus && previousStatus !== parsed.status) {
      changes.push(`Status changed from ${previousStatus.replaceAll("_", " ")} to ${parsed.status.replaceAll("_", " ")}.`);
    }

    if ((previousFollowUpDate ?? null) !== parsed.next_follow_up_date) {
      if (parsed.next_follow_up_date) {
        changes.push(`Next follow-up moved to ${parsed.next_follow_up_date}.`);
      } else if (previousFollowUpDate) {
        changes.push("Next follow-up date cleared.");
      }
    }

    if (changes.length > 0) {
      await logTimelineEntry(supabase, {
        userId: user.id,
        prospectId,
        type: "note",
        channel: "other",
        origin: "system",
        content: changes.join(" "),
      });
    }
  } else {
    const { error } = await supabase.from("prospects").insert(payload);
    if (error) throw new Error(error.message);
  }

  revalidateAppRoutes(prospectId);
}

export async function deleteProspect(prospectId: string) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase.from("prospects").delete().eq("id", prospectId).eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidateAppRoutes(prospectId);
}

export async function applyQuickAction(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const parsed = quickActionSchema.parse({
    prospect_id: formData.get("prospect_id"),
    status: formData.get("status"),
    next_follow_up_date: formData.get("next_follow_up_date"),
    note: formData.get("note"),
  });

  const { error } = await supabase
    .from("prospects")
    .update({
      status: parsed.status,
      next_follow_up_date: parsed.next_follow_up_date,
    })
    .eq("id", parsed.prospect_id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  const timelineType =
    parsed.status === "replied"
      ? "reply_received"
      : parsed.status === "meeting_booked"
        ? "meeting_booked"
        : parsed.status === "warm_lead"
          ? "follow_up"
          : "note";

  await logTimelineEntry(supabase, {
    userId: user.id,
    prospectId: parsed.prospect_id,
    type: timelineType,
    channel: "linkedin",
    origin: "quick_action",
    content: parsed.note,
  });

  if (parsed.next_follow_up_date) {
    await upsertOpenFollowUpTask(supabase, user.id, parsed.prospect_id, parsed.next_follow_up_date);
  }

  revalidateAppRoutes(parsed.prospect_id);
}

export async function processDashboardFollowUp(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const parsed = dashboardFollowUpSchema.parse({
    prospect_id: formData.get("prospect_id"),
    action: formData.get("action"),
    next_follow_up_date: formData.get("next_follow_up_date"),
    note: formData.get("note"),
  });

  if (parsed.action === "complete") {
    const { error: updateProspectError } = await supabase
      .from("prospects")
      .update({ next_follow_up_date: null })
      .eq("id", parsed.prospect_id)
      .eq("user_id", user.id);

    if (updateProspectError) throw new Error(updateProspectError.message);

    await completeOpenFollowUpTasks(supabase, user.id, parsed.prospect_id);

    await logTimelineEntry(supabase, {
      userId: user.id,
      prospectId: parsed.prospect_id,
      type: "follow_up",
      channel: "linkedin",
      origin: "dashboard",
      content: parsed.note || "Completed follow-up from dashboard.",
    });

    revalidateAppRoutes(parsed.prospect_id);
    return;
  }

  const nextFollowUpDate =
    parsed.action === "snooze_3_days"
      ? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      : parsed.next_follow_up_date;

  if (!nextFollowUpDate) {
    throw new Error("Choose the next follow-up date before rescheduling.");
  }

  const { error: updateProspectError } = await supabase
    .from("prospects")
    .update({ next_follow_up_date: nextFollowUpDate })
    .eq("id", parsed.prospect_id)
    .eq("user_id", user.id);

  if (updateProspectError) throw new Error(updateProspectError.message);

  await upsertOpenFollowUpTask(supabase, user.id, parsed.prospect_id, nextFollowUpDate);

  await logTimelineEntry(supabase, {
    userId: user.id,
    prospectId: parsed.prospect_id,
    type: "follow_up",
    channel: "linkedin",
    origin: "dashboard",
    content: parsed.note || `Next follow-up moved to ${nextFollowUpDate}.`,
  });

  revalidateAppRoutes(parsed.prospect_id);
}

export async function addTimelineEntry(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const parsed = timelineEntrySchema.parse({
    prospect_id: formData.get("prospect_id"),
    type: formData.get("type"),
    channel: formData.get("channel"),
    content: formData.get("content"),
    event_date: formData.get("event_date"),
  });

  await logTimelineEntry(supabase, {
    userId: user.id,
    prospectId: parsed.prospect_id,
    type: parsed.type,
    channel: parsed.channel,
    origin: "manual",
    content: parsed.content,
    eventDate: parsed.event_date,
  });

  revalidateAppRoutes(parsed.prospect_id);
}

export async function updateTaskStatus(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const parsed = taskStatusSchema.parse({
    task_id: formData.get("task_id"),
    prospect_id: formData.get("prospect_id"),
    status: formData.get("status"),
  });

  const { error } = await supabase
    .from("tasks")
    .update({ status: parsed.status })
    .eq("id", parsed.task_id)
    .eq("prospect_id", parsed.prospect_id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  await logTimelineEntry(supabase, {
    userId: user.id,
    prospectId: parsed.prospect_id,
    type: "follow_up",
    channel: "other",
    origin: "task",
    content:
      parsed.status === "done"
        ? "Follow-up task completed."
        : parsed.status === "cancelled"
          ? "Follow-up task cancelled."
          : "Follow-up task reopened.",
  });

  revalidateAppRoutes(parsed.prospect_id);
}

export async function saveSettings(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const parsed = settingsSchema.parse({
    full_name: formData.get("full_name"),
    default_account_name: formData.get("default_account_name"),
    default_account_url: formData.get("default_account_url"),
  });

  await ensureProfile(user.id, user.email);

  const [{ error: profileError }, { data: accounts, error: accountsError }] = await Promise.all([
    supabase
      .from("profiles")
      .update({ full_name: parsed.full_name })
      .eq("id", user.id),
    supabase.from("linkedin_accounts").select("id").eq("user_id", user.id).eq("is_default", true).limit(1),
  ]);

  if (profileError) throw new Error(profileError.message);
  if (accountsError) throw new Error(accountsError.message);

  if (accounts && accounts.length > 0) {
    const { error: accountUpdateError } = await supabase
      .from("linkedin_accounts")
      .update({
        name: parsed.default_account_name,
        profile_url: parsed.default_account_url,
      })
      .eq("id", accounts[0].id);

    if (accountUpdateError) throw new Error(accountUpdateError.message);
  } else {
    const { error: accountInsertError } = await supabase.from("linkedin_accounts").insert({
      user_id: user.id,
      name: parsed.default_account_name,
      profile_url: parsed.default_account_url,
      is_default: true,
    });

    if (accountInsertError) throw new Error(accountInsertError.message);
  }

  revalidateAppRoutes();
}

export async function importProspects(rows: Array<Record<string, string>>) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const existingUrlsResult = await supabase.from("prospects").select("linkedin_url").eq("user_id", user.id);
  if (existingUrlsResult.error) throw new Error(existingUrlsResult.error.message);
  const existingUrls = new Set(
    (existingUrlsResult.data ?? []).map((row) => normalizeLinkedInUrl(row.linkedin_url)),
  );
  const imported: string[] = [];
  const skipped: Array<{ row: string; reason: string }> = [];

  for (const row of rows) {
    const rawFullName = row.full_name ?? row["Full name"] ?? row["Name"] ?? "";
    const rawFirstName = row.first_name ?? row["First name"] ?? "";
    const rawLastName = row.last_name ?? row["Last name"] ?? "";
    const normalized = {
      full_name: rawFullName,
      first_name: rawFirstName,
      last_name: rawLastName,
      linkedin_url: normalizeLinkedInUrl(row.linkedin_url ?? row["LinkedIn URL"] ?? ""),
      company: row.company ?? row.Company ?? "",
      title: row.title ?? row.Title ?? row["Job Title"] ?? "",
      status: row.status ?? row.Status ?? "new",
      notes: row.notes ?? row.Notes ?? "",
      next_follow_up_date: normalizeImportDate(row.next_follow_up_date ?? row["Next Follow Up Date"] ?? ""),
      linkedin_account: row.linkedin_account ?? row.linkedin_account_used ?? row["LinkedIn Account Used"] ?? "",
    };

    const parsed = csvRowSchema.safeParse(normalized);

    if (!parsed.success) {
      skipped.push({
        row:
          normalized.linkedin_url ||
          normalized.full_name ||
          `${normalized.first_name} ${normalized.last_name}`.trim() ||
          "Unknown row",
        reason: parsed.error.issues.map((issue) => issue.message).join(", "),
      });
      continue;
    }

    if (existingUrls.has(parsed.data.linkedin_url)) {
      skipped.push({
        row: parsed.data.linkedin_url,
        reason: "Duplicate LinkedIn URL for this workspace.",
      });
      continue;
    }

    const importName = parsed.data.full_name ?? `${parsed.data.first_name ?? ""} ${parsed.data.last_name ?? ""}`.trim();
    const { firstName, lastName } = splitFullName(importName);

    if (!firstName) {
      skipped.push({
        row: parsed.data.linkedin_url,
        reason: "Could not determine a usable first name from the provided name fields.",
      });
      continue;
    }

    let accountId: string | null = null;

    if (parsed.data.linkedin_account) {
      const { data: existingAccount, error: accountLookupError } = await supabase
        .from("linkedin_accounts")
        .select("id")
        .eq("user_id", user.id)
        .ilike("name", parsed.data.linkedin_account)
        .maybeSingle();

      if (accountLookupError) {
        skipped.push({
          row: parsed.data.linkedin_url,
          reason: accountLookupError.message,
        });
        continue;
      }

      if (existingAccount) {
        accountId = existingAccount.id;
      } else {
        const { data: createdAccount, error: accountError } = await supabase
          .from("linkedin_accounts")
          .insert({
            user_id: user.id,
            name: parsed.data.linkedin_account,
            is_default: false,
          })
          .select("id")
          .single();

        if (accountError) {
          skipped.push({
            row: parsed.data.linkedin_url,
            reason: accountError.message,
          });
          continue;
        }

        accountId = createdAccount?.id ?? null;
      }
    }

    const { error: insertError } = await supabase.from("prospects").insert({
      user_id: user.id,
      first_name: firstName,
      last_name: lastName,
      linkedin_url: parsed.data.linkedin_url,
      company: parsed.data.company,
      title: parsed.data.title,
      status: parsed.data.status,
      notes: parsed.data.notes,
      next_follow_up_date: parsed.data.next_follow_up_date,
      linkedin_account_id: accountId,
      tags: [],
    });

    if (insertError) {
      skipped.push({
        row: parsed.data.linkedin_url,
        reason: insertError.message,
      });
      continue;
    }

    existingUrls.add(parsed.data.linkedin_url);
    imported.push(parsed.data.linkedin_url);
  }

  revalidateAppRoutes();

  return {
    imported,
    skipped,
  };
}

export async function logout() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function normalizeProspectFormData(formData: FormData) {
  return prospectSchema.parse({
    full_name: formData.get("full_name"),
    linkedin_url: formData.get("linkedin_url"),
    company: formData.get("company"),
    title: formData.get("title"),
    linkedin_account_id: formData.get("linkedin_account_id"),
    linkedin_account_name: formData.get("linkedin_account_name"),
    status: formData.get("status"),
    source: formData.get("source"),
    tags: parseTags(String(formData.get("tags") ?? "")),
    notes: formData.get("notes"),
    last_message_date: formData.get("last_message_date"),
    next_follow_up_date: formData.get("next_follow_up_date"),
    priority: formData.get("priority"),
    warmth_score: formData.get("warmth_score"),
  });
}
