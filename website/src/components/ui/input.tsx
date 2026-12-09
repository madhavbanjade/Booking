// shadcn/ui-style form fields on the BuildCo tokens: Input, Textarea and a styled native Select.
import * as React from "react";
import { cn } from "@/src/lib/utils";

const field = [
  "w-full min-w-0 rounded-(--radius-md) border border-(--color-field) bg-(--color-paper-2) px-3",
  "font-(family-name:--font-body) text-(length:--text-md) text-(--color-ink) placeholder:text-(--color-muted)",
  "transition-[border-color,box-shadow] duration-(--dur-micro)",
  "hover:border-(--color-ink-2)",
  "focus-visible:border-(--color-focus) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-focus)",
  "aria-invalid:border-(--color-error)",
  "disabled:cursor-not-allowed disabled:bg-(--color-paper-3) disabled:text-(--color-muted)",
].join(" ");

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input" className={cn(field, "h-12", className)} {...props} />;
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(field, "min-h-32 py-3 leading-(--leading-body)", className)} {...props} />;
}

function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return <select data-slot="select" className={cn(field, "h-12 cursor-pointer", className)} {...props} />;
}

export { Input, NativeSelect, Textarea };
