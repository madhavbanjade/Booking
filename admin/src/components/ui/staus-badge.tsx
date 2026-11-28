import { cn } from "@/src/lib/utils";
import { Badge } from "./badge";

type BookingStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Completed";

type PaymentStatus = "Paid" | "Unpaid";

const statusStyles = {
  Pending:
    "bg-status-pending-background text-status-pending",

  Approved:
    "bg-status-approved-background text-status-approved",

  Paid:
    "bg-status-approved-background text-status-approved",

  Rejected:
    "bg-status-rejected-background text-status-rejected",

  Completed:
    "bg-status-completed-background text-status-completed",

  Unpaid:
    "bg-status-unpaid-background text-status-unpaid",
};

interface StatusBadgeProps {
  status: BookingStatus | PaymentStatus;
  className?: string;
}

export function StatusBadge({
  status,
  className,
}: StatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "gap-1.5 rounded-full border-0 px-2.5 py-1",
        "font-sans text-xs font-medium",
        statusStyles[status],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-current"
      />

      {status}
    </Badge>
  );
}