import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "neutral" | "success" | "error";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const badgeVariants: Record<BadgeVariant, string> = {
  neutral: "bg-[#F4F0FF] text-[#5B3BE8] border-[#EAE8F0]",
  success: "bg-[#ECF9F3] text-[#0D7A4E] border-[#BEE9D4]",
  error: "bg-[#FDEEEE] text-[#A52A2A] border-[#F6CACA]",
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
