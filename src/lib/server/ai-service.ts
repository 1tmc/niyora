import { retrieveRelevantChunks, type RetrievedChunk } from "@/lib/server/content-retrieval";

const DEFAULT_MODEL = "gpt-4.1-mini";
const MAX_INPUT_CHARS = 140_000;

type AiJsonResponse = {
  [key: string]: unknown;
};

function getOpenAiConfig() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY environment variable.");
  }

  const configuredModel = process.env.OPENAI_MODEL?.trim();

  return {
    apiKey,
    model: configuredModel && configuredModel.length > 0 ? configuredModel : DEFAULT_MODEL,
  };
}

function truncateInput(text: string) {
  if (text.length <= MAX_INPUT_CHARS) {
    return text;
  }
  return text.slice(0, MAX_INPUT_CHARS);
}

async function callOpenAiJson<T extends AiJsonResponse>(input: {
  systemPrompt: string;
  userPrompt: string;
}): Promise<T> {
  const { apiKey, model } = getOpenAiConfig();

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      messages: [
        {
          role: "system",
          content: input.systemPrompt,
        },
        {
          role: "user",
          content: input.userPrompt,
        },
      ],
      response_format: {
        type: "json_object",
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${text.slice(0, 400)}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };

  const raw = payload.choices?.[0]?.message?.content;
  if (!raw) {
    throw new Error("OpenAI returned an empty response.");
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error("OpenAI returned invalid JSON.");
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

  const response = await callOpenAiJson<{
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

  const response = await callOpenAiJson<{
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
  const response = await callOpenAiJson<{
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
  const response = await callOpenAiJson<{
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
  const response = await callOpenAiJson<{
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
