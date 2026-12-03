import {
  BarChart3,
  BookMarked,
  BookOpenText,
  Headphones,
  LayoutDashboard,
  RotateCcw,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavigationItem {
  to: string;
  label: string;
  english: string;
  description: string;
  icon: LucideIcon;
  group: "learn" | "insight" | "account";
}

export const navigation: NavigationItem[] = [
  {
    to: "/",
    label: "学习中心",
    english: "Dashboard",
    description: "今日计划、学习进度与推荐内容",
    icon: LayoutDashboard,
    group: "learn",
  },
  {
    to: "/vocabulary",
    label: "每日单词",
    english: "Vocabulary",
    description: "单词卡片、发音、收藏与掌握进度",
    icon: BookOpenText,
    group: "learn",
  },
  {
    to: "/listening",
    label: "听力训练",
    english: "Listening",
    description: "精听材料、播放控制与原文对照",
    icon: Headphones,
    group: "learn",
  },
  {
    to: "/reading",
    label: "阅读训练",
    english: "Reading",
    description: "分级文章、重点词汇与段落翻译",
    icon: BookMarked,
    group: "learn",
  },
  {
    to: "/review",
    label: "智能复习",
    english: "Review",
    description: "收藏词、错词与间隔重复任务",
    icon: RotateCcw,
    group: "insight",
  },
  {
    to: "/statistics",
    label: "学习统计",
    english: "Statistics",
    description: "学习时长、词汇数量与趋势图表",
    icon: BarChart3,
    group: "insight",
  },
  {
    to: "/profile",
    label: "个人中心",
    english: "Profile",
    description: "学习目标、偏好、收藏与数据管理",
    icon: UserRound,
    group: "account",
  },
];

export const navigationGroups = [
  { id: "learn", label: "学习空间" },
  { id: "insight", label: "复习与洞察" },
  { id: "account", label: "账户" },
] as const;

export function getPageMeta(pathname: string) {
  const item = navigation.find((entry) => entry.to === pathname);
  return item ?? navigation[0];
}
