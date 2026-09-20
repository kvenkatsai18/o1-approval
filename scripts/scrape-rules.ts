// Monthly: snapshot the official USCIS criteria pages so rule changes show up as a git diff.
// Review the diff, then hand-edit rules/*.json if the regulations changed.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { RuleSchema } from "../src/lib/schema";

async function main() {
  await mkdir("rules/sources", { recursive: true });

  for (const file of (await readdir("rules")).filter((f) => f.endsWith(".json"))) {
    const visa = file.replace(".json", "");
    const rule = RuleSchema.parse(JSON.parse(await readFile(`rules/${file}`, "utf8")));
    const html = await (await fetch(rule.source)).text();
    const text = html
      .replace(/<(script|style)[\s\S]*?<\/\1>/g, "")
      .replace(/<[^>]+>/g, "\n")
      .replace(/&nbsp;/g, " ")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .join("\n");
    await writeFile(`rules/sources/${visa}.txt`, text);
    console.log(`snapshotted ${visa}`);
  }
}

main();
