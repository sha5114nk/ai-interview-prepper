// src/pages/api/generate-questions.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { getClient, getProvider, getModelPreferences } from "../../lib/ai/client";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end("Method Not Allowed");
  const { role } = req.body as { role?: string };
  if (!role) return res.status(400).json({ error: "Missing role" });

  try {
    const provider = getProvider();
    const client: any = getClient();
    const models = getModelPreferences();

    let content = "";
    let lastErr: any = null;

    for (const model of models) {
      try {
        const messages = [
          {
            role: "system",
            content: "You are an expert interviewer. Return EXACTLY 5 role-specific interview questions as a JSON array of strings. " + "Output ONLY the JSON array with double-quoted strings, no backticks, no code fences, no keys, no prose. " + "Example: [\"Q1\",\"Q2\",\"Q3\",\"Q4\",\"Q5\"]"
          },
          {
            role: "user",
            content:
              `Role: ${role}. Include both technical and behavioral questions tailored to this role.`
          }
        ];
        const r = await client.chat.completions.create({
          model,
          messages,
          temperature: 0.7, // ↑ slightly higher for more variety
        });
        content = r.choices?.[0]?.message?.content ?? "[]";
        lastErr = null;
        break; // success
      } catch (e) {
        lastErr = e; // try next model
      }
    }

    if (lastErr) {
      return res.status(500).json({
        error:
          (lastErr as any)?.message ||
          (lastErr as any)?.response?.data?.error?.message ||
          "AI provider error",
      });
    }
    
    function extractQuestions(content: string): string[] {
      if (!content) return [];

      // 1) Strip code fences if any slipped through
      let text = content.replace(/```json|```/gi, "").trim();

      // 2) Try to isolate the JSON array between the first '[' and last ']'
      const start = text.indexOf("[");
      const end = text.lastIndexOf("]");
      if (start !== -1 && end !== -1 && end > start) {
        text = text.slice(start, end + 1);
      }

      // 3) Try JSON.parse paths
      try {
        const parsed = JSON.parse(text);

        if (Array.isArray(parsed)) {
          // a) Array of strings
          if (parsed.every((x) => typeof x === "string")) {
            return parsed.map((s) => s.trim()).filter(Boolean).slice(0, 5);
          }
          // b) Array of objects with { question: string }
          if (parsed.every((x) => x && typeof x === "object" && "question" in x)) {
            return parsed
              .map((x: any) => String(x.question || "").trim())
              .filter(Boolean)
              .slice(0, 5);
          }
        }

        // c) Object with { questions: [...] }
        if (
          parsed &&
          typeof parsed === "object" &&
          Array.isArray((parsed as any).questions)
        ) {
          return (parsed as any).questions
            .map((s: any) => String(s).trim())
            .filter(Boolean)
            .slice(0, 5);
        }
      } catch {
        // fall through
      }

      // 4) Regex fallback: pull "question": "..." fields
      const qs: string[] = [];
      const re = /"question"\s*:\s*"([^"]+)"/gi;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text)) && qs.length < 5) qs.push(m[1].trim());
      if (qs.length) return qs;

      // 5) Last resort: split on numbered bullets / lines, filter out braces/brackets
      return text
        .replace(/^[\[\{\s]*|[\]\}\s]*$/g, "")
        .split(/\r?\n|^\s*\d+\.\s+|^\s*[-•]\s+/m)   // ⬅ line-start only
        .map(s => s.trim())
        .filter(s => s && s !== "[" && s !== "]" && s !== "{" && s !== "}" && !/^"?(type|category)"?\s*:/i.test(s))
        .slice(0, 5);
    }
    let questions = extractQuestions(content);

    if (questions.length === 0) {
      questions = [
        "Tell me about a project you are proud of and your specific contribution.",
        "How do you debug a complex issue when the root cause is unclear?",
        "Describe a time you handled a disagreement within a team.",
        "Explain a concept from your resume for a non-technical stakeholder.",
        "What would you do in your first 30 days in this role?"
      ];
    }

    res.status(200).json({ questions, provider, modelTried: models[0] });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err?.message || "Failed to generate questions" });
  }
}
