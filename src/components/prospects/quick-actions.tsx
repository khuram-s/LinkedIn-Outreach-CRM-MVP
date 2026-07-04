"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";

import { applyQuickAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { prospectStatuses } from "@/lib/constants";

export function QuickActions({ prospectId }: { prospectId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
        <CardDescription>Close the loop fast and set the next step before you move on.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          ref={formRef}
          className="grid gap-3"
          action={(formData) =>
            startTransition(async () => {
              try {
                await applyQuickAction(formData);
                toast.success("Prospect updated.");
                formRef.current?.reset();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Quick action failed.");
              }
            })
          }
        >
          <input type="hidden" name="prospect_id" value={prospectId} />
          <Select name="status" defaultValue="replied" aria-label="Quick action status">
            {prospectStatuses.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
          <Input name="next_follow_up_date" type="date" aria-label="Quick action follow-up date" />
          <Input name="note" aria-label="Quick action note" placeholder="Optional note for the timeline" />
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Apply action"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
