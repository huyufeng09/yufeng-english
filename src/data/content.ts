import {
  BookMarked,
  Headphones,
  RotateCcw,
  SpellCheck2,
} from "lucide-react";
import type {
  LearningTask,
  RecommendedContent,
} from "../types";

export { dailyWord } from "./vocabulary";

export const learningTasks: LearningTask[] = [
  {
    id: "vocabulary",
    title: "每日单词",
    description: "学习 6 个新词，并回顾昨天的词",
    minutes: 8,
    route: "/vocabulary",
    icon: SpellCheck2,
    tint: "sage",
  },
  {
    id: "listening",
    title: "沉浸精听",
    description: "精听一段约 3 分钟的材料",
    minutes: 10,
    route: "/listening",
    icon: Headphones,
    tint: "peach",
  },
  {
    id: "reading",
    title: "深度阅读",
    description: "读完一篇短文，整理重点表达",
    minutes: 12,
    route: "/reading",
    icon: BookMarked,
    tint: "sand",
  },
  {
    id: "review",
    title: "智能复习",
    description: "复习到期的收藏词与错词",
    minutes: 6,
    route: "/review",
    icon: RotateCcw,
    tint: "mist",
  },
];

export const recommendedContent: RecommendedContent[] = [
  {
    id: "consistency",
    type: "article",
    title: "The Quiet Power of Consistency",
    description: "Why small repeated actions quietly reshape both skill and identity.",
    level: "B2",
    duration: "6 min",
    route: "/reading",
    tag: "深度阅读",
  },
  {
    id: "showing-up",
    type: "listening",
    title: "The Art of Showing Up",
    description: "A short reflection on motivation, habit, and beginning again.",
    level: "B2",
    duration: "3 min",
    route: "/listening",
    tag: "沉浸精听",
  },
];

export const dailyQuotes = [
  "A little, but every day.",
  "Slow is still forward.",
  "Begin where you are.",
];
