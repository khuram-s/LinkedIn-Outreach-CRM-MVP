import { Badge } from "@/components/ui/badge";
import { statusLabels } from "@/lib/constants";

export function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "meeting_booked"
      ? "success"
      : status === "warm_lead" || status === "replied"
        ? "warning"
        : status === "not_interested" || status === "closed"
          ? "danger"
          : "neutral";

  return <Badge variant={variant}>{statusLabels[status] ?? status}</Badge>;
}
