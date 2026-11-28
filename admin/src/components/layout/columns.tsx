"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { Appointment } from "@/src/utils/types";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { formatDate, formatDateTime, formatTime, initials } from "@/src/lib/format";
import { StatusBadge } from "../ui/shared/status-badge";
import { RowActions } from "./row";

function BookingViewLink({ id }: { id: number }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  params.set("detail", String(id));
  return (
    <Link
      href={`${pathname}?${params.toString()}`}
      className="inline-flex h-9 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-4 font-heading text-sm font-semibold text-foreground transition-all hover:border-slate-400 hover:bg-slate-100 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      View
    </Link>
  );
}

export const columns: ColumnDef<Appointment>[] = [
  {
    id: "customer",
    header: "Customer",
    cell: ({ row: { original: b } }) => (
      <div className="flex min-w-52 items-center gap-3">
        <Avatar className="size-9">
          <AvatarFallback className="bg-primary-soft font-heading text-xs font-bold text-primary">
            {initials(b.user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-medium">{b.user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{b.user.email}</p>
        </div>
      </div>
    ),
  },
  {
    id: "service",
    header: "Service",
    cell: ({ row }) => <span className="whitespace-nowrap">{row.original.service.title}</span>,
  },
  {
    id: "preferred",
    header: "Preferred date",
    cell: ({ row: { original: b } }) => (
      <div className="whitespace-nowrap">
        <p className="font-medium">{formatDate(b.preferred_date)}</p>
        <p className="text-xs text-muted-foreground">{formatTime(b.preferred_time)}</p>
      </div>
    ),
  },
  { id: "status", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  { id: "payment", header: "Payment", cell: ({ row }) => <StatusBadge status={row.original.payment_status} /> },
  {
    id: "requested",
    header: "Requested on",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(row.original.created_at)}</span>
    ),
  },
  {
    id: "actions",
    header: () => <div className="text-center">Actions</div>,
    cell: ({ row: { original: b } }) => (
      <div className="flex items-center justify-center gap-1">
        <BookingViewLink id={b.id} />
        <RowActions booking={b} />
      </div>
    ),
  },
];
