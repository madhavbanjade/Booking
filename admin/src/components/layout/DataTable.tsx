"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { CalendarDays, CreditCard, Filter, HardHat, Inbox, Mail, MessageSquare, Phone, Search, X } from "lucide-react";
import type { Appointment, AppointmentFilters, AppointmentPage, AppointmentStats, AppointmentStatus, PaymentStatus, Service } from "@/src/utils/types";
import { columns } from "./columns";
import { buildQuery } from "@/src/lib/booking-url";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Button } from "../ui/button";
import { cn } from "@/src/lib/utils";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../ui/sheet";
import { StatusBadge } from "../ui/shared/status-badge";
import { formatDate, formatDateTime, formatTime, initials } from "@/src/lib/format";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Textarea } from "../ui/textarea";
import { toast } from "sonner";
import { updateBookingPayment, updateBookingStatus } from "@/src/lib/actions/booking";

const TABS = [
  { value: "all", label: "All", count: (s: AppointmentStats) => s.total },
  { value: "pending", label: "Pending", count: (s: AppointmentStats) => s.pending },
  { value: "approved", label: "Approved", count: (s: AppointmentStats) => s.approved },
  { value: "rejected", label: "Rejected", count: (s: AppointmentStats) => s.rejected },
  { value: "completed", label: "Completed", count: (s: AppointmentStats) => s.completed },
];

interface Props {
  data: AppointmentPage;
  stats: AppointmentStats;
  services: Service[];
  filters: AppointmentFilters;
  selectedBooking?: Appointment;
}

