import type { ResearchCase, ResearchSkill } from "./types";

const seededAt = "2026-07-31T00:00:00.000Z";

export const seedCases: ResearchCase[] = [
  {
    slug: "aesthetic-audience",
    category: "受众研究 / Aesthetic Audience Research",
    title: "审美场景产品的受众研究",
    homeSummary:
      "识别核心受众与细分人群，明确审美偏好、使用动机与决策路径，为产品定位与设计语言提供依据。",
    outcome:
      "通过跨品类刺激物、定性追问与定量验证，建立“图片关系 → 用户特征 → 设计方向”的证据链，让审美不再只是主观描述，而成为可讨论、可校准的设计输入。",
    findings: [
      { label: "识别", text: "稳定的审美亲和群与差异化人群" },
      { label: "解码", text: "偏好背后的生活方式、动机与选择障碍" },
      { label: "转译", text: "面向型谱、CMF 与设计语言的可执行输入" },
    ],
    roles: [
      { label: "用户体验研究", text: "研究设计、样本策略与证据审阅" },
      { label: "工业设计 ID", text: "刺激物方向与设计语言转译" },
      { label: "CMF 设计", text: "材质、色彩与表面语言" },
      { label: "事业部", text: "产品定位与决策采纳" },
    ],
    partners: "前瞻设计部 · ID · CMF · 相关事业部",
    methods: [
      {
        label: "跨品类物料探测",
        text: "用丰富视觉刺激捕捉底层设计语言偏好。",
      },
      {
        label: "深度访谈 / 焦点小组",
        text: "追问选择背后的动机、情境和使用语境。",
      },
      {
        label: "偏好关系验证",
        text: "结合共喜欢、共同不喜欢与方向一致性验证。",
      },
      {
        label: "设计输入工作坊",
        text: "把洞察转为可被设计团队取用的方向与原则。",
      },
    ],
    coverKey: null,
    visual: "aesthetic",
    sortOrder: 1,
    updatedAt: seededAt,
    updatedBy: null,
  },
  {
    slug: "mix-concept-validation",
    category: "概念验证 / MIX Concept Validation",
    title: "在概念仍可改变时，带用户进场。",
    homeSummary:
      "通过快速感知测试与体验共创，帮助设计、产品和研究团队在早期识别风险、确认价值表达。",
    outcome:
      "在产品立项前的概念探索阶段嵌入快速感知测试与体验共创，识别外观感知、卖点理解与场景适配中的风险，并基于用户反馈共同推进或调整设计方向。",
    findings: [
      { label: "前置", text: "在概念仍有迭代空间时引入用户视角" },
      { label: "对齐", text: "用共同证据支撑跨职能设计判断" },
      { label: "迭代", text: "让关键表达、体验与风险被快速验证" },
    ],
    roles: [
      { label: "用户体验研究", text: "测试设计与洞察转译" },
      { label: "工业设计 ID", text: "概念方案与视觉表达" },
      { label: "事业部", text: "卖点、场景与产品约束" },
      { label: "CMF / 品牌", text: "设计语言与价值表达" },
    ],
    partners: "前瞻设计部 · ID · CMF · 滑板车事业部",
    methods: [
      {
        label: "快速感知测试",
        text: "在访谈或座谈中嵌入短时概念感知。",
      },
      {
        label: "体验共创 Workshop",
        text: "在产品定义阶段共同探索用户场景与方向。",
      },
      {
        label: "设计语言对比",
        text: "并置多个方向，识别差异化感知与风险。",
      },
      {
        label: "卖点评估",
        text: "验证目标用户对价值表达的理解与认同。",
      },
    ],
    coverKey: null,
    visual: "mix",
    sortOrder: 2,
    updatedAt: seededAt,
    updatedBy: null,
  },
  {
    slug: "ai-platform-research",
    category: "组织研究 / AI Platform Research",
    title: "从真实工作体验，定义 AI 的价值缝隙。",
    homeSummary:
      "在工作流与协作节点中定位高耗能、难对齐和可被重构的问题，把“想用 AI”变为可行动的机会地图。",
    outcome:
      "系统梳理设计中心内的工作流、协作断点与资源消耗结构，识别高频且高耗能的真实问题；通过共创，把泛泛的 AI 想象转为需求分类、优先级和可落地的工具方向。",
    findings: [
      { label: "看见", text: "协作、信息流与重复劳动的关键断点" },
      { label: "排序", text: "以需求强度、影响与可行性对齐优先级" },
      { label: "共创", text: "让设计、产品和技术共同定义工具机会" },
    ],
    roles: [
      { label: "用户体验研究", text: "工作体验研究与机会提炼" },
      { label: "设计中心职能", text: "真实任务、工具与约束输入" },
      { label: "AI 团队", text: "能力边界与方案评估" },
      { label: "事业部", text: "场景验证与落地路径" },
    ],
    partners: "前瞻设计部 · AI 平台团队 · 设计中心各职能与事业部",
    methods: [
      {
        label: "工作流访谈",
        text: "识别真实任务、时间成本与协作边界。",
      },
      {
        label: "需求地图",
        text: "把痛点、频率、影响与期望结果结构化。",
      },
      {
        label: "跨职能共创",
        text: "让设计、产品和技术围绕同一机会地图讨论。",
      },
      {
        label: "优先级评估",
        text: "结合价值、频率与可行性形成行动建议。",
      },
    ],
    coverKey: null,
    visual: "ai",
    sortOrder: 3,
    updatedAt: seededAt,
    updatedBy: null,
  },
  {
    slug: "segway-ninebot-user-matrix",
    category: "信息架构 / Segway-Ninebot User Matrix",
    title: "设计中心超级型谱－网页化架构搭建",
    homeSummary:
      "把分散的结构化用户数据、型谱映射与研究证据组织成可检索、可比较、可持续维护的网页化用户矩阵。",
    outcome:
      "以脱敏的结构化用户数据为基础，将市场、品类、场景、需求与设计偏好映射到统一型谱。网页化架构让团队能从人群出发检索证据、横向比较机会，并为后续研究持续补充入口。",
    findings: [
      { label: "归一", text: "统一跨项目人群字段与证据口径" },
      { label: "映射", text: "连接用户型谱、产品品类、场景与设计信号" },
      { label: "复用", text: "让分散报告转化为可检索的设计情报基础设施" },
    ],
    roles: [
      { label: "用户体验研究", text: "信息架构、字段规则与证据治理" },
      { label: "工业设计 ID", text: "设计决策中的检索与验证需求" },
      { label: "CMF / 品牌", text: "审美信号与人群表达映射" },
      { label: "事业部", text: "业务场景、市场数据与应用反馈" },
    ],
    partners: "前瞻设计部 · ID · CMF · 数据与 AI 团队 · 各事业部",
    methods: [
      {
        label: "报告结构盘点",
        text: "梳理既有研究的分类、字段与证据粒度。",
      },
      {
        label: "型谱映射",
        text: "建立人群、场景、需求与设计偏好的关联规则。",
      },
      {
        label: "网页信息架构",
        text: "设计多入口检索、比较与回到原始证据的路径。",
      },
      {
        label: "持续治理机制",
        text: "定义新增、复核、脱敏和版本更新的责任边界。",
      },
    ],
    coverKey: null,
    visual: "matrix",
    sortOrder: 4,
    updatedAt: seededAt,
    updatedBy: null,
  },
];

