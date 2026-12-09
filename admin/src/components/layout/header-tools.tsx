"use client";

import { Bell, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { fetchAPI } from "@/src/utils/apiService";
import type { Appointment } from "@/src/utils/types";
import { useAdminSettings } from "@/src/hooks/admin-settings";

/* ---------- Live clock: one shared 1-second ticker, nothing rendered on the server (no hydration mismatch). ---------- */
let now = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();
function tick() { now = Date.now(); listeners.forEach((listener) => listener()); }
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) { tick(); timer = setInterval(tick, 1000); }
  return () => { listeners.delete(listener); if (!listeners.size) clearInterval(timer); };
}

export function LiveClock() {
  const time = useSyncExternalStore(subscribe, () => now, () => 0);
  const { time_zone: timeZone } = useAdminSettings();
  if (!time) return <div className="hidden h-10 w-28 sm:block" aria-hidden />;
  const date = new Date(time);
  return (
    <div className="hidden text-right leading-tight sm:block">
      <time dateTime={date.toISOString()} className="num block text-sm font-semibold tabular-nums">
        {date.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", second: "2-digit", timeZone })}
      </time>
      <span className="block text-xs text-muted-foreground">
        {date.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "short", timeZone })}
      </span>
    </div>
  );
}

/* ---------- Bell and mailbox: newest five, total as a badge; refresh every minute, on navigation events and after changes. ---------- */
type Page<T> = { items: T[]; total: number };
type Inquiry = { id: number; name: string; message: string; created_at: string };

function useFeed<T>(endPoint: string, events: string[]) {
  const [page, setPage] = useState<Page<T> | null>(null);
  const load = useCallback(() => {
    void fetchAPI<Page<T>>({ endPoint }).then((res) => { if (res.success && res.data) setPage(res.data); });
  }, [endPoint]);
  useEffect(() => {
    const id = setTimeout(load, 0);
    const poll = setInterval(load, 60_000);
    events.forEach((name) => window.addEventListener(name, load));
    return () => { clearTimeout(id); clearInterval(poll); events.forEach((name) => window.removeEventListener(name, load)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- events is a fixed list per call site
  }, [load]);
  return page;
}

function ago(iso: string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

function FeedMenu({ icon: Icon, label, emptyText, total, allHref, allLabel, children }: {
  icon: typeof Bell; label: string; emptyText: string; total: number; allHref: string; allLabel: string; children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="relative text-foreground" aria-label={total ? `${label}: ${total} new` : label} />}>
        <Icon className="size-5" />
        {total > 0 && (
          <span className="absolute right-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-secondary px-1 text-[0.6875rem] font-bold leading-none text-secondary-foreground ring-2 ring-card">
            {total > 9 ? "9+" : total}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-baseline justify-between border-b px-4 py-3">
          <p className="font-heading font-semibold">{label}</p>
          <p className="text-xs text-muted-foreground">{total ? `${total} waiting` : "All clear"}</p>
        </div>
        <div className="max-h-80 overflow-y-auto p-1">
          {total === 0 ? <p className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyText}</p> : children}
        </div>
        <DropdownMenuSeparator className="my-0" />
        <DropdownMenuItem className="justify-center py-2.5 font-semibold text-primary" onClick={() => router.push(allHref)}>{allLabel}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function NotificationBell() {
  const router = useRouter();
  const feed = useFeed<Appointment>("admin/appointments?status=pending&page_size=5", ["booking-updated"]);
  return (
    <FeedMenu icon={Bell} label="New booking requests" emptyText="No bookings waiting for review." total={feed?.total ?? 0}
      allHref="/bookings?status=pending" allLabel="Review all pending bookings">
      {feed?.items.map((booking) => (
        <DropdownMenuItem key={booking.id} className="flex-col items-start gap-0.5 px-3 py-2.5" onClick={() => router.push(`/bookings?detail=${booking.id}`)}>
          <span className="flex w-full justify-between gap-2"><span className="truncate font-medium">{booking.user.name}</span><span className="shrink-0 text-xs text-muted-foreground">{ago(booking.created_at)}</span></span>
          <span className="w-full truncate text-xs text-muted-foreground">{booking.service.title}, for {new Date(booking.preferred_date + "T00:00").toLocaleDateString("en-AU", { day: "numeric", month: "short" })}</span>
        </DropdownMenuItem>
      ))}
    </FeedMenu>
  );
}

export function MailBox() {
  const router = useRouter();
  const feed = useFeed<Inquiry>("admin/website-inquiries?resolved=false&page_size=5", ["inquiry-updated"]);
  return (
    <FeedMenu icon={Mail} label="Website messages" emptyText="No unanswered messages." total={feed?.total ?? 0}
      allHref="/inquiries" allLabel="Open all messages">
      {feed?.items.map((inquiry) => (
        <DropdownMenuItem key={inquiry.id} className="flex-col items-start gap-0.5 px-3 py-2.5" onClick={() => router.push("/inquiries")}>
          <span className="flex w-full justify-between gap-2"><span className="truncate font-medium">{inquiry.name}</span><span className="shrink-0 text-xs text-muted-foreground">{ago(inquiry.created_at)}</span></span>
          <span className="line-clamp-2 w-full text-xs text-muted-foreground">{inquiry.message}</span>
        </DropdownMenuItem>
      ))}
    </FeedMenu>
  );
}