export function BookingsTable({ data, stats, services, filters, selectedBooking }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.search ?? "");
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setQuery(filters.search ?? ""), [filters.search]);
  useEffect(() => () => { if (debounce.current) clearTimeout(debounce.current); }, []);

  const pageCount = Math.max(1, Math.ceil(data.total / data.page_size));
  const table = useReactTable({
    data: data.items,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => String(row.id),
    manualPagination: true,
    manualFiltering: true,
    pageCount,
    state: { pagination: { pageIndex: data.page - 1, pageSize: data.page_size } },
  });

  function update(overrides: Partial<AppointmentFilters>) {
    startTransition(() => router.push(`${pathname}${buildQuery(filters, { page: 1, ...overrides })}`, { scroll: false }));
  }

  function clearAll() {
    if (debounce.current) clearTimeout(debounce.current);
    setQuery("");
    startTransition(() => router.push(pathname, { scroll: false }));
  }

  function closeDetails() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("detail");
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }

  const hasFilters = Boolean(filters.status || filters.payment || filters.service || filters.search);
  const first = data.total === 0 ? 0 : (data.page - 1) * data.page_size + 1;
  const last = Math.min(data.page * data.page_size, data.total);
  const rows = table.getRowModel().rows;

  return (
    <div className="space-y-5">
      <Tabs value={filters.status ?? "all"} onValueChange={(value) => update({ status: value === "all" ? undefined : value as AppointmentStatus })}>
        <TabsList variant="line" className="h-auto w-full justify-start gap-6 overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="h-10 flex-none gap-2 rounded-none px-0 text-sm text-muted-foreground after:bottom-0 after:h-0.5 data-active:text-foreground">
              {tab.label}<span className="rounded-full bg-muted px-2 py-0.5 text-xs leading-4 text-muted-foreground">{tab.count(stats)}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <section className="overflow-hidden rounded-lg border bg-card shadow-sm">
        <div className="grid gap-3 border-b p-4 md:grid-cols-[minmax(240px,1fr)_150px_190px_auto] md:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => {
                const value = event.target.value;
                setQuery(value);
                if (debounce.current) clearTimeout(debounce.current);
                debounce.current = setTimeout(() => update({ search: value.trim() || undefined }), 350);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  if (debounce.current) clearTimeout(debounce.current);
                  update({ search: query.trim() || undefined });
                }
              }}
              placeholder="Search by customer name or email"
              aria-label="Search bookings by customer name or email"
              className="h-11 pl-10"
            />
          </div>

          <Select value={filters.payment ?? "all"} onValueChange={(value) => update({ payment: value === "all" ? undefined : value as PaymentStatus })}>
            <SelectTrigger className="h-11 w-full"><CreditCard className="size-4 text-muted-foreground" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="unpaid">Unpaid</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.service ? String(filters.service) : "all"} onValueChange={(value) => update({ service: value === "all" ? undefined : Number(value) })}>
            <SelectTrigger className="h-11 w-full"><Filter className="size-4 text-muted-foreground" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All services</SelectItem>
              {services.map((service) => <SelectItem key={service.id} value={String(service.id)}>{service.title}</SelectItem>)}
            </SelectContent>
          </Select>

          <Button variant="ghost" className="h-11 justify-self-start px-3 text-primary md:justify-self-end" onClick={clearAll} disabled={!hasFilters && !query}>
            {hasFilters || query ? <X className="size-4" /> : null}Clear filters
          </Button>
        </div>

        <div className={cn("overflow-x-auto transition-opacity", isPending && "opacity-60")}>
          <Table className="min-w-[1050px]">
            <TableHeader className="bg-muted/40">
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id} className="hover:bg-transparent">
                  {group.headers.map((header) => (
                    <TableHead key={header.id} className="h-11 px-4 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.length ? rows.map((row) => (
                <TableRow key={row.id} className="h-[68px]">
                  {row.getVisibleCells().map((cell) => <TableCell key={cell.id} className="px-4 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="p-0">
                    <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-10 text-center">
                      <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-primary"><Inbox className="size-5" /></span>
                      <h2 className="text-base font-semibold">{hasFilters ? "No bookings match your filters" : "No bookings yet"}</h2>
                      <p className="mt-1 max-w-md text-sm text-muted-foreground">
                        {hasFilters ? "Try adjusting your search or clearing the active filters." : "New booking requests will appear here."}
                      </p>
                      {(hasFilters || query) && <Button variant="outline" className="mt-4" onClick={clearAll}>Clear filters</Button>}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {data.total > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t px-4 py-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">Showing {first}–{last} of {data.total}</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" aria-label="Previous page" disabled={data.page <= 1 || isPending} onClick={() => update({ page: data.page - 1 })}>Previous</Button>
              <span className="min-w-24 text-center text-sm">Page {data.page} of {pageCount}</span>
              <Button variant="outline" size="sm" aria-label="Next page" disabled={data.page >= pageCount || isPending} onClick={() => update({ page: data.page + 1 })}>Next</Button>
            </div>
          </div>
        )}
      </section>
      {selectedBooking && <BookingDetailsDrawer key={selectedBooking.id} booking={selectedBooking} onClose={closeDetails} />}
    </div>
  );
}

function BookingDetailsDrawer({ booking, onClose }: { booking: Appointment; onClose: () => void }) {
  const [payment, setPayment] = useState(booking.payment_status);
  const [note, setNote] = useState(booking.admin_note ?? "");
  const [pending, startTransition] = useTransition();

  function changePayment(next: PaymentStatus) {
    const previous = payment;
    setPayment(next);
    startTransition(async () => {
      const result = await updateBookingPayment(booking.id, next);
      if (!result.success) {
        setPayment(previous);
        toast.error(result.error);
        return;
      }
      window.dispatchEvent(new Event("booking-updated"));
      toast.success(`Marked as ${next}`);
    });
  }

  function changeStatus(status: AppointmentStatus) {
    startTransition(async () => {
      const result = await updateBookingStatus(booking.id, status, note);
      if (!result.success) toast.error(result.error);
      else {
        window.dispatchEvent(new Event("booking-updated"));
        toast.success(`Booking ${status}; decision and note sent to the customer`);
        onClose();
      }
    });
  }

  return (
    <Sheet open onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent className="w-full max-w-none gap-0 p-0 sm:w-[min(480px,50vw)]">
        <SheetHeader className="shrink-0 border-b px-6 py-5 pr-14 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-orange-600">Booking details</p>
          <div className="flex items-center gap-2">
            <SheetTitle className="text-xl font-semibold">Booking #{booking.id}</SheetTitle>
            <StatusBadge status={booking.status} />
          </div>
          <SheetDescription className="sr-only">Booking details and payment information for {booking.user.name}.</SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 divide-y overflow-y-auto">
          <section className="space-y-3 px-6 py-5">
            <h3 className="text-sm font-medium">Customer</h3>
            <div className="flex items-start gap-3">
              <Avatar className="size-10"><AvatarFallback className="bg-primary-soft text-xs font-semibold text-primary">{initials(booking.user.name)}</AvatarFallback></Avatar>
              <div className="min-w-0 space-y-1 text-sm">
                <p className="font-semibold">{booking.user.name}</p>
                <p className="flex items-center gap-2 text-xs text-muted-foreground"><Mail className="size-3.5" />{booking.user.email}</p>
                {booking.user.phone && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Phone className="size-3.5" />{booking.user.phone}</p>}
              </div>
            </div>
          </section>

          <section className="space-y-3 px-6 py-5">
            <h3 className="text-sm font-medium">Service</h3>
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-lg bg-orange-50 text-orange-700"><HardHat className="size-5" /></div>
              <div><p className="text-sm font-semibold">{booking.service.title}</p><p className="text-xs text-muted-foreground">Residential service</p></div>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-4 px-6 py-5">
            <div>
              <h3 className="mb-3 text-sm font-medium">Preferred date and time</h3>
              <div className="flex gap-2.5"><CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" /><div><p className="text-sm font-semibold">{formatDate(booking.preferred_date)}</p><p className="text-sm text-muted-foreground">{formatTime(booking.preferred_time)}</p></div></div>
            </div>
            <div><h3 className="mb-3 text-sm font-medium">Requested on</h3><p className="text-sm text-muted-foreground">{formatDateTime(booking.created_at)}</p></div>
          </section>

          <section className="space-y-3 px-6 py-5">
            <h3 className="text-sm font-medium">Customer message</h3>
            <div className="rounded-md border-l-2 border-orange-500 bg-muted/60 p-3 text-sm text-muted-foreground">
              <MessageSquare className="mb-1 size-3.5" />{booking.message || "No message provided."}
            </div>
          </section>

          <section className="flex items-center justify-between gap-3 px-6 py-5">
            <div><h3 className="text-sm font-medium">Payment</h3><p className="mt-1 text-xs text-muted-foreground">Payments are collected manually.</p></div>
            <div className="flex rounded-lg bg-muted p-1" aria-label="Payment status">
              {(["paid", "unpaid"] as const).map((value) => <Button key={value} size="sm" variant={payment === value ? "outline" : "ghost"} className="capitalize" disabled={pending || payment === value} onClick={() => changePayment(value)}>{value}</Button>)}
            </div>
          </section>

          <section className="space-y-3 px-6 py-5">
            <label htmlFor="booking-admin-note" className="text-sm font-medium">Admin note</label>
            <Textarea id="booking-admin-note" value={note} maxLength={2000} onChange={(event) => setNote(event.target.value)} placeholder="Add a note to send with your approval or rejection..." rows={4} />
            <p className="text-xs text-muted-foreground">This note is sent to the customer when you approve or reject this booking.</p>
          </section>
        </div>

        <div className="flex shrink-0 gap-3 border-t bg-background px-6 py-4">
          <Button className="flex-1" disabled={pending || booking.status === "approved"} onClick={() => changeStatus("approved")}>Approve</Button>
          <Button className="flex-1" variant="dangerOutline" disabled={pending || booking.status === "rejected"} onClick={() => changeStatus("rejected")}>Reject</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
