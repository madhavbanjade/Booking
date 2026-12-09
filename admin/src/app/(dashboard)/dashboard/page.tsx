import Link from "next/link";
import { connection } from "next/server";
import { BadgeCheck, CalendarCheck, Check, CheckCheck, ChevronRight, Clock3, X } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { StatusBadge } from "@/src/components/ui/shared/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/src/components/ui/table";
import { QuickBookingActions } from "@/src/components/layout/row";
import { getAdminServices, getBookings, getStats } from "@/src/lib/booking";
import { getMe } from "@/src/lib/session";
import { formatDate, formatTime, initials } from "@/src/lib/format";
import type { AppointmentStats } from "@/src/utils/types";

export const instant = false;

const STATUS_COLORS = {
  pending: "var(--color-warning)",
  approved: "var(--color-success)",
  rejected: "var(--color-error)",
  completed: "var(--color-info)",
};

function statusDonut(stats: AppointmentStats) {
  if (!stats.total) return "conic-gradient(var(--color-paper-3) 0% 100%)";
  let position = 0;
  const stops = (["pending", "approved", "rejected", "completed"] as const).map((status) => {
    const end = position + (stats[status] / stats.total) * 100;
    const stop = `${STATUS_COLORS[status]} ${position}% ${end}%`;
    position = end;
    return stop;
  });
  return `conic-gradient(${stops.join(", ")})`;
}

function submittedAgo(value: string) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "time unavailable";

  const elapsed = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

