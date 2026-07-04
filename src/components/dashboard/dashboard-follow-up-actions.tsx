"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { processDashboardFollowUp } from "@/app/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type DashboardFollowUpActionsProps = {
  prospectId: string;
  prospectName: string;
  nextFollowUpDate: string | null;
};

export function DashboardFollowUpActions({
  prospectId,
  prospectName,
  nextFollowUpDate,
}: DashboardFollowUpActionsProps) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [date, setDate] = useState(nextFollowUpDate ?? "");
  const [isPending, startTransition] = useTransition();

  function submit(action: "complete" | "reschedule" | "snooze_3_days") {
    const formData = new FormData();
    formData.set("prospect_id", prospectId);
    formData.set("action", action);
    formData.set("next_follow_up_date", date);
    formData.set("note", note);

    startTransition(async () => {
      try {
        await processDashboardFollowUp(formData);
        if (action === "complete") {
          toast.success(`Cleared ${prospectName} from today's queue.`);
          setNote("");
          setDate("");
        } else if (action === "snooze_3_days") {
          toast.success(`Snoozed ${prospectName} for 3 days.`);
          setNote("");
        } else {
          toast.success(`Rescheduled ${prospectName}.`);
          setNote("");
        }
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to update follow-up.");
      }
    });
  }

  return (
    <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-3">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Input
          type="date"
          aria-label={`Reschedule next follow-up for ${prospectName}`}
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <Input
          aria-label={`Add a note for ${prospectName}`}
          placeholder="Optional note for this touch"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" disabled={isPending} onClick={() => submit("complete")}>
          {isPending ? "Saving..." : "Done today"}
        </Button>
        <Button type="button" size="sm" variant="secondary" disabled={isPending} onClick={() => submit("snooze_3_days")}>
          Snooze 3 days
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={isPending} onClick={() => submit("reschedule")}>
          Save next step
        </Button>
        <Link href={`/prospects/${prospectId}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
          Open full record
        </Link>
      </div>
    </div>
  );
}
