import { formatISO, startOfWeek } from "date-fns";

import { warmThreshold } from "@/lib/constants";
import { AnalyticsStats, LinkedInAccount, ProspectWithTimeline } from "@/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getLinkedInAccounts(userId: string): Promise<LinkedInAccount[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("linkedin_accounts")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("name");

  return data ?? [];
}

export async function getProspects(
  userId: string,
  filters?: {
    search?: string;
    status?: string;
    priority?: string;
    linkedinAccountId?: string;
    followUpDue?: boolean;
    warmOnly?: boolean;
  },
) {
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("prospects")
    .select("*, linkedin_accounts(id, name)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (filters?.search) {
    query = query.or(
      `first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,company.ilike.%${filters.search}%`,
    );
  }

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.priority) {
    query = query.eq("priority", filters.priority);
  }

  if (filters?.linkedinAccountId) {
    query = query.eq("linkedin_account_id", filters.linkedinAccountId);
  }

  if (filters?.followUpDue) {
    query = query.lte("next_follow_up_date", formatISO(new Date(), { representation: "date" }));
  }

  const { data } = await query;

  const prospects = data ?? [];

  if (filters?.warmOnly) {
    return prospects.filter(
      (prospect) => prospect.status === "warm_lead" || (prospect.warmth_score ?? 0) >= warmThreshold,
    );
  }

  return prospects;
}

export async function getProspectDetail(
  userId: string,
  id: string,
): Promise<ProspectWithTimeline | null> {
  const supabase = await createSupabaseServerClient();

  const [{ data: prospect }, { data: timeline }, { data: tasks }] = await Promise.all([
    supabase
      .from("prospects")
      .select("*, linkedin_accounts(id, name)")
      .eq("user_id", userId)
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("timeline_entries")
      .select("*")
      .eq("user_id", userId)
      .eq("prospect_id", id)
      .order("event_date", { ascending: false }),
    supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .eq("prospect_id", id)
      .order("due_date"),
  ]);

  if (!prospect) return null;

  return {
    prospect,
    timeline: timeline ?? [],
    tasks: tasks ?? [],
  };
}

export async function getAnalytics(userId: string): Promise<AnalyticsStats> {
  const supabase = await createSupabaseServerClient();
  const weekStart = formatISO(startOfWeek(new Date(), { weekStartsOn: 1 }), {
    representation: "date",
  });

  const [prospectsResult, timelineResult, tasksResult] = await Promise.all([
    supabase.from("prospects").select("*").eq("user_id", userId),
    supabase.from("timeline_entries").select("*").eq("user_id", userId),
    supabase.from("tasks").select("*").eq("user_id", userId),
  ]);

  const prospects = prospectsResult.data ?? [];
  const timeline = timelineResult.data ?? [];
  const tasks = tasksResult.data ?? [];

  const prospectsAddedThisWeek = prospects.filter((item) => item.created_at >= weekStart).length;
  const followUpsCompleted = tasks.filter((item) => item.status === "done").length;
  const repliesReceived = timeline.filter((item) => item.type === "reply_received").length;
  const meetingsBooked = prospects.filter((item) => item.status === "meeting_booked").length;
  const warmLeads = prospects.filter(
    (item) => item.status === "warm_lead" || (item.warmth_score ?? 0) >= warmThreshold,
  ).length;
  const connected = prospects.filter((item) => item.status === "connection_sent").length;
  const replied = prospects.filter((item) =>
    ["replied", "warm_lead", "meeting_booked"].includes(item.status),
  ).length;

  return {
    prospectsAddedThisWeek,
    followUpsCompleted,
    repliesReceived,
    meetingsBooked,
    warmLeads,
    connectionToReplyRate: connected ? Math.round((replied / connected) * 100) : 0,
    replyToMeetingRate: replied ? Math.round((meetingsBooked / replied) * 100) : 0,
  };
}
