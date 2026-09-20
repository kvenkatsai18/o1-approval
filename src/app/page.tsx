"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Paperclip } from "@phosphor-icons/react";
import type { EvaluationResult } from "@/lib/schema";
import { ResultPanel } from "@/components/result-panel";

const VISAS = [
  { value: "o1a", code: "O-1A", note: "Sciences, business, athletics" },
  { value: "o1b", code: "O-1B", note: "Arts, film, television" },
  { value: "eb1a", code: "EB-1A", note: "Extraordinary ability green card" },
  { value: "eb2-niw", code: "EB-2 NIW", note: "National interest waiver" },
];

export default function Home() {
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [chars, setChars] = useState(0);
  const [files, setFiles] = useState<string[]>([]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/evaluate", { method: "POST", body: new FormData(e.currentTarget) });
      const data = await res.json();
      if (res.ok) setResult(data);
      else setError(data.error ?? "Something went wrong.");
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 md:px-8 md:py-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <section className="lg:pt-6">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">Threshold</p>
          <h1 className="mt-4 max-w-[16ch] text-4xl font-semibold leading-[1.05] tracking-tighter text-zinc-900 md:text-5xl">
            How close is your record to the bar?
          </h1>
          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-zinc-600">
            Give it everything you have. Each USCIS criterion is scored separately, then combined into one estimate for
            the visa you pick.
          </p>

          <form onSubmit={onSubmit} className="mt-10 space-y-8">
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-zinc-800">Visa category</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {VISAS.map((v, i) => (
                  <label key={v.value} className="cursor-pointer">
                    <input type="radio" name="visa" value={v.value} defaultChecked={i === 0} className="peer sr-only" />
                    <span className="block rounded-2xl border border-zinc-200 bg-white px-4 py-3 transition-[border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-zinc-300 peer-checked:border-zinc-900 peer-checked:shadow-[inset_0_0_0_1px_#18181b] peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-600 peer-focus-visible:ring-offset-2 active:scale-[0.98]">
                      <span className="block font-mono text-sm text-zinc-900">{v.code}</span>
                      <span className="mt-0.5 block text-xs text-zinc-500">{v.note}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="space-y-2">
              <label htmlFor="text" className="text-sm font-medium text-zinc-800">
                Your portfolio
              </label>
              <textarea
                id="text"
                name="text"
                rows={11}
                onChange={(e) => setChars(e.target.value.length)}
                placeholder="Résumé, publications and citations, awards, press coverage, judging and reviewing, memberships, salary, letters of support..."
                className="block w-full resize-y rounded-2xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
              />
              <p className="flex justify-between text-xs text-zinc-500">
                <span>Plain text works. Links are not opened, so describe what each one shows.</span>
                <span className="font-mono">{chars.toLocaleString()}</span>
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium text-zinc-800">Documents</span>
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-zinc-300 px-4 py-3 text-sm text-zinc-600 transition-colors duration-300 hover:border-zinc-400 hover:bg-white">
                <Paperclip size={18} weight="regular" />
                <span className="truncate">{files.length ? files.join(", ") : "Attach PDF or text files"}</span>
                <input
                  type="file"
                  name="files"
                  multiple
                  accept=".pdf,.txt,.md"
                  className="sr-only"
                  onChange={(e) => setFiles(Array.from(e.target.files ?? []).map((f) => f.name))}
                />
              </label>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.98, y: 1 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="w-full rounded-2xl bg-zinc-900 px-6 py-4 text-sm font-medium text-white transition-colors duration-300 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-60 sm:w-auto"
            >
              {loading ? "Scoring..." : "Run evaluation"}
            </motion.button>
          </form>
        </section>

        <section className="lg:sticky lg:top-10 lg:self-start">
          <ResultPanel result={result} error={error} loading={loading} />
        </section>
      </div>
    </main>
  );
}
