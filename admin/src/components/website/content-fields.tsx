"use client";

import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { websiteImagePreview } from "@/src/lib/website";

export type UploadImage = (file: File, apply: (url: string) => void) => Promise<void>;

export type FieldSpec<T> = {
  key: Extract<keyof T, string>;
  label: string;
  kind?: "textarea" | "image" | "url" | "number";
  /** One short line under the field saying where it shows or what to type. */
  hint?: string;
  min?: number;
  max?: number;
  step?: string;
};

export function Fields<T extends object>({ value, fields, onChange, upload }: {
  value: T;
  fields: readonly FieldSpec<T>[];
  onChange: (next: T) => void;
  upload?: UploadImage;
}) {
  return (
    <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
      {fields.map((field) => {
        const raw = value[field.key];
        const current = typeof raw === "string" || typeof raw === "number" ? raw : "";
        const set = (text: string) => {
          const updated = field.kind === "number" ? Number(text) : field.kind === "url" ? text || null : text;
          onChange({ ...value, [field.key]: updated });
        };
        const preview = field.kind === "image" ? websiteImagePreview(String(current)) : undefined;

        return (
          <div className={"grid content-start gap-2 " + (field.kind === "textarea" || field.kind === "image" ? "sm:col-span-2" : "")} key={field.key}>
            <label className="grid gap-1.5 text-sm font-medium">
              {field.label}
              {field.kind === "textarea" ? (
                <Textarea rows={3} value={current} onChange={(event) => set(event.target.value)} />
              ) : (
                <Input
                  type={field.kind === "number" || field.kind === "url" ? field.kind : "text"}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={current}
                  onChange={(event) => set(event.target.value)}
                />
              )}
              {(field.hint || field.kind === "image") && (
                <span className="text-xs font-normal text-muted-foreground">{field.hint ?? "Upload a photo, or paste a link to one."}</span>
              )}
            </label>
            {field.kind === "image" && upload && (
              <div className="flex flex-wrap items-center gap-3">
                {preview && (
                  <div className="relative h-24 w-40 overflow-hidden rounded-md border bg-muted">
                    <Image src={preview} alt="" fill unoptimized sizes="160px" className="object-cover" />
                  </div>
                )}
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-semibold transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring hover:bg-muted">
                  <Upload size={16} aria-hidden /> {preview ? "Replace photo" : "Upload photo"} <span className="sr-only">for {field.label}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void upload(file, set);
                  }} />
                </label>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** A foldable block of the editor: the title says what it edits, the description where it appears on the website. */
export function ContentPanel({ title, description, open, children }: {
  title: string;
  description?: string;
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="group rounded-xl border bg-card" open={open || undefined}>
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-4 hover:bg-muted/50 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block font-heading text-base font-semibold">{title}</span>
          {description && <span className="mt-0.5 block text-sm text-muted-foreground">{description}</span>}
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="space-y-4 border-t p-4 sm:p-5">{children}</div>
    </details>
  );
}

export function LinesField({ label, values, onChange, hint = "Put each item on its own line." }: {
  hint?: string;
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <Textarea rows={4} value={values.join("\n")} onChange={(event) => onChange(event.target.value.split(/\r?\n/))} />
      <span className="text-xs font-normal text-muted-foreground">{hint}</span>
    </label>
  );
}

export function ItemsEditor<T extends { id: string }>({ title, description, items, label, addLabel, create, onChange, children }: {
  title: string;
  description?: string;
  items: T[];
  label: (item: T) => string;
  addLabel: string;
  create: (id: string) => T;
  onChange: (items: T[]) => void;
  children: (item: T, change: (item: T) => void) => React.ReactNode;
}) {
  function move(index: number, direction: number) {
    const next = items.slice();
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <ContentPanel title={`${title} (${items.length})`} description={description}>
      {items.length === 0 && <p className="text-sm text-muted-foreground">Nothing here yet. Add the first one below.</p>}
      {items.map((item, index) => (
        <details className="group/item rounded-lg border bg-background" key={item.id}>
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 flex-1 truncate">{label(item) || "New item (click to fill in)"}</span>
            <span className="text-xs font-normal text-muted-foreground group-open/item:hidden">Edit</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open/item:rotate-180" aria-hidden />
          </summary>
          <div className="space-y-4 border-t p-3">
            {children(item, (next) => onChange(items.map((entry) => entry.id === next.id ? next : entry)))}
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={14} /> Move up</Button>
              <Button type="button" size="sm" variant="outline" disabled={index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown size={14} /> Move down</Button>
              <Button type="button" size="sm" variant="dangerOutline" className="sm:ml-auto" onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}>
                <Trash2 size={14} /> Remove
              </Button>
            </div>
          </div>
        </details>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...items, create(crypto.randomUUID())])}>
        <Plus size={15} /> {addLabel}
      </Button>
    </ContentPanel>
  );
}
