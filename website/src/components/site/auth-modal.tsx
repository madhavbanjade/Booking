"use client";

import { Eye, EyeOff, Lock, Mail, Phone, User, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Script from "next/script";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { SiteIdentity } from "@/src/lib/website";
import { Button } from "@/src/components/ui/button";
import { fetchAPI } from "@/src/utils/apiService";

// Fired after login/logout so open pages (e.g. /bookings) reload the account.
export const AUTH_EVENT = "buildco:auth";
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Mode = "login" | "signup";

const copy = {
  login: {
    eyebrow: "Welcome back",
    title: "Log in to your account",
    description: "Manage your requests and book your next service.",
    submit: "Log in",
    busy: "Logging in…",
    switchText: "New to BuildCo?",
    switchLink: "Create an account",
  },
  signup: {
    eyebrow: "Join BuildCo",
    title: "Create your account",
    description: "Register to request appointments and track their status.",
    submit: "Create account",
    busy: "Creating account…",
    switchText: "Already have an account?",
    switchLink: "Log in",
  },
} as const;

/** Log in / Create account dialog. Opens on any page with ?auth=login or ?auth=signup. */
export function AuthModal({ identity }: { identity: Pick<SiteIdentity, "name" | "initials" | "logo_url"> }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const auth = params.get("auth");
  const mode: Mode | null = auth === "login" || auth === "signup" ? auth : null;
  const dialogRef = useRef<HTMLDivElement>(null);

  const go = (next: Mode | null) => {
    const query = new URLSearchParams(params);
    if (next) query.set("auth", next);
    else { query.delete("auth"); query.delete("next"); }
    const qs = query.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    if (!mode) return;
    dialogRef.current?.focus(); // move keyboard focus into the dialog
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") go(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- go() only depends on the URL, which re-runs this anyway
  }, [mode]);

  if (!mode) return null;

  return (
    <div className="auth-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) go(null); }}>
      <div className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title" tabIndex={-1} ref={dialogRef}>
        <div className="auth-head">
          <div className="auth-brand">
            <Image src={identity.logo_url || "/brand/favicon.svg"} alt="" width={44} height={44} unoptimized />
            <div><strong>{identity.name}</strong><small>Build with confidence.</small></div>
          </div>
          <button type="button" className="auth-close" aria-label="Close" onClick={() => go(null)}><X size={20} aria-hidden /></button>
        </div>
        {/* key resets the form state when switching between log in and sign up */}
        <AuthForm key={mode} mode={mode} onSwitch={() => go(mode === "login" ? "signup" : "login")} onDone={() => {
          window.dispatchEvent(new Event(AUTH_EVENT));
          const next = params.get("next");
          // Only same-site paths, so ?next= can't send people to another website.
          if (next?.startsWith("/") && !next.startsWith("//")) router.push(next);
          else go(null);
          router.refresh();
        }} />
      </div>
    </div>
  );
}

/** "Book a service" link: signed-out visitors get the Log in dialog here, then continue to `href` after logging in. */
export function BookingLink({ href, className, onClick, children }: {
  href: string;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  async function open(event: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.();
    // Let ctrl/cmd/shift/middle clicks open the link normally.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const me = await fetchAPI("auth/me");
    if (me.success) router.push(href);
    else router.replace(`${pathname}?auth=login&next=${encodeURIComponent(href)}`, { scroll: false });
  }

  return <a href={href} className={className} onClick={open}>{children}</a>;
}

function AuthForm({ mode, onSwitch, onDone }: { mode: Mode; onSwitch: () => void; onDone: () => void }) {
  const text = copy[mode];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (k: string) => String(form.get(k) ?? "").trim();
    setBusy(true);
    setError("");

    if (mode === "signup") {
      const reg = await fetchAPI("auth/register", {
        method: "POST",
        data: {
          name: field("name"),
          email: field("email"),
          phone: field("phone") || null,
          password: String(form.get("password") ?? ""),
          turnstile_token: field("cf-turnstile-response") || null, // filled in by the Turnstile widget
        },
      });
      if (!reg.success) {
        setBusy(false);
        setError(reg.error);
        return;
      }
    }

    // Registering does not sign in, so log in with the same details in both modes.
    const login = await fetchAPI("auth/login", {
      method: "POST",
      data: { email: field("email"), password: String(form.get("password") ?? "") },
    });
    setBusy(false);
    if (!login.success) {
      setError(login.status === 401 ? "Invalid email or password." : login.error);
      return;
    }
    onDone();
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <p className="auth-eyebrow">{text.eyebrow}</p>
      <h2 id="auth-title">{text.title}</h2>
      <p className="auth-description">{text.description}</p>

      {mode === "signup" && (
        <Field label="Full name" icon={User} name="name" autoComplete="name" placeholder="Olivia Bennett" minLength={2} maxLength={100} required />
      )}
      <Field label="Email address" icon={Mail} name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={255} required />
      {mode === "signup" && (
        <Field label="Phone number" icon={Phone} name="phone" type="tel" autoComplete="tel" placeholder="+61 412 345 678" maxLength={30} />
      )}
      <Field
        label="Password"
        icon={Lock}
        name="password"
        type={showPassword ? "text" : "password"}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        placeholder="At least 8 characters"
        minLength={mode === "signup" ? 8 : undefined}
        maxLength={128}
        required
        trailing={
          <button type="button" className="auth-eye" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)}>
            {showPassword ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
          </button>
        }
      />

      {mode === "signup" && <SecurityCheck />}

      {error && <p className="auth-error" role="alert">{error}</p>}
      <Button className="auth-submit" type="submit" size="lg" disabled={busy}>{busy ? text.busy : text.submit}</Button>
      <p className="auth-switch">{text.switchText} <button type="button" onClick={onSwitch}>{text.switchLink}</button></p>
    </form>
  );
}

function SecurityCheck() {
  if (TURNSTILE_SITE_KEY) {
    // Real Cloudflare Turnstile: it adds a hidden "cf-turnstile-response" input to the form.
    return (
      <div className="auth-security">
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
        <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} />
      </div>
    );
  }
  // shortcut: without NEXT_PUBLIC_TURNSTILE_SITE_KEY this box is design only (no bot protection); set the key (and the backend's TURNSTILE_SECRET_KEY) before launch.
  return (
    <label className="auth-security">
      <input type="checkbox" required />
      <span>I&apos;m not a robot</span>
      <small>Security check</small>
    </label>
  );
}

function Field({ label, icon: Icon, trailing, ...input }: {
  label: string;
  icon: LucideIcon;
  trailing?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="auth-field">
      <span className="auth-label">{label}</span>
      <span className="auth-input">
        <Icon size={15} aria-hidden />
        <input {...input} />
        {trailing}
      </span>
    </label>
  );
}
