export type Feedback = {
  strengths: string[];
  improvements: string[];
  missing_keywords?: string[];
  score: number; // 0..10
};

export default function FeedbackDisplay({ feedback }: { feedback: Feedback }) {
  const { strengths = [], improvements = [], missing_keywords = [], score = 0 } = feedback;

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-neutral-200">AI Feedback</h4>
        <span className="text-xs rounded-full border border-neutral-700 px-2 py-1">
          Score: <strong>{score}/10</strong>
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <ul className="space-y-2">
          <li className="text-xs uppercase tracking-wide text-neutral-400">Strengths</li>
          {strengths.length ? (
            strengths.map((s, i) => (
              <li key={i} className="text-sm leading-snug">
                ✅ {s}
              </li>
            ))
          ) : (
            <li className="text-sm text-neutral-400">No specific strengths identified.</li>
          )}
        </ul>

        <ul className="space-y-2">
          <li className="text-xs uppercase tracking-wide text-neutral-400">Areas to Improve</li>
          {improvements.length ? (
            improvements.map((s, i) => (
              <li key={i} className="text-sm leading-snug">
                ⚠️ {s}
              </li>
            ))
          ) : (
            <li className="text-sm text-neutral-400">No major issues flagged.</li>
          )}
        </ul>
      </div>

      {missing_keywords.length > 0 && (
        <div className="pt-1">
          <div className="text-xs uppercase tracking-wide text-neutral-400 mb-1">
            Suggested keywords to include
          </div>
          <div className="flex flex-wrap gap-2">
            {missing_keywords.slice(0, 10).map((k, i) => (
              <span
                key={i}
                className="text-xs rounded-full border border-neutral-700 px-2 py-0.5"
              >
                {k}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
