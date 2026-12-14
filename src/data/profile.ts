// EXPORTS: IProfileStat{value,unit,label,note} / IExperienceItem{period,org,role,points}
//          IProject{no,title,subtitle,company,role,period,tags,metric,points}
//          IAdvantage{icon,title,desc} / IContactItem / INavItem / ICert
//          PROFILE / HERO / STATS / INTRO / CONTACTS / EXPERIENCES / EDUCATION
//          AWARDS / CERTS / PROJECTS / ADVANTAGES / CONTACT_COPY / NAV_ITEMS
import {
  BarChart3,
  CalendarClock,
  MessagesSquare,
  PenTool,
  Sparkles,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

export interface INavItem {
  id: string;
  label: string;
}

export interface IProfileStat {
  value: string;
  unit: string;
  label: string;
  note: string;
}

export interface IExperienceItem {
  period: string;
  org: string;
  role: string;
  points: string[];
}

export interface IProject {
  no: string;
  title: string;
  subtitle: string;
  /** 这段作品所属的公司／项目背景，用于把经历并进作品 */
  company: string;
  role: string;
  period: string;
  tags: string[];
  metric: string;
  points: string[];
}

export interface IAdvantage {
  icon: LucideIcon;
  title: string;
  desc: string;
}

export interface IContactItem {
  label: string;
  value: string;
  href?: string;
  copyable?: boolean;
}

export interface ICert {
  label: string;
}

export const NAV_ITEMS: INavItem[] = [
  { id: 'work', label: '作品' },
  { id: 'about', label: '简介' },
  { id: 'contact', label: '联系' },
];

export const PROFILE = {
  name: '王子豪',
  nameEn: 'WANG ZIHAO',
  role: '视觉设计师 / AIGC 视觉',
  city: '南京',
  age: '26',
  years: '3 年',
  target: '视觉设计师',
  salary: '10–15K',
  heroCharacter: '/assets/hero-character-clean.png',
  heroPortrait: '/assets/hero-character-hq.webp',
  heroVideo: '/assets/eyes-loop.mp4',
  heroPoster: '/assets/eyes-poster.jpg',
  heroCaption: '3D CHARACTER — AIGC VISUAL STUDY',
  heroMeta: '2026 / PORTFOLIO',
};

export const HERO = {
  eyebrow: '南京 · 3 年互联网视觉 / AIGC 设计',
  titleEnTop: 'VISUAL',
  titleEnBottom: 'DESIGNER',
  titleCn: '王子豪 — 视觉设计师 / AIGC 视觉',
  claim: '把「想要的感觉」，做成能交付的视觉系统。',
  desc: '三年互联网与 AIGC 视觉设计：电商界面、大促主视觉、品牌 IP，以及把 AI 工作流接进真实项目。亚宠展与双 11 主视觉负责人。',
  primaryCta: '查看作品',
  secondaryCta: '联系我',
  scrollHint: 'SCROLL TO WORKS',
};

/** 首屏底部的横向作品索引条 */
export const HERO_TICKER: { no: string; title: string; year: string }[] = [
  { no: '01', title: '亚洲宠物展', year: '2024' },
  { no: '02', title: '双 11 大促主视觉', year: '2024' },
  { no: '03', title: '品牌 IP 系列视觉', year: '2025' },
  { no: '04', title: 'AIGC 视觉工作流', year: '2026' },
];

export const STATS: IProfileStat[] = [
  { value: '3', unit: '年', label: '互联网 / AIGC 视觉', note: '从执行到主视觉负责人' },
  { value: '90', unit: '%', label: '用户满意度提升', note: '界面优化与迭代' },
  { value: '40', unit: '%', label: '销售增长（视觉带动）', note: '跨部门视觉整合' },
  { value: '100', unit: 'W+', label: '单场销售额', note: '双 11 / 618 大促视觉' },
];

export const INTRO: string[] = [
  '我是王子豪，环境艺术设计本科，三年互联网视觉。做过电商平台界面、大促主视觉、品牌 IP 系列，也把自己搭的 AIGC 工作流做成可复用的课件。',
  '我的习惯是先把「想要的感觉」翻译成可以做的方案：拆需求、定视觉方向，然后盯物料、盯节点、盯上线。亚宠展和双 11 两次主视觉我都是负责人，从排期到现场一路跟到底。',
  '现在我在找视觉设计 / AIGC 视觉的岗位。比起只交一张好看的图，我更想交一套能复用、能被验收的视觉系统。',
];

export const CONTACTS: IContactItem[] = [
  { label: '电话', value: '19032698877', href: 'tel:19032698877' },
  { label: '微信', value: '19032698877', copyable: true },
  { label: '期望城市 / 薪资', value: '南京 · 10–15K' },
  { label: '求职意向', value: '视觉设计师 / AIGC 视觉' },
];

export const EXPERIENCES: IExperienceItem[] = [
  {
    period: '2026.09 — 2026.11',
    org: '自主择业',
    role: 'AIGC 设计讲师',
    points: [
      '主导「AI + 电商视觉」实战课程体系落地，输出课件与案例库',
      '把 Seedream、Nano Banana 等模型接进真实视觉生产，沉淀可复用的提示词与素材库',
      '跟踪模型迭代，持续更新教学与交付 SOP',
    ],
  },
  {
    period: '2025.06 — 2026.09',
    org: '南京星集网络科技有限公司',
    role: '视觉设计师',
    points: [
      '负责电商平台视觉设计，完成界面优化与迭代',
      '跨部门视觉整合，统一品牌视觉规范，配合产品带动整体销售增长 40%',
      '引入 AI 设计工具重构工作流，压缩设计周期，保证交付质量',
      '负责 618 / 双 11 等大型营销活动视觉，单场销售额突破 100W+',
    ],
  },
  {
    period: '2024.05 — 2025.02',
    org: '南京眼缘儿科技有限公司',
    role: '视觉设计师',
    points: [
      '负责互联网平台视觉设计，优化用户界面，提升用户满意度 90%',
      '主导跨部门视觉策略研讨，提高品牌一致性，助力整体销售增长 30%',
      '负责 618 / 双 11 关键营销活动视觉，同月销售额 100W+',
    ],
  },
  {
    period: '2021.09 — 2023.09',
    org: '中国人民解放军',
    role: '战士',
    points: ['两年服役，习惯把承诺按时交付，执行与协同是常态'],
  },
];

export const EDUCATION: IExperienceItem = {
  period: '2017 — 2021',
  org: '淮南师范学院',
  role: '环境艺术设计 · 本科',
  points: ['环境设计基础、室内设计原理、建筑表现技法、视觉传达设计、用户界面设计'],
};

export const AWARDS: string[] = [
  '2020 全国大学生广告艺术设计大赛 平面类省级银奖',
  '2019 全国大学生广告艺术设计大赛 平面类省级银奖',
  '2019.05 第九届“远华杯”全国大学生会展创意大赛 校级二等奖',
  '2018 “创青春·中国联通”安徽省大学生创业大赛 省级铜奖',
];

export const CERTS: ICert[] = [
  { label: '计算机一级' },
  { label: '普通话二级甲等' },
  { label: '驾驶证 C1' },
  { label: '退伍证' },
];

/**
 * 作品在前，经历并进作品：每张作品直接带上它在哪家公司、什么角色、什么时候做的。
 */
export const PROJECTS: IProject[] = [
  {
    no: '01',
    title: '2024 亚洲宠物展',
    subtitle: '展会主视觉与全套落地物料',
    company: '南京眼缘儿科技有限公司',
    role: '设计负责人',
    period: '2024.08',
    tags: ['主视觉', '展会物料', '现场落地'],
    metric: '全流程主导',
    points: [
      '统筹展会主视觉、展位物料与现场导视的全套输出',
      '对接搭建与印刷供应商，把设计一路盯到现场落地',
    ],
  },
  {
    no: '02',
    title: '双 11 / 双 12 大促主视觉',
    subtitle: '电商大促视觉体系',
    company: '南京眼缘儿科技有限公司',
    role: '设计负责人',
    period: '2024.11 — 2024.12',
    tags: ['大促视觉', '视觉策略', '转化'],
    metric: '单场销售额 100W+',
    points: [
      '主视觉与跨渠道资源位一整套输出，统一大促视觉语言',
      '压缩改稿轮次，大促期间实时响应上线节奏',
    ],
  },
  {
    no: '03',
    title: '品牌 IP 系列视觉',
    subtitle: '社交媒体内容体系',
    company: '南京星集网络科技有限公司',
    role: '视觉设计师',
    period: '2025',
    tags: ['品牌 IP', '社媒内容', '视觉一致性'],
    metric: '品牌影响力放大',
    points: [
      '为品牌搭 IP 形象与社媒内容体系，统一视觉语言',
      '输出可复用模板库，压缩日常出图时间',
    ],
  },
  {
    no: '04',
    title: 'AIGC 视觉工作流',
    subtitle: '模型接入与交付 SOP',
    company: '自主择业',
    role: 'AIGC 设计讲师',
    period: '2026',
    tags: ['AI 工具', '流程提效', '标准化'],
    metric: 'SOP 化落地',
    points: [
      '把 Seedream / Nano Banana 等模型接进视觉生产流程',
      '沉淀提示词库与案例库，把重复劳动交给工具',
    ],
  },
];

export const ADVANTAGES: IAdvantage[] = [
  {
    icon: MessagesSquare,
    title: '需求转译',
    desc: '能把「再高级一点」拆成可执行的方向，也能在预算和排期里给出替代方案。',
  },
  {
    icon: CalendarClock,
    title: '交付节奏',
    desc: '大促和展会都是硬 deadline。习惯倒排工期、提前暴露风险，而不是到点再说来不及。',
  },
  {
    icon: Workflow,
    title: '跨部门协同',
    desc: '主导过跨部门视觉策略研讨，长期与运营、产品、供应链、外部供应商对接。',
  },
  {
    icon: BarChart3,
    title: '数据意识',
    desc: '不只看画面好不好看，也看满意度、转化率、销售额这些能验证结果的指标。',
  },
  {
    icon: Sparkles,
    title: 'AI 与 SOP',
    desc: '把 AI 工具接进日常流程并沉淀成课件与 SOP，压缩重复劳动，把时间留给判断。',
  },
  {
    icon: PenTool,
    title: '审美与品牌',
    desc: '环境艺术设计本科加三年品牌视觉，能守住视觉标准，也能把标准写成文档。',
  },
];

export const CONTACT_COPY = {
  lead: '下一步，',
  title: '一起做点好东西。',
  desc: '如果你需要一个能把需求翻译成方案、也愿意盯到上线的人，我们可以先聊二十分钟。',
};

/** 结尾一页：联系谢语 */
export const CLOSING = {
  eyebrow: 'THANKS / 联系谢语',
  titleEnTop: 'THANKS',
  titleEnBottom: 'FOR WATCHING',
  lead: '谢谢你看到这里。',
  desc: '这套作品集里的每一件东西，都是被排期、预算和现场逼出来的。如果其中有你想聊的部分，随时找我。',
  sign: 'WANG ZIHAO · NANJING · 2026',
};