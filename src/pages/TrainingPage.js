import { academicDimensions, academicOpponent, academicScenarios, academicResults, academicTendency, settleAcademicPersonality } from "../domain/academicPersonality.js";
import { toneOptions, trainingDifficultyOptions, trainingGoalOptions } from "../data/mockData.js";
import { ChatBubble } from "../components/ChatBubble.js";
import { AiSourceBadge } from "../utils/aiSource.js";
import { escapeAttr, escapeHtml } from "../utils/html.js";
import { getMessageContent } from "../utils/messageModel.js";
import { normalizeTrainingRoleName } from "../domain/trainingNicknames.js";

ensureImportMetaEnv();

export default function TrainingPage(session) {
  if (session.gameState === "finished") return TrainingFinishedPage(session);
  if (session.gameState === "playing") return TrainingPlayingPage(session);
  return TrainingIdlePage(session);
}

function TrainingIdlePage(session) {
  if (!session.trainingMode) {
    return `
      <div class="page training-mode-lobby">
        <header class="training-lobby-heading">
          <span class="training-lobby-kicker">TRAINING ARENA <i></i> 对战大厅</span>
          <h2>今天想怎么吵？</h2>
          <p>选择你的训练模式，和 AI 同学过几招。</p>
        </header>
        <div class="training-lobby-modes">
          <button class="training-lobby-card training-lobby-ordinary" data-chip-session="training" data-chip-field="trainingMode" data-chip-value="ordinary">
            <span class="training-lobby-card-top"><b>01</b> 经典玩法</span>
            <svg class="training-lobby-art" viewBox="0 0 240 140" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
              <path d="M24 24l-9-9m190 99 15 9M15 52H6m220 26h10" opacity=".65"/>
              <path fill="#ef4b2f" d="m115 23 2-19 15 13 14-11 1 20 23 2-16 14 10 17-22-4-9 19-9-19-22 7 10-19-18-15z"/>
              <path fill="#21140f" d="M19 72q0-39 50-39h13q50 0 50 38v8q0 37-45 37H59l-24 13 6-20Q19 98 19 72Z" transform="translate(4 4)"/>
              <path fill="#fffdf7" d="M19 72q0-39 50-39h13q50 0 50 38v8q0 37-45 37H59l-24 13 6-20Q19 98 19 72Z"/>
              <path d="M45 65h61M45 79h47M45 93h35"/>
              <path fill="#21140f" d="M134 49q0-27 35-27h16q34 0 34 27v10q0 28-30 28l-2 16-21-16q-32 0-32-28Z" transform="translate(4 4)"/>
              <path fill="#ffe06a" d="M134 49q0-27 35-27h16q34 0 34 27v10q0 28-30 28l-2 16-21-16q-32 0-32-28Z"/>
              <path d="M176 38v22m0 10v2" stroke-width="6"/>
            </svg>
            <strong>普通吵架训练</strong>
            <span class="training-lobby-copy">自定场景、角色和目标，<br>练出你的回怼能力。</span>
            <span class="training-lobby-cta">进入训练 <b aria-hidden="true">↗</b></span>
          </button>
          <button class="training-lobby-card training-lobby-academic" data-action="start-academic-training">
            <span class="training-lobby-card-top"><b>02</b> 24种人格 · 新玩法</span>
            <svg class="training-lobby-art" viewBox="0 0 240 140" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
              <path d="m34 24 3-10 4 10 10 4-10 3-4 11-3-11-10-3z" fill="#ffe06a"/>
              <path d="m203 100 3-9 4 9 9 4-9 3-4 10-3-10-9-3z" fill="#ffe06a"/>
              <path fill="#21140f" d="M18 65q32-9 64 1l38 13 38-13q32-10 64-1v57q-32-9-65 0l-37 10-37-10q-32-9-65 0Z" transform="translate(4 4)"/>
              <path fill="#fffdf7" d="M18 60q32-9 64 1l38 13 38-13q32-10 64-1v57q-32-9-65 0l-37 10-37-10q-32-9-65 0Z"/>
              <path d="M120 74v53M36 78q23-1 52 9m-52 5q23-1 52 9m64-14q26-9 52-9m-52 23q26-9 52-9"/>
              <path fill="#21140f" d="M72 13h90q20 0 20 19v11q0 20-20 20h-33l-17 17 1-17H72q-20 0-20-20V32q0-19 20-19Z" transform="translate(4 4)"/>
              <path fill="#c7f0c2" d="M72 13h90q20 0 20 19v11q0 20-20 20h-33l-17 17 1-17H72q-20 0-20-20V32q0-19 20-19Z"/>
              <circle cx="91" cy="38" r="5" fill="#21140f" stroke="none"/><circle cx="117" cy="38" r="5" fill="#21140f" stroke="none"/><circle cx="143" cy="38" r="5" fill="#21140f" stroke="none"/>
            </svg>
            <strong>学术人格挑战</strong>
            <span class="training-lobby-copy">五个独立的校园场景，<br>每幕接一句，聊出你的学术人格。</span>
            <span class="training-lobby-cta">开始挑战 <b aria-hidden="true">↗</b></span>
          </button>
        </div>
      </div>
    `;
  }
  const back = `<button class="tiny-button training-back-button" data-chip-session="training" data-chip-field="trainingMode" data-chip-value="" ${session.scenarioStatus === "loading" ? "disabled" : ""}>返回选择模式</button>`;
  if (session.trainingMode === "ordinary") {
    const config = getGameConfig(session);
    return `
      <div class="page training-game-page training-idle-page">
        ${back}
        ${TrainingStartSettings(session, config)}
        ${TrainingDevDebugPanel(session, config)}
      </div>
    `;
  }
  return `
    <div class="page training-game-page training-idle-page">
      ${back}
      <section class="realtime-settings-card training-settings-card training-setup-card">
        <div class="card-title-row">
          <div>
            <h2>学术人格挑战</h2>
            <p>五个随机的校园场景，每个场景只需回复一句，看看你是哪种学术人格。</p>
          </div>
        </div>
        <button class="primary-button compact-full-button" data-action="start-academic-training">直接开始挑战</button>
      </section>
    </div>
  `;
}

