"use client";

import { useState } from "react";
import type { EvaluationResult } from "@/lib/schema";

const VISA_OPTIONS = [
  ["o1a", "O-1A (sciences, business, athletics)"],
  ["o1b", "O-1B (arts, film, TV)"],
  ["eb1a", "EB-1A"],
  ["eb2-niw", "EB-2 NIW"],
];

export default function Home() {
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    const res = await fetch("/api/evaluate", { method: "POST", body: new FormData(e.currentTarget) });
    const data = await res.json();
    if (res.ok) setResult(data);
    else setError(data.error ?? "Something went wrong");
    setLoading(false);
  }

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Visa approval estimator</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <select name="visa" className="w-full border rounded p-2 bg-transparent">
          {VISA_OPTIONS.map(([v, label]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
        <textarea
          name="text"
          rows={12}
          placeholder="Paste your résumé, publications, awards, press, letters, salary, anything..."
          className="w-full border rounded p-2 bg-transparent"
        />
        <input type="file" name="files" multiple accept=".pdf,.txt,.md" />
        <button disabled={loading} className="block bg-black text-white dark:bg-white dark:text-black rounded px-4 py-2 disabled:opacity-50">
          {loading ? "Evaluating..." : "Evaluate"}
        </button>
      </form>

      {error && <p className="text-red-600">{error}</p>}

      {result && (
        <section className="space-y-3">
          <p className="text-5xl font-bold">{result.approvalPercent}%</p>
          <p className="text-sm opacity-70">
            Estimated chance of meeting at least {result.minMet} criteria for {result.name}.
          </p>
          <table className="w-full text-sm">
            <thead><tr className="text-left"><th>Criterion</th><th>Met</th></tr></thead>
            <tbody>
              {result.criteria.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="py-1 pr-2">{c.title}</td>
                  <td>{Math.round(c.pMet * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs opacity-60">
            Heuristic estimate against USCIS criteria, not legal advice. USCIS also weighs overall merits.
          </p>
        </section>
      )}
    </main>
  );
}
