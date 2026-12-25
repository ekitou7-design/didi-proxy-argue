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
  academicResults, academicFeedback, academicSessionSnapshot, academicTurnLimit, nearestAcademicPersonalities, settleAcademicPersonality, academicPersonalities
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

const sceneList = [
  { title: "核对引用", intro: "上午组会之前，同学想只用二手资料。", opponent: "同学甲", opening: "这篇综述里不是都写了吗？" },
  { title: "实验准备", intro: "次日实验台旁，器材已经摆好。", opponent: "同学乙", opening: "别排计划了，咱们现在直接试！" },
  { title: "新题目", intro: "周三翻阅资料时出现一个新方向。", opponent: "同学丙", opening: "这点跟课题没关系，还要继续查吗？" },
  { title: "小组作业", intro: "周四的小组任务少一个人负责整理。", opponent: "同学丁", opening: "我那部分不写了，你们帮我补上吧。" },
  { title: "答辩前夕", intro: "周五的答辩越来越近，你还没准备完。", opponent: "同学戊", opening: "明天就答辩了，你还想让大家等你？" }
];
const answer = ["我先找一手资料", "列好计划再动手", "完成要求就交", "叫大家来一起分工", "心里慌就找同伴一起缓冲"];
const scores = [1, 1, 1, 5, 5];
const user = (content) => ({ role: "user", content });
const ai = (content) => ({ role: "assistant", content });
function makeApp(training) {
  return { state: { training }, setState(update) { Object.assign(this.state, update); } };
}
async function openGame(recentThemes = []) {
  return handleAcademicTrainingReply({ action: "start", recentThemes }, async ({ system, user }) => {
    assert.match(system, /玩家不需要任何专业知识/);
    assert.match(system, /最多45字符/);
    assert.match(system, /最多35字符/);
    assert.match(system, /每幕必须有明确冲突/);
    assert.match(system, /不能只是普通任务咨询/);
    const { plan } = JSON.parse(user);
    assert.equal(new Set(plan.map(({ dimension }) => dimension)).size, 5);
    assert.equal(new Set(plan.map(({ theme }) => theme)).size, 5);
    assert.ok(plan.every(({ theme }) => !recentThemes.includes(theme)));
    return { scenes: sceneList };
  });
}

test("AI generates five independent scenes with randomized dimension coverage, distinct themes and actors", async () => {
  const { scenes } = await openGame();
  assert.equal(scenes.length, 5);
  assert.deepEqual(scenes.map(({ dimension }) => dimension).sort(), [0, 1, 2, 3, 4]);
  assert.equal(new Set(scenes.map(({ id }) => id)).size, 5);
  assert.equal(new Set(scenes.map(({ opponent }) => opponent)).size, 5);
  assert.equal(scenes[0].opening, sceneList[0].opening);
  const next = await openGame(scenes.map(({ theme }) => theme));
  assert.ok(next.scenes.every(({ theme }) => !scenes.some((old) => old.theme === theme)));
  await assert.rejects(handleAcademicTrainingReply({ action: "start" }, async () => ({ scenes: Array(5).fill(sceneList[0]) })), /场景过长或重复/);
  await assert.rejects(handleAcademicTrainingReply({ action: "start" }, async () => ({ scenes: [] })), /数量不正确/);
  await assert.rejects(handleAcademicTrainingReply({ action: "start" }, async () => ({ scenes: sceneList.map((scene, i) => i === 0 ? { ...scene, opening: "你怎么看？" } : scene) })), /缺少具体分歧/);
  await assert.rejects(handleAcademicTrainingReply({ action: "start" }, async () => ({ scenes: sceneList.map((scene, i) => i === 0 ? { ...scene, intro: "字".repeat(46) } : scene) })), /场景过长或重复/);
  await assert.rejects(handleAcademicTrainingReply({ action: "start" }, async () => ({ scenes: sceneList.map((scene, i) => i === 0 ? { ...scene, opening: "字".repeat(36) } : scene) })), /场景过长或重复/);
});

