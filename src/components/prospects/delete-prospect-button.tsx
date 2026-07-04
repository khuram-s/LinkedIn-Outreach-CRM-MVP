"use client";

import { Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteProspect } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function DeleteProspectButton({ prospectId, prospectName }: { prospectId: string; prospectName: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function confirmDelete() {
    startTransition(async () => {
      try {
        await deleteProspect(prospectId);
        setIsOpen(false);
        toast.success(`${prospectName} deleted.`);
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to delete prospect.");
      }
    });
  }

  return (
    <>
      <Button variant="ghost" size="sm" type="button" onClick={() => setIsOpen(true)}>
        <Trash2 className="size-4" aria-hidden="true" />
        Delete
      </Button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`delete-title-${prospectId}`}
            aria-describedby={`delete-description-${prospectId}`}
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id={`delete-title-${prospectId}`} className="text-lg font-semibold text-zinc-950">
                  Delete {prospectName}?
                </h2>
                <p id={`delete-description-${prospectId}`} className="mt-2 text-sm text-zinc-600">
                  This permanently removes the prospect, timeline entries, and follow-up tasks.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Close delete confirmation"
                title="Close"
                disabled={isPending}
                onClick={() => setIsOpen(false)}
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" disabled={isPending} onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="button" variant="destructive" disabled={isPending} onClick={confirmDelete}>
                <Trash2 className="size-4" aria-hidden="true" />
                {isPending ? "Deleting..." : "Delete permanently"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
