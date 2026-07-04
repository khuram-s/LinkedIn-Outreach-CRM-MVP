import Link from "next/link";
import { notFound } from "next/navigation";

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

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link href="/prospects" className="text-sm text-zinc-500 hover:text-zinc-700">
            Back to prospects
          </Link>
          <h2 className="mt-2 text-3xl font-semibold text-zinc-950">
            {prospect.first_name} {prospect.last_name}
          </h2>
          <p className="mt-2 text-zinc-500">
            {prospect.company || "No company"} · {prospect.title || "No title"}
          </p>
        </div>
        <div className="flex gap-3">
          <StatusBadge status={prospect.status} />
          <PriorityBadge priority={prospect.priority} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Prospect context</CardTitle>
              <CardDescription>Everything the team needs to know before the next follow-up.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-zinc-500">LinkedIn profile</p>
                <a className="text-sm font-medium text-emerald-700" href={prospect.linkedin_url} target="_blank">
                  Open profile
                </a>
              </div>
              <div>
                <p className="text-sm text-zinc-500">LinkedIn account used</p>
                <p className="font-medium text-zinc-900">{prospect.linkedin_accounts?.name || "Unassigned"}</p>
              </div>
              <div>
                <p className="text-sm text-zinc-500">Last message</p>
                <p className="font-medium text-zinc-900">{formatDate(prospect.last_message_date)}</p>
              </div>
              <div>
                <p className="text-sm text-zinc-500">Next follow-up</p>
                <p className="font-medium text-zinc-900">{formatDate(prospect.next_follow_up_date)}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-zinc-500">Notes</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-700">
                  {prospect.notes || "No notes added yet."}
                </p>
              </div>
            </CardContent>
          </Card>

          <ProspectForm prospect={prospect} accounts={accounts} />
        </div>

        <div className="space-y-6">
          <QuickActions prospectId={prospect.id} />
          <TimelineForm prospectId={prospect.id} />

          <Card>
            <CardHeader>
              <CardTitle>Outreach timeline</CardTitle>
              <CardDescription>Append-only history for context and accountability.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {timeline.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-zinc-200 p-4">
                  {(() => {
                    const origin = entry.origin ?? "manual";

                    return (
                      <>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-zinc-900">{entry.type.replaceAll("_", " ")}</p>
                      <Badge variant={origin === "manual" ? "neutral" : "warning"}>
                        {origin.replaceAll("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-400">{formatDateTime(entry.event_date)}</p>
                  </div>
                  <p className="mt-2 text-sm text-zinc-600">{entry.content || "No content logged."}</p>
                      </>
                    );
                  })()}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tasks</CardTitle>
              <CardDescription>Lightweight follow-up reminders tied to this prospect.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {tasks.length === 0 ? (
                <p className="text-sm text-zinc-500">No follow-up tasks yet.</p>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className="flex flex-col gap-3 rounded-2xl border border-zinc-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-zinc-900">{task.title}</p>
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
