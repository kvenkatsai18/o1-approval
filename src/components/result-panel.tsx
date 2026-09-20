"use client";

import { AnimatePresence, motion } from "framer-motion";
import { WarningCircle } from "@phosphor-icons/react";
import type { EvaluationResult } from "@/lib/schema";
import { CountUp } from "./count-up";
import { StatusDot } from "./status-dot";

const spring = { type: "spring", stiffness: 100, damping: 20 } as const;

const STEPS = [
  "Choose the visa you are aiming for.",
  "Paste your résumé, papers, awards, press and salary details, or upload PDFs.",
  "Get a per-criterion breakdown and an overall estimate.",
];

function Empty() {
  return (
    <motion.div
      key="empty"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={spring}
      className="flex min-h-[420px] flex-1 flex-col justify-between rounded-[2rem] border border-dashed border-zinc-300 p-8 md:p-10"
    >
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">Result</p>
        <p className="mt-4 max-w-[34ch] text-2xl font-medium tracking-tight text-zinc-800">
          Your estimate appears here once you run an evaluation.
        </p>
      </div>
      <ol className="mt-10 space-y-4">
        {STEPS.map((step, i) => (
          <li key={step} className="flex gap-4 text-sm leading-relaxed text-zinc-600">
            <span className="font-mono text-zinc-400">0{i + 1}</span>
            <span className="max-w-[52ch]">{step}</span>
          </li>
        ))}
      </ol>
    </motion.div>
  );
}

function Loading() {
  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 rounded-[2rem] border border-zinc-200/70 bg-white p-8 shadow-[0_20px_40px_-15px_rgba(24,24,27,0.08)] md:p-10"
      aria-busy="true"
    >
      <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-zinc-500">
        <StatusDot /> Scoring against USCIS criteria
      </div>
      <div className="skeleton mt-8 h-24 w-48 rounded-2xl" />
      <div className="skeleton mt-4 h-3 w-64 rounded-full" />
      <div className="mt-10 divide-y divide-zinc-100">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="py-4">
            <div className="skeleton h-3 rounded-full" style={{ width: `${55 + ((i * 13) % 35)}%` }} />
            <div className="skeleton mt-3 h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <motion.div
      key="error"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={spring}
      role="alert"
      className="flex-1 rounded-[2rem] border border-rose-200 bg-rose-50/60 p-8 md:p-10"
    >
      <WarningCircle size={28} weight="regular" className="text-rose-600" />
      <p className="mt-4 text-lg font-medium tracking-tight text-rose-900">The evaluation did not finish.</p>
      <p className="mt-2 max-w-[52ch] font-mono text-sm text-rose-800/80">{message}</p>
    </motion.div>
  );
}

function Result({ result }: { result: EvaluationResult }) {
  const sorted = [...result.criteria].sort((a, b) => b.pMet - a.pMet);
  const likely = sorted.filter((c) => c.pMet >= 0.5).length;

  return (
    <motion.div
      key="result"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={spring}
      className="flex-1 rounded-[2rem] border border-zinc-200/70 bg-white p-8 shadow-[0_20px_40px_-15px_rgba(24,24,27,0.08)] md:p-10"
    >
      <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">{result.name}</p>
      <div className="mt-6 flex items-baseline gap-1">
        <span className="font-mono text-7xl font-medium tracking-tighter text-zinc-900 md:text-8xl">
          <CountUp value={result.approvalPercent} />
        </span>
        <span className="font-mono text-3xl text-zinc-400">%</span>
      </div>
      <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-zinc-600">
        Estimated chance of meeting at least {result.minMet} of {result.criteria.length} criteria.{" "}
        {likely} currently look likely met.
      </p>

      <motion.ul layout className="mt-10 divide-y divide-zinc-100">
        {sorted.map((c, i) => {
          const pct = Math.round(c.pMet * 100);
          const strong = c.pMet >= 0.5;
          return (
            <motion.li
              key={c.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring, delay: 0.15 + i * 0.05 }}
              className="py-4"
            >
              <div className="flex items-baseline justify-between gap-6">
                <span className="text-sm text-zinc-800">{c.title}</span>
                <span className={`font-mono text-sm ${strong ? "text-emerald-700" : "text-zinc-400"}`}>{pct}%</span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                <motion.div
                  className={`h-full origin-left rounded-full ${strong ? "bg-emerald-600" : "bg-zinc-300"}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: c.pMet }}
                  transition={{ ...spring, delay: 0.25 + i * 0.05 }}
                />
              </div>
            </motion.li>
          );
        })}
      </motion.ul>

      <p className="mt-8 text-xs leading-relaxed text-zinc-500">
        Heuristic estimate against USCIS criteria, not legal advice. USCIS also weighs your record as a whole, and repeat runs can
        vary by a few points.
      </p>
    </motion.div>
  );
}

export function ResultPanel({
  result,
  error,
  loading,
}: {
  result: EvaluationResult | null;
  error: string;
  loading: boolean;
}) {
  return (
    <AnimatePresence mode="wait">
      {loading ? <Loading /> : error ? <ErrorState message={error} /> : result ? <Result result={result} /> : <Empty />}
    </AnimatePresence>
  );
}
