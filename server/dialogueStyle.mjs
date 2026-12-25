import { readFileSync } from "node:fs";

// Load the project's single source of dialogue language rules at service startup.
const skillUrl = new URL("../skills/didi-dialogue-style/SKILL.md", import.meta.url);
let dialogueStyle;
try {
  const content = readFileSync(skillUrl, "utf8");
  if (!/^---\r?\n[\s\S]*?\r?\n---\r?\n/.test(content)) {
    throw new Error("invalid SKILL.md front matter");
  }
  dialogueStyle = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim();
  if (!dialogueStyle) throw new Error("empty language rules");
} catch (error) {
  throw new Error("Unable to load skills/didi-dialogue-style/SKILL.md", { cause: error });
}

export { dialogueStyle };