test("one independent answer scores only its assigned axis; no antagonist reply and no fabricated evidence", async () => {
  const scene = { ...sceneList[0], dimension: 0 };
  const result = await handleAcademicTrainingReply({ action: "score", scene, answer: answer[0] }, async ({ system, user }) => {
    const input = JSON.parse(user);
    assert.match(system, /不需要接话、反驳、追问/);
    assert.match(system, /思考路径/);
    assert.equal(input.answer, answer[0]);
    return { score: 1, evidence: answer[0], reply: "别找了" };
  });
  assert.deepEqual(result, { source: "ai", observation: { dimension: 0, score: 1, evidence: answer[0] } });
  for (const [said, evidence] of [[answer[0], "我根本没说过"], ["我不知道", "我不知道"], ["好的", "好的"], [answer[0], scene.opening]]) {
    const result = await handleAcademicTrainingReply({ action: "score", scene, answer: said }, async () => ({ score: 5, evidence }));
    assert.equal(result.observation, null);
  }
  assert.equal((await handleAcademicTrainingReply({ action: "score", scene, answer: answer[0] }, async () => ({ score: null, evidence: "" }))).observation, null);
  await assert.rejects(handleAcademicTrainingReply({ action: "score", scene, answer: answer[0] }, async () => ({ score: 9, evidence: answer[0] })), /评分格式/);
});

test("score animation derives only from actual observed points, not guessed variables", () => {
  assert.deepEqual(academicFeedback([], [{ dimension: 0, score: 4 }, { dimension: 1, score: 5 }, { dimension: 2, score: 3 }]), [
    { dimension: 0, delta: 1, score: 4, first: true },
    { dimension: 1, delta: 2, score: 5, first: true },
    { dimension: 2, delta: 0, score: 3, first: true }
  ]);
  assert.deepEqual(academicFeedback([{ dimension: 0, score: 4 }], [{ dimension: 0, score: 4 }]), []);
});

test("five rounds switch scenes, preserve answers on failure, emit one score each, guarantee a result", async (t) => {
  let startCount = 0, scoreCount = 0;
  const emitted = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "/api/training/academic-reply");
    const body = JSON.parse(options.body);
    if (body.action === "start") {
      startCount++;
      if (startCount === 1) return Response.json({ error: "场景生成失败" }, { status: 502 });
      return Response.json(await openGame(body.recentThemes));
    }
    assert.equal(body.action, "score");
    assert.equal("messages" in body, false);
    scoreCount++;
    if (scoreCount === 1) return Response.json({ error: "本轮分析失败" }, { status: 502 });
    return Response.json(await handleAcademicTrainingReply(body, async () => ({
      score: scores[body.scene.dimension], evidence: body.answer
    })));
  });
  t.mock.method(console, "error", () => {});
  const original = { ...structuredClone(initialTrainingSession), chatHistories: [] };
  const app = makeApp(original);
  app.showAcademicFeedback = (changes) => emitted.push(changes);
  await startAcademicTraining(app);
  assert.match(TrainingPage(app.state.training), /重新生成场景/);
  assert.equal(app.state.training.isSubmitting, false);
  await startAcademicTraining(app);
  const scenes = app.state.training.academic.scenes;
  assert.equal(scenes.length, 5);
  assert.match(TrainingPage(app.state.training), /第 1 \/ 5 回合/);
  assert.equal(app.state.training.messages.length, 1);
  const firstAnswer = answer[scenes[0].dimension];
  app.state.training.input = firstAnswer;
  await handleTrainingSubmit(app);
  assert.equal(app.state.training.input, firstAnswer);
  assert.equal(app.state.training.messages.length, 1);
  assert.equal(emitted.length, 0);
  const snapshot = academicSessionSnapshot({ ...app.state.training, isSubmitting: true, input: "", messages: [...app.state.training.messages, user(firstAnswer)] });
  assert.equal(snapshot.input, firstAnswer);
  assert.equal(snapshot.messages.length, 1);
  assert.equal(snapshot.isSubmitting, false);
  for (const [index, scene] of scenes.entries()) {
    app.state.training.input = answer[scene.dimension];
    assert.ok(TrainingPage(app.state.training).includes(scene.opening));
    await handleTrainingSubmit(app);
    assert.equal(app.state.training.academic.sceneIndex, index + 1);
    assert.deepEqual(emitted.at(-1), [{ dimension: scene.dimension, delta: scores[scene.dimension] - 3, score: scores[scene.dimension], first: true }]);
    if (index < 4) {
      assert.equal(app.state.training.gameState, "playing");
      const html = TrainingPage(app.state.training);
      assert.match(html, new RegExp("第 " + (index + 2) + " / 5 回合"));
      assert.ok(html.includes(scenes[index+1].opening));
      assert.ok(html.includes(scenes[index+1].intro));
      assert.ok(!html.includes(scene.opening));
      assert.equal(app.state.training.messages.length, (index + 1) * 2 + 1);
      app.state.training = JSON.parse(JSON.stringify(academicSessionSnapshot(app.state.training)));
    }
  }
  assert.equal(app.state.training.gameState, "finished");
  assert.equal(app.state.training.messages.length, 10);
  assert.equal(app.state.training.academic.persona.id, "P12");
  assert.deepEqual(academicResults(app.state.training.academic.observations).map(({ score }) => score), scores);
  assert.match(TrainingPage(app.state.training), /兔个圆满/);
  confirmAcademicPersonality(app, "P16");
  assert.match(TrainingPage(app.state.training), /气氛发动机/);
  assert.doesNotMatch(TrainingPage(app.state.training), /哪句话更像你/);
  assert.equal(startCount, 2);
  assert.equal(scoreCount, 6);
  resetTrainingGame(app);
  assert.deepEqual(app.state.training, original);
  await startAcademicTraining(app);
  await finishTrainingGame(app);
  assert.ok(academicPersonalities.includes(app.state.training.academic.persona));
  assert.deepEqual(app.state.training.academic.observations, []);
  assert.match(TrainingPage(app.state.training), /娱乐默认匹配|保存为专属嘴替/);
});

