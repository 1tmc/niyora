import { cn } from "@/lib/cn";

type NiyoraIconProps = {
  size?: number;
  className?: string;
  title?: string;
};

export function NiyoraIcon({
  size = 28,
  className,
  title = "Niyora AI",
}: NiyoraIconProps) {
  return (
    <svg
      aria-label={title}
      className={cn("shrink-0", className)}
      role="img"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="4" y="4" width="56" height="56" rx="16" fill="#F4F0FF" />
      <path
        d="M18 45V19H25.5L38.5 36V19H46V45H38.5L25.5 28V45H18Z"
        fill="#6D4AFF"
      />
      <path
        d="M44 45L33.5 30.5L38.4 24L52 45H44Z"
        fill="#5B3BE8"
        fillOpacity="0.35"
      />
    </svg>
  );
}
