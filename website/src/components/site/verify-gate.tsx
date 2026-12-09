"use client";

import { MailCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { AUTH_EVENT } from "@/src/components/site/auth-modal";
import { Button } from "@/src/components/ui/button";
import { fetchAPI } from "@/src/utils/apiService";

type Me = { email: string; is_email_verified: boolean };
type Notice = { type: "error" | "success"; text: string } | null;

/**
 * Blocking "Verify your email" pop-up. Shows on every page (and after reloads) while the signed-in
 * account is unverified, and has no close button: it only goes away once the email is verified.
 */
export function VerifyGate() {
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState<"check" | "resend" | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    const load = () => fetchAPI<Me>("auth/me").then((res) => {
      setEmail(res.success && !res.data.is_email_verified ? res.data.email : null);
    });
    // Re-check when the user comes back from the email tab, so the pop-up closes by itself.
    const onVisible = () => { if (document.visibilityState === "visible") void load(); };
    void load();
    window.addEventListener(AUTH_EVENT, load);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener(AUTH_EVENT, load);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEffect(() => {
    if (!email) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [email]);

  if (!email) return null;

  async function checkVerified() {
    setBusy("check");
    setNotice(null);
    const res = await fetchAPI<Me>("auth/me");
    setBusy(null);
    if (res.success && res.data.is_email_verified) {
      setEmail(null);
      window.dispatchEvent(new Event(AUTH_EVENT)); // let /bookings show the booking form
    } else {
      setNotice({ type: "error", text: "Your email is not verified yet. Open the link we sent you, then try again." });
    }
  }

  async function resend() {
    setBusy("resend");
    setNotice(null);
    const res = await fetchAPI("auth/resend-verification", { method: "POST" });
    setBusy(null);
    setNotice(res.success ? { type: "success", text: `We sent a new link to ${email}.` } : { type: "error", text: res.error });
  }

  return (
    <div className="auth-overlay">
      <div className="site-card site-verify-card verify-dialog" role="alertdialog" aria-modal="true" aria-labelledby="verify-title" aria-describedby="verify-text">
        <span className="verify-icon" aria-hidden><MailCheck size={28} /></span>
        <h2 id="verify-title">Verify your email to book</h2>
        <p id="verify-text" className="site-description">
          We sent a verification link to <strong className="verify-email">{email}</strong> Open it, then come back here.
        </p>
        <div className="site-account-actions">
          <Button type="button" size="lg" onClick={checkVerified} disabled={busy !== null} autoFocus>
            {busy === "check" ? "Checking…" : "I have verified"}
          </Button>
          <Button type="button" variant="secondary" size="lg" onClick={resend} disabled={busy !== null}>
            {busy === "resend" ? "Sending…" : "Resend link"}
          </Button>
        </div>
        {notice && (
          <p className={notice.type === "error" ? "site-form-error" : "site-form-success"} role={notice.type === "error" ? "alert" : "status"}>
            {notice.text}
          </p>
        )}
      </div>
    </div>
  );
}
