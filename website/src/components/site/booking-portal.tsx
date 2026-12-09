"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { WebsiteService } from "@/src/lib/website";
import { AUTH_EVENT } from "@/src/components/site/auth-modal";
import { Button } from "@/src/components/ui/button";
import { Input, NativeSelect, Textarea } from "@/src/components/ui/input";
import { fetchAPI } from "@/src/utils/apiService";

type Me = { id: number; name: string; email: string; phone: string | null; is_email_verified: boolean };
type Booking = {
  id: number;
  service: { title: string };
  preferred_date: string;
  preferred_time: string;
  message: string | null;
  status: "pending" | "approved" | "rejected" | "completed";
  admin_note: string | null;
};
type Notice = { type: "error" | "success"; text: string } | null;

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

// Booking form and history for verified customers; signed-out visitors get the Log in dialog.
export function BookingPortal({ services }: { services: WebsiteService[] }) {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const router = useRouter();

  useEffect(() => {
    const load = () => fetchAPI<Me>("auth/me").then((res) => {
      setMe(res.success ? res.data : null);
      // Signed out: open the Log in dialog over this page.
      if (!res.success && !window.location.search.includes("auth=")) router.replace("/bookings?auth=login", { scroll: false });
    });
    void load();
    window.addEventListener(AUTH_EVENT, load);
    return () => window.removeEventListener(AUTH_EVENT, load);
  }, [router]);

  if (me === undefined) return <p className="site-loading" role="status">Loading your account…</p>;
  if (me === null) {
    return (
      <div className="site-card site-verify-card site-auth-card">
        <h2>Log in to book a service</h2>
        <p className="site-description">You need a BuildCo account to request appointments and track their status.</p>
        <div className="site-account-actions">
          <Button asChild size="lg"><Link href="/bookings?auth=login" scroll={false}>Log in</Link></Button>
          <Button asChild variant="secondary" size="lg"><Link href="/bookings?auth=signup" scroll={false}>Create an account</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="site-booking-portal">
      {/* Unverified accounts get the blocking VerifyGate pop-up from the layout instead. */}
      {me.is_email_verified && <BookingArea services={services} />}
    </div>
  );
}

function BookingArea({ services }: { services: WebsiteService[] }) {
  const params = useSearchParams();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const preselected = services.some((s) => String(s.id) === params.get("service")) ? params.get("service")! : "";
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

  const loadBookings = useCallback(async () => {
    const res = await fetchAPI<Booking[]>("appointments/mine");
    setBookings(res.success ? res.data : []);
  }, []);

  useEffect(() => {
    fetchAPI<Booking[]>("appointments/mine").then((res) => setBookings(res.success ? res.data : []));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    setNotice(null);
    const res = await fetchAPI("appointments", {
      method: "POST",
      data: {
        service_id: Number(form.get("service_id")),
        preferred_date: text(form, "preferred_date"),
        preferred_time: text(form, "preferred_time"),
        message: text(form, "message") || null,
      },
    });
    setBusy(false);
    if (!res.success) {
      setNotice({ type: "error", text: res.error });
      return;
    }
    formEl.reset();
    setNotice({ type: "success", text: "Booking request sent. We will email you when it is reviewed." });
    await loadBookings();
  }

  return (
    <div className="site-booking-grid">
      <form className="site-card site-contact-form" onSubmit={submit}>
        <h2>Book a service</h2>
        <label>Service
          <NativeSelect name="service_id" defaultValue={preselected} required>
            <option value="" disabled>Choose a service</option>
            {services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </NativeSelect>
        </label>
        <div className="site-contact-name">
          <label>Preferred date<Input className="num" name="preferred_date" type="date" min={today} required /></label>
          <label>Preferred time<Input className="num" name="preferred_time" type="time" required /></label>
        </div>
        <label>Project details (optional)<Textarea name="message" rows={5} maxLength={2000} placeholder="Tell us about the job, site access, measurements…" /></label>
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Sending…" : "Request booking"}</Button>
        <NoticeLine notice={notice} />
      </form>

      <section className="site-card site-booking-history" aria-labelledby="my-bookings">
        <h2 id="my-bookings">My bookings</h2>
        {bookings === null ? (
          <p role="status">Loading…</p>
        ) : bookings.length === 0 ? (
          <p className="site-description">No bookings yet.</p>
        ) : (
          <ul>
            {bookings.map((b) => (
              <li key={b.id}>
                <div>
                  <strong>{b.service.title}</strong>
                  <span>{formatDate(b.preferred_date)} at {b.preferred_time.slice(0, 5)}</span>
                  {b.admin_note && <span className="site-booking-note">{b.admin_note}</span>}
                </div>
                <StatusPill status={b.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatusPill({ status }: { status: Booking["status"] }): ReactNode {
  return <span className={"site-status is-" + status}>{status[0].toUpperCase() + status.slice(1)}</span>;
}

function NoticeLine({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return notice.type === "error"
    ? <p className="site-form-error" role="alert">{notice.text}</p>
    : <p className="site-form-success" role="status">{notice.text}</p>;
}

function formatDate(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
