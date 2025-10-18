// src/components/AnswerBox.tsx
import { useState, useEffect } from "react";

type Props = {
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  rows?: number;
};

export default function AnswerBox({ value, onChange, placeholder = "Type your answer here…", rows = 4 }: Props) {
  const [local, setLocal] = useState(value ?? "");
  const controlled = typeof value === "string";
  useEffect(() => {
    if (controlled) setLocal(value as string);
  }, [value, controlled]);

  const setVal = (v: string) => {
    if (controlled && onChange) onChange(v);
    else setLocal(v);
  };

  return (
    <textarea
      value={controlled ? value : local}
      onChange={(e) => setVal(e.target.value)}
      rows={rows}
      placeholder={placeholder}
      className="w-full rounded-2xl bg-neutral-950/70 border border-neutral-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-neutral-600"
    />
  );
}