export const seedSkills: ResearchSkill[] = [
  {
    slug: "aesthetic-signal-probing",
    code: "SK-001",
    name: "审美信号探测",
    summary: "从偏好选择中识别设计语言的稳定信号。",
    markdown: `---
name: aesthetic-signal-probing
use_when: 需要解码用户的审美偏好或设计语言
---

# 审美信号探测

1. 设计跨品类刺激物，避免产品既有印象干扰。
2. 通过选择、排序与追问收集偏好信号。
3. 用亲和关系与反向偏好验证稳定性。
4. 将信号转译为人群、情境与设计方向。

> 当前为示例技能。收到正式技能文件后可在成员后台直接替换。`,
    fileKey: null,
    fileName: "aesthetic-signal-probing.md",
    fileType: "md",
    isPublic: true,
    sortOrder: 1,
    updatedAt: seededAt,
    updatedBy: null,
  },
  {
    slug: "staged-research-embedding",
    code: "SK-002",
    name: "分段嵌入式研究",
    summary: "在设计流程的关键节点前置用户反馈。",
    markdown: `---
name: staged-research-embedding
use_when: 概念仍有迭代空间，需要快速用户验证
---

# 分段嵌入式研究

- 产品定义：体验共创，识别问题与机会。
- 方向探索：快速感知，校准设计语言。
- 概念验证：卖点与风险测试。
- 迭代阶段：针对争议点做轻量复核。`,
    fileKey: null,
    fileName: "staged-research-embedding.md",
    fileType: "md",
    isPublic: true,
    sortOrder: 2,
    updatedAt: seededAt,
    updatedBy: null,
  },
  {
    slug: "insight-to-design-input",
    code: "SK-003",
    name: "研究到设计输入",
    summary: "将洞察转译为可被团队采纳的设计决策。",
    markdown: `---
name: insight-to-design-input
use_when: 研究结论需要进入定位、方案或 IDR
---

# 研究到设计输入

1. 明确洞察适用的人群、市场与置信边界。
2. 建立证据与洞察的回链。
3. 将洞察翻译为可行动的定位原则。
4. 记录采纳、未采纳及原因，形成下一轮输入。`,
    fileKey: null,
    fileName: "insight-to-design-input.md",
    fileType: "md",
    isPublic: true,
    sortOrder: 3,
    updatedAt: seededAt,
    updatedBy: null,
  },
  {
    slug: "ai-assisted-research-ops",
    code: "SK-004",
    name: "AI 研究协作工作流",
    summary: "让 AI 减少整理劳动，而非替代研究判断。",
    markdown: `---
name: ai-assisted-research-ops
use_when: 需要处理大量材料、结构化信息或制作研究物料
---

# AI 研究协作工作流

- 整理：辅助清洗、归类和建立证据索引。
- 分析：生成假设与反例，回到原始材料验证。
- 表达：支持研究物料、图表与信息设计。
- 审阅：研究员保留证据判断与结论责任。`,
    fileKey: null,
    fileName: "ai-assisted-research-ops.md",
    fileType: "md",
    isPublic: true,
    sortOrder: 4,
    updatedAt: seededAt,
    updatedBy: null,
  },
];
