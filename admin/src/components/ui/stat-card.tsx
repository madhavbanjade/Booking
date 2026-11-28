import type { IconType } from "react-icons";
import { Card, CardContent } from "./card";
import { cn } from "@/src/lib/utils";


interface StatCardProps {
  label: string;
  value: number;
  description: string;
  icon: IconType;
  highlighted?: boolean;
  iconClassName?: string;
}

export function StatCard({
  label,
  value,
  description,
  icon: Icon,
  highlighted = false,
  iconClassName,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden shadow-sm",
        highlighted && "border-t-secondary border-t-3",
      )}
    >
      <CardContent className="flex gap-4 p-5">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center",
            "rounded-full bg-primary-soft text-primary",
            iconClassName,
          )}
        >
          <Icon className="size-5" />
        </div>

        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            {label}
          </p>

          <p className="font-heading text-3xl font-bold">
            {value}
          </p>

          <p className="text-xs text-muted-foreground">
            {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