export default async function DashboardPage() {
  // This page includes live, relative timestamps and authenticated booking data.
  // Render it per request so Date.now() is never evaluated during prerendering.
  await connection();

  const [user, statsResponse, pendingResponse, recentResponse, servicesResponse] = await Promise.all([
    getMe(),
    getStats(),
    getBookings({ status: "pending", page: 1, pageSize: 3 }),
    getBookings({ page: 1, pageSize: 5 }),
    getAdminServices(),
  ]);

  const error = statsResponse.error ?? pendingResponse.error ?? recentResponse.error ?? servicesResponse.error;
  if (!statsResponse.data || !pendingResponse.data || !recentResponse.data || !servicesResponse.data) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border bg-card px-6 text-center">
        <h1 className="text-xl font-semibold">Dashboard data is unavailable</h1>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">{error || "We couldn’t load the latest dashboard information."}</p>
        <Button asChild variant="outline" className="mt-4"><Link href="/dashboard">Try again</Link></Button>
      </div>
    );
  }

  const stats = statsResponse.data;
  const pending = pendingResponse.data.items;
  const recent = recentResponse.data.items;
  const services = servicesResponse.data;
  const activeServices = services.filter((service) => service.is_active).length;
  const hiddenServices = services.length - activeServices;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const metrics = [
    { label: "Total bookings", value: stats.total, caption: "All time", icon: CalendarCheck, iconStyle: "bg-primary-soft text-primary", accent: "" },
    { label: "Pending", value: stats.pending, caption: "Needs review", icon: Clock3, iconStyle: "bg-status-pending-background text-status-pending", accent: "before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-secondary" },
    { label: "Approved", value: stats.approved, caption: "Ready to schedule", icon: Check, iconStyle: "bg-status-approved-background text-status-approved", accent: "" },
    { label: "Rejected", value: stats.rejected, caption: "Not proceeding", icon: X, iconStyle: "bg-destructive-soft text-destructive", accent: "" },
    { label: "Completed", value: stats.completed, caption: "Jobs finished", icon: CheckCheck, iconStyle: "bg-primary-soft text-status-completed", accent: "" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Good morning, {firstName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Here is what needs your attention today.</p>
        </div>
        <Button asChild variant="outline" className="gap-2">
          <Link href="/bookings"><CalendarCheck className="size-4" />View bookings</Link>
        </Button>
      </div>

      <section aria-label="Booking totals" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {metrics.map(({ label, value, caption, icon: Icon, iconStyle, accent }) => (
          <article key={label} className={`relative min-h-[132px] overflow-hidden rounded-xl border bg-card p-4 shadow-sm ${accent}`}>
            <div className="flex items-center gap-3">
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${iconStyle}`}><Icon className="size-4" /></span>
              <span className="truncate text-sm text-muted-foreground">{label}</span>
            </div>
            <p className="num mt-4 text-3xl font-semibold leading-none">{value}</p>
            <p className="mt-1.5 text-xs text-muted-foreground">{caption}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <article className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b px-5 py-4">
            <div><h2 className="font-semibold">Pending requests</h2><p className="mt-0.5 text-xs text-muted-foreground">Newest requests waiting for review</p></div>
            <Button asChild variant="link" className="gap-1 px-1"><Link href="/bookings?status=pending">View all<ChevronRight className="size-4" /></Link></Button>
          </header>
          <div className="px-5">
            {pending.length ? pending.map((booking) => (
              <div key={booking.id} className="flex min-h-[72px] flex-wrap items-center gap-x-4 gap-y-2 border-b py-3 last:border-b-0 xl:flex-nowrap">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">{initials(booking.user.name)}</span>
                <div className="min-w-[130px] flex-1">
                  <p className="truncate text-sm font-semibold">{booking.user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{booking.service.title}</p>
                </div>
                <div className="min-w-[130px] flex-1 xl:flex-none">
                  <p className="whitespace-nowrap text-sm font-semibold">{formatDate(booking.preferred_date)}</p>
                  <p className="truncate text-xs text-muted-foreground">{formatTime(booking.preferred_time)} · submitted {submittedAgo(booking.created_at)}</p>
                </div>
                <QuickBookingActions booking={booking} />
              </div>
            )) : (
              <div className="flex min-h-[210px] flex-col items-center justify-center text-center">
                <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-status-approved-background text-status-approved"><Check className="size-5" /></span>
                <p className="font-medium">You’re all caught up</p>
                <p className="mt-1 text-sm text-muted-foreground">There are no pending requests to review.</p>
              </div>
            )}
          </div>
        </article>

        <div className="grid gap-4">
          <article className="overflow-hidden rounded-xl border bg-card shadow-sm">
            <header className="border-b px-5 py-4"><h2 className="font-semibold">Status overview</h2><p className="mt-0.5 text-xs text-muted-foreground">{stats.total} bookings in total</p></header>
            <div className="flex flex-wrap items-center justify-center gap-5 p-5 sm:justify-between">
              <div className="relative size-[132px] shrink-0 rounded-full" style={{ background: statusDonut(stats) }} aria-label="Booking status breakdown chart">
                <div className="absolute inset-[15px] flex flex-col items-center justify-center rounded-full bg-card">
                  <span className="text-2xl font-bold">{stats.total}</span><span className="text-xs text-muted-foreground">Total</span>
                </div>
              </div>
              <ul className="min-w-[130px] flex-1 space-y-2.5">
                {(["pending", "approved", "rejected", "completed"] as const).map((status) => (
                  <li key={status} className="flex items-center gap-2 text-xs">
                    <span className="size-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
                    <span className="flex-1 capitalize text-muted-foreground">{status}</span><span className="font-semibold">{stats[status]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <Link href="/services" className="flex min-h-[92px] items-center gap-3 rounded-xl border bg-card px-4 py-4 shadow-sm transition-colors hover:bg-muted/40">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-status-pending-background text-status-pending"><BadgeCheck className="size-5" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Services</span><span className="mt-0.5 block text-xs text-muted-foreground"><strong className="text-foreground">{activeServices} active</strong>, {hiddenServices} hidden</span></span>
            <span className="flex shrink-0 items-center gap-1 text-sm font-medium">Manage<ChevronRight className="size-4" /></span>
          </Link>
        </div>
      </section>

      <article className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <header className="flex items-center justify-between gap-3 border-b px-5 py-4">
          <div><h2 className="font-semibold">Recent bookings</h2><p className="mt-0.5 text-xs text-muted-foreground">Latest requests and status updates</p></div>
          <Button asChild variant="link" className="gap-1 px-1"><Link href="/bookings">View all<ChevronRight className="size-4" /></Link></Button>
        </header>
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent">
              {["Customer", "Service", "Preferred date", "Status", "Payment"].map((heading) => <TableHead key={heading} className="h-10 px-4 text-xs font-semibold text-muted-foreground">{heading}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {recent.length ? recent.map((booking) => (
              <TableRow key={booking.id} className="h-[62px]">
                <TableCell className="px-4 py-2"><Link href={`/bookings?detail=${booking.id}`} className="flex items-center gap-2.5 hover:text-primary"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">{initials(booking.user.name)}</span><span className="max-w-36 truncate font-medium">{booking.user.name}</span></Link></TableCell>
                <TableCell className="max-w-40 truncate px-4 py-2">{booking.service.title}</TableCell>
                <TableCell className="whitespace-nowrap px-4 py-2"><span className="font-medium">{formatDate(booking.preferred_date)}</span><span className="ml-2 text-xs text-muted-foreground">{formatTime(booking.preferred_time)}</span></TableCell>
                <TableCell className="px-4 py-2"><StatusBadge status={booking.status} /></TableCell>
                <TableCell className="px-4 py-2"><StatusBadge status={booking.payment_status} /></TableCell>
              </TableRow>
            )) : <TableRow><TableCell colSpan={5} className="h-24 text-center text-sm text-muted-foreground">No bookings yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </article>
    </div>
  );
}
