// src/lib/ai/evaluator.ts
import { getClient, getModelPreferences } from "./client";

export type Feedback = {
  strengths: string[];
  improvements: string[];
  missing_keywords?: string[];
  score: number;            // 0..10
  error?: string;           // populated if the call failed
};

export type EvalItem = { question: string; answer: string };

function normalizeFeedback(obj: any): Feedback {
  return {
    strengths: Array.isArray(obj?.strengths) ? obj.strengths.map(String) : [],
    improvements: Array.isArray(obj?.improvements) ? obj.improvements.map(String) : [],
    missing_keywords: Array.isArray(obj?.missing_keywords)
      ? obj.missing_keywords.map(String)
      : [],
    score:
      typeof obj?.score === "number"
        ? Math.max(0, Math.min(10, Math.round(obj.score)))
        : 0,
  };
}

function extractJsonObject(raw: string): any {
  // Strip code fences and isolate outermost JSON object
  let text = String(raw || "").replace(/```json|```/gi, "").trim();
  const s = text.indexOf("{");
  const e = text.lastIndexOf("}");
  if (s !== -1 && e !== -1 && e > s) text = text.slice(s, e + 1);
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

/** Evaluate a single answer. */
export async function evaluateAnswer(role: string, item: EvalItem): Promise<Feedback> {
  const client: any = getClient();
  const [model] = getModelPreferences();

  const messages = [
    {
      role: "system",
      content:
        'You are an interview coach. Output ONLY JSON as {"strengths":[],"improvements":[],"score":0-10,"missing_keywords":[]}',
    },
    {
      role: "user",
      content:
        `Evaluate the candidate's answer.\n\n` +
        `Question: "${item.question}"\n` +
        `Role: "${role}"\n` +
        `Answer: "${(item.answer || "").slice(0, 1500)}"`,
    },
  ];

  const r = await client.chat.completions.create({
    model,
    messages,
    temperature: 0.3,
  });

  const raw = r?.choices?.[0]?.message?.content ?? "{}";
  const obj = extractJsonObject(raw);
  return normalizeFeedback(obj);
}

/** Evaluate multiple answers in parallel. Order preserved. */
export async function evaluateBatch(role: string, items: EvalItem[]): Promise<Feedback[]> {
  const tasks = items.map((it) =>
    evaluateAnswer(role, it).catch((err: any) => ({
      strengths: [],
      improvements: [],
      missing_keywords: [],
      score: 0,
      error: err?.message || "AI provider error",
    }))
  );
  return Promise.all(tasks);
}
