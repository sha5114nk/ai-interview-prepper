// src/pages/api/evaluate.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { evaluateBatch, type Feedback } from "../../lib/ai/evaluator";

type Item = { question: string; answer: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end("Method Not Allowed");

  const { role, items } = (req.body || {}) as {
    role?: string;
    items?: Item[];
  };

  if (!role || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Missing role or items" });
  }

  try {
    // sanitize
    const cleanItems = items.map((it) => ({
      question: String(it?.question || "").trim(),
      answer: String(it?.answer || "").trim(),
    }));

    const feedbacks: Feedback[] = await evaluateBatch(role, cleanItems);
    return res.status(200).json({ feedbacks });
  } catch (e: any) {
    console.error(e);
    return res.status(500).json({ error: e?.message || "Server error" });
  }
}
