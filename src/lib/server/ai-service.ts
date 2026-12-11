import { retrieveRelevantChunks, type RetrievedChunk } from "@/lib/server/content-retrieval";
import { getGeminiClient, getGeminiModel } from "@/lib/server/gemini-client";

const MAX_INPUT_CHARS = 140_000;
const MAX_TRANSIENT_RETRIES = 2;
const INITIAL_RETRY_DELAY_MS = 350;

type AiJsonResponse = {
  [key: string]: unknown;
};

type AiProviderErrorKind =
  | "invalid_api_key"
  | "unsupported_model"
  | "quota_exhausted"
  | "rate_limit"
  | "invalid_request"
  | "network_failure"
  | "provider_failure";

type AiProviderErrorDetails = {
  kind: AiProviderErrorKind;
  status: number;
  code: string;
  providerStatus?: number;
  providerCode?: string;
};

export class AiProviderError extends Error {
  readonly details: AiProviderErrorDetails;

  constructor(message: string, details: AiProviderErrorDetails) {
    super(message);
    this.name = "AiProviderError";
    this.details = details;
  }
}

function sanitizeProviderMessage(message: string) {
  const singleLine = message.replace(/\s+/g, " ").trim();
  if (singleLine.length <= 280) {
    return singleLine;
  }

  return `${singleLine.slice(0, 280)}...`;
}

function extractProviderError(error: unknown) {
  if (!(error instanceof Error)) {
    return {
      name: "AIProviderError",
      message: String(error),
      normalized: String(error).toLowerCase(),
      status: undefined as number | undefined,
      code: undefined as string | undefined,
    };
  }

  const unknownError = error as Error & {
    status?: unknown;
    code?: unknown;
    cause?: { status?: unknown; code?: unknown; message?: unknown };
  };

  const directStatus = Number(unknownError.status);
  const causeStatus = Number(unknownError.cause?.status);
  const status = Number.isFinite(directStatus)
    ? directStatus
    : Number.isFinite(causeStatus)
      ? causeStatus
      : undefined;

  const codeValue =
    typeof unknownError.code === "string"
      ? unknownError.code
      : typeof unknownError.cause?.code === "string"
        ? unknownError.cause.code
        : undefined;

  return {
    name: error.name || "AIProviderError",
    message: error.message || "AI request failed.",
    normalized: (error.message || "").toLowerCase(),
    status,
    code: codeValue,
  };
}

function logProviderFailure(error: unknown) {
  const parsed = extractProviderError(error);
  console.error("[AI_PROVIDER_ERROR]", {
    status: parsed.status,
    code: parsed.code,
    name: parsed.name,
    message: sanitizeProviderMessage(parsed.message),
  });
}

function isTransientProviderError(error: unknown) {
  const parsed = extractProviderError(error);

  if (parsed.status === 503 || parsed.status === 429) {
    return true;
  }

  return (
    parsed.normalized.includes("unavailable") ||
    parsed.normalized.includes("temporarily") ||
    parsed.normalized.includes("rate limit")
  );
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

function isUnsupportedModelError(error: unknown) {
  const parsed = extractProviderError(error);
  if (parsed.status !== 400 && parsed.status !== 404) {
    return false;
  }

  return (
    parsed.normalized.includes("model") &&
    (parsed.normalized.includes("not found") ||
      parsed.normalized.includes("unsupported") ||
      parsed.normalized.includes("unknown"))
  );
}

function truncateInput(text: string) {
  if (text.length <= MAX_INPUT_CHARS) {
    return text;
  }
  return text.slice(0, MAX_INPUT_CHARS);
}

function parseJsonFromResponseText<T extends AiJsonResponse>(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("AI provider returned an empty response.");
  }

  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const jsonPayload = fenced ? fenced[1] : trimmed;

  try {
    return JSON.parse(jsonPayload) as T;
  } catch {
    throw new Error("AI provider returned invalid JSON.");
  }
}

