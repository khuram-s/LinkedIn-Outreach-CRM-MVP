import { ArrowDownRight, ArrowUpRight, CalendarRange, CircleGauge, Funnel } from "lucide-react";

import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { getAnalytics } from "@/server/queries/prospects";

function getInterpretation(value: number, threshold: number, positive: string, negative: string) {
  return value >= threshold ? positive : negative;
}

export default async function AnalyticsPage() {
  const { user } = await requireUser();
  const analytics = await getAnalytics(user.id);

  const funnel = [
    { label: "Connection sent", value: 100, tone: "bg-zinc-900" },
    { label: "Reply rate", value: analytics.connectionToReplyRate, tone: "bg-sky-500" },
    { label: "Meeting rate", value: analytics.replyToMeetingRate, tone: "bg-emerald-500" },
  ];

  const momentumSummary = getInterpretation(
    analytics.connectionToReplyRate,
    18,
    "Reply conversion is healthy enough to keep feeding the pipeline.",
    "Reply conversion is soft. Prioritize better first follow-ups and faster reply handling.",
  );
  const meetingSummary = getInterpretation(
    analytics.replyToMeetingRate,
    30,
    "Booked-meeting conversion is strong once prospects start talking.",
    "Conversations are happening, but too few are becoming meetings. Tighten discovery and next steps.",
  );

  return (
    <div className="grid gap-5">
      <section className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="rounded-[28px] border border-zinc-200 bg-[linear-gradient(140deg,_#ffffff_0%,_#f5fbf7_48%,_#eefcf4_100%)] p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">Analytics</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Know what is moving and what is stalling</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600">
            This page should tell you where pipeline energy is building, where follow-through is slipping, and what to fix next.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Time range</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium text-zinc-900">
                <CalendarRange className="size-4 text-emerald-600" />
                Current week snapshot
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Best lever</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium text-zinc-900">
                <CircleGauge className="size-4 text-emerald-600" />
                Speed-to-reply follow-through
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-[24px] border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">What changed</p>
            <div className="mt-3 flex items-start gap-3">
              <ArrowUpRight className="mt-0.5 size-4 text-emerald-600" />
              <p className="text-sm leading-6 text-zinc-700">{momentumSummary}</p>
            </div>
          </div>
          <div className="rounded-[24px] border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Next bottleneck</p>
            <div className="mt-3 flex items-start gap-3">
              <ArrowDownRight className="mt-0.5 size-4 text-amber-600" />
              <p className="text-sm leading-6 text-zinc-700">{meetingSummary}</p>
            </div>
          </div>
          <div className="rounded-[24px] border border-zinc-200 bg-white p-5 shadow-sm sm:col-span-2">
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Action bias</p>
            <p className="mt-3 text-sm leading-6 text-zinc-700">
              If replies are coming in but meetings are flat, coach the next-step ask. If replies are weak, improve message sequencing and clear overdue follow-ups faster.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Prospects added this week" value={analytics.prospectsAddedThisWeek} helper="New records created since Monday" />
        <StatCard label="Follow-ups completed" value={analytics.followUpsCompleted} helper="Execution volume already logged" />
        <StatCard label="Replies received" value={analytics.repliesReceived} helper="Signals worth reacting to quickly" />
        <StatCard label="Meetings booked" value={analytics.meetingsBooked} helper="Pipeline outcomes captured so far" />
        <StatCard label="Warm leads" value={analytics.warmLeads} helper="Prospects with momentum or high warmth" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_0.95fr]">
        <Card className="rounded-[26px] border-zinc-200/90">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Funnel className="size-4 text-emerald-600" />
              Conversion funnel
            </CardTitle>
            <CardDescription>Simple checkpoint math, but now displayed as a real pipeline story.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {funnel.map((step) => (
              <div key={step.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-zinc-800">{step.label}</span>
                  <span className="text-zinc-500">{step.value}%</span>
                </div>
                <div className="h-3 rounded-full bg-zinc-100">
                  <div className={`h-3 rounded-full ${step.tone}`} style={{ width: `${Math.max(step.value, 6)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-[26px] border-zinc-200/90">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Operator interpretation</CardTitle>
            <CardDescription>Metrics only matter if they change what you do today.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Reply conversion</p>
              <p className="mt-2 text-4xl font-semibold text-zinc-950">{analytics.connectionToReplyRate}%</p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{momentumSummary}</p>
            </div>
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Reply to meeting</p>
              <p className="mt-2 text-4xl font-semibold text-zinc-950">{analytics.replyToMeetingRate}%</p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{meetingSummary}</p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
