// shadcn/ui Button on the BuildCo tokens (shared/tokens.css). One button system for the whole website.
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/src/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-(--radius-md)",
    "font-(family-name:--font-body) text-(length:--text-sm) font-semibold leading-none no-underline",
    "transition-[background-color,border-color,color,box-shadow,transform] duration-(--dur-micro)",
    "active:translate-y-px",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus)",
    // Disabled: fill, ink and cursor all change, not just opacity.
    "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-(--color-paper-3) disabled:text-(--color-muted) disabled:shadow-none disabled:active:translate-y-0",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        // The one primary action: safety orange.
        default: "bg-(--color-accent) text-(--color-accent-ink) shadow-(--shadow-accent) hover:bg-(--color-accent-hover)",
        // Navy: secondary actions on light surfaces.
        primary: "bg-(--color-primary) text-(--color-on-primary) hover:bg-(--color-primary-hover)",
        // Bordered, inherits the surrounding text colour (works on light surfaces and navy bands).
        outline: "border border-current/35 bg-transparent text-current hover:bg-current/10",
        // Quiet surface button.
        secondary: "border border-(--color-rule) bg-(--color-paper-2) text-(--color-ink) hover:bg-(--color-paper-3)",
        ghost: "bg-transparent text-current hover:bg-current/10",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3",
        lg: "h-13 px-6 text-(length:--text-md)",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
