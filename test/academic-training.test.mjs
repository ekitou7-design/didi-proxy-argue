import assert from "node:assert/strict";
import test from "node:test";
import { handleAcademicTrainingReply } from "../server/services/academicTrainingService.mjs";
import {
  confirmAcademicPersonality, finishTrainingGame, handleTrainingSubmit, resetTrainingGame, startAcademicTraining
} from "../src/controllers/trainingController.js";
import TrainingPage from "../src/pages/TrainingPage.js";
import { TrainingDesktopContext } from "../src/layout/appLayout.js";
import { initialTrainingSession } from "../src/data/mockData.js";
import {
  academicScenarios, academicResults, academicFeedback, academicSessionSnapshot, academicTurnLimit, nearestAcademicPersonalities, settleAcademicPersonality, academicPersonalities
} from "../src/domain/academicPersonality.js";

const referenceVectors = [
  "51515", "11111", "34253", "11451", "31411", "54555", "45143", "51531",
  "14131", "55513", "15111", "11155", "41355", "44551", "45151", "11155",
  "35455", "11341", "55531", "34111", "14325", "11221", "11511", "31515"
];

test("24 target vectors match and the confirmation unlocks P12 and P16 independently", () => {
  const reached = new Set();
  for (const [index, vector] of referenceVectors.entries()) {
    const id = "P" + String(index + 1).padStart(2, "0");
    const candidates = nearestAcademicPersonalities([...vector].map(Number));
    if (vector === "11155") {
      assert.deepEqual(candidates.map((persona) => persona.id), ["P12", "P16"]);
      const app = makeApp({ gameState: "finished", academic: { candidates, persona: null } });
      confirmAcademicPersonality(app, "P01");
      assert.equal(app.state.training.academic.persona, null);
      confirmAcademicPersonality(app, id);
      assert.equal(app.state.training.academic.persona.id, id);
      reached.add(app.state.training.academic.persona.id);
    } else {
      assert.deepEqual(candidates.map((persona) => persona.id), [id]);
      reached.add(candidates[0].id);
    }
  }
  assert.equal(reached.size, 24);
  assert.throws(() => nearestAcademicPersonalities([1, 1, 1, 5, "5"]));
});

const scenario = academicScenarios[0];
const firstMessage = { role: "assistant", content: scenario.opening, sceneId: scenario.id };
const user = (content) => ({ role: "user", content });
const ai = (content) => ({ role: "assistant", content });
const answer = ["我先找一手资料", "列好计划再动手", "完成要求就交", "叫大家来一起分工", "心里慌就找同伴一起缓冲"].join("，");
const full = ["我先找一手资料", "列好计划再动手", "完成要求就交", "叫大家来一起分工", "心里慌就找同伴一起缓冲"].map((evidence, dimension) => ({ dimension, score: [1, 1, 1, 5, 5][dimension], evidence }));
const response = (observations = [], additional = {}) => async () => ({ reply: "咱们就事论事。", observations, ...additional });

function extend(messages, result, nextUser) {
  return [...messages, {
    role: "assistant", content: result.reply,
    ...(result.sceneId !== messages.findLast(({ sceneId }) => sceneId).sceneId ? { sceneId: result.sceneId } : {}),
    ...(result.narrator ? { narration: result.narrator } : {})
  }, user(nextUser)];
}

test("observe several dimensions in a single reply, reject invented or ambiguous evidence and never guess unknowns", async () => {
  const body = { sceneId: scenario.id, messages: [firstMessage, user("我先找一手资料。")] };
  const result = await handleAcademicTrainingReply(body, response([
    full[0],
    { dimension: 1, score: 4, evidence: "我根本没说过" },
    { dimension: 2, score: 9, evidence: full[0].evidence },
    { dimension: 3, score: 5, evidence: scenario.opening },
    { dimension: 4, score: "5", evidence: full[0].evidence }
  ]));
  assert.deepEqual(result.observations, [full[0]]);
  assert.equal(result.finished, false);
  assert.deepEqual(academicResults(result.observations).map(({ score }) => score), [1, null, null, null, null]);
  const lowInfo = await handleAcademicTrainingReply({ sceneId: scenario.id, messages: [firstMessage, user("我不知道")] },
    response(full.map((item) => ({ ...item, evidence: "我不知道" }))));
  assert.deepEqual(lowInfo.observations, []);
  const duplicate = await handleAcademicTrainingReply(body, response(full.map((item) => ({ ...item, evidence: full[0].evidence }))));
  assert.ok(duplicate.observations.length < 5);
  assert.equal(duplicate.finished, false);
});

