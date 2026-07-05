import Link from "next/link";
import { notFound } from "next/navigation";
import { BriefcaseBusiness, Clock3, Flame, MessageSquareReply } from "lucide-react";

import { ProspectForm } from "@/components/forms/prospect-form";
import { PriorityBadge } from "@/components/prospects/priority-badge";
import { QuickActions } from "@/components/prospects/quick-actions";
import { StatusBadge } from "@/components/prospects/status-badge";
import { TaskStatusActions } from "@/components/prospects/task-status-actions";
import { TimelineForm } from "@/components/prospects/timeline-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { formatDate, formatDateTime } from "@/lib/utils";
import { getLinkedInAccounts, getProspectDetail } from "@/server/queries/prospects";

function getProspectState(status: string, warmthScore: number | null, nextFollowUpDate: string | null) {
  const today = new Date().toISOString().slice(0, 10);

  if (status === "meeting_booked") {
    return {
      label: "Booked",
      helper: "Keep the handoff sharp and documented.",
      tone: "bg-emerald-50 text-emerald-700",
      icon: BriefcaseBusiness,
    };
  }

  if (status === "replied") {
    return {
      label: "Replied",
      helper: "This is the best window to move the conversation.",
      tone: "bg-sky-50 text-sky-700",
      icon: MessageSquareReply,
    };
  }

  if (status === "warm_lead" || (warmthScore ?? 0) >= 70) {
    return {
      label: "Warm",
      helper: "High intent. Push toward a clear next step.",
      tone: "bg-amber-50 text-amber-700",
      icon: Flame,
    };
  }

  if (nextFollowUpDate && nextFollowUpDate < today) {
    return {
      label: "Overdue",
      helper: "This prospect needs attention before the queue grows.",
      tone: "bg-rose-50 text-rose-700",
      icon: Clock3,
    };
  }

  if (nextFollowUpDate && nextFollowUpDate === today) {
    return {
      label: "Due today",
      helper: "Scheduled for action today.",
      tone: "bg-emerald-50 text-emerald-700",
      icon: Clock3,
    };
  }

  return {
    label: "Active",
    helper: "Still in motion, but not urgent yet.",
    tone: "bg-zinc-100 text-zinc-700",
    icon: Clock3,
  };
}

export default async function ProspectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user } = await requireUser();
  const { id } = await params;
  const [detail, accounts] = await Promise.all([getProspectDetail(user.id, id), getLinkedInAccounts(user.id)]);

  if (!detail) notFound();

  const { prospect, timeline, tasks } = detail;
  const state = getProspectState(prospect.status, prospect.warmth_score, prospect.next_follow_up_date);
  const StateIcon = state.icon;

  return (
    <div className="grid gap-5">
      <section className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="rounded-[28px] border border-zinc-200 bg-[linear-gradient(140deg,_#ffffff_0%,_#f5fbf7_48%,_#eefcf4_100%)] p-6 shadow-sm">
          <Link href="/prospects" className="text-sm font-medium text-zinc-500 hover:text-zinc-700">
            Back to prospects
          </Link>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-zinc-950">
                {prospect.first_name} {prospect.last_name}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {prospect.company || "No company"} · {prospect.title || "No title"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={prospect.status} />
              <PriorityBadge priority={prospect.priority} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <div className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${state.tone}`}>
              <StateIcon className="size-4" />
              {state.label}
            </div>
            <div className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700">
              Warmth score {prospect.warmth_score ?? "—"}
            </div>
            <div className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700">
              Next follow-up {formatDate(prospect.next_follow_up_date)}
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-zinc-600">{state.helper}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { label: "Last message", value: formatDate(prospect.last_message_date), helper: "Most recent outreach touchpoint." },
            { label: "LinkedIn account", value: prospect.linkedin_accounts?.name || "Unassigned", helper: "Profile used for this thread." },
            { label: "Source", value: prospect.source || "Unknown", helper: "Where this prospect entered the pipeline." },
            { label: "Tags", value: prospect.tags.length > 0 ? prospect.tags.join(", ") : "No tags", helper: "Quick segment context for targeting." },
          ].map((item) => (
            <div key={item.label} className="rounded-[24px] border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{item.label}</p>
              <p className="mt-2 text-lg font-semibold text-zinc-950">{item.value}</p>
              <p className="mt-2 text-sm leading-5 text-zinc-500">{item.helper}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.04fr_0.96fr]">
        <div className="space-y-5">
          <Card className="rounded-[26px] border-zinc-200/90">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Prospect context</CardTitle>
              <CardDescription>Everything you need before sending the next touch.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">LinkedIn profile</p>
                <a className="mt-2 inline-block text-sm font-semibold text-emerald-700" href={prospect.linkedin_url} target="_blank">
                  Open profile
                </a>
              </div>
              <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Next follow-up</p>
                <p className="mt-2 text-lg font-semibold text-zinc-950">{formatDate(prospect.next_follow_up_date)}</p>
              </div>
              <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 md:col-span-2">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Notes</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-zinc-700">
                  {prospect.notes || "No notes added yet."}
                </p>
              </div>
            </CardContent>
          </Card>

          <ProspectForm prospect={prospect} accounts={accounts} />
        </div>

        <div className="space-y-5">
          <QuickActions prospectId={prospect.id} />
          <TimelineForm prospectId={prospect.id} />

          <Card className="rounded-[26px] border-zinc-200/90">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Outreach timeline</CardTitle>
              <CardDescription>Append-only history for context and accountability.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {timeline.map((entry) => {
                const origin = entry.origin ?? "manual";

                return (
                  <div key={entry.id} className="rounded-[22px] border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold capitalize text-zinc-900">{entry.type.replaceAll("_", " ")}</p>
                        <Badge variant={origin === "manual" ? "neutral" : "warning"}>{origin.replaceAll("_", " ")}</Badge>
                      </div>
                      <p className="text-xs text-zinc-400">{formatDateTime(entry.event_date)}</p>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">{entry.content || "No content logged."}</p>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="rounded-[26px] border-zinc-200/90">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Tasks</CardTitle>
              <CardDescription>Follow-up reminders tied directly to this prospect.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {tasks.length === 0 ? (
                <p className="rounded-3xl border border-dashed border-zinc-200 bg-zinc-50 p-5 text-sm leading-6 text-zinc-500">
                  No follow-up tasks yet.
                </p>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className="flex flex-col gap-3 rounded-[22px] border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-zinc-900">{task.title}</p>
                        <p className="mt-1 text-sm text-zinc-500">Due {formatDate(task.due_date)}</p>
                      </div>
                      <Badge
                        variant={task.status === "done" ? "success" : task.status === "cancelled" ? "neutral" : "warning"}
                      >
                        {task.status === "done" ? "Completed" : task.status === "cancelled" ? "Cancelled" : "Open"}
                      </Badge>
                    </div>
                    <TaskStatusActions prospectId={prospect.id} taskId={task.id} status={task.status} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
