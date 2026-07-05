import Link from "next/link";
import { BriefcaseBusiness, Clock3, Flame, MessageSquareReply } from "lucide-react";

import { DeleteProspectButton } from "@/components/prospects/delete-prospect-button";
import { PriorityBadge } from "@/components/prospects/priority-badge";
import { StatusBadge } from "@/components/prospects/status-badge";
import { buttonVariants, Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/session";
import { prospectPriorities, prospectStatuses } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { getLinkedInAccounts, getProspects } from "@/server/queries/prospects";

type ProspectListItem = Awaited<ReturnType<typeof getProspects>>[number];

function getProspectState(prospect: ProspectListItem, today: string) {
  if (prospect.status === "meeting_booked") {
    return {
      label: "Booked",
      helper: "Ready to convert",
      tone: "border-l-4 border-l-emerald-500 bg-emerald-50/70",
      icon: BriefcaseBusiness,
    };
  }

  if (prospect.status === "replied") {
    return {
      label: "Replied",
      helper: "Respond while warm",
      tone: "border-l-4 border-l-sky-500 bg-sky-50/70",
      icon: MessageSquareReply,
    };
  }

  if (prospect.status === "warm_lead" || (prospect.warmth_score ?? 0) >= 70) {
    return {
      label: "Warm",
      helper: "High-intent prospect",
      tone: "border-l-4 border-l-amber-500 bg-amber-50/70",
      icon: Flame,
    };
  }

  if (prospect.next_follow_up_date && prospect.next_follow_up_date < today) {
    return {
      label: "Overdue",
      helper: "Needs attention first",
      tone: "border-l-4 border-l-rose-500 bg-rose-50/70",
      icon: Clock3,
    };
  }

  if (prospect.next_follow_up_date && prospect.next_follow_up_date === today) {
    return {
      label: "Due today",
      helper: "Scheduled for today",
      tone: "border-l-4 border-l-emerald-500 bg-emerald-50/60",
      icon: Clock3,
    };
  }

  return {
    label: "Active",
    helper: "In the workflow",
    tone: "border-l-4 border-l-zinc-200 bg-white",
    icon: Clock3,
  };
}

export default async function ProspectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user } = await requireUser();
  const params = await searchParams;
  const filters = {
    search: typeof params.search === "string" ? params.search : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    priority: typeof params.priority === "string" ? params.priority : undefined,
    linkedinAccountId: typeof params.account === "string" ? params.account : undefined,
    followUpDue: params.follow_up_due === "1",
    warmOnly: params.warm_only === "1",
  };

  const [prospects, accounts] = await Promise.all([getProspects(user.id, filters), getLinkedInAccounts(user.id)]);

  const today = new Date().toISOString().slice(0, 10);
  const overdueCount = prospects.filter(
    (prospect) => prospect.next_follow_up_date && prospect.next_follow_up_date < today,
  ).length;
  const dueTodayCount = prospects.filter((prospect) => prospect.next_follow_up_date === today).length;
  const warmCount = prospects.filter(
    (prospect) => prospect.status === "warm_lead" || (prospect.warmth_score ?? 0) >= 70,
  ).length;
  const repliedCount = prospects.filter((prospect) => prospect.status === "replied").length;

  return (
    <div className="grid min-w-0 w-full max-w-full gap-5 overflow-hidden">
      <section className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
        <div className="rounded-[28px] border border-emerald-200 bg-[linear-gradient(135deg,_#0f172a_0%,_#14532d_42%,_#10b981_100%)] p-6 text-white shadow-[0_28px_60px_rgba(15,23,42,0.16)]">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-200">Prospects</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">Pipeline built for follow-through</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/90">
            Run the list like an operator: clear overdue follow-ups first, answer fresh replies fast, and keep warm
            leads moving.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">{prospects.length} in view</span>
            <span className="rounded-full border border-rose-200/20 bg-rose-400/10 px-3 py-1.5">{overdueCount} overdue</span>
            <span className="rounded-full border border-emerald-200/20 bg-emerald-400/10 px-3 py-1.5">{dueTodayCount} due today</span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          {[
            { label: "Warm prospects", value: warmCount, helper: "Push these while intent is high." },
            { label: "Fresh replies", value: repliedCount, helper: "Best chance to move the conversation." },
            { label: "LinkedIn accounts", value: accounts.length, helper: "Segments available for focused outreach." },
          ].map((item) => (
            <div key={item.label} className="rounded-[24px] border border-zinc-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{item.label}</p>
              <p className="mt-2 text-3xl font-semibold text-zinc-950">{item.value}</p>
              <p className="mt-2 text-sm leading-5 text-zinc-500">{item.helper}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <p className="text-sm font-medium text-zinc-500">Scan faster. Filter tighter. Move the right conversations today.</p>
        <Link href="/prospects/new" className={buttonVariants({ className: "shadow-sm" })}>
          Add prospect
        </Link>
      </div>

      <Card className="min-w-0 rounded-[26px] border-zinc-200/90">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Narrow the queue</CardTitle>
          <CardDescription>Find the people who need action now without losing momentum in the list.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 lg:grid-cols-[1.6fr_repeat(5,minmax(0,1fr))]">
            <Input
              name="search"
              aria-label="Search prospects"
              placeholder="Search name, title, or company"
              defaultValue={filters.search}
            />
            <Select name="status" aria-label="Filter by status" defaultValue={filters.status ?? ""}>
              <option value="">All statuses</option>
              {prospectStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
            <Select name="priority" aria-label="Filter by priority" defaultValue={filters.priority ?? ""}>
              <option value="">All priorities</option>
              {prospectPriorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </Select>
            <Select name="account" aria-label="Filter by LinkedIn account" defaultValue={filters.linkedinAccountId ?? ""}>
              <option value="">All accounts</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </Select>
            <Select name="follow_up_due" aria-label="Filter by follow-up state" defaultValue={filters.followUpDue ? "1" : ""}>
              <option value="">Any follow-up state</option>
              <option value="1">Due or overdue</option>
            </Select>
            <Select name="warm_only" aria-label="Filter by warmth" defaultValue={filters.warmOnly ? "1" : ""}>
              <option value="">All warmth levels</option>
              <option value="1">Warm prospects only</option>
            </Select>
            <div className="flex flex-wrap justify-end gap-2 lg:col-span-6">
              <Link href="/prospects" className={buttonVariants({ variant: "ghost" })}>
                Reset
              </Link>
              <Button type="submit" variant="secondary">
                Apply filters
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="min-w-0 rounded-[26px] border-zinc-200/90">
        <CardHeader className="flex flex-col gap-3 border-b border-zinc-100 pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle className="text-base">Prospect command view</CardTitle>
            <CardDescription>{prospects.length} prospects in the current filtered view.</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-medium text-zinc-500">
            <span className="rounded-full bg-rose-50 px-3 py-1 text-rose-700">Overdue first</span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">Warm leads next</span>
            <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-700">Replies deserve speed</span>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto px-0 pb-0">
          <Table className="min-w-[1080px]">
            <TableHead className="sticky top-0 z-10 bg-white">
              <tr>
                <TableHeader className="px-6">Prospect</TableHeader>
                <TableHeader>State</TableHeader>
                <TableHeader>Account</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Priority</TableHeader>
                <TableHeader>Warmth</TableHeader>
                <TableHeader>Last touch</TableHeader>
                <TableHeader>Next follow-up</TableHeader>
                <TableHeader className="pr-6 text-right">Actions</TableHeader>
              </tr>
            </TableHead>
            <TableBody>
              {prospects.map((prospect) => {
                const state = getProspectState(prospect, today);
                const StateIcon = state.icon;

                return (
                  <TableRow key={prospect.id} className={state.tone}>
                    <TableCell className="px-6 py-4">
                      <div className="min-w-[240px]">
                        <Link href={`/prospects/${prospect.id}`} className="font-semibold text-zinc-950 hover:text-emerald-700">
                          {prospect.first_name} {prospect.last_name}
                        </Link>
                        <p className="mt-1 line-clamp-1 text-sm text-zinc-600">
                          {prospect.title || "No title"}
                          {prospect.company ? ` · ${prospect.company}` : ""}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex min-w-[170px] items-start gap-2">
                        <span className="mt-0.5 rounded-full bg-white/80 p-1 text-zinc-700 shadow-sm">
                          <StateIcon className="size-3.5" />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-zinc-900">{state.label}</p>
                          <p className="text-xs text-zinc-500">{state.helper}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 text-sm text-zinc-600">{prospect.linkedin_accounts?.name || "Unassigned"}</TableCell>
                    <TableCell>
                      <StatusBadge status={prospect.status} />
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={prospect.priority} />
                    </TableCell>
                    <TableCell className="py-4">
                      <span className="inline-flex min-w-10 items-center justify-center rounded-full bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-white">
                        {prospect.warmth_score ?? "—"}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 text-sm text-zinc-600">{formatDate(prospect.last_message_date)}</TableCell>
                    <TableCell className="py-4 text-sm font-medium text-zinc-900">{formatDate(prospect.next_follow_up_date)}</TableCell>
                    <TableCell className="py-4 pr-6">
                      <div className="flex justify-end gap-2">
                        <Link href={`/prospects/${prospect.id}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
                          Open
                        </Link>
                        <DeleteProspectButton
                          prospectId={prospect.id}
                          prospectName={`${prospect.first_name} ${prospect.last_name}`.trim()}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