test("even with five axes on turn one, switch to another day and finish no sooner than turn three", async () => {
  let messages = [firstMessage, user(answer)];
  const first = await handleAcademicTrainingReply({ sceneId: scenario.id, messages }, response(full));
  assert.equal(first.finished, false);
  assert.equal(first.observations.length, 5);
  assert.notEqual(first.sceneId, scenario.id);
  assert.match(first.narrator, /第 2 天/);
  messages = extend(messages, first, "可以先看看大家怎么想");
  const second = await handleAcademicTrainingReply({ sceneId: first.sceneId, observations: first.observations, messages }, response([]));
  assert.equal(second.finished, false);
  messages = extend(messages, second, "我也愿意听听不同建议");
  const third = await handleAcademicTrainingReply({ sceneId: second.sceneId, observations: second.observations, messages }, response([]));
  assert.equal(third.finished, true);
  assert.equal(third.insufficient, false);
  assert.deepEqual(nearestAcademicPersonalities(academicResults(third.observations).map(({ score }) => score)).map(({ id }) => id), ["P12", "P16"]);
});

test("completed agreement changes the real setting and preserves earlier evidence instead of retrying the old question", async () => {
  const paper = academicScenarios.find(({ id }) => id === "paper");
  const messages = [
    { role: "assistant", content: paper.opening, sceneId: paper.id }, user("我不删数据，我会八点前把原始记录核对完。"),
    ai("那就这么定。"), user("好的。")
  ];
  const result = await handleAcademicTrainingReply({ sceneId: paper.id, messages }, response([
    { dimension: 0, score: 1, evidence: "把原始记录核对完" }
  ], { reply: "别光说好，你到底删不删？" }));
  assert.equal(result.observations[0].evidence, "把原始记录核对完");
  assert.notEqual(result.sceneId, paper.id);
  assert.match(result.narrator, /第 2 天/);
  assert.doesNotMatch(result.reply, /删不删|别光说好|八点/);
  assert.equal(result.replySource, "current_game_config");
  const nextMessages = extend(messages, result, "这次我想直接做个示范试试。");
  const next = await handleAcademicTrainingReply({ sceneId: result.sceneId, messages: nextMessages, observations: result.observations }, response([
    { dimension: 1, score: 4, evidence: "直接做个示范试试" }
  ]));
  assert.equal(next.observations.length, 2);
  assert.equal(academicResults(next.observations)[1].score, 4);
});

test("animated changes reflect only actual first observations or updated scores", () => {
  assert.deepEqual(academicFeedback([], [{ dimension: 0, score: 4 }, { dimension: 1, score: 5 }, { dimension: 2, score: 3 }]), [
    { dimension: 0, delta: 1, score: 4, first: true },
    { dimension: 1, delta: 2, score: 5, first: true },
    { dimension: 2, delta: 0, score: 3, first: true }
  ]);
  assert.deepEqual(academicFeedback([{ dimension: 0, score: 4 }, { dimension: 1, score: 2 }], [{ dimension: 0, score: 4 }, { dimension: 1, score: 1 }]), [
    { dimension: 1, delta: -1, score: 1, first: false }
  ]);
});

test("eight-turn ceiling always matches a real personality without making up observations", async () => {
  const messages = [firstMessage, user("我先找一手资料。")];
  for (let i = 1; i < academicTurnLimit; i++) messages.push(ai("请继续看看。"), user("好的"));
  const result = await handleAcademicTrainingReply({ sceneId: scenario.id, messages }, response([full[0]]));
  assert.equal(result.finished, true);
  assert.equal(result.insufficient, true);
  assert.equal(result.observations.length, 1);
  assert.deepEqual(academicResults(result.observations).map(({ score }) => score), [1, null, null, null, null]);
  const matched = settleAcademicPersonality({ observations: result.observations });
  assert.ok(academicPersonalities.includes(matched.persona));
  assert.equal(matched.persona.target[0], 1);
  assert.deepEqual(matched.observations, [full[0]]);
});

