"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Banknote, Check, CheckCheck, MoreVertical, X } from "lucide-react";
import { Appointment, AppointmentStatus } from "@/src/utils/types";
import { ActionResult, updateBookingPayment, updateBookingStatus } from "@/src/lib/actions/booking";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Button } from "../ui/button";


export function RowActions({ booking }: { booking: Appointment }) {
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult>, successMessage: string) {
    startTransition(async () => {
      const result = await action();
      if (result.success) {
        toast.success(successMessage);
        window.dispatchEvent(new Event("booking-updated"));
      }
      else toast.error(result.error);
    });
  }

  const setStatus = (status: AppointmentStatus, message: string) =>
    run(() => updateBookingStatus(booking.id, status), message);

  const isPaid = booking.payment_status === "paid";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-9" disabled={pending} aria-label={`Actions for booking ${booking.id}`} />}>
          <MoreVertical className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem disabled={booking.status === "approved"} onClick={() => setStatus("approved", "Booking approved")}>
          <Check className="size-4 text-status-approved" /> Approve
        </DropdownMenuItem>
        <DropdownMenuItem disabled={booking.status === "rejected"} onClick={() => setStatus("rejected", "Booking rejected")}>
          <X className="size-4 text-status-rejected" /> Reject
        </DropdownMenuItem>
        <DropdownMenuItem disabled={booking.status === "completed"} onClick={() => setStatus("completed", "Marked as completed")}>
          <CheckCheck className="size-4 text-status-completed" /> Mark as completed
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() =>
            run(() => updateBookingPayment(booking.id, isPaid ? "unpaid" : "paid"), isPaid ? "Marked as unpaid" : "Marked as paid")
          }
        >
          <Banknote className="size-4" /> Mark as {isPaid ? "unpaid" : "paid"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function QuickBookingActions({ booking }: { booking: Appointment }) {
  const [pending, startTransition] = useTransition();

  function decide(status: AppointmentStatus) {
    startTransition(async () => {
      const result = await updateBookingStatus(booking.id, status);
      if (result.success) {
        toast.success(status === "approved" ? "Booking approved" : "Booking rejected");
        window.dispatchEvent(new Event("booking-updated"));
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Button variant="outline" size="sm" className="h-8 gap-1.5 px-2.5" disabled={pending} onClick={() => decide("approved")}>
        <Check className="size-3.5" />Approve
      </Button>
      <Button variant="ghost" size="sm" className="h-8 gap-1.5 px-2 text-muted-foreground" disabled={pending} onClick={() => decide("rejected")}>
        <X className="size-3.5" />Reject
      </Button>
      <Button asChild variant="link" size="sm" className="h-8 px-1">
        <Link href={`/bookings?detail=${booking.id}&status=pending`}>Review</Link>
      </Button>
    </div>
  );
}
