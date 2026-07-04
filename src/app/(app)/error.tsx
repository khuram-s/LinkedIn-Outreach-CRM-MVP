"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-lg border border-rose-200 bg-white p-6 text-center shadow-sm">
        <AlertTriangle className="mx-auto size-8 text-rose-600" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-semibold text-zinc-950">Something went wrong</h2>
        <p className="mt-2 text-sm text-zinc-600">
          The workspace could not complete that request. Your existing data has not been hidden or removed.
        </p>
        <Button type="button" className="mt-5" onClick={reset}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </div>
  );
}
