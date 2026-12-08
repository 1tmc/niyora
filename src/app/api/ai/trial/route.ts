import { NextResponse } from "next/server";
import { runHomepageTrial } from "@/lib/server/ai-service";
import {
  buildGuestTrialCookie,
  getRequestFingerprint,
  hasUsedGuestTrial,
} from "@/lib/server/guest-trial";
import { enforceRateLimit } from "@/lib/server/rate-limit";

const MAX_TRIAL_TEXT_CHARS = 5000;

export async function POST(request: Request) {
  try {
    const fingerprint = getRequestFingerprint(request);
    const rate = enforceRateLimit(`trial:${fingerprint}`, {
      limit: 6,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many trial attempts. Please wait and try again." },
        { status: 429 },
      );
    }

    if (hasUsedGuestTrial(request)) {
      return NextResponse.json(
        {
          error: "Your one-time AI trial has already been used.",
          trialUsed: true,
        },
        { status: 403 },
      );
    }

    const body = (await request.json()) as {
      text?: string;
      action?: "simplify" | "summarise";
    };

    const text = body.text?.trim();
    const action = body.action;

    if (!text) {
      return NextResponse.json({ error: "Please provide text for the trial." }, { status: 400 });
    }

    if (text.length > MAX_TRIAL_TEXT_CHARS) {
      return NextResponse.json(
        { error: "Trial text is too long. Use up to 5,000 characters." },
        { status: 400 },
      );
    }

    if (action !== "simplify" && action !== "summarise") {
      return NextResponse.json({ error: "Invalid trial action." }, { status: 400 });
    }

    const result = await runHomepageTrial({ text, action });

    const response = NextResponse.json({
      result,
      trialUsed: true,
    });

    response.headers.append("Set-Cookie", buildGuestTrialCookie(request));
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to run AI trial.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
