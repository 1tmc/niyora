import { cn } from "@/lib/cn";
import { NiyoraIcon } from "@/components/brand/niyora-icon";

type NiyoraLoaderProps = {
  size?: number;
  label?: string;
  className?: string;
};

export function NiyoraLoader({
  size = 40,
  label = "Loading",
  className,
}: NiyoraLoaderProps) {
  return (
    <div className={cn("inline-flex flex-col items-center gap-3", className)} role="status" aria-live="polite">
      <div className="loader-orbit">
        <NiyoraIcon size={size} />
      </div>
      <div className="loader-scan w-20" aria-hidden="true" />
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">
        {label}
      </p>
    </div>
  );
}

export function NiyoraInlineLoader({
  label = "Processing",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return <NiyoraLoader size={28} label={label} className={className} />;
}

export function NiyoraPageLoader({
  label = "Preparing workspace",
}: {
  label?: string;
}) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <NiyoraLoader size={52} label={label} />
    </div>
  );
}
