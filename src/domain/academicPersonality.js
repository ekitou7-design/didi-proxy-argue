// Target vectors and descriptors from 《南研万象-24人格结局及完整路径攻略》.
// Order: thinking, action, motivation, cooperation, stress.
export const academicPersonalities = [
  ["P01", "补兑补兑", "猫头鹰", "哲学", "什么都要先问一句为什么", [5, 1, 5, 1, 5]],
  ["P02", "不看原文会死星人", "啄木鸟", "历史学", "只认一手材料，转述一律存疑", [1, 1, 1, 1, 1]],
  ["P03", "柯南本人", "蝙蝠", "环境与健康", "异常总在别人忽略的地方被看见", [3, 4, 2, 5, 3]],
  ["P04", "细节控实锤", "绣眼鸟", "化学", "紧盯细微样本，观察变量变化", [1, 1, 4, 5, 1]],
  ["P05", "让我康康", "鼹鼠", "考古学", "溯源概念，追寻理论源头", [3, 1, 4, 1, 1]],
  ["P06", "八竿子都能打着", "寄居蟹", "地理学", "两个不相干的领域也能通电", [5, 4, 5, 5, 5]],
  ["P07", "中国人先飞", "蜂鸟", "机器人与自动化", "想到就点着，先跑通再说", [4, 5, 1, 4, 3]],
  ["P08", "灵感哈基米", "三花猫", "智能科学与技术", "抛出多种思路，再选定方案", [5, 1, 5, 3, 1]],
  ["P09", "永远在改之人", "河狸", "软件工程", "一版一版改，直到看不出问题", [1, 4, 1, 3, 1]],
  ["P10", "邪修大师", "浣熊", "集成电路", "跳出常规流程，另寻解法", [5, 5, 5, 1, 3]],
  ["P11", "DDL·战神", "猎豹", "先进制造", "截止前才是真正的主场", [1, 5, 1, 1, 1]],
  ["P12", "兔个圆满", "垂耳兔", "生物医学工程", "专治半成品，补到能交付", [1, 1, 1, 5, 5]],
  ["P13", "全世界都能拉群", "喜鹊", "社会学", "牵线对接，匹配人和资源", [4, 1, 3, 5, 5]],
  ["P14", "说话不烧心版", "鹦鹉", "新闻传播学", "把行话讲成对方听懂的话", [4, 4, 5, 5, 1]],
  ["P15", "互联网冲浪十级选手", "海豚", "数字经济", "会接话、会暖场，冷场时先递台阶", [4, 5, 1, 5, 1]],
  ["P16", "气氛发动机", "水獭", "教育学", "让场合舒服，是种本事", [1, 1, 1, 5, 5]],
  ["P17", "社交恐怖分子", "企鹅", "公共管理", "第一个开口，把沉默的场面打开", [3, 5, 4, 5, 5]],
  ["P18", "情绪价值ATM-er", "考拉", "心理学", "安静倾听，妥善接住情绪", [1, 1, 3, 4, 1]],
  ["P19", "闷声发大财", "棕熊", "金融学", "平日沉淀，节点集中冲刺", [5, 5, 5, 3, 1]],
  ["P20", "社交恐惧分子", "树懒", "数学", "社交耗电快，独处才回血", [3, 4, 1, 1, 1]],
  ["P21", "八爪鱼本鱼", "小飞象章鱼", "工程管理", "并行多项任务，盯紧进度不遗漏", [1, 4, 3, 2, 5]],
  ["P22", "地球online攻略组", "松鼠", "信息管理与信息系统", "一切要有表，才有安全感", [1, 1, 2, 2, 1]],
  ["P23", "我要重新验牌", "大象", "统计学", "复盘经历，沉淀改进经验", [1, 1, 5, 1, 1]],
  ["P24", "坏端端的慢慢好起来了", "乌龟", "生态学", "长线深耕一个方向，火候到了才收汁", [3, 1, 5, 1, 5]]
].map(([id, name, animal, discipline, keyword, target]) => ({ id, name, animal, discipline, keyword, target }));

// Anchors follow the guide's 1 / 2 / 4 / 5 options, in that order.
export const academicDimensions = [
  {
    label: "思考路径",
    anchors: ["追溯一手材料和来源", "核对局部细节或直接经验", "比较多方视角和情境差异", "跨情境联想或重构整体解释"]
  },
  {
    label: "行动节奏",
    anchors: ["先核实条件、排好计划再动手", "先做简短检查或小示范再按序推进", "从小步试做开始，边做边调整", "直接开干或即兴尝试，再处理反馈"]
  },
  {
    label: "内在动力",
    anchors: ["优先完成明确任务或按原计划交付", "为眼前可用的收获做有限尝试", "出于好奇完整探究一个陌生问题", "主动延伸探索、追问新用途或联结新方向"]
  },
  {
    label: "合作方式",
    anchors: ["自己理解或解决，完成后再告知", "有限配合或单向共享信息", "主动交流与征询，和相关同伴一起理清问题", "主动组织多人共同讨论、分工或共创"]
  },
  {
    label: "压力应对",
    anchors: ["先独处、安静缓冲", "独自列清单、整理下一步", "找熟人倾诉或短聊来缓冲", "请同伴陪伴、共同消化或分担眼前压力"]
  }
];

