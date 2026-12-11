import { cn } from "@/lib/cn";
import { NiyoraIcon } from "@/components/brand/niyora-icon";

type NiyoraLogoProps = {
  size?: "sm" | "md" | "lg";
  symbolOnly?: boolean;
  className?: string;
};

const logoSizes = {
  sm: {
    icon: 22,
    text: "text-lg",
    tracking: "tracking-[-0.01em]",
  },
  md: {
    icon: 28,
    text: "text-xl",
    tracking: "tracking-[-0.015em]",
  },
  lg: {
    icon: 36,
    text: "text-2xl",
    tracking: "tracking-[-0.02em]",
  },
} as const;

export function NiyoraLogo({
  size = "md",
  symbolOnly = false,
  className,
}: NiyoraLogoProps) {
  const selectedSize = logoSizes[size];

  if (symbolOnly) {
    return <NiyoraIcon size={selectedSize.icon} className={className} />;
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 text-[var(--color-text)] font-display",
        selectedSize.text,
        selectedSize.tracking,
        className,
      )}
    >
      <NiyoraIcon size={selectedSize.icon} />
      <span className="font-semibold leading-none">Niyora AI</span>
    </div>
  );
}
