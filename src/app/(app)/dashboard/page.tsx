import Link from "next/link";

import { DashboardFollowUpActions } from "@/components/dashboard/dashboard-follow-up-actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/prospects/status-badge";
import { requireUser } from "@/lib/auth/session";
import { getDashboardStats } from "@/server/queries/dashboard";
import { formatDate, formatDateTime } from "@/lib/utils";

export default async function DashboardPage() {
  const { user } = await requireUser();
  const stats = await getDashboardStats(user.id);

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-emerald-200 bg-[linear-gradient(135deg,_#0f766e_0%,_#14532d_100%)] p-6 text-white shadow-lg">
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-100">Today&apos;s focus</p>
        <h2 className="mt-3 text-3xl font-semibold">Do this today</h2>
        <p className="mt-2 max-w-2xl text-sm text-emerald-50/90">
          Prioritize overdue follow-ups, recent replies, and warm leads before they cool off.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Follow-ups due today" value={stats.dueToday} helper="Prospects scheduled for today" />
        <StatCard label="Overdue follow-ups" value={stats.overdue} helper="Needs attention first" />
        <StatCard label="Warm prospects" value={stats.warmProspects} helper="High-intent conversations" />
        <StatCard label="Recent replies" value={stats.recentReplies} helper="Reply activity in the last 24h" />
        <StatCard label="Active prospects" value={stats.activeProspects} helper="Excludes closed and not interested" />
        <StatCard label="Meetings booked" value={stats.meetingsBooked} helper="Current won next steps" />
        <StatCard label="Not interested" value={stats.notInterested} helper="Useful for list hygiene" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader>
            <CardTitle>Do This Today</CardTitle>
            <CardDescription>Sorted for action. Clear this list before touching reporting.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.doToday.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-sm text-zinc-500">
                Nothing is due right now. This is a good time to clean notes or import another batch of prospects.
              </p>
            ) : (
              stats.doToday.map((prospect) => (
                <div key={prospect.id} className="rounded-2xl border border-zinc-200 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <Link
                      href={`/prospects/${prospect.id}`}
                      className="transition hover:text-emerald-700"
                    >
                      <p className="font-medium text-zinc-950">
                        {prospect.first_name} {prospect.last_name}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {prospect.company || "No company"} · {prospect.title || "No title"}
                      </p>
                    </Link>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={prospect.status} />
                      <span className="text-sm text-zinc-500">{formatDate(prospect.next_follow_up_date)}</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <DashboardFollowUpActions
                      prospectId={prospect.id}
                      prospectName={`${prospect.first_name} ${prospect.last_name}`.trim()}
                      nextFollowUpDate={prospect.next_follow_up_date}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Fast context for the latest outreach events.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.recentActivity.map((entry) => (
              <div key={entry.id} className="rounded-2xl border border-zinc-200 p-4">
                <p className="text-sm font-medium text-zinc-900">
                  {entry.prospect?.first_name} {entry.prospect?.last_name}
                </p>
                <p className="mt-1 text-sm text-zinc-600">{entry.content || entry.type.replaceAll("_", " ")}</p>
                <p className="mt-2 text-xs text-zinc-400">{formatDateTime(entry.event_date)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
