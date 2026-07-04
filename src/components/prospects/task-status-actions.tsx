"use client";

import { Check, RotateCcw, X } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { updateTaskStatus } from "@/app/actions";
import { Button } from "@/components/ui/button";
import type { TaskStatus } from "@/types";

type TaskStatusActionsProps = {
  prospectId: string;
  taskId: string;
  status: TaskStatus;
};

export function TaskStatusActions({ prospectId, taskId, status }: TaskStatusActionsProps) {
  const [isPending, startTransition] = useTransition();

  function setStatus(nextStatus: TaskStatus) {
    const formData = new FormData();
    formData.set("task_id", taskId);
    formData.set("prospect_id", prospectId);
    formData.set("status", nextStatus);

    startTransition(async () => {
      try {
        await updateTaskStatus(formData);
        toast.success(
          nextStatus === "done" ? "Task completed." : nextStatus === "cancelled" ? "Task cancelled." : "Task reopened.",
        );
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to update task.");
      }
    });
  }

  if (status !== "open") {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => setStatus("open")}
        title="Reopen task"
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        Reopen
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        size="sm"
        disabled={isPending}
        onClick={() => setStatus("done")}
        title="Mark task complete"
      >
        <Check className="size-4" aria-hidden="true" />
        Complete
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => setStatus("cancelled")}
        title="Cancel task"
      >
        <X className="size-4" aria-hidden="true" />
        Cancel
      </Button>
    </div>
  );
}
