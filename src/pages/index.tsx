// src/pages/index.tsx
import { useState } from "react";
import RoleSelector from "../components/RoleSelector";
import AnswerBox from "../components/AnswerBox";
import FeedbackDisplay, { type Feedback } from "../components/FeedbackDisplay";

export default function Home() {
  const [role, setRole] = useState("MERN Developer");
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generateQuestions() {
    try {
      setLoading(true); setError(null); setQuestions([]); setAnswers([]); setFeedbacks([]);
      const res = await fetch("/api/generate-questions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const qs: string[] = data.questions ?? [];
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(""));
    } catch (e: any) {
      setError(e?.message || "Failed to generate questions");
    } finally {
      setLoading(false);
    }
  }

  async function submitAll() {
    setSubmitting(true);
    setError(null);
    setFeedbacks([]);
    try {
      const items = questions.map((q, i) => ({ question: q, answer: (answers[i] || "").trim() }));
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, items }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setFeedbacks(data.feedbacks || []);
    } catch (e: any) {
      setError(e?.message || "Failed to get feedback");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-full">
      <div className="mx-auto max-w-3xl px-6 py-14">
        <header className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight">Ace Your Interview</h1>
          <p className="text-neutral-300 mt-2">Practice with AI-generated, role-specific questions.</p>
        </header>

        <section className="flex flex-col gap-4 bg-neutral-900/60 border border-neutral-800 rounded-2xl p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <RoleSelector onChange={setRole} />
            <button
              onClick={generateQuestions}
              disabled={loading}
              className="rounded-2xl px-4 py-2 bg-white/10 hover:bg_white/15 border border-neutral-700 disabled:opacity-60"
            >
              {loading ? "Thinking…" : "Generate Questions"}
            </button>
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-950/30 border border-red-900 rounded-xl p-3">{error}</div>
          )}

          {questions.length > 0 && (
            <div className="space-y-6 mt-2">
              <ol className="space-y-6 list-decimal list-inside">
                {questions.map((q, i) => (
                  <li key={i} className="bg-neutral-950/60 border border-neutral-800 rounded-xl p-4 space-y-4">
                    <div className="text-base">{q}</div>
                    <AnswerBox
                      value={answers[i]}
                      onChange={(v) => {
                        const copy = answers.slice();
                        copy[i] = v;
                        setAnswers(copy);
                      }}
                    />
                    {feedbacks[i] && <FeedbackDisplay feedback={feedbacks[i]} />}
                  </li>
                ))}
              </ol>

              <div className="flex items-center gap-3">
                <button
                  onClick={submitAll}
                  disabled={submitting}
                  className="rounded-2xl px-4 py-2 border border-neutral-700 bg-white/10 hover:bg-white/15 disabled:opacity-60"
                >
                  {submitting ? "Evaluating…" : "Evaluate"}
                </button>
              </div>
            </div>
          )}
        </section>

        <footer className="mt-10 text-xs text-neutral-400">
          <p>Week 2 MVP · Answer → Batch feedback → Inline display.</p>
        </footer>
      </div>
    </main>
  );
}
