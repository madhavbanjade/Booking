"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { fetchAPI } from "@/src/utils/apiService";
import { Button } from "@/src/components/ui/button";
import { Input, Textarea } from "@/src/components/ui/input";

export function ContactForm() {
  const inFlight = useRef(false);
  const [status, setStatus] = useState<{ type: "sending" | "sent" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const phone = String(fields.get("phone") ?? "").trim();
    setStatus({ type: "sending", text: "Sending…" });

    const result = await fetchAPI<{ message: string }>("website/contact", {
      method: "POST",
      data: {
        name: String(fields.get("name") ?? "").trim(),
        email: String(fields.get("email") ?? "").trim(),
        phone: phone || null,
        message: String(fields.get("message") ?? "").trim(),
      },
    });

    inFlight.current = false;
    if (result.success) {
      form.reset();
      setStatus({ type: "sent", text: result.data.message });
    } else {
      setStatus({ type: "error", text: result.error });
    }
  }

  return (
    <form className="site-card site-contact-form" onSubmit={submit}>
      <div className="site-contact-name">
        <label>Name<Input name="name" autoComplete="name" placeholder="Your full name" maxLength={100} required /></label>
        <label>Email<Input name="email" autoComplete="email" type="email" placeholder="you@example.com" maxLength={255} required /></label>
      </div>
      <label>Phone<Input name="phone" autoComplete="tel" type="tel" placeholder="+61 412 345 678" maxLength={30} /></label>
      <label>How can we help?<Textarea name="message" placeholder="Tell us a little about your project…" rows={5} maxLength={4000} required /></label>
      <Button type="submit" size="lg" disabled={status?.type === "sending"}>
        {status?.type === "sending" ? status.text : "Send message"}
      </Button>
      {status?.type === "error" && <p className="site-form-error" role="alert">{status.text}</p>}
      {status?.type === "sent" && <p className="site-form-success" role="status">{status.text}</p>}
    </form>
  );
}