function toFriendlyAiError(error: unknown): AiProviderError {
  const parsed = extractProviderError(error);

  if (
    parsed.status === 401 ||
    parsed.status === 403 ||
    parsed.normalized.includes("api key") ||
    parsed.normalized.includes("invalid authentication") ||
    parsed.normalized.includes("unauthenticated")
  ) {
    return new AiProviderError(
      "AI provider credentials are invalid. Please verify GEMINI_API_KEY.",
      {
        kind: "invalid_api_key",
        status: 401,
        code: "invalid_api_key",
        providerStatus: parsed.status,
        providerCode: parsed.code,
      },
    );
  }

  if (
    (parsed.status === 429 && parsed.normalized.includes("quota")) ||
    parsed.normalized.includes("quota") ||
    parsed.normalized.includes("resource exhausted")
  ) {
    return new AiProviderError(
      "AI provider quota is exhausted. Please try again later.",
      {
        kind: "quota_exhausted",
        status: 429,
        code: "quota_exhausted",
        providerStatus: parsed.status,
        providerCode: parsed.code,
      },
    );
  }

  if (parsed.status === 429 || parsed.normalized.includes("rate limit")) {
    return new AiProviderError(
      "AI provider rate limit reached. Please wait a moment and try again.",
      {
        kind: "rate_limit",
        status: 429,
        code: "rate_limit",
        providerStatus: parsed.status,
        providerCode: parsed.code,
      },
    );
  }

  if (isUnsupportedModelError(error)) {
    return new AiProviderError(
      "Configured GEMINI_MODEL is not supported by the current Gemini API endpoint.",
      {
        kind: "unsupported_model",
        status: 400,
        code: "unsupported_model",
        providerStatus: parsed.status,
        providerCode: parsed.code,
      },
    );
  }

  if (
    parsed.status === 400 ||
    parsed.normalized.includes("invalid argument") ||
    parsed.normalized.includes("bad request") ||
    parsed.normalized.includes("token") ||
    parsed.normalized.includes("too large") ||
    parsed.normalized.includes("context") ||
    parsed.normalized.includes("max input")
  ) {
    return new AiProviderError(
      "AI provider rejected this request as invalid.",
      {
        kind: "invalid_request",
        status: 400,
        code: "invalid_request",
        providerStatus: parsed.status,
        providerCode: parsed.code,
      },
    );
  }

  if (
    parsed.status === 503 ||
    parsed.normalized.includes("unavailable") ||
    parsed.normalized.includes("temporarily") ||
    parsed.normalized.includes("high demand")
  ) {
    return new AiProviderError(
      "Niyora AI is temporarily unavailable due to high demand from the AI provider. Please try again shortly.",
      {
        kind: "provider_failure",
        status: 503,
        code: "provider_unavailable",
        providerStatus: parsed.status,
        providerCode: parsed.code,
      },
    );
  }

  if (
    parsed.normalized.includes("network") ||
    parsed.normalized.includes("fetch") ||
    parsed.normalized.includes("timed out") ||
    parsed.normalized.includes("econn") ||
    parsed.normalized.includes("enotfound")
  ) {
    return new AiProviderError(
      "Unable to reach the AI provider right now. Please try again.",
      {
        kind: "network_failure",
        status: 503,
        code: "network_failure",
        providerStatus: parsed.status,
        providerCode: parsed.code,
      },
    );
  }

  if (parsed.normalized.includes("empty response")) {
    return new AiProviderError("AI provider returned an empty response. Please try again.", {
      kind: "provider_failure",
      status: 502,
      code: "empty_response",
      providerStatus: parsed.status,
      providerCode: parsed.code,
    });
  }

  return new AiProviderError(`AI request failed (${parsed.name}). Please try again.`, {
    kind: "provider_failure",
    status: 502,
    code: "provider_failure",
    providerStatus: parsed.status,
    providerCode: parsed.code,
  });
}

