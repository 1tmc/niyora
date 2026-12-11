"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/cn";

type ToastVariant = "success" | "error";

type ToastInput = {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
};

type ToastRecord = {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  showToast: (input: ToastInput) => void;
  success: (title: string, description?: string, durationMs?: number) => void;
  error: (title: string, description?: string, durationMs?: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function toastCardStyles(variant: ToastVariant) {
  if (variant === "success") {
    return "border-[color-mix(in_srgb,var(--color-primary)_52%,var(--color-border)_48%)] bg-[linear-gradient(140deg,rgb(var(--color-primary-rgb)/0.18),transparent_58%),var(--color-surface-strong)]";
  }

  return "border-[color-mix(in_srgb,var(--color-error)_52%,var(--color-border)_48%)] bg-[linear-gradient(140deg,color-mix(in_srgb,var(--color-error)_14%,transparent),transparent_56%),var(--color-surface-strong)]";
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const nextIdRef = useRef(1);

  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (input: ToastInput) => {
      const id = nextIdRef.current;
      nextIdRef.current += 1;

      const variant = input.variant ?? "success";
      const durationMs = input.durationMs ?? (variant === "error" ? 5500 : 3600);

      setToasts((current) => [
        ...current,
        {
          id,
          title: input.title,
          description: input.description,
          variant,
        },
      ]);

      window.setTimeout(() => {
        removeToast(id);
      }, durationMs);
    },
    [removeToast],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (title, description, durationMs) =>
        showToast({ title, description, durationMs, variant: "success" }),
      error: (title, description, durationMs) =>
        showToast({ title, description, durationMs, variant: "error" }),
    }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="pointer-events-none fixed right-4 top-4 z-[120] flex w-[min(92vw,24rem)] flex-col gap-3 sm:right-6 sm:top-6">
        {toasts.map((toast) => {
          const Icon = toast.variant === "success" ? CheckCircle2 : AlertCircle;

          return (
            <section
              key={toast.id}
              role="status"
              aria-live="polite"
              className={cn(
                "pointer-events-auto rounded-2xl border px-4 py-3 shadow-[var(--shadow-md)] backdrop-blur-md transition",
                toastCardStyles(toast.variant),
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                    toast.variant === "success"
                      ? "bg-[rgb(var(--color-primary-rgb)/0.18)] text-[var(--color-primary)]"
                      : "bg-[color-mix(in_srgb,var(--color-error)_18%,transparent)] text-[var(--color-error)]",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold tracking-[-0.01em] text-[var(--color-text)]">
                    {toast.title}
                  </p>
                  {toast.description ? (
                    <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">{toast.description}</p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--color-muted)] transition hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                  aria-label="Dismiss notification"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider.");
  }

  return context;
}