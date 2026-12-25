import assert from "node:assert/strict";
import test from "node:test";
import { dialogueStyle } from "../server/dialogueStyle.mjs";
import {
  buildAnalyzeChatPrompt, buildTestResultPrompt, buildTempChatPrompt,
  buildTempArguePrompt, buildTempScenarioPrompt, buildTrainingScorePrompt, buildRandomTrainingScenarioPrompt
} from "../server/prompts.mjs";
import { buildPersonaSkillReplyPrompt } from "../server/personaReplySkill.mjs";
import { buildTrainingGamePrompt, normalizeTrainingGameInput } from "../server/services/trainingGameService.mjs";
import { handleAcademicTrainingReply } from "../server/services/academicTrainingService.mjs";
import { initialTrainingSession } from "../src/data/mockData.js";

test("all four runtime modes use the same project dialogue skill", async () => {
  assert.match(dialogueStyle, /真人对话规则/);
  assert.ok(!dialogueStyle.startsWith("---"));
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
  ]) assert.equal(prompt.system.split(dialogueStyle).length - 1, 1);
  await handleAcademicTrainingReply({ action: "start" }, async ({ system }) => {
    assert.equal(system.split(dialogueStyle).length - 1, 1);
    return { scenes: Array.from({ length:5 }, (_,i) => ({title:"话题"+i,intro:"校园场景"+i,opponent:"同学"+i,opening:"你怎么看"+i})) };
  });
});
