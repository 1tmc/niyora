const FALLBACK_DEV_ORIGIN = "http://localhost:3000";

function normalizeOrigin(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error("Site URL is empty.");
  }

  const url = new URL(trimmed);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Site URL must use http or https protocol.");
  }

  url.pathname = "/";
  url.search = "";
  url.hash = "";
  return url.origin;
}

function readConfiguredOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configured) {
    return null;
  }

  try {
    return normalizeOrigin(configured);
  } catch {
    throw new Error(
      "Invalid NEXT_PUBLIC_SITE_URL. Use an absolute URL like https://app.example.com or http://localhost:3000.",
    );
  }
}

export function getAppOrigin() {
  const configuredOrigin = readConfiguredOrigin();
  if (configuredOrigin) {
    return configuredOrigin;
  }

  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  if (process.env.NODE_ENV !== "production") {
    return FALLBACK_DEV_ORIGIN;
  }

  throw new Error(
    "Missing NEXT_PUBLIC_SITE_URL in production. Set it to your app origin, for example https://app.example.com.",
  );
}

export function buildAppUrl(pathname: string, searchParams?: Record<string, string>) {
  if (!pathname.startsWith("/") || pathname.startsWith("//")) {
    throw new Error(`Invalid path \"${pathname}\". Paths must start with a single /.`);
  }

  const url = new URL(pathname, getAppOrigin());
  if (searchParams) {
    Object.entries(searchParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  return url.toString();
}
