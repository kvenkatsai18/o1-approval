import { extractText, getDocumentProxy } from "unpdf";
import { evaluateProfile } from "@/lib/evaluate";
import { VISAS, type Visa } from "@/lib/schema";

export const maxDuration = 60;

export async function POST(req: Request) {
  const form = await req.formData();
  const visa = String(form.get("visa"));
  if (!VISAS.includes(visa as Visa)) return Response.json({ error: "Unknown visa" }, { status: 400 });

  let profile = String(form.get("text") ?? "");
  for (const file of form.getAll("files")) {
    if (!(file instanceof File) || file.size === 0) continue;
    if (file.name.toLowerCase().endsWith(".pdf")) {
      const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
      const { text } = await extractText(pdf, { mergePages: true });
      profile += `\n\n${text}`;
    } else {
      profile += `\n\n${await file.text()}`;
    }
  }
  if (profile.trim().length < 50) return Response.json({ error: "Add more profile data" }, { status: 400 });

  try {
    return Response.json(await evaluateProfile(visa as Visa, profile));
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Evaluation failed" }, { status: 502 });
  }
}
