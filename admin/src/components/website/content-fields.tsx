"use client";

import { ArrowDown, ArrowUp, Plus, Upload } from "lucide-react";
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
    <div className="grid gap-4 sm:grid-cols-2">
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
            </label>
            {field.kind === "image" && upload && (
              <div className="flex flex-wrap items-center gap-3">
                {preview && (
                  <div className="relative h-14 w-24 overflow-hidden rounded border bg-muted">
                    <Image src={preview} alt="" fill unoptimized sizes="96px" className="object-cover" />
                  </div>
                )}
                <label className="inline-flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-xs font-medium focus-within:ring-2 hover:bg-muted">
                  <Upload size={14} aria-hidden /> Upload image <span className="sr-only">for {field.label}</span>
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

export function ContentPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border bg-card p-4 sm:p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function LinesField({ label, values, onChange }: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <Textarea rows={4} value={values.join("\n")} onChange={(event) => onChange(event.target.value.split(/\r?\n/))} />
      <span className="text-xs font-normal text-muted-foreground">Enter one item per line.</span>
    </label>
  );
}

export function ItemsEditor<T extends { id: string }>({ title, items, label, addLabel, create, onChange, children }: {
  title: string;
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
    <ContentPanel title={title}>
      {items.map((item, index) => (
        <details className="rounded-lg border" key={item.id}>
          <summary className="cursor-pointer px-3 py-3 text-sm font-medium">
            {label(item) || "New item"}
          </summary>
          <div className="space-y-4 border-t p-3">
            {children(item, (next) => onChange(items.map((entry) => entry.id === next.id ? next : entry)))}
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={14} /> Move up</Button>
              <Button type="button" size="sm" variant="outline" disabled={index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown size={14} /> Move down</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}>
                Remove from draft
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
