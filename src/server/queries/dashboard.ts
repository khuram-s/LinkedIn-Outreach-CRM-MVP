import { formatISO, startOfDay, subDays } from "date-fns";

import { warmThreshold } from "@/lib/constants";
import { DashboardStats } from "@/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const supabase = await createSupabaseServerClient();
  const today = formatISO(startOfDay(new Date()), { representation: "date" });
  const yesterday = formatISO(subDays(startOfDay(new Date()), 1), {
    representation: "date",
  });
  const [
    prospectsResult,
    recentRepliesResult,
    meetingsResult,
    notInterestedResult,
    recentActivityResult,
  ] = await Promise.all([
    supabase.from("prospects").select("*, linkedin_accounts(id, name)").eq("user_id", userId),
    supabase
      .from("timeline_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("type", "reply_received")
      .gte("event_date", yesterday),
    supabase
      .from("prospects")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "meeting_booked"),
    supabase
      .from("prospects")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "not_interested"),
    supabase
      .from("timeline_entries")
      .select("*, prospects(id, first_name, last_name, company)")
      .eq("user_id", userId)
      .order("event_date", { ascending: false })
      .limit(8),
  ]);

  const prospects = prospectsResult.data ?? [];
  const actionableProspects = prospects.filter(
    (prospect) => !["closed", "not_interested"].includes(prospect.status),
  );
  const doToday = actionableProspects
    .filter(
      (prospect) =>
        prospect.next_follow_up_date &&
        prospect.next_follow_up_date <= today,
    )
    .sort((a, b) => {
      const aDate = a.next_follow_up_date ?? "";
      const bDate = b.next_follow_up_date ?? "";
      return aDate.localeCompare(bDate);
    });

  const warmProspects = prospects.filter(
    (prospect) => prospect.status === "warm_lead" || (prospect.warmth_score ?? 0) >= warmThreshold,
  ).length;

  const activeProspects = prospects.filter(
    (prospect) => !["closed", "not_interested"].includes(prospect.status),
  ).length;

  return {
    dueToday: actionableProspects.filter((prospect) => prospect.next_follow_up_date === today).length,
    overdue: actionableProspects.filter(
      (prospect) => prospect.next_follow_up_date && prospect.next_follow_up_date < today,
    ).length,
    warmProspects,
    recentReplies: recentRepliesResult.count ?? 0,
    activeProspects,
    meetingsBooked: meetingsResult.count ?? 0,
    notInterested: notInterestedResult.count ?? 0,
    doToday,
    recentActivity:
      recentActivityResult.data?.map((entry) => ({
        ...entry,
        prospect: Array.isArray(entry.prospects) ? entry.prospects[0] : entry.prospects,
      })) ?? [],
  };
}