function TrainingSetupStatus(session, config) {
  return `
    <section class="realtime-settings-card training-settings-card training-setup-card">
      <div class="training-setup-status">
        <div>
          <span class="persona-kicker">本局训练预览</span>
          <h2>${escapeHtml(trainingStoryValue(config) || "还没有本局剧情")}</h2>
          <p>${escapeHtml(formatGoals(config.trainingGoals))} · ${escapeHtml(difficultyLabel(config.difficulty))}</p>
        </div>
        <div class="training-status-actions">
          <button class="secondary-button warm compact-action" data-action="generate-random-training-scenario" data-tour="training-generate" ${session.scenarioStatus === "loading" ? "disabled" : ""}>
            ${session.scenarioStatus === "loading" ? "生成中..." : "随机开一局"}
          </button>
          <button class="secondary-button compact-action" data-action="generate-preset-training-scenario" ${session.scenarioStatus === "loading" ? "disabled" : ""}>按我的设定生成</button>
          <button class="primary-button compact-action" data-action="start-training-game" data-tour="training-start" ${session.scenarioStatus === "loading" ? "disabled" : ""}>开始对练</button>
        </div>
      </div>
      ${session.scenarioMessage ? `<p class="section-note compact-status-note">${escapeHtml(session.scenarioMessage)}</p>` : ""}
    </section>
  `;
}

function TrainingStartSettings(session, config) {
  return `
    <section class="training-start-settings">
      <div class="card-title-row">
        <div>
          <span class="persona-kicker">本局配置</span>
          <h2>创建一局训练</h2>
        </div>
      </div>

      ${TrainingTextArea(
        "本局剧情",
        "training.gameConfig.contextSummary",
        trainingStoryValue(config),
        "描述这局发生了什么、双方关系、冲突事件和当前局面。"
      )}

      <div class="training-setting-group">
        <h3>我想守住的主线</h3>
        ${TrainingTextArea("主线", "training.gameConfig.userMainline", config.userMainline, "例如：我不是在争态度，我要对方承认失约并给出补救方案。")}
      </div>

      <div class="training-setting-group">
        <h3>本局角色</h3>
        <p class="training-setting-note">系统会给双方生成昵称：有理方负责提出要求，理亏方负责辩解转移。你可以改成室友、同事、男朋友等更具体的称呼。</p>
        <div class="training-role-edit-grid">
          ${RoleEditor(roleTitle("A"), "roleA", config.roleA, "A")}
          ${RoleEditor(roleTitle("B"), "roleB", config.roleB, "B")}
        </div>
        ${StanceJudgmentSummary(session)}
      </div>

      <div class="training-setting-group">
        <h3>练习视角</h3>
        <div class="training-side-options">
          ${RoleChoice("A", config)}
          ${RoleChoice("B", config)}
        </div>
        <p class="training-setting-note">你选择其中一个角色练习发言，AI 对手自动扮演另一方。</p>
        ${config.playerRoleKey === "B" ? `<p class="training-setting-note">反派抗压模式：AI 会扮演有理方，试图说服你承认问题、让步或停止转移话题。</p>` : ""}
      </div>

      ${AdvancedTrainingSettings(session, config)}

      <div class="training-main-actions">
        <button class="primary-button compact-full-button" data-action="start-training-game" data-tour="training-start" ${session.scenarioStatus === "loading" ? "disabled" : ""}>开始对练</button>
        <button class="secondary-button warm compact-full-button" data-action="generate-random-training-scenario" data-tour="training-generate" ${session.scenarioStatus === "loading" ? "disabled" : ""}>
          ${session.scenarioStatus === "loading" ? "生成中..." : "随机开一局"}
        </button>
        <button class="secondary-button compact-full-button" data-action="generate-preset-training-scenario" ${session.scenarioStatus === "loading" ? "disabled" : ""}>
          按我的设定生成
        </button>
      </div>
      ${session.scenarioMessage ? `<p class="section-note compact-status-note">${escapeHtml(session.scenarioMessage)}</p>` : ""}
    </section>
  `;
}

