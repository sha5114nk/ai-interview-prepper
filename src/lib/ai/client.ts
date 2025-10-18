import OpenAI from "openai";
import Groq from "groq-sdk";

const provider = (process.env.MODEL_PROVIDER || "openai").toLowerCase();

export function getProvider() {
  return provider;
}

export function getClient() {
  if (provider === "groq") {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error("Missing GROQ_API_KEY");
    return new Groq({ apiKey: key });
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("Missing OPENAI_API_KEY");
  return new OpenAI({ apiKey: key });
}

// Optional helper
export function getModelPreferences() {
  if (provider === "groq") {
    return [process.env.GROQ_MODEL || "llama-3.1-8b-instant", "llama-3.1-70b-versatile"];
  }
  return [process.env.OPENAI_MODEL || "gpt-4o-mini"];
}
