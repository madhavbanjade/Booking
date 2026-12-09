"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { fetchAPI } from "@/src/utils/apiService";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

export function ForgotPasswordForm() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setBusy(true);
    const res = await fetchAPI<{ message: string }>("auth/forgot-password", { method: "POST", data: { email } });
    setBusy(false);
    setNotice(res.success
      ? { type: "success", text: "If an account exists for that email, a reset link is on its way." }
      : { type: "error", text: res.error });
  }

  return (
    <form className="site-card site-contact-form site-auth-card site-auth-form" onSubmit={submit}>
      <label>Email<Input name="email" type="email" autoComplete="email" maxLength={255} required /></label>
      <Button type="submit" size="lg" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button>
      {notice && <p className={notice.type === "error" ? "site-form-error" : "site-form-success"} role={notice.type === "error" ? "alert" : "status"}>{notice.text}</p>}
      <Link className="site-auth-link" href="/?auth=login">Back to sign in</Link>
    </form>
  );
}
