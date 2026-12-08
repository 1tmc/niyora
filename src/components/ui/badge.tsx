import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "neutral" | "success" | "error";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const badgeVariants: Record<BadgeVariant, string> = {
  neutral:
    "bg-[rgb(var(--color-primary-rgb)_/_0.12)] text-[var(--color-primary)] border-[var(--color-border)]",
  success:
    "bg-[rgb(22_163_106_/_0.14)] text-[var(--color-success)] border-[rgb(22_163_106_/_0.3)]",
  error:
    "bg-[rgb(220_69_69_/_0.16)] text-[var(--color-error)] border-[rgb(220_69_69_/_0.3)]",
};

export function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  );
}
