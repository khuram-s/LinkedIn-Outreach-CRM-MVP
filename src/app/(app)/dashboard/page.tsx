import Link from "next/link";
import { AlertTriangle, Flame, MessageSquareReply, Target } from "lucide-react";

import { DashboardFollowUpActions } from "@/components/dashboard/dashboard-follow-up-actions";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/prospects/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { formatDate, formatDateTime } from "@/lib/utils";
import { getDashboardStats } from "@/server/queries/dashboard";

function getQueueLabel(nextFollowUpDate: string | null) {
  if (!nextFollowUpDate) {
    return {
      label: "Unscheduled",
      tone: "bg-zinc-100 text-zinc-700",
    };
  }

  const today = new Date().toISOString().slice(0, 10);

  if (nextFollowUpDate < today) {
    return {
      label: "Overdue",
      tone: "bg-rose-100 text-rose-700",
    };
  }

  if (nextFollowUpDate === today) {
    return {
      label: "Due today",
      tone: "bg-emerald-100 text-emerald-700",
    };
  }

  return {
    label: "Scheduled",
    tone: "bg-zinc-100 text-zinc-700",
  };
}

export default async function DashboardPage() {
  const { user } = await requireUser();
  const stats = await getDashboardStats(user.id);

  return (
    <div className="grid gap-5">
      <section className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
        <div className="rounded-[28px] border border-emerald-200 bg-[linear-gradient(135deg,_#0f172a_0%,_#14532d_42%,_#10b981_100%)] p-6 text-white shadow-[0_28px_60px_rgba(15,23,42,0.16)]">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-200">Today&apos;s focus</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">Clear the queue before it cools</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/90">
            Handle overdue follow-ups first, jump on fresh replies quickly, and keep warm leads from drifting into dead pipeline.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full border border-rose-200/20 bg-rose-400/10 px-3 py-1.5">{stats.overdue} overdue</span>
            <span className="rounded-full border border-emerald-200/20 bg-emerald-400/10 px-3 py-1.5">{stats.dueToday} due today</span>
            <span className="rounded-full border border-sky-200/20 bg-sky-400/10 px-3 py-1.5">{stats.recentReplies} fresh replies</span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          {[
            {
              label: "Urgency first",
              value: stats.overdue + stats.dueToday,
              helper: "Prospects needing a touch now.",
              icon: AlertTriangle,
              accent: "text-rose-600",
            },
            {
              label: "Momentum pool",
              value: stats.warmProspects,
              helper: "Warm leads worth immediate follow-through.",
              icon: Flame,
              accent: "text-amber-600",
            },
            {
              label: "Reply window",
              value: stats.recentReplies,
              helper: "Recent reply events logged in the last 24h.",
              icon: MessageSquareReply,
              accent: "text-sky-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label} className="rounded-[24px] border border-zinc-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{item.label}</p>
                  <Icon className={`size-4 ${item.accent}`} />
                </div>
                <p className="mt-2 text-3xl font-semibold text-zinc-950">{item.value}</p>
                <p className="mt-2 text-sm leading-5 text-zinc-500">{item.helper}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Follow-ups due today" value={stats.dueToday} helper="Prospects scheduled for today" />
        <StatCard label="Overdue follow-ups" value={stats.overdue} helper="Needs attention before anything else" />
        <StatCard label="Active prospects" value={stats.activeProspects} helper="Excludes closed and not interested" />
        <StatCard label="Meetings booked" value={stats.meetingsBooked} helper="Pipeline outcomes already won" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.28fr_0.72fr]">
        <Card className="rounded-[26px] border-zinc-200/90">
          <CardHeader className="flex flex-col gap-3 border-b border-zinc-100 pb-4 md:flex-row md:items-end md:justify-between">
            <div>
              <CardTitle className="text-base">Do this today</CardTitle>
              <CardDescription>Work top-to-bottom. Clear the overdue list before you start reporting or importing.</CardDescription>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-600">
              <Target className="size-3.5" />
              Execution queue
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 pt-4">
            {stats.doToday.length === 0 ? (
              <p className="rounded-3xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-sm leading-6 text-zinc-500">
                Nothing is due right now. This is a good window to clean notes, review analytics, or import another batch of prospects.
              </p>
            ) : (
              stats.doToday.map((prospect) => {
                const queueLabel = getQueueLabel(prospect.next_follow_up_date);

                return (
                  <div key={prospect.id} className="rounded-[24px] border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/prospects/${prospect.id}`} className="font-semibold text-zinc-950 transition hover:text-emerald-700">
                            {prospect.first_name} {prospect.last_name}
                          </Link>
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${queueLabel.tone}`}>
                            {queueLabel.label}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-zinc-600">
                          {prospect.company || "No company"} · {prospect.title || "No title"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={prospect.status} />
                        <span className="text-sm font-medium text-zinc-500">{formatDate(prospect.next_follow_up_date)}</span>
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
                );
              })
            )}
          </CardContent>
        </Card>

        <div className="grid gap-5">
          <Card className="rounded-[26px] border-zinc-200/90">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">What deserves speed</CardTitle>
              <CardDescription>These are your best chances to create momentum today.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {[
                {
                  label: "Overdue follow-ups",
                  value: stats.overdue,
                  helper: "Recovery work that prevents pipeline rot.",
                  tone: "bg-rose-50 text-rose-700",
                },
                {
                  label: "Recent replies",
                  value: stats.recentReplies,
                  helper: "Reply windows close quickly, so answer these fast.",
                  tone: "bg-sky-50 text-sky-700",
                },
                {
                  label: "Warm prospects",
                  value: stats.warmProspects,
                  helper: "High-intent conversations worth nudging forward.",
                  tone: "bg-amber-50 text-amber-700",
                },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-zinc-900">{item.label}</p>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.tone}`}>{item.value}</span>
                  </div>
                  <p className="mt-2 text-sm leading-5 text-zinc-500">{item.helper}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-[26px] border-zinc-200/90">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Recent activity</CardTitle>
              <CardDescription>Fast context for the latest outreach events.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.recentActivity.map((entry) => (
                <div key={entry.id} className="rounded-3xl border border-zinc-200 bg-white p-4">
                  <p className="text-sm font-medium text-zinc-900">
                    {entry.prospect?.first_name} {entry.prospect?.last_name}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-zinc-600">{entry.content || entry.type.replaceAll("_", " ")}</p>
                  <p className="mt-2 text-xs text-zinc-400">{formatDateTime(entry.event_date)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