function AdvancedTrainingSettings(session, config) {
  return `
    <details class="training-advanced-settings">
      <summary>更多训练偏好</summary>
      <div class="training-advanced-settings-body">
        <div class="training-setting-group">
          <h3>训练目标</h3>
          <div class="training-choice-grid" data-tour="training-goals">
            ${trainingGoalOptions
              .map(
                (goal) => `
                  <button class="chip tiny-chip ${config.trainingGoals.includes(goal) ? "active" : ""}" data-action="toggle-training-goal" data-goal="${escapeAttr(goal)}">
                    ${escapeHtml(goal)}
                  </button>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="training-setting-group">
          <h3>难度</h3>
          <div class="training-choice-grid difficulty-choice-grid">
            ${trainingDifficultyOptions
              .map(
                (item) => `
                  <button
                    class="chip tiny-chip ${config.difficulty === item.value ? "active" : ""}"
                    data-chip-session="training.gameConfig"
                    data-chip-field="difficulty"
                    data-chip-value="${escapeAttr(item.value)}"
                  >
                    ${escapeHtml(item.label)}
                  </button>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="training-setting-group">
          <h3>语气强度</h3>
          <div class="training-choice-grid">
            ${toneOptions
            .map(
                (item) => `
                  <button
                    class="chip tiny-chip ${config.toneStrength === item ? "active" : ""}"
                    data-chip-session="training.gameConfig"
                    data-chip-field="toneStrength"
                    data-chip-value="${escapeAttr(item)}"
                  >
                    ${escapeHtml(item)}
                  </button>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="training-setting-group">
          <h3>会话控制</h3>
          <div class="training-choice-grid">
            ${SessionControlChoice("每轮回复", "replyLength", ["短", "中", "长"], config.sessionControl.replyLength)}
            ${SessionControlChoice("主线提醒", "remindMainline", ["开启", "关闭"], config.sessionControl.remindMainline)}
            ${SessionControlChoice("升级语气", "allowEscalation", ["允许", "禁止"], config.sessionControl.allowEscalation)}
          </div>
        </div>

        ${TrainingPreviewContent(session, config)}
      </div>
    </details>
  `;
}

function RoleEditor(title, key, role, roleKey) {
  return `
    <article class="training-role-editor">
      <div class="training-role-card-head">
        <span>${escapeHtml(title)}</span>
        <input data-setup-input="training.gameConfig.${key}.name" value="${escapeAttr(role.name)}" placeholder="${escapeAttr(roleKey === "A" ? "例如：小雨、买家" : "例如：阿杰、室友")}" />
      </div>
      <label class="training-role-card-field">
        <b>角色描述</b>
        <textarea data-setup-input="training.gameConfig.${key}.description" placeholder="这个角色在场景里是什么状态？">${escapeHtml(role.description)}</textarea>
      </label>
      <label class="training-role-card-field">
        <b>角色目标</b>
        <textarea data-setup-input="training.gameConfig.${key}.goal" placeholder="这个角色想达到什么？">${escapeHtml(role.goal)}</textarea>
      </label>
    </article>
  `;
}

function trainingStoryValue(config) {
  return config.contextSummary || config.scene || "";
}

function getStanceJudgment(session = {}) {
  const stance = session.generatedScenario?.stanceJudgment;
  return stance && typeof stance === "object" && !Array.isArray(stance) ? stance : null;
}

function StanceJudgmentSummary(session = {}) {
  const stance = getStanceJudgment(session);
  if (!stance?.aJustification && !stance?.bFault) return "";
  return `
    <div class="training-stance-judgment">
      ${stance.aJustification ? `<p><b>有理方为什么有理：</b>${escapeHtml(stance.aJustification)}</p>` : ""}
      ${stance.bFault ? `<p><b>理亏方哪里理亏：</b>${escapeHtml(stance.bFault)}</p>` : ""}
    </div>
  `;
}

function StanceJudgmentPreview(session = {}) {
  const stance = getStanceJudgment(session);
  if (!stance?.aJustification && !stance?.bFault) return "";
  return `
    ${stance.aJustification ? `<p><b>有理方为什么有理：</b>${escapeHtml(stance.aJustification)}</p>` : ""}
    ${stance.bFault ? `<p><b>理亏方哪里理亏：</b>${escapeHtml(stance.bFault)}</p>` : ""}
  `;
}

function RoleChoice(key, config) {
  const role = getRole(config, key);
  const aiKey = oppositeRoleKey(key);
  const aiRole = getRole(config, aiKey);
  const sideLabel = roleSideLabel(key);
  const aiSideLabel = roleSideLabel(aiKey);
  const choiceTitle = key === "A" ? "我当有理方" : "我当理亏方";
  const choiceDescription = key === "A" ? "守住重点，逼对方回应核心问题。" : "嘴硬到底，顶住 AI 的追问和劝说。";
  return `
    <button
      class="training-side-option ${config.playerRoleKey === key ? "active" : ""}"
      data-chip-session="training.gameConfig"
      data-chip-field="playerRoleKey"
      data-chip-value="${key}"
    >
      <strong>${escapeHtml(choiceTitle)} · ${escapeHtml(sideLabel)}：${escapeHtml(role.name)}</strong>
      <span>${escapeHtml(choiceDescription)}</span>
      <span>${escapeHtml(role.description || "待填写角色描述")}</span>
      <small>AI 将扮演${escapeHtml(aiSideLabel)}：${escapeHtml(aiRole.name)}</small>
    </button>
  `;
}

function TrainingMobilePreview(session, config) {
  return `
    <details class="training-mobile-preview">
      <summary>本局预览</summary>
      ${TrainingPreviewContent(session, config)}
    </details>
  `;
}

export function TrainingPreviewContent(session, config = getGameConfig(session), options = {}) {
  const playerRole = getPlayerRole(config);
  const aiRole = getAiRole(config);
  const goalTourAttr = options.includeTourTargets ? ` data-tour="training-goals" data-tour-priority="1"` : "";
  return `
    <div class="training-preview-content">
      ${options.hideHeading ? "" : "<h2>本局预览</h2>"}
      <p><b>剧情：</b>${escapeHtml(trainingStoryValue(config) || "未填写")}</p>
      ${StanceJudgmentPreview(session)}
      <p><b>你的练习视角：</b>${escapeHtml(roleTitle(config.playerRoleKey))} · ${escapeHtml(playerRole.name || "未选择")}</p>
      <p><b>练习视角目标：</b>${escapeHtml(playerRole.goal || "未填写")}</p>
      <p><b>AI 对手：</b>${escapeHtml(roleTitle(config.aiRoleKey))} · ${escapeHtml(aiRole.name || "未选择")}</p>
      <p><b>AI 对手目标：</b>${escapeHtml(aiRole.goal || "未填写")}</p>
      <p${goalTourAttr}><b>训练目标：</b>${escapeHtml(formatGoals(config.trainingGoals))}</p>
      <p><b>难度：</b>${escapeHtml(difficultyLabel(config.difficulty))}</p>
      <p><b>语气强度：</b>${escapeHtml(config.toneStrength)}</p>
      <p><b>前情：</b>${escapeHtml(config.contextSummary || "未填写")}</p>
      <p><b>主线：</b>${escapeHtml(config.userMainline || "未填写")}</p>
      <p><b>会话控制：</b>${escapeHtml(formatSessionControl(config.sessionControl))}</p>
    </div>
  `;
}

function TrainingPlayingPage(session) {
  if (session.academic && !session.academic.scenes?.length) {
    return `
      <div class="page realtime-chat-page training-chat-page academic-challenge-page academic-preparing-page">
        <section class="realtime-settings-card training-settings-card training-hud">
          <div class="training-hud-head">
            <div>
              <span class="persona-kicker">学术人格挑战</span>
              <h2>${session.isSubmitting ? "准备五个新场景…" : "场景暂未就绪"}</h2>
              <p role="status">${escapeHtml(session.scenarioMessage || "AI 正在创作新的校园故事。")}</p>
            </div>
            <button class="tiny-button" data-action="reset-training-game">退出挑战</button>
          </div>
          ${session.isSubmitting ? '<div class="training-persuasion-track"><i class="academic-loading-bar"></i></div>' : '<button class="primary-button compact-full-button" data-action="start-academic-training">重新生成场景</button>'}
        </section>
      </div>
    `;
  }
  const config = getGameConfig(session);
  return `
    <div class="page realtime-chat-page training-chat-page ${session.academic ? "academic-challenge-page" : ""}">
      ${session.academic ? AcademicTrainingHud(session) : TrainingGameHud(session)}
      ${TrainingChatPanel(session)}
      ${TrainingInputBar(session)}
      ${session.academic ? "" : TrainingDevDebugPanel(session, config)}
    </div>
  `;
}

function AcademicTrainingHud(session) {
  const index = session.academic.sceneIndex;
  const scenes = session.academic.scenes;
  const scene = scenes[index];
  return `
    <section class="realtime-settings-card training-settings-card training-hud">
      <div class="training-hud-head">
        <div>
          <span class="persona-kicker">学术人格挑战</span>
          <h2>${escapeHtml(scene.title)}</h2>
          <p>第 ${index + 1} / ${scenes.length} 回合 · 每幕只需回答一句</p>
        </div>
        <div class="training-status-actions">
          <button class="tiny-button" data-action="finish-training-game" ${session.isSubmitting ? "disabled" : ""}>结束并查看</button>
          <button class="tiny-button" data-action="reset-training-game">退出挑战</button>
        </div>
      </div>
      <div class="training-persuasion-track"><i style="width:${index / scenes.length * 100}%"></i></div>
      ${session.scenarioMessage ? `<p class="section-note compact-status-note" role="status">${escapeHtml(session.scenarioMessage)}</p>` : ""}
    </section>
  `;
}

function TrainingGameHud(session) {
  const config = getGameConfig(session);
  const playerRole = getPlayerRole(config);
  const aiRole = getAiRole(config);
  const score = clampScore(session.persuasionScore);
  const isVillainMode = config.playerRoleKey === "B";
  return `
    <section class="realtime-settings-card training-settings-card training-hud">
      <div class="training-hud-head">
        <div class="hud-copy-scroll">
          <span class="persona-kicker">训练中</span>
          <h2>${escapeHtml(config.scene || "吵架训练")}</h2>
          <p>你：${escapeHtml(playerRole.name)} / AI 对手：${escapeHtml(aiRole.name)}</p>
        </div>
      </div>
      <div class="training-role-summary compact">
        <span>目标：<b>${escapeHtml(formatGoals(config.trainingGoals))}</b></span>
        <span>难度：<b>${escapeHtml(difficultyLabel(config.difficulty))}</b></span>
        <span>强度：<b>${escapeHtml(config.toneStrength)}</b></span>
      </div>
      <div class="training-progress-meta">
        <span>第 ${escapeHtml(session.round || 1)} / ${escapeHtml(session.maxRounds || 5)} 回合</span>
        <b>${isVillainMode ? "AI 说服进度" : "AI 对手松动值"}：${score}%</b>
      </div>
      <div class="training-persuasion-track"><i style="width:${score}%"></i></div>
      ${session.scenarioMessage ? `<p class="section-note compact-status-note">${escapeHtml(session.scenarioMessage)}</p>` : ""}
    </section>
  `;
}

function TrainingChatPanel(session) {
  const config = session.academic
    ? { playerRoleKey: "A", aiRoleKey: "B", roleA: { name: "课题组成员" }, roleB: { name: academicOpponent } }
    : getGameConfig(session);
  const generated = session.academic?.scenes;
  const allMessages = session.messages || [];
  const messages = generated && session.gameState === "playing" ? allMessages.slice(session.isSubmitting ? -2 : -1) : allMessages;
  const scenarios = generated || academicScenarios;
  return `
    <section class="realtime-chat-panel training-dialog-panel" aria-label="${session.academic ? "学术争议对话" : "吵架训练对话"}">
      <div class="persona-chat-scroll realtime-chat-scroll training-chat-scroll">
        ${session.academic && !generated ? `<p class="academic-narration"><b>第 1 天 · 场景旁白</b><br>${escapeHtml(academicScenarios.find(({ id }) => id === (messages[0]?.sceneId || session.academic.sceneId))?.intro || academicScenarios[0].intro)}</p>` : ""}
        ${
          messages.length
            ? messages.map((message, index) => {
                const scene = session.academic && scenarios.find(({ id }) => id === (messages.slice(0, index + 1).findLast((item) => item.sceneId)?.sceneId || session.academic.sceneId));
                const narration = session.academic && message.narration ? `<p class="academic-narration">${escapeHtml(message.narration).replace(/\n/g, "<br>")}</p>` : "";
                return narration + MessageBubble(message, session.feedbacks, index, config, session.academic ? scene?.opponent || academicOpponent : "");
              }).join("")
            : EmptyConversationState("当前还没有对话。", "开始对练或发送回复后，这里只显示本轮真实训练对话。")
        }
      </div>
    </section>
  `;
}

function EmptyConversationState(title, text) {
  return `
    <div class="conversation-empty-state">
      <strong>${escapeHtml(title)}</strong>
      <p>${escapeHtml(text)}</p>
    </div>
  `;
}

function MessageBubble(message, feedbacks, index, config, academic = false) {
  const isUser = message.role === "user";
  const assistantIndex = Math.floor(index / 2) - 1;
  const feedback = !isUser && assistantIndex >= 0 ? feedbacks[assistantIndex] : null;
  const role = isUser ? getPlayerRole(config) : getAiRole(config);
  return ChatBubble({
    side: isUser ? "right" : "left",
    label: academic ? (isUser ? "你" : academic) : (isUser ? `你：${role.name}` : `AI 对手：${role.name}`),
    avatar: isUser ? "我" : "AI",
    content: getMessageContent(message),
    meta: !isUser && !(academic && message.source === "current_game_config") ? (feedback ? RoundFeedback(feedback, config) : AiSourceBadge(message.source, "真实 AI")) : "",
    className: "training-message-bubble"
  });
}

function RoundFeedback(item, config = {}) {
  const delta = Number(item.persuasionDelta || 0);
  const roundScore = item.roundScore || {};
  const scores = roundScore.scores || {};
  const isVillainMode = config.playerRoleKey === "B";
  return `
    <details class="training-round-feedback">
      <summary>本轮反馈 ${delta >= 0 ? `+${delta}` : delta} ${AiSourceBadge(item.source, "真实 AI")}</summary>
      <p>${escapeHtml(item.feedback || "本轮已记录。")}</p>
      ${roundScore.overallScore != null ? `<strong>${isVillainMode ? "综合抗压评分" : "综合评分"}：${clampScore(roundScore.overallScore)}</strong>` : ""}
      ${
        isVillainMode
          ? `
            ${ScoreRow("嘴硬存活率", scores.survival)}
            ${ScoreRow("转移话题成功率", scores.deflection)}
            ${ScoreRow("抗压能力", scores.pressure)}
            ${ScoreRow("逻辑破绽", scores.flaw, "danger-score")}
            ${ScoreRow("被说服风险", scores.persuadedRisk, "danger-score")}
            ${ScoreRow("违规攻击风险", scores.violationRisk, "danger-score")}
          `
          : `
            ${ScoreRow("逻辑", scores.logic)}
            ${ScoreRow("气势", scores.power)}
            ${ScoreRow("边界", scores.boundary)}
            ${ScoreRow("主线", scores.mainline)}
            ${ScoreRow("风险", scores.risk, "danger-score")}
          `
      }
      ${FeedbackText("优点", roundScore.advantages)}
      ${FeedbackText("建议", roundScore.suggestion || roundScore.weaknesses)}
      ${FeedbackText("优化版", roundScore.betterReply)}
    </details>
  `;
}

function ScoreRow(label, value, className = "") {
  if (value == null || value === "") return "";
  const score = clampScore(value);
  return `
    <div class="score-row ${className}">
      <span>${escapeHtml(label)}</span>
      <div class="score-track"><i style="width:${score}%"></i></div>
      <b>${score}</b>
    </div>
  `;
}

function FeedbackText(title, text) {
  if (!text) return "";
  return `
    <p class="training-feedback-line"><b>${escapeHtml(title)}</b>${escapeHtml(text)}</p>
  `;
}

function TrainingDevDebugPanel(session, config = getGameConfig(session)) {
  if (!isDevDebugEnabled()) return "";
  const debug = session.devDebug || {};
  const responseDebug = debug.lastReplyResponseDebug || {};
  const meta = debug.lastAiResponseMeta || {};
  const playerRole = getPlayerRole(config);
  const aiRole = getAiRole(config);
  const generatedScenario = session.generatedScenario || {};
  const isOpen = Boolean(session.devDebugDrawerOpen);
  return `
    <button class="training-dev-fab" data-action="open-training-dev-debug" aria-label="打开训练 DEV 调试" ${isOpen ? "hidden" : ""}>DEV</button>
    ${
      isOpen
        ? `
          <aside class="training-dev-debug-drawer" aria-label="训练设置 DEV 调试 Drawer">
            <div class="training-dev-debug-head">
              <div>
                <span class="persona-kicker">DEV</span>
                <h3>训练设置调试</h3>
              </div>
              <button class="tiny-button" data-action="close-training-dev-debug">关闭</button>
            </div>
            <div class="training-dev-debug-meta">
              <span>source: <b>${escapeHtml(meta.source || "未请求")}</b></span>
              <span>model: <b>${escapeHtml(meta.model || "未返回")}</b></span>
              <span>playerRoleKey: <b>${escapeHtml(config.playerRoleKey)}</b></span>
              <span>aiRoleKey: <b>${escapeHtml(config.aiRoleKey)}</b></span>
              <span>playerRole: <b>${escapeHtml(`${playerRole.name} / ${roleSideLabel(config.playerRoleKey)}`)}</b></span>
              <span>aiRole: <b>${escapeHtml(`${aiRole.name} / ${roleSideLabel(config.aiRoleKey)}`)}</b></span>
              <span>openingMessageSpeaker: <b>${escapeHtml(generatedScenario.openingMessageSpeaker || config.aiRoleKey)}</b></span>
              <span>openingMessageUsedFrom: <b>${escapeHtml(generatedScenario.openingMessageUsedFrom || "未开始")}</b></span>
              <span>assistantMessageRoleKey: <b>${escapeHtml(generatedScenario.assistantMessageRoleKey || config.aiRoleKey)}</b></span>
              <span>assistantMessageRoleName: <b>${escapeHtml(generatedScenario.assistantMessageRoleName || aiRole.name)}</b></span>
              <span>difficulty: <b>${escapeHtml(meta.difficulty || config.difficulty || "")}</b></span>
              <span>toneStrength: <b>${escapeHtml(meta.toneStrength || config.toneStrength || "")}</b></span>
            </div>
            ${DebugJsonBlock("当前前端 gameConfig", config)}
            ${DebugJsonBlock("最近一次 /api/training/reply request body", debug.lastReplyRequestBody)}
            ${DebugJsonBlock("后端 debug.receivedSettings", responseDebug.receivedSettings)}
            ${DebugJsonBlock("后端 debug.promptSummary", responseDebug.promptSummary)}
          </aside>
        `
        : ""
    }
  `;
}

function DebugJsonBlock(title, value) {
  const content = value == null ? "暂无" : JSON.stringify(value, null, 2);
  return `
    <details class="training-dev-debug-block" open>
      <summary>${escapeHtml(title)}</summary>
      <pre>${escapeHtml(content)}</pre>
    </details>
  `;
}

function isDevDebugEnabled() {
  if (typeof window === "undefined") return false;
  const isDevDebug = import.meta.env.DEV && localStorage.getItem("didi_debug") === "1";
  return Boolean(isDevDebug);
}

function ensureImportMetaEnv() {
  if (import.meta.env) return;
  Object.defineProperty(import.meta, "env", {
    value: { DEV: false },
    configurable: true
  });
}

function TrainingInputBar(session) {
  return `
    <section class="realtime-input-bar training-input-boundary">
      <textarea data-session-input="training" data-enter-action="training-submit" placeholder="${session.academic ? "根据这个场景，写一句你会说的话…" : "以当前练习视角发言"}"${session.academic ? ` aria-label="回复学术挑战中的同学" maxlength="2000"${session.isSubmitting ? " readonly" : ""}` : ""}>${escapeHtml(session.input)}</textarea>
      <button class="primary-button" data-action="training-submit" data-tour="training-submit" ${session.isSubmitting ? "disabled" : ""}>
        ${session.isSubmitting ? "判断中..." : session.academic && session.input && session.scenarioMessage.startsWith("AI 调用失败") ? "重试" : "发送"}
      </button>
    </section>
  `;
}

function TrainingFinishedPage(session) {
  if (session.academic) return AcademicTrainingResult(session);
  const config = getGameConfig(session);
  const review = session.review || {};
  const result = review.result || session.result || "draw";
  const isVillainMode = config.playerRoleKey === "B";
  return `
    <div class="page training-game-page training-finished-page">
      <button class="tiny-button training-back-button" data-action="reset-training-game">返回训练设置</button>
      <section class="training-review-card result-${escapeAttr(result)}">
        <span class="persona-kicker">本轮结束</span>
        <h2>${escapeHtml(resultTitle(result, config))}</h2>
        <div class="training-progress-meta">
          <span>${isVillainMode ? "最终 AI 说服进度" : "最终说服度"}</span>
          <b>${clampScore(review.persuasionScore ?? session.persuasionScore)} / 100</b>
        </div>
        <div class="training-persuasion-track"><i style="width:${clampScore(review.persuasionScore ?? session.persuasionScore)}%"></i></div>
        <p>${escapeHtml(review.summary || "这一局结束了。")}</p>
      </section>

      <section class="training-review-detail">
        ${ReviewBlock("关键胜负点", review.keyWinningPoint)}
        ${ReviewList("做得好的地方", review.goodPoints)}
        ${ReviewList("问题", review.problems)}
        ${ReviewBlock("更好的回复", review.betterReply)}
        ${ReviewBlock("下一轮建议", review.nextAdvice)}
      </section>

      <section class="training-review-actions">
        <button class="primary-button" data-action="restart-training-game">再来一局</button>
        <button class="secondary-button warm" data-action="reset-training-game">换个场景</button>
      </section>

      <section class="training-finished-transcript">
        <h3>本局对话</h3>
        ${TrainingChatPanel(session)}
      </section>
      ${TrainingDevDebugPanel(session)}
    </div>
  `;
}

function AcademicTrainingResult(session) {
  const { persona, candidates, observations, insufficient } = session.academic.persona ? session.academic : settleAcademicPersonality(session.academic);
  const results = academicResults(observations);
  const observed = results.filter(({ score }) => score !== null).length;
  return `
    <div class="page training-game-page training-finished-page academic-result-page">
      <button class="tiny-button training-back-button" data-action="reset-training-game">退出挑战</button>
      <section class="training-review-card academic-result-hero">
        <div class="academic-result-main">
          <div class="academic-result-name">
            <span class="persona-kicker">人格揭晓 · ${escapeHtml(persona.id)}</span>
            <h2>${escapeHtml(persona.name)}</h2>
            <div class="academic-result-tags"><span>${escapeHtml(persona.animal)}</span><span>隐藏学科 · ${escapeHtml(persona.discipline)}</span></div>
            <p class="academic-result-keyword">${escapeHtml(persona.keyword)}</p>
          </div>
          <div class="academic-result-chart">${AcademicRadar(results)}</div>
        </div>
        ${candidates.length > 1 ? `
          <p>哪句话更像你？这两种人格同样接近，当前结果已可保存，也可选一句确认。</p>
          <div class="training-review-actions">
            ${candidates.map((candidate) => `<button class="secondary-button" data-action="confirm-academic-personality" data-persona-id="${candidate.id}">${escapeHtml(candidate.keyword)}</button>`).join("")}
          </div>
        ` : ""}
        <div class="training-review-actions academic-result-actions">
          <button class="primary-button" data-action="save-academic-persona">保存为专属嘴替</button>
          <button class="secondary-button warm" data-action="start-academic-training">再来一局</button>
        </div>
        <p class="academic-result-note">基于《南研万象》原图鉴维度设计的趣味衍生测验，未经科学验证为等效量表。${insufficient ? (observed === 0 ? " 本次为娱乐默认匹配。" : " 本次为基于当前对话的趣味匹配。") : ""}</p>
      </section>
      <details class="academic-result-details">
        <summary>五维行为依据 <span>${observed} / 5 项已观察</span></summary>
        <section class="training-review-detail" aria-label="行为依据">
          ${results.map(({ score, evidence }, index) => score === null
            ? ReviewBlock(academicDimensions[index].label, "暂未观察")
            : ReviewBlock(`${academicDimensions[index].label} · ${Number(score.toFixed(2))} / 5`, `${academicTendency(index, score)}。你说：「${evidence}」`)
          ).join("")}
        </section>
      </details>
      <details class="academic-result-details training-finished-transcript">
        <summary>本局对话 <span>${session.messages.length} 条消息</span></summary>
        ${TrainingChatPanel(session)}
      </details>
    </div>
  `;
}

function AcademicRadar(observations) {
  const point = (index, radius) => {
    const angle = (index / academicDimensions.length - 0.25) * Math.PI * 2;
    return [170 + Math.cos(angle) * radius, 110 + Math.sin(angle) * radius];
  };
  const polygon = (radii) => radii.map((radius, index) => point(index, radius).join(",")).join(" ");
  return `
    <svg class="academic-radar" viewBox="0 0 340 228" role="img" aria-label="五维雷达图，刻度从内到外为 1 至 5">
      ${[1, 2, 3, 4, 5].map((tick) => `<polygon points="${polygon(academicDimensions.map(() => tick * 16))}" fill="none" stroke="currentColor" opacity=".22"/>`).join("")}
      ${academicDimensions.map((_, index) => {
        const [x, y] = point(index, 80);
        return `<line x1="170" y1="110" x2="${x}" y2="${y}" stroke="currentColor" opacity=".22"/>`;
      }).join("")}
      <polygon points="${polygon(observations.map(({ score }) => (score ?? 3) * 16))}" fill="#ea573c" fill-opacity="${observations.some(({ score }) => score === null) ? ".12" : ".25"}" stroke="#b73721" stroke-width="2"${observations.some(({ score }) => score === null) ? ' stroke-dasharray="4 4"' : ""}/>
      ${observations.map(({ score }, index) => {
        const [x, y] = point(index, (score ?? 3) * 16);
        return `<circle cx="${x}" cy="${y}" r="3" fill="${score === null ? "#999" : "#b73721"}"/>`;
      }).join("")}
      ${academicDimensions.map(({ label }, index) => {
        const [x, y] = point(index, 102);
        return `<text x="${x}" y="${y + 5}" text-anchor="middle" fill="currentColor" font-size="12">${label} ${observations[index].score === null ? "–" : Number(observations[index].score.toFixed(2))}</text>`;
      }).join("")}
    </svg>
    ${observations.some(({ score }) => score === null) ? "<p>灰点：暂未观察，图中以中点作参照。</p>" : ""}
  `;
}

function ReviewBlock(title, text) {
  if (!text) return "";
  return `
    <div class="temp-result-block">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(text)}</p>
    </div>
  `;
}

function ReviewList(title, items = []) {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!list.length) return "";
  return `
    <div class="temp-result-block">
      <h3>${escapeHtml(title)}</h3>
      <p>${list.map(escapeHtml).join(" / ")}</p>
    </div>
  `;
}

function TrainingTextArea(label, path, value, placeholder) {
  return `
    <label class="compact-field training-full-field">
      <span>${escapeHtml(label)}</span>
      <textarea data-setup-input="${path}" placeholder="${escapeAttr(placeholder)}">${escapeHtml(value)}</textarea>
    </label>
  `;
}

function InlineField(label, path, value, placeholder) {
  return `
    <label class="compact-field training-inline-field">
      <span>${escapeHtml(label)}</span>
      <input data-setup-input="${path}" value="${escapeAttr(value)}" placeholder="${escapeAttr(placeholder)}" />
    </label>
  `;
}

function SessionControlChoice(label, field, options, active) {
  return `
    <div class="training-control-choice">
      <span>${escapeHtml(label)}</span>
      <div class="training-control-options">
        ${options
          .map(
            (item) => `
              <button
                class="chip tiny-chip ${active === item ? "active" : ""}"
                data-chip-session="training.gameConfig"
                data-chip-field="sessionControl.${field}"
                data-chip-value="${escapeAttr(item)}"
              >
                ${escapeHtml(item)}
              </button>
            `
          )
          .join("")}
      </div>
    </div>
  `;
}

function resultTitle(result, config = {}) {
  if (config.playerRoleKey === "B") {
    if (result === "win") return "反派抗压成功";
    if (result === "lose") return "被 AI 说服了";
    return "勉强撑住";
  }
  if (result === "win") return "你吵赢了";
  if (result === "lose") return "被带偏了";
  return "打平";
}

export function getGameConfig(session) {
  const source = session.gameConfig || {};
  const playerRoleKey = normalizeRoleKey(source.playerRoleKey);
  const config = {
    scene:
      source.scene ||
      summarizeTrainingStory(source.contextSummary || session.contextSummary || "") ||
      session.scene ||
      session.generatedScenario?.background ||
      session.generatedScenario?.title ||
      "",
    roleA: normalizeRole(source.roleA, { name: normalizeTrainingRoleName("A", source.roleA?.name, source.scene || source.contextSummary), description: "有理方 / 提出要求的一方", goal: "说清事实、影响和要求，守住主线" }, "A", source.scene || source.contextSummary),
    roleB: normalizeRole(source.roleB, { name: normalizeTrainingRoleName("B", source.roleB?.name, source.scene || source.contextSummary), description: "理亏方 / 辩解转移的一方", goal: "嘴硬、辩解、转移和拖延，尽量顶住有理方追问" }, "B", source.scene || source.contextSummary),
    playerRoleKey,
    aiRoleKey: oppositeRoleKey(playerRoleKey),
    trainingGoals: normalizeGoals(source.trainingGoals || source.goals || session.goal || session.generatedScenario?.userGoal),
    difficulty: normalizeDifficulty(source.difficulty || session.aiDifficulty || session.difficulty),
    toneStrength: normalizeToneStrength(source.toneStrength || session.toneStrength),
    contextSummary: String(source.contextSummary || session.contextSummary || "").trim(),
    userMainline: String(source.userMainline || session.userMainline || "").trim(),
    sessionControl: normalizeSessionControl(source.sessionControl || session.sessionControl)
  };
  return config;
}

function normalizeRole(role, fallback, roleKey = "A", seed = "") {
  return {
    name: normalizeTrainingRoleName(roleKey, role?.name || fallback.name, seed),
    description: String(role?.description || fallback.description || "").trim(),
    goal: String(role?.goal || fallback.goal || "").trim()
  };
}

function normalizeGoals(value) {
  const goals = Array.isArray(value)
    ? value.filter(Boolean)
    : String(value || "")
        .split(/[、,，/]/)
        .map((item) => item.trim())
        .filter(Boolean);
  return goals.length ? goals : ["抓住核心问题", "不被嘲讽带偏"];
}

function summarizeTrainingStory(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  const firstSentence = text.split(/[。！？!?]/).find(Boolean) || text;
  return firstSentence.length > 80 ? `${firstSentence.slice(0, 80)}...` : firstSentence;
}

function getRole(config, key) {
  return key === "B" ? config.roleB : config.roleA;
}

function getPlayerRole(config) {
  return getRole(config, config.playerRoleKey);
}

function getAiRole(config) {
  return getRole(config, config.aiRoleKey);
}

function normalizeRoleKey(value) {
  return value === "B" ? "B" : "A";
}

function oppositeRoleKey(value) {
  return normalizeRoleKey(value) === "A" ? "B" : "A";
}

function roleSideLabel(value) {
  return normalizeRoleKey(value) === "A" ? "有理方 / 提出要求的一方" : "理亏方 / 辩解转移的一方";
}

function roleTitle(value) {
  const key = normalizeRoleKey(value);
  return roleSideLabel(key);
}

function normalizeDifficulty(value) {
  if (["easy", "normal", "hard", "hell"].includes(value)) return value;
  if (/温和|热身|青铜|easy/i.test(String(value || ""))) return "easy";
  if (/强势|嘴硬|黄金|hard/i.test(String(value || ""))) return "hard";
  if (/地狱|阴阳|王者|hell/i.test(String(value || ""))) return "hell";
  return "normal";
}

function normalizeToneStrength(value) {
  if (["低", "中", "高"].includes(value)) return value;
  if (/低|soft|轻/i.test(String(value || ""))) return "低";
  if (/高|strong|锋利|攻击/i.test(String(value || ""))) return "高";
  return "中";
}

function normalizeSessionControl(value = {}) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    replyLength: ["短", "中", "长"].includes(source.replyLength) ? source.replyLength : "中",
    remindMainline: source.remindMainline === "关闭" ? "关闭" : "开启",
    allowEscalation: source.allowEscalation === "禁止" ? "禁止" : "允许"
  };
}

function difficultyLabel(value) {
  return trainingDifficultyOptions.find((item) => item.value === normalizeDifficulty(value))?.label || "正常";
}

function formatGoals(goals = []) {
  return goals.length ? goals.join("、") : "抓住核心问题";
}

function formatSessionControl(control = {}) {
  return `每轮${control.replyLength || "中"} / 主线提醒${control.remindMainline || "开启"} / 升级语气${control.allowEscalation || "允许"}`;
}

function clampScore(value) {
  const number = Number(value || 0);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, Math.round(number)));
}
