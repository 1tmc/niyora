import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardProps = HTMLAttributes<HTMLDivElement>;

type CardHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function Card({ className, ...props }: CardProps) {
  return <div className={cn("surface-card p-5", className)} {...props} />;
}

export function CardHeader({ title, description, action }: CardHeaderProps) {
  return (
    <header className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h3 className="text-base font-semibold text-[var(--color-text)]">{title}</h3>
        {description ? (
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{description}</p>
        ) : null}
      </div>
      {action ? <div>{action}</div> : null}
    </header>
  );
}
