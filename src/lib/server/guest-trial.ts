import crypto from "node:crypto";

const TRIAL_COOKIE_NAME = "niyora_guest_trial";
const TRIAL_TTL_MS = 1000 * 60 * 60 * 24 * 365;
const trialFingerprintStore = new Map<string, number>();

type TrialTokenPayload = {
  usedAt: number;
  fingerprintHash: string;
};

function getTrialSecret() {
  const fromEnv = process.env.TRIAL_COOKIE_SECRET;
  if (fromEnv && fromEnv.length >= 16) {
    return fromEnv;
  }

  return "niyora-development-trial-secret";
}

function hash(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function sign(payloadBase64: string) {
  return crypto
    .createHmac("sha256", getTrialSecret())
    .update(payloadBase64)
    .digest("base64url");
}

function encodePayload(payload: TrialTokenPayload) {
  const payloadBase64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${payloadBase64}.${sign(payloadBase64)}`;
}

function decodePayload(token: string): TrialTokenPayload | null {
  const [payloadBase64, signature] = token.split(".");
  if (!payloadBase64 || !signature) {
    return null;
  }

  const expected = sign(payloadBase64);
  if (signature.length !== expected.length) {
    return null;
  }

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadBase64, "base64url").toString("utf8")) as TrialTokenPayload;
    if (!payload.usedAt || !payload.fingerprintHash) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | null) {
  if (!cookieHeader) {
    return new Map<string, string>();
  }

  const entries = cookieHeader.split(";").map((part) => part.trim());
  const map = new Map<string, string>();
  for (const entry of entries) {
    const index = entry.indexOf("=");
    if (index <= 0) {
      continue;
    }

    const name = entry.slice(0, index);
    const value = entry.slice(index + 1);
    map.set(name, value);
  }

  return map;
}

export function getRequestFingerprint(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwardedFor.split(",")[0]?.trim() || "unknown-ip";
  const userAgent = request.headers.get("user-agent") ?? "unknown-agent";
  return `${ip}|${userAgent}`;
}

export function hasUsedGuestTrial(request: Request) {
  const fingerprint = getRequestFingerprint(request);
  const fingerprintHash = hash(fingerprint);

  const cookieHeader = request.headers.get("cookie");
  const cookies = parseCookies(cookieHeader);
  const rawToken = cookies.get(TRIAL_COOKIE_NAME);

  if (rawToken) {
    const payload = decodePayload(rawToken);
    if (payload && payload.fingerprintHash === fingerprintHash) {
      return true;
    }
  }

  const usedAt = trialFingerprintStore.get(fingerprintHash);
  if (!usedAt) {
    return false;
  }

  return Date.now() - usedAt <= TRIAL_TTL_MS;
}

export function buildGuestTrialCookie(request: Request) {
  const fingerprintHash = hash(getRequestFingerprint(request));
  const usedAt = Date.now();
  trialFingerprintStore.set(fingerprintHash, usedAt);

  const token = encodePayload({ usedAt, fingerprintHash });
  const maxAge = Math.floor(TRIAL_TTL_MS / 1000);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${TRIAL_COOKIE_NAME}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`;
}