async function callGeminiJson<T extends AiJsonResponse>(input: {
  systemPrompt: string;
  userPrompt: string;
}): Promise<T> {
  const ai = getGeminiClient();
  const configuredModel = getGeminiModel();

  async function generateWithModel(model: string) {
    return ai.models.generateContent({
      model,
      contents: input.userPrompt,
      config: {
        systemInstruction: input.systemPrompt,
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    });
  }

  try {
    let response;

    for (let attempt = 0; attempt <= MAX_TRANSIENT_RETRIES; attempt += 1) {
      try {
        response = await generateWithModel(configuredModel);
        break;
      } catch (attemptError) {
        logProviderFailure(attemptError);

        if (isUnsupportedModelError(attemptError)) {
          throw attemptError;
        }

        if (!isTransientProviderError(attemptError) || attempt >= MAX_TRANSIENT_RETRIES) {
          throw attemptError;
        }

        const delayMs = INITIAL_RETRY_DELAY_MS * 2 ** attempt;
        await sleep(delayMs);
      }
    }

    if (!response) {
      throw new Error("AI provider returned an empty response.");
    }

    const raw = response.text;
    if (!raw) {
      throw new Error("AI provider returned an empty response.");
    }

    return parseJsonFromResponseText<T>(raw);
  } catch (error) {
    logProviderFailure(error);
    throw toFriendlyAiError(error);
  }
}

function buildSafetyInstructions() {
  return [
    "You are Niyora AI, a document intelligence assistant.",
    "Ground every answer only in the supplied document content.",
    "If the requested information is not clearly present in the document, explicitly say it is not found.",
    "Do not invent facts, values, names, dates, clauses or obligations.",
    "Use plain language.",
    "Always include a brief disclaimer that this is not legal, financial, or professional advice.",
  ].join(" ");
}

function formatChunks(chunks: RetrievedChunk[]) {
  return chunks
    .map((chunk) => `[${chunk.label}]\n${chunk.text}`)
    .join("\n\n");
}

export async function askFromDocument(input: {
  question: string;
  documentContent: string;
  pages?: Array<{ pageNumber: number; text: string }>;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
}) {
  const chunks = retrieveRelevantChunks({
    content: truncateInput(input.documentContent),
    pages: input.pages,
    query: input.question,
    limit: 5,
  });

  const historyBlock = (input.history ?? [])
    .slice(-8)
    .map((entry) => `${entry.role.toUpperCase()}: ${entry.content}`)
    .join("\n");

  const response = await callGeminiJson<{
    answer: string;
    foundInDocument: boolean;
    missingInformation?: string;
    sources: Array<{ label: string; quote: string }>;
    disclaimer: string;
  }>({
    systemPrompt: `${buildSafetyInstructions()} Return JSON with keys: answer, foundInDocument, missingInformation, sources, disclaimer.`,
    userPrompt: [
      `Question: ${input.question}`,
      historyBlock ? `Conversation history:\n${historyBlock}` : "",
      `Relevant document excerpts:\n${formatChunks(chunks)}`,
      "When possible, cite the most relevant source labels from the excerpts.",
    ]
      .filter(Boolean)
      .join("\n\n"),
  });

  return {
    answer: String(response.answer || ""),
    foundInDocument: Boolean(response.foundInDocument),
    missingInformation:
      typeof response.missingInformation === "string"
        ? response.missingInformation
        : null,
    sources: Array.isArray(response.sources)
      ? response.sources
          .map((source) => ({
            label: String(source.label || ""),
            quote: String(source.quote || ""),
          }))
          .filter((source) => source.label && source.quote)
      : [],
    disclaimer:
      typeof response.disclaimer === "string" && response.disclaimer.trim().length > 0
        ? response.disclaimer
        : "AI-generated output based on provided content. Not legal, financial, or professional advice.",
  };
}

export async function summarizeDocument(input: {
  documentContent: string;
  pages?: Array<{ pageNumber: number; text: string }>;
  mode: "standard" | "short";
}) {
  const chunks = retrieveRelevantChunks({
    content: truncateInput(input.documentContent),
    pages: input.pages,
    query: "summary key points important dates names obligations amounts",
    limit: 8,
  });

  const response = await callGeminiJson<{
    summary: string;
    importantPoints: string[];
    extracted: {
      dates: string[];
      names: string[];
      amounts: string[];
      obligations: string[];
    };
    disclaimer: string;
  }>({
    systemPrompt: `${buildSafetyInstructions()} Return JSON with keys summary, importantPoints, extracted, disclaimer. extracted must include dates, names, amounts, obligations arrays.`,
    userPrompt: [
      `Summary mode: ${input.mode === "short" ? "short" : "standard"}`,
      "Use only the supplied document excerpts.",
      `Document excerpts:\n${formatChunks(chunks)}`,
    ].join("\n\n"),
  });

  const extracted = response.extracted ?? {
    dates: [],
    names: [],
    amounts: [],
    obligations: [],
  };

  return {
    summary: String(response.summary || ""),
    importantPoints: Array.isArray(response.importantPoints)
      ? response.importantPoints.map((point) => String(point)).filter(Boolean)
      : [],
    extracted: {
      dates: Array.isArray(extracted.dates)
        ? extracted.dates.map((item) => String(item)).filter(Boolean)
        : [],
      names: Array.isArray(extracted.names)
        ? extracted.names.map((item) => String(item)).filter(Boolean)
        : [],
      amounts: Array.isArray(extracted.amounts)
        ? extracted.amounts.map((item) => String(item)).filter(Boolean)
        : [],
      obligations: Array.isArray(extracted.obligations)
        ? extracted.obligations.map((item) => String(item)).filter(Boolean)
        : [],
    },
    disclaimer:
      typeof response.disclaimer === "string" && response.disclaimer.trim().length > 0
        ? response.disclaimer
        : "AI-generated output based on provided content. Not legal, financial, or professional advice.",
  };
}

export async function simplifyDocument(input: {
  documentContent: string;
  instruction?: string;
}) {
  const response = await callGeminiJson<{
    simplifiedText: string;
    disclaimer: string;
  }>({
    systemPrompt: `${buildSafetyInstructions()} Rewrite supplied content in clear plain language. Return JSON: simplifiedText, disclaimer.`,
    userPrompt: [
      input.instruction ? `Instruction: ${input.instruction}` : "",
      `Document content:\n${truncateInput(input.documentContent)}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
  });

  return {
    simplifiedText: String(response.simplifiedText || ""),
    disclaimer:
      typeof response.disclaimer === "string" && response.disclaimer.trim().length > 0
        ? response.disclaimer
        : "AI-generated output based on provided content. Not legal, financial, or professional advice.",
  };
}

export async function extractInformation(input: {
  documentContent: string;
}) {
  const response = await callGeminiJson<{
    dates: string[];
    names: string[];
    amounts: string[];
    obligations: string[];
    disclaimer: string;
  }>({
    systemPrompt: `${buildSafetyInstructions()} Extract only information explicitly present. Return JSON keys dates, names, amounts, obligations, disclaimer.`,
    userPrompt: `Document content:\n${truncateInput(input.documentContent)}`,
  });

  return {
    dates: Array.isArray(response.dates) ? response.dates.map((v) => String(v)).filter(Boolean) : [],
    names: Array.isArray(response.names) ? response.names.map((v) => String(v)).filter(Boolean) : [],
    amounts: Array.isArray(response.amounts) ? response.amounts.map((v) => String(v)).filter(Boolean) : [],
    obligations: Array.isArray(response.obligations)
      ? response.obligations.map((v) => String(v)).filter(Boolean)
      : [],
    disclaimer:
      typeof response.disclaimer === "string" && response.disclaimer.trim().length > 0
        ? response.disclaimer
        : "AI-generated output based on provided content. Not legal, financial, or professional advice.",
  };
}

export async function rewriteDocument(input: {
  documentContent: string;
  rewriteInstruction: string;
}) {
  const response = await callGeminiJson<{
    rewrittenText: string;
    disclaimer: string;
  }>({
    systemPrompt: `${buildSafetyInstructions()} Rewrite based on the instruction while preserving factual meaning from supplied content. Return JSON keys rewrittenText and disclaimer.`,
    userPrompt: [
      `Instruction: ${input.rewriteInstruction}`,
      `Document content:\n${truncateInput(input.documentContent)}`,
    ].join("\n\n"),
  });

  return {
    rewrittenText: String(response.rewrittenText || ""),
    disclaimer:
      typeof response.disclaimer === "string" && response.disclaimer.trim().length > 0
        ? response.disclaimer
        : "AI-generated output based on provided content. Not legal, financial, or professional advice.",
  };
}

export async function runHomepageTrial(input: {
  text: string;
  action: "simplify" | "summarise";
}) {
  if (input.action === "simplify") {
    const result = await simplifyDocument({
      documentContent: input.text,
      instruction: "Simplify this paragraph for a general audience.",
    });
    return {
      action: input.action,
      result: result.simplifiedText,
      disclaimer: result.disclaimer,
    };
  }

  const summary = await summarizeDocument({
    documentContent: input.text,
    mode: "short",
  });

  return {
    action: input.action,
    result: summary.summary,
    disclaimer: summary.disclaimer,
  };
}
