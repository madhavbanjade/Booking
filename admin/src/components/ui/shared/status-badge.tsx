import { cn } from "@/src/lib/utils";
import { Badge } from "../badge";

// The one status badge for bookings and payments; colours come from the status tokens (shared/tokens.css).
const STYLES: Record<string, string> = {
  pending: "bg-status-pending-background text-status-pending",
  approved: "bg-status-approved-background text-status-approved",
  rejected: "bg-status-rejected-background text-status-rejected",
  completed: "bg-status-completed-background text-status-completed",
  paid: "bg-status-approved-background text-status-approved",
  unpaid: "bg-status-unpaid-background text-status-unpaid",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("border-transparent font-semibold capitalize", STYLES[status])}>
      {status}
    </Badge>
  );
}
