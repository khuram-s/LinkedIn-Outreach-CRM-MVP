import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { getAnalytics } from "@/server/queries/prospects";

export default async function AnalyticsPage() {
  const { user } = await requireUser();
  const analytics = await getAnalytics(user.id);

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">Analytics</p>
        <h2 className="mt-2 text-3xl font-semibold text-zinc-950">Simple metrics that keep execution honest</h2>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Prospects added this week" value={analytics.prospectsAddedThisWeek} helper="New records created since Monday" />
        <StatCard label="Follow-ups completed" value={analytics.followUpsCompleted} helper="Tasks marked done" />
        <StatCard label="Replies received" value={analytics.repliesReceived} helper="Reply events logged in the timeline" />
        <StatCard label="Meetings booked" value={analytics.meetingsBooked} helper="Prospects in meeting booked status" />
        <StatCard label="Warm leads" value={analytics.warmLeads} helper="Warm status or high warmth score" />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Conversion checkpoints</CardTitle>
          <CardDescription>Lightweight funnel math for the MVP.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-zinc-50 p-6">
            <p className="text-sm text-zinc-500">Connection sent → replied</p>
            <p className="mt-2 text-4xl font-semibold text-zinc-950">{analytics.connectionToReplyRate}%</p>
          </div>
          <div className="rounded-2xl bg-zinc-50 p-6">
            <p className="text-sm text-zinc-500">Replied → meeting booked</p>
            <p className="mt-2 text-4xl font-semibold text-zinc-950">{analytics.replyToMeetingRate}%</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
