"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";

import { addTimelineEntry } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { timelineChannels, timelineEntryTypes } from "@/lib/constants";

export function TimelineForm({ prospectId }: { prospectId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add timeline entry</CardTitle>
        <CardDescription>Keep the outreach history current without leaving the page.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          ref={formRef}
          className="grid gap-3"
          action={(formData) =>
            startTransition(async () => {
              try {
                await addTimelineEntry(formData);
                toast.success("Timeline entry added.");
                formRef.current?.reset();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Unable to add timeline entry.");
              }
            })
          }
        >
          <input type="hidden" name="prospect_id" value={prospectId} />
          <div className="grid gap-3 md:grid-cols-2">
            <Select name="type" defaultValue="note">
              {timelineEntryTypes.map((type) => (
                <option key={type} value={type}>
                  {type.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
            <Select name="channel" defaultValue="linkedin">
              {timelineChannels.map((channel) => (
                <option key={channel} value={channel}>
                  {channel}
                </option>
              ))}
            </Select>
          </div>
          <Input name="event_date" type="datetime-local" />
          <Textarea name="content" placeholder="What happened? Copy the reply, note the context, capture the commitment." />
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Add entry"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