test("controller retries original input, restores pending refresh and renders early complete or insufficient outcomes", async (t) => {
  let fetchCount = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(url, "/api/training/academic-reply");
    assert.equal(body.messages.length, fetchCount >= 2 ? (fetchCount - 1) * 2 + 2 : 2);
    assert.equal("stage" in body, false);
    assert.equal("difficulty" in body, false);
    fetchCount++;
    if (fetchCount === 1) return Response.json({ error: "分析失败" }, { status: 502 });
    const result = await handleAcademicTrainingReply(body, response(fetchCount === 2 ? full : []));
    return Response.json(result);
  });
  t.mock.method(console, "error", () => {});
  const original = { ...structuredClone(initialTrainingSession), chatHistories: [] };
  const app = makeApp(original);
  const emitted = [];
  app.showAcademicFeedback = (changes) => emitted.push(changes);
  startAcademicTraining(app);
  app.state.training.input = answer;
  await handleTrainingSubmit(app);
  assert.equal(app.state.training.input, answer);
  assert.equal(emitted.length, 0);
  assert.equal(app.state.training.messages.length, 1);
  const snapshot = academicSessionSnapshot({ ...app.state.training, isSubmitting: true, input: "", messages: [...app.state.training.messages, user(answer)] });
  assert.equal(snapshot.isSubmitting, false);
  assert.equal(snapshot.input, answer);
  assert.equal(snapshot.messages.length, 1);
  await handleTrainingSubmit(app);
  assert.equal(app.state.training.gameState, "playing");
  assert.equal(app.state.training.academic.observations.length, 5);
  assert.equal(emitted.length, 1);
  assert.equal(emitted[0].length, 5);
  assert.doesNotMatch(TrainingPage(app.state.training), /第 \d+ \/ \d+ 题|难度 · 对话题数/);
  assert.match(TrainingPage(app.state.training), /第 2 天/);
  const restored = JSON.parse(JSON.stringify(academicSessionSnapshot(app.state.training)));
  assert.deepEqual(restored.academic.observations, full);
  app.state.training = restored;
  for (const content of ["我会考虑一下大家的意见。", "可以再商量。"]) {
    app.state.training.input = content;
    await handleTrainingSubmit(app);
  }
  assert.equal(app.state.training.gameState, "finished");
  assert.match(TrainingPage(app.state.training), /哪句话更像你/);
  assert.equal(app.state.training.academic.persona.id, "P12");
  assert.match(TrainingPage(app.state.training), /兔个圆满/);
  assert.match(TrainingPage(app.state.training), /保存为专属嘴替/);
  confirmAcademicPersonality(app, "P16");
  assert.match(TrainingPage(app.state.training), /气氛发动机/);
  assert.doesNotMatch(TrainingPage(app.state.training), /哪句话更像你/);
  resetTrainingGame(app);
  assert.deepEqual(app.state.training, original);
  startAcademicTraining(app);
  await finishTrainingGame(app);
  assert.equal(app.state.training.gameState, "finished");
  assert.ok(academicPersonalities.includes(app.state.training.academic.persona));
  assert.deepEqual(app.state.training.academic.observations, []);
  assert.match(TrainingPage(app.state.training), /娱乐默认匹配/);
  assert.match(TrainingPage(app.state.training), /保存为专属嘴替/);
  assert.match(TrainingPage(app.state.training), /灰点：暂未观察/);
  assert.doesNotMatch(TrainingPage(app.state.training), /不能确定人格|你说：「/);
});

test("ordinary training settings remain; academic opens directly and actors and text escape render", () => {
  const session = structuredClone(initialTrainingSession);
  assert.match(TrainingPage(session), /普通吵架训练/);
  assert.match(TrainingPage(session), /data-action="start-academic-training"/);
  assert.doesNotMatch(TrainingPage(session), /本局配置|对话题数/);
  assert.equal(TrainingDesktopContext(session), "");
  const ordinary = { ...session, trainingMode: "ordinary" };
  assert.match(TrainingPage(ordinary), /本局配置/);
  assert.match(TrainingPage(ordinary), /难度/);
  assert.match(TrainingDesktopContext(ordinary), /本局配置|剧情/);
  const app = makeApp(session);
  startAcademicTraining(app);
  const initialId = app.state.training.academic.sceneId;
  const second = academicScenarios.find(({ id }) => id !== initialId);
  app.state.training.academic.sceneId = second.id;
  app.state.training.messages.push(user("好"), {
    role: "assistant", content: second.opening, sceneId: second.id, narration: "<script>alert(1)</script>", source: "ai"
  });
  const rendered = TrainingPage(app.state.training);
  assert.match(rendered, /class="academic-narration">&lt;script&gt;/);
  assert.doesNotMatch(rendered, /<script>alert/);
  assert.ok(rendered.includes(academicScenarios.find(({ id }) => id === initialId).opponent));
  assert.ok(rendered.includes(second.opponent));
});

function makeApp(training) {
  return { state: { training }, setState(update) { Object.assign(this.state, update); } };
}

test("manual matching and legacy finished snapshot recover a result without changing evidence", async () => {
  const app = makeApp(structuredClone(initialTrainingSession));
  startAcademicTraining(app);
  app.state.training.academic.observations = [full[0]];
  app.state.training.messages.push(user(full[0].evidence), ai("行，那就按这个来。"));
  await finishTrainingGame(app);
  const result = app.state.training;
  assert.equal(result.academic.persona.target[0], 1);
  assert.match(TrainingPage(result), /保存为专属嘴替/);
  assert.match(TrainingPage(result), /思考路径 · 1 \/ 5/);
  assert.match(TrainingPage(result), /我先找一手资料/);
  assert.match(TrainingPage(result), /灰点：暂未观察/);
  assert.deepEqual(academicResults(result.academic.observations).map(({ score }) => score), [1, null, null, null, null]);
  const legacy = JSON.parse(JSON.stringify(result));
  legacy.academic.persona = null;
  legacy.academic.candidates = [];
  const restored = academicSessionSnapshot(legacy);
  assert.equal(restored.academic.persona.id, result.academic.persona.id);
  assert.deepEqual(restored.academic.observations, legacy.academic.observations);
  assert.deepEqual(restored.messages, legacy.messages);
  assert.match(TrainingPage(restored), /保存为专属嘴替/);
  const alreadyDone = { ...legacy, academic: { ...legacy.academic, persona: academicPersonalities[15] } };
  assert.equal(academicSessionSnapshot(alreadyDone).academic.persona.id, "P16");
  assert.equal(academicSessionSnapshot(structuredClone(initialTrainingSession)), null);
});
