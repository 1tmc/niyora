"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { NiyoraLogo } from "@/components/brand/niyora-logo";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/cn";

type DashboardShellProps = {
  children: ReactNode;
};

type NavigationItem = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

type RouteMeta = {
  title: string;
  description: string;
};

const workspaceItems: NavigationItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Upload Document", href: "/dashboard/upload", icon: Upload },
  { label: "My Documents", href: "/dashboard/documents", icon: FileText },
  { label: "Ask AI", href: "/dashboard/ask", icon: MessageSquareText },
  { label: "AI Summaries", href: "/dashboard/summaries", icon: Sparkles },
];

const preferenceItems: NavigationItem[] = [
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Help & Support", href: "/dashboard/support", icon: HelpCircle },
];

const routeMeta: Record<string, RouteMeta> = {
  "/dashboard": {
    title: "Overview",
    description: "Your intelligent document workspace.",
  },
  "/dashboard/upload": {
    title: "Upload Document",
    description: "Upload and prepare documents for AI analysis.",
  },
  "/dashboard/documents": {
    title: "My Documents",
    description: "Browse and manage your uploaded documents.",
  },
  "/dashboard/ask": {
    title: "Ask AI",
    description: "Ask questions about your document content.",
  },
  "/dashboard/summaries": {
    title: "AI Summaries",
    description: "Generate concise summaries and key takeaways.",
  },
  "/dashboard/settings": {
    title: "Settings",
    description: "Manage your workspace preferences.",
  },
  "/dashboard/support": {
    title: "Help & Support",
    description: "Find guides and contact support.",
  },
};

function isRouteActive(pathname: string, href: string) {
  if (href === "/dashboard") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function resolveRouteMeta(pathname: string): RouteMeta {
  const sortedKeys = Object.keys(routeMeta).sort((a, b) => b.length - a.length);
  const matched = sortedKeys.find((key) => isRouteActive(pathname, key));
  if (!matched) {
    return routeMeta["/dashboard"];
  }

  return routeMeta[matched];
}

function SidebarSection({
  title,
  items,
  pathname,
  collapsed,
  onNavigate,
}: {
  title: string;
  items: NavigationItem[];
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <section>
      <h2 className={cn("mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]", collapsed ? "sr-only" : "")}>{title}</h2>
      <ul className="space-y-1">
        {items.map((item) => {
          const active = isRouteActive(pathname, item.href);
          const Icon = item.icon;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "group flex h-10 items-center rounded-xl border px-3 text-sm font-medium transition-colors",
                  collapsed ? "justify-center px-2" : "gap-2.5",
                  active
                    ? "border-[var(--color-border-strong)] bg-[var(--color-subtle-violet)] text-[var(--color-primary)]"
                    : "border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]",
                )}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                aria-label={collapsed ? item.label : undefined}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className={collapsed ? "sr-only" : "truncate"}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SidebarContent({
  pathname,
  collapsed,
  showBrand = true,
  onNavigate,
}: {
  pathname: string;
  collapsed: boolean;
  showBrand?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      {showBrand ? (
        <div className={cn("flex items-center border-b border-[var(--color-border)] px-4 py-4", collapsed ? "justify-center" : "justify-start")}>
          <Link href="/" aria-label="Niyora AI home" onClick={onNavigate}>
            <NiyoraLogo size="sm" symbolOnly={collapsed} />
          </Link>
        </div>
      ) : null}

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Sidebar">
        <div className="space-y-6">
          <SidebarSection
            title="Workspace"
            items={workspaceItems}
            pathname={pathname}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
          <SidebarSection
            title="Preferences"
            items={preferenceItems}
            pathname={pathname}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        </div>
      </nav>
    </div>
  );
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [userName, setUserName] = useState("Niyora AI User");
  const [userGreetingName, setUserGreetingName] = useState("there");
  const [userInitials, setUserInitials] = useState("NU");
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const currentMeta = useMemo(() => resolveRouteMeta(pathname), [pathname]);

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/profile", { cache: "no-store" });
        const payload = (await response.json()) as {
          profile?: { full_name?: string | null; email?: string | null };
        };

        if (!response.ok || !payload.profile) {
          return;
        }

        const nextName =
          payload.profile.full_name?.trim() ||
          payload.profile.email?.trim() ||
          "Niyora AI User";

        const firstNameFromFullName = payload.profile.full_name
          ?.trim()
          .split(/\s+/)
          .filter(Boolean)[0];
        const emailPrefix = payload.profile.email?.split("@")[0]?.trim();
        const nextGreetingName = firstNameFromFullName || emailPrefix || "there";

        const initials = nextName
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase() ?? "")
          .join("") || "NU";

        setUserName(nextName);
        setUserGreetingName(nextGreetingName);
        setUserInitials(initials);
      } catch {
        // Keep default user label if profile fetch fails.
      }
    }

    void loadProfile();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setUserMenuOpen(false);
      }
    }

    function onPointerDown(event: MouseEvent) {
      if (!userMenuRef.current) {
        return;
      }

      if (!userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-page)] text-[var(--color-text)]">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-[var(--color-border)] bg-[var(--color-glass)] backdrop-blur-xl md:flex md:flex-col",
          sidebarCollapsed ? "w-[5.5rem]" : "w-[16.5rem]",
        )}
      >
        <SidebarContent pathname={pathname} collapsed={sidebarCollapsed} />
        <div className="border-t border-[var(--color-border)] p-3">
          <button
            type="button"
            className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>
      </aside>

      {mobileOpen ? (
        <div className="md:hidden">
          <button
            type="button"
            className="fixed inset-0 z-40 bg-[var(--color-overlay)]"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 border-r border-[var(--color-border)] bg-[var(--color-glass-strong)] backdrop-blur-xl shadow-[var(--shadow-md)]">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
              <NiyoraLogo size="sm" />
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)]"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <SidebarContent
              pathname={pathname}
              collapsed={false}
              showBrand={false}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      ) : null}

      <div className={cn("min-h-screen", sidebarCollapsed ? "md:pl-[5.5rem]" : "md:pl-[16.5rem]")}>
        <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-glass)] backdrop-blur-xl">
          <div className="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] text-[var(--color-text-secondary)] md:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[var(--color-text-secondary)]">
                  Welcome back, {userGreetingName}.
                </p>
                <h1 className="truncate text-lg font-semibold text-[var(--color-text)]">{currentMeta.title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <label className="field-with-icon-left hidden sm:block">
                <span className="sr-only">Search dashboard</span>
                <Search className="field-icon-left h-4 w-4" />
                <input
                  className="input-base input-with-left-icon h-10 w-56"
                  placeholder="Search"
                  type="search"
                />
              </label>

              <ThemeToggle className="h-10 w-10" />

              <button
                type="button"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)]"
                aria-label="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--color-primary)]" />
              </button>

              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-2.5 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-subtle-violet)]"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  aria-label="Open user menu"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-subtle-violet)] text-xs font-semibold text-[var(--color-primary)]">
                    {userInitials}
                  </span>
                  <span className="hidden sm:inline">{userName}</span>
                  <ChevronDown className="h-4 w-4 text-[var(--color-muted)]" />
                </button>

                {userMenuOpen ? (
                  <div
                    role="menu"
                    className="glass-menu absolute right-0 mt-2 w-44 rounded-xl p-1.5"
                  >
                    <Link
                      href="/dashboard/settings"
                      className="block rounded-lg px-3 py-2 text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <Link
                      href="/dashboard/settings"
                      className="block rounded-lg px-3 py-2 text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Settings
                    </Link>
                    <LogoutButton
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
