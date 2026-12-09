import { cn } from "@/src/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";


const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "whitespace-nowrap rounded-md",
    "font-sans text-sm font-semibold",
    "transition-[background-color,border-color,color,transform]",
    "active:translate-y-px",
    // Disabled: fill, ink and cursor change, not only opacity.
    "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground disabled:active:translate-y-0",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "[&_svg]:pointer-events-none",
    "[&_svg]:size-4",
    "[&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover",

        accent:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover",

        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",

        dangerOutline:
          "border border-destructive/30 bg-background text-destructive hover:bg-destructive-soft",

        outline:
          "border border-border bg-background text-foreground hover:bg-muted",

        secondary:
          "bg-muted text-foreground hover:bg-muted/80",

        ghost:
          "text-primary hover:bg-primary-soft hover:text-primary",

        link:
          "h-auto text-primary underline-offset-4 hover:underline",
      },

      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-6",
        icon: "size-10",
        "icon-sm": "size-8",
        mobile: "min-h-11 px-4",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };