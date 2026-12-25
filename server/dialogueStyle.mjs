import { readFileSync } from "node:fs";

// Load the project's Skill bodies before serving requests or building.
function loadProjectSkill(name) {
  const path = "../skills/" + name + "/SKILL.md";
  try {
    const content = readFileSync(new URL(path, import.meta.url), "utf8");
    if (!/^---\r?\n[\s\S]*?\r?\n---\r?\n/.test(content)) throw new Error("invalid SKILL.md front matter");
    const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim();
    if (!body) throw new Error("empty Skill");
    return body;
  } catch (error) {
    throw new Error("Unable to load " + path, { cause: error });
  }
}

export const dialogueStyle = loadProjectSkill("didi-dialogue-style");
export const academicSceneGeneration = loadProjectSkill("academic-scene-generation");
