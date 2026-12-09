"use client";

import { useQueryClient } from "@tanstack/react-query";
import { KeyRound, LoaderCircle, Save, Upload, UserRound, Wrench } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { ADMIN_SETTINGS_KEY, DEFAULT_ADMIN_LOGO, useAdminSettings } from "@/src/hooks/admin-settings";
import { PROFILE_EVENT, useCurrentUser } from "@/src/hooks/current-user";
import type { WebsiteSnapshot } from "@/src/lib/website";
import { fetchAPI } from "@/src/utils/apiService";

function Section({ icon: Icon, title, description, children }: { icon: typeof KeyRound; title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 rounded-xl border bg-card p-5 sm:p-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-10">
      <div className="flex gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon className="size-5" /></span>
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

function SaveButton({ busy, children, disabled }: { busy: boolean; children: ReactNode; disabled?: boolean }) {
  return (
    <Button type="submit" disabled={busy || disabled}>
      {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
      {children}
    </Button>
  );
}

function ProfileForm() {
  const { user } = useCurrentUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  // Fill the form once the signed-in user arrives (and again after a save reloads them).
  if (user && loadedFor !== user.email + (user.name ?? "")) {
    setLoadedFor(user.email + (user.name ?? ""));
    setName(user.name ?? user.full_name ?? "");
    setEmail(user.email);
  }
  const emailChanged = Boolean(user && email.trim().toLowerCase() !== user.email);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const res = await fetchAPI({ endPoint: "auth/me", method: "PATCH", data: { name, email, current_password: emailChanged ? password : null } });
    setBusy(false);
    if (!res.success) return void toast.error(res.error || "Could not save your details.");
    setPassword("");
    window.dispatchEvent(new Event(PROFILE_EVENT));
    toast.success(emailChanged ? "Saved. Check your new inbox for a link to confirm the address." : "Your details are saved.");
  }

  return (
    <form onSubmit={save} className="grid gap-5 sm:grid-cols-2">
      <Field label="Your name" hint="Shown in the menu and on the dashboard greeting.">
        <Input required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </Field>
      <Field label="Email" hint={user?.is_email_verified === false ? "Not confirmed yet: check your inbox for the link." : "You sign in with this address."}>
        <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </Field>
      {emailChanged && (
        <div className="sm:col-span-2">
          <Field label="Current password" hint="Needed to change your email. We will send a confirmation link to the new address.">
            <Input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
        </div>
      )}
      <div className="sm:col-span-2"><SaveButton busy={busy} disabled={!user}>Save details</SaveButton></div>
    </form>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const mismatch = repeat.length > 0 && next !== repeat;

  async function save(event: FormEvent) {
    event.preventDefault();
    if (next !== repeat) return;
    setBusy(true);
    const res = await fetchAPI({ endPoint: "auth/change-password", method: "POST", data: { current_password: current, new_password: next } });
    setBusy(false);
    if (!res.success) return void toast.error(res.error || "Could not change your password.");
    setCurrent(""); setNext(""); setRepeat("");
    toast.success("Password changed. Use the new one next time you sign in.");
  }

  return (
    <form onSubmit={save} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]">
        <Field label="Current password">
          <Input required type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
        </Field>
      </div>
      <Field label="New password" hint="At least 8 characters.">
        <Input required minLength={8} maxLength={128} type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
      </Field>
      <Field label="Repeat new password" hint={mismatch ? "The two new passwords do not match." : undefined}>
        <Input required type="password" aria-invalid={mismatch || undefined} value={repeat} onChange={(e) => setRepeat(e.target.value)} autoComplete="new-password" />
      </Field>
      <div className="sm:col-span-2"><SaveButton busy={busy} disabled={mismatch}>Change password</SaveButton></div>
    </form>
  );
}

function PanelForm() {
  const saved = useAdminSettings();
  const queryClient = useQueryClient();
  const [logo, setLogo] = useState<string | null>(null);
  const [timeZone, setTimeZone] = useState("");
  const [busy, setBusy] = useState<"saving" | "uploading" | null>(null);
  const [syncedWith, setSyncedWith] = useState<string | null>(null);
  const zones = useMemo(() => Intl.supportedValuesOf("timeZone"), []);
  const [, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick((t) => t + 1), 30_000); return () => clearInterval(id); }, []);

  const savedKey = `${saved.logo_url}|${saved.time_zone}`;
  if (syncedWith !== savedKey) { setSyncedWith(savedKey); setLogo(saved.logo_url); setTimeZone(saved.time_zone); }
  const dirty = logo !== saved.logo_url || timeZone !== saved.time_zone;

  async function upload(file: File) {
    setBusy("uploading");
    const data = new FormData();
    data.set("file", file);
    const res = await fetchAPI<{ url: string }>({ endPoint: "admin/uploads", method: "POST", data });
    setBusy(null);
    if (res.success && res.data) setLogo(res.data.url);
    else toast.error(res.error || "Could not upload the logo.");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy("saving");
    // Read the latest website content first, so this never overwrites edits made on the Website page.
    const latest = await fetchAPI<WebsiteSnapshot>({ endPoint: "admin/website-content" });
    const res = latest.success && latest.data
      ? await fetchAPI({ endPoint: "admin/website-content", method: "PUT", data: { revision: latest.data.revision, content: { ...latest.data.content, admin: { logo_url: logo, time_zone: timeZone } } } })
      : latest;
    setBusy(null);
    if (!res.success) return void toast.error(res.error || "Could not save these settings.");
    await queryClient.invalidateQueries({ queryKey: ADMIN_SETTINGS_KEY });
    toast.success("Admin panel settings saved.");
  }

  const preview = logo || DEFAULT_ADMIN_LOGO;
  return (
    <form onSubmit={save} className="grid gap-6">
      <div className="grid gap-3">
        <p className="text-sm font-medium">Admin logo</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex size-20 items-center justify-center rounded-xl border bg-background p-2">
            <Image src={preview} alt="Current admin logo" width={64} height={64} unoptimized className="size-16 object-contain" />
          </span>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-semibold transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring hover:bg-muted">
              {busy === "uploading" ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {logo ? "Replace logo" : "Upload logo"}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={Boolean(busy)}
                onChange={(e) => { const file = e.currentTarget.files?.[0]; e.currentTarget.value = ""; if (file) void upload(file); }} />
            </label>
            {logo && <Button type="button" variant="outline" onClick={() => setLogo(null)}>Use the BuildCo logo</Button>}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Shown at the top of the menu. A square image works best. This does not change the website logo (Website, Business details).</p>
      </div>

      <Field label="Time zone" hint={timeZone ? `The header clock follows this. It is now ${new Date().toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", timeZone })} there.` : undefined}>
        <select value={timeZone} onChange={(e) => setTimeZone(e.target.value)}
          className="h-11 w-full max-w-md rounded-md border border-input bg-card px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15">
          {zones.map((zone) => <option key={zone} value={zone}>{zone.replaceAll("_", " ")}</option>)}
        </select>
      </Field>

      <div className="flex flex-wrap items-center gap-3">
        <SaveButton busy={busy === "saving"} disabled={!dirty || busy === "uploading"}>Save admin settings</SaveButton>
        {dirty && <span className="text-sm text-muted-foreground">You have unsaved changes.</span>}
      </div>
    </form>
  );
}

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="mt-1 text-muted-foreground">Your account and how the admin panel looks.</p>
      </div>
      <Section icon={UserRound} title="Your details" description="Your name and the email you sign in with."><ProfileForm /></Section>
      <Section icon={KeyRound} title="Password" description="Choose a new password. You need your current one."><PasswordForm /></Section>
      <Section icon={Wrench} title="Admin panel" description="The logo in the menu and the time zone for the clock."><PanelForm /></Section>
    </div>
  );
}
