import Link from "next/link";

export const metadata = { title: "Privacy and disclaimer - Threshold" };

const sections = [
  {
    title: "What this is",
    body: "Threshold gives an unofficial estimate of how closely a profile matches the published USCIS criteria for O-1A, O-1B, EB-1A, EB-1B, EB-2 and EB-2 NIW petitions. It is not legal advice, does not create an attorney-client relationship, and is not affiliated with or endorsed by USCIS or any government agency.",
  },
  {
    title: "How to read the percentage",
    body: "The percentage is a heuristic. An AI model scores how strongly the text you provide fits each criterion, and those scores are combined. It is not a prediction of a real approval rate. Claims are scored as written; nothing is verified, and links are not opened. USCIS weighs the whole record, and outcomes depend on evidence, the petitioner, and officer discretion. Talk to a qualified immigration attorney before filing.",
  },
  {
    title: "What happens to your data",
    body: "Text you paste and Word files you attach are sent to Vercel AI Gateway, which passes them to the Jev model from TypeSafe AI to be scored. This site does not save your input or results to a database or file. Your IP address is kept in server memory for a short time only to limit repeated requests. Hosting and AI providers may keep their own logs under their own policies, so avoid entering government ID numbers, passport details, or other highly sensitive data.",
  },
  {
    title: "Preview period",
    body: "This is a free preview available until September 25, 2026. It may change or be taken down after that date.",
  },
];

export default function Privacy() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-16 md:px-8">
      <Link href="/" className="font-mono text-xs uppercase tracking-widest text-zinc-500 hover:text-zinc-900">
        Back to Threshold
      </Link>
      <h1 className="mt-6 text-3xl font-semibold tracking-tighter text-zinc-900">Privacy and disclaimer</h1>
      <div className="mt-10 space-y-8">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-sm font-medium text-zinc-900">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">{s.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
