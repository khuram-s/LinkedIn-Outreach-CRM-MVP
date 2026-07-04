import Link from "next/link";

import { DeleteProspectButton } from "@/components/prospects/delete-prospect-button";
import { PriorityBadge } from "@/components/prospects/priority-badge";
import { StatusBadge } from "@/components/prospects/status-badge";
import { buttonVariants, Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { prospectPriorities, prospectStatuses } from "@/lib/constants";
import { requireUser } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils";
import { getLinkedInAccounts, getProspects } from "@/server/queries/prospects";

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

  const [prospects, accounts] = await Promise.all([
    getProspects(user.id, filters),
    getLinkedInAccounts(user.id),
  ]);

  return (
    <div className="grid min-w-0 w-full max-w-full gap-6 overflow-hidden">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">Prospects</p>
          <h2 className="mt-2 text-3xl font-semibold text-zinc-950">Pipeline built for follow-through</h2>
        </div>
        <Link href="/prospects/new" className={buttonVariants()}>
          Add prospect
        </Link>
      </div>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Use lightweight filters to find the next people who need your attention.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Input name="search" aria-label="Search prospects" placeholder="Search name or company" defaultValue={filters.search} />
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
            <div className="md:col-span-3 xl:col-span-6 flex justify-end">
              <Button type="submit" variant="secondary">
                Apply filters
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Prospect table</CardTitle>
          <CardDescription>{prospects.length} prospects in the current filtered view.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHead>
              <tr>
                <TableHeader>Name</TableHeader>
                <TableHeader>Company</TableHeader>
                <TableHeader>Account</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Priority</TableHeader>
                <TableHeader>Warmth</TableHeader>
                <TableHeader>Last message</TableHeader>
                <TableHeader>Next follow-up</TableHeader>
                <TableHeader>Actions</TableHeader>
              </tr>
            </TableHead>
            <TableBody>
              {prospects.map((prospect) => (
                <TableRow key={prospect.id}>
                  <TableCell>
                    <Link href={`/prospects/${prospect.id}`} className="font-medium text-zinc-950 hover:text-emerald-700">
                      {prospect.first_name} {prospect.last_name}
                    </Link>
                    <p className="text-xs text-zinc-500">{prospect.title || "No title"}</p>
                  </TableCell>
                  <TableCell>{prospect.company || "No company"}</TableCell>
                  <TableCell>{prospect.linkedin_accounts?.name || "Unassigned"}</TableCell>
                  <TableCell>
                    <StatusBadge status={prospect.status} />
                  </TableCell>
                  <TableCell>
                    <PriorityBadge priority={prospect.priority} />
                  </TableCell>
                  <TableCell>{prospect.warmth_score ?? "—"}</TableCell>
                  <TableCell>{formatDate(prospect.last_message_date)}</TableCell>
                  <TableCell>{formatDate(prospect.next_follow_up_date)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Link
                        href={`/prospects/${prospect.id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Open
                      </Link>
                      <DeleteProspectButton
                        prospectId={prospect.id}
                        prospectName={`${prospect.first_name} ${prospect.last_name}`.trim()}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
