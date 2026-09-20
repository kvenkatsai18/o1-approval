import mammoth from "mammoth";
import { evaluateProfile, MAX_CHARS } from "@/lib/evaluate";
import { checkRate } from "@/lib/rate-limit";
import { VISAS, type Visa } from "@/lib/schema";

export const maxDuration = 60;

const SUNSET = Date.parse(process.env.SUNSET_AT ?? "2026-09-26T00:00:00Z");
const MAX_BODY = 20 * 1024 * 1024;
const MAX_FILES = 5;
const MAX_FILE = 5 * 1024 * 1024;

const fail = (error: string, status: number, headers?: HeadersInit) => Response.json({ error }, { status, headers });

const isDocx = async (file: File) => {
  if (!file.name.toLowerCase().endsWith(".docx")) return false;
  const magic = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  return magic[0] === 0x50 && magic[1] === 0x4b; // "PK": .docx is a zip container
};

export async function POST(req: Request) {
  if (Date.now() >= SUNSET) return fail("The free preview has ended.", 503);

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BODY) return fail("Upload is too large. Keep it under 20 MB in total.", 413);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const limit = checkRate(ip);
  if (!limit.ok) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfter / 60));
    return fail(`Too many evaluations. Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`, 429, {
      "Retry-After": String(limit.retryAfter),
    });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Could not read the request.", 400);
  }

  if (String(form.get("website") ?? "") !== "") return fail("Request rejected.", 400); // honeypot
  if (form.get("consent") !== "on") return fail("Please accept the notice before submitting.", 400);

  const visa = String(form.get("visa"));
  if (!VISAS.includes(visa as Visa)) return fail("Choose a visa category.", 400);

  const text = String(form.get("text") ?? "");
  if (text.length > MAX_CHARS) return fail("Pasted text is too long. Keep it under 100,000 characters.", 400);

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_FILES) return fail(`Attach at most ${MAX_FILES} files.`, 400);

  let profile = text;
  for (const file of files) {
    if (file.size > MAX_FILE) return fail(`${file.name} is over 5 MB.`, 413);
    if (!(await isDocx(file))) return fail(`${file.name} is not a Word (.docx) file. Only .docx uploads are accepted.`, 400);
    try {
      const { value } = await mammoth.extractRawText({ buffer: Buffer.from(await file.arrayBuffer()) });
      if (value.trim().length === 0) return fail(`${file.name} has no readable text.`, 400);
      profile += `\n\n${value}`;
    } catch {
      return fail(`${file.name} could not be read. Save it again as a .docx file.`, 400);
    }
  }
  if (profile.trim().length < 50) return fail("Add more detail about your record (at least a few sentences).", 400);

  try {
    return Response.json(await evaluateProfile(visa as Visa, profile));
  } catch (e) {
    // Log only the error type and status. The full error object embeds the user's submitted text.
    const err = e as { name?: string; statusCode?: number };
    console.error("evaluate failed", err.name ?? "Error", err.statusCode ?? "");
    return fail("The evaluation service is busy or unavailable. Please try again in a minute.", 502);
  }
}
