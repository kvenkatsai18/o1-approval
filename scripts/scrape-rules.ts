// Monthly: snapshot the official USCIS criteria pages so rule changes show up as a git diff.
// Review the diff, then hand-edit rules/*.json if the regulations changed.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { RuleSchema } from "../src/lib/schema";

const VISAS = ["o1a", "o1b", "eb1a", "eb2-niw"];
async function main() {
  await mkdir("rules/sources", { recursive: true });

for (const visa of VISAS) {
  const rule = RuleSchema.parse(JSON.parse(await readFile(`rules/${visa}.json`, "utf8")));
  const html = await (await fetch(rule.source)).text();
  const text = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&nbsp;/g, " ")
    .split("\n").map((l) => l.trim()).filter(Boolean).join("\n");
  await writeFile(`rules/sources/${visa}.txt`, text);
  console.log(`snapshotted ${visa}`);
}
}

main();
