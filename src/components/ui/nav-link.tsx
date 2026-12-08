import type { AnchorHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type NavLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  active?: boolean;
};

export function NavLink({ active = false, className, ...props }: NavLinkProps) {
  return (
    <a
      aria-current={active ? "page" : undefined}
      className={cn("nav-state", className)}
      {...props}
    />
  );
}
