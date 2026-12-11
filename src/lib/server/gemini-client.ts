import { GoogleGenAI } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiModel() {
  const rawModel = process.env.GEMINI_MODEL?.trim();
  if (!rawModel) {
    throw new Error("Missing GEMINI_MODEL environment variable.");
  }

  // Gemini model IDs may be configured as "models/<id>". The SDK expects plain IDs.
  const model = rawModel.startsWith("models/") ? rawModel.slice("models/".length) : rawModel;

  return model;
}

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable.");
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }

  return cachedClient;
}
