import { Badge } from "@/components/ui/badge";
import { priorityLabels } from "@/lib/constants";

export function PriorityBadge({ priority }: { priority?: string | null }) {
  if (!priority) return <span className="text-zinc-400">Unassigned</span>;

  const variant = priority === "high" ? "danger" : priority === "medium" ? "warning" : "neutral";

  return <Badge variant={variant}>{priorityLabels[priority] ?? priority}</Badge>;
}