test("five rounds with no evidence still end with a concrete match; old finished outcomes recover", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const body = JSON.parse(options.body);
    return Response.json(body.action === "start" ? await openGame() : { source: "ai", observation: null });
  });
  const app = makeApp(structuredClone(initialTrainingSession));
  await startAcademicTraining(app);
  for (let i=0; i<academicTurnLimit; i++) {
    app.state.training.input="好";
    await handleTrainingSubmit(app);
  }
  assert.equal(app.state.training.gameState, "finished");
  assert.equal(app.state.training.messages.length, 10);
  assert.equal(app.state.training.academic.observations.length, 0);
  assert.ok(academicPersonalities.includes(app.state.training.academic.persona));
  assert.match(TrainingPage(app.state.training), /灰点：暂未观察/);
  assert.match(TrainingPage(app.state.training), /保存为专属嘴替/);
  const legacy = structuredClone(app.state.training);
  delete legacy.academic.scenes;
  legacy.academic.persona = null;
  legacy.academic.observations = [{ dimension:0,score:1,evidence:answer[0] }];
  const restored = academicSessionSnapshot(legacy);
  assert.equal(restored.academic.persona.target[0], 1);
  assert.deepEqual(academicResults(restored.academic.observations).map(({score})=>score), [1,null,null,null,null]);
  assert.deepEqual(restored.academic.observations, legacy.academic.observations);
  assert.equal(academicSessionSnapshot({...legacy, gameState:"playing"}).gameState, "finished");
  assert.equal(academicSessionSnapshot(structuredClone(initialTrainingSession)), null);
});

test("ordinary training is unchanged and generated scene narration is escaped", () => {
  const session = structuredClone(initialTrainingSession);
  assert.match(TrainingPage(session), /普通吵架训练/);
  assert.match(TrainingPage(session), /data-action="start-academic-training"/);
  assert.doesNotMatch(TrainingPage(session), /本局配置/);
  assert.equal(TrainingDesktopContext(session), "");
  const ordinary = { ...session, trainingMode: "ordinary" };
  assert.match(TrainingPage(ordinary), /本局配置/);
  assert.match(TrainingPage(ordinary), /难度/);
  assert.match(TrainingDesktopContext(ordinary), /本局配置|剧情/);
  const scene = {...sceneList[0], id:"round-1", dimension:0};
  const game = {...session, gameState:"playing", trainingMode:"academic", messages:[{role:"assistant", sceneId:scene.id, content:scene.opening, narration:"<script>alert(1)</script>"}], academic:{scenes:[scene], sceneIndex:0, observations:[]}};
  assert.match(TrainingPage(game), /class="academic-narration">&lt;script&gt;/);
  assert.doesNotMatch(TrainingPage(game), /<script>alert/);
  assert.ok(TrainingPage(game).includes(scene.opponent));
});