export const academicOpponent = "同学许澄";
export const academicScenarios = [
  { id: "meeting", opponent: "同学乐宁", title: "组会意见不合", intro: "十分钟后就是组会。你和同学乐宁正对着汇报用的一张图，TA觉得它足以证明结论，你却有些疑虑。", opening: "这趋势都这么明显了，你还要改到什么时候？" },
  { id: "group", opponent: "同学周禾", title: "小组作业有人摸鱼", intro: "明早交小组作业。第三个组员负责的部分至今空着，你和周禾已经忙了一晚上。", opening: "他那部分咱俩直接补了吧，别再等他了，等也没用。" },
  { id: "paper", opponent: "同学许澄", title: "论文结论有争议", intro: "你和许澄正在改论文，两人对几条不支持主要结论的资料有不同看法。许澄想早点交稿。", opening: "那几条对不上的先别写了吧，主要结论又没变。" },
  { id: "deadline", opponent: "同学陈婷", title: "DDL 前分工吵起来", intro: "明早就要交材料，小组还有两部分没写。陈婷已经在赶自己的进度，另一个组员也不同意多接任务。", opening: "你那部分就不能再多写一点吗？我这边真的来不及了。" },
  { id: "topic", opponent: "同学宋语", title: "选题要不要换", intro: "课程选题已经定了一周，小组突然看到一份很有意思的新资料。宋语想换一个好做的方向，别再花时间折腾。", opening: "咱们照原来的题目做不挺好吗？现在重新查资料来不及吧。" },
  { id: "presentation", opponent: "同学林乔", title: "汇报前突发状况", intro: "你和林乔负责的汇报马上开始，演示文件忽然打不开，台下的同学正在等。", opening: "要不直接讲吧，我可不想上去什么都没准备好。" }
];
export const academicOpening = academicScenarios[0].opening;

// Five independent academic situations, one observation dimension per answer.
export const academicTurnLimit = 5;

export function academicResults(observations = []) {
  return academicDimensions.map((_, dimension) => {
    const item = observations.find((item) => item.dimension === dimension);
    return item ? { score: item.score, evidence: item.evidence } : { score: null, evidence: "" };
  });
}

// A visual change is relative to the previous evidence-based score, or the neutral midpoint for a first observation.
export function academicFeedback(previous = [], current = []) {
  return current.flatMap(({ dimension, score }) => {
    const old = previous.find((item) => item.dimension === dimension);
    const delta = score - (old?.score ?? 3);
    return delta !== 0 || !old ? [{ dimension, delta, score, first: !old }] : [];
  });
}

export function academicSessionSnapshot(training) {
  if (!training?.academic) return null;
  const pending = training.isSubmitting && training.messages.at(-1)?.role === "user";
  const legacy = training.gameState === "playing" && !Array.isArray(training.academic.scenes);
  const preparing = training.scenarioStatus === "loading" && training.academic.scenes?.length === 0;
  return {
    ...training,
    ...(legacy ? { gameState: "finished", step: "finished" } : {}),
    ...(preparing ? { scenarioStatus: "error" } : {}),
    academic: (training.gameState === "finished" || legacy) && !training.academic.persona
      ? settleAcademicPersonality(training.academic) : training.academic,
    messages: pending ? training.messages.slice(0, -1) : training.messages,
    input: pending ? training.messages.at(-1).content : training.input,
    isSubmitting: false,
    generationRequestId: "",
    scenarioMessage: pending ? "上次回复未完成，原文已恢复，可重新发送。" : preparing ? "上次场景生成未完成，可重新生成。" : training.scenarioMessage,
    chatHistories: []
  };
}

export function academicTendency(index, score) {
  if (score == null) return "暂未观察";
  const anchors = academicDimensions[index].anchors;
  const rounded = Math.round(score);
  return rounded === 3 ? `介于「${anchors[1]}」与「${anchors[2]}」之间` : anchors[[1, 2, 4, 5].indexOf(rounded)];
}

export function nearestAcademicPersonalities(scores) {
  if (!Array.isArray(scores) || scores.length !== academicDimensions.length ||
      Array.from(scores).some((score) => !Number.isFinite(score) || score < 1 || score > 5)) {
    throw new Error("需要五项有效的 1–5 分维度评分。");
  }
  const distances = academicPersonalities.map(({ target }) =>
    target.reduce((sum, value, index) => sum + (scores[index] - value) ** 2, 0)
  );
  const minimum = Math.min(...distances);
  return academicPersonalities.filter((_, index) => Math.abs(distances[index] - minimum) < 1e-9);
}

// Observed dimensions decide the closest profile; only break ties using neutral 3
// on unknown dimensions. This is a playful match, never an invented observation.
export function settleAcademicPersonality(academic) {
  const results = academicResults(academic.observations);
  const scores = results.map(({ score }) => score);
  const insufficient = scores.some((score) => score === null);
  const distance = (persona, missing) => persona.target.reduce((sum, target, index) =>
    sum + ((scores[index] === null) === missing ? ((scores[index] ?? 3) - target) ** 2 : 0), 0);
  const ordered = insufficient
    ? [...academicPersonalities].sort((a, b) => distance(a, false) - distance(b, false) || distance(a, true) - distance(b, true))
    : nearestAcademicPersonalities(scores);
  const persona = ordered[0];
  const candidates = persona.id === "P12" ? [persona, academicPersonalities.find(({ id }) => id === "P16")] : [persona];
  return { ...academic, insufficient, candidates, persona };
}
