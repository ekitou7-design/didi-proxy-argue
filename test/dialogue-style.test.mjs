import assert from "node:assert/strict";
import test from "node:test";
import { dialogueStyle, academicSceneGeneration } from "../server/dialogueStyle.mjs";
import {
  buildAnalyzeChatPrompt, buildTestResultPrompt, buildTempChatPrompt,
  buildTempArguePrompt, buildTempScenarioPrompt, buildTrainingScorePrompt, buildRandomTrainingScenarioPrompt
} from "../server/prompts.mjs";
import { buildPersonaSkillReplyPrompt } from "../server/personaReplySkill.mjs";
import { buildTrainingGamePrompt, normalizeTrainingGameInput } from "../server/services/trainingGameService.mjs";
import { handleAcademicTrainingReply } from "../server/services/academicTrainingService.mjs";
import { initialTrainingSession } from "../src/data/mockData.js";

test("dialogue modes share the style Skill; academic scenarios are reviewed and never generated live", async () => {
  assert.match(dialogueStyle, /真人对话规则/);
  assert.ok(!dialogueStyle.startsWith("---"));
  assert.match(academicSceneGeneration, /简单校园情境/);
  assert.ok(!academicSceneGeneration.startsWith("---"));
  for (const { system } of [buildAnalyzeChatPrompt({}), buildTestResultPrompt({})]) {
    assert.ok(!system.includes(dialogueStyle));
  }
  const ordinary = normalizeTrainingGameInput({
    gameConfig: initialTrainingSession.gameConfig,
    messages: [{ role: "assistant", content: "不用计较吧。" }]
  });
  for (const prompt of [
    buildTempChatPrompt({}),
    buildTempArguePrompt({}),
    buildTempScenarioPrompt({}),
    buildPersonaSkillReplyPrompt({}),
    buildTrainingGamePrompt(ordinary),
    buildTrainingScorePrompt({}),
    buildRandomTrainingScenarioPrompt()
  ]) {
    assert.equal(prompt.system.split(dialogueStyle).length - 1, 1);
    assert.ok(!prompt.system.includes(academicSceneGeneration));
  }
  const library = await handleAcademicTrainingReply({ action: "start" }, async () => assert.fail("opening must not call AI"));
  assert.equal(library.source, "scene_library");
  assert.equal(library.scenes.length, 5);
  const answer = "我想先核对原始资料";
  const score = await handleAcademicTrainingReply({ action: "score", scene: library.scenes[0], answer }, async ({ system }) => {
    assert.ok(!system.includes(dialogueStyle));
    assert.ok(!system.includes(academicSceneGeneration));
    return { score: 1, evidence: answer };
  });
  assert.equal(score.source, "ai");
});
