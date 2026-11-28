import { cn } from "@/src/lib/utils";
import { Badge } from "../badge";


const STYLES: Record<string, string> = {
  pending: "bg-status-pending/15 text-status-pending",
  approved: "bg-status-approved/15 text-status-approved",
  rejected: "bg-status-rejected/15 text-status-rejected",
  completed: "bg-status-completed/15 text-status-completed",
  paid: "bg-status-approved/15 text-status-approved",
  unpaid: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("border-transparent font-medium capitalize", STYLES[status])}>
      {status}
    </Badge>
  );
}