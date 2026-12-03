# 雨风英语 · YUFENG ENGLISH

一个简洁、优雅、专注学习体验的个人英语学习平台。项目目前完成 **第一至第四阶段**：学习中心、每日单词、听力、阅读、智能复习、学习统计与个人中心。

## 项目预览

| 学习中心 | 每日单词 |
| --- | --- |
| ![学习中心](screenshots/dashboard-desktop.png) | ![每日单词](screenshots/vocabulary-desktop.png) |

| 听力训练 | 阅读训练 |
| --- | --- |
| ![听力训练](screenshots/listening-desktop.png) | ![阅读训练](screenshots/reading-desktop.png) |

| 智能复习 | 学习统计 |
| --- | --- |
| ![智能复习](screenshots/review-desktop.png) | ![学习统计](screenshots/statistics-desktop.png) |

个人中心截图见 [screenshots/profile-desktop.png](screenshots/profile-desktop.png)。

## 技术栈

- Vite 8 + React 19 + TypeScript 7
- Tailwind CSS 4
- React Router 7
- Lucide React
- localStorage 本地持久化
- 暂不包含后端，所有数据保存在当前浏览器

## 环境要求

- Node.js 22.12+
- pnpm 11
- 推荐最新版 Chrome 或 Edge；浏览器语音合成在部分浏览器中可能不可用

## 启动方式

### 方式一：Windows 双击启动

双击项目根目录中的 `start-dev.cmd`，然后在浏览器打开：

```
http://127.0.0.1:5173
```

### 方式二：终端启动

首次运行需要安装依赖：

```bash
pnpm install
pnpm dev
```

### 构建检查

```bash
pnpm typecheck
pnpm build
pnpm preview
```

## 第一阶段已完成

- 统一设计令牌：颜色、字体、圆角、阴影、间距
- 桌面端侧边栏、顶部栏、移动端抽屉导航
- 全局搜索：支持搜索页面与功能，`Ctrl + K` 快捷打开
- 首页 Dashboard：
  - 按时间变化的问候语与日期
  - 连续学习、词汇、今日专注、本周完成数据
  - 可勾选的今日学习计划
  - 实时进度环与进度条
  - 每日一词示例卡：英美音标、释义、例句、语音、收藏、已掌握
  - 四个学习模块入口
  - 今日推荐文章与听力材料
  - 最近 7 天学习节奏图
- 七个主要页面与 404 路由，支持桌面端与移动端导航
- 计划状态、收藏、已掌握与连续学习记录写入 localStorage
- 桌面端与移动端响应式适配

## 第二阶段已完成

- 内置 22 个示例单词，包含英美音标、词性、难度、英文释义、中文释义、双语例句
- 单词学习卡支持上一个、下一个、随机学习和连续学习
- 英式 / 美式口音切换，选择结果持久化
- 发音优先调用公开词典的真实音频，网络不可用时自动降级为浏览器语音
- 收藏与取消收藏，可按收藏筛选
- 支持“不认识 / 认识 / 已掌握”三种学习状态
- 自动记录今日学习数量、累计学习词汇量和已掌握词汇量
- 基础间隔复习：不认识 10 分钟后复习，认识从 1 天起，已掌握从 7 天起逐步延长
- 待复习队列、未掌握词库、收藏词库筛选
- 收藏、掌握状态、学习次数、复习时间与连续学习记录全部保存到 localStorage
- 首页“已掌握词汇”和每日一词状态与单词模块实时同步

## 第三阶段已完成

- 三篇离线英语听力材料，覆盖 Mindset、Daily Life、Learning 三个主题
- 本地 WAV 音频播放，支持播放/暂停、进度条、前进/后退 10 秒、倍速和循环
- 每篇材料包含完整原文、中文翻译和逐句独立音频重播
- 听力理解选择题，支持提交、自动判分、解析和重新练习
- 听写练习，支持逐句播放、提示、词级相似度评分和参考答案
- 自动记录练习次数、理解正确率、听写正确率、完成项目与整篇完成度
- 练习记录持久化到 localStorage，刷新后保留
- 三篇材料可切换，切换时播放器、理解题和听写练习会同步重置
- 三篇分级阅读材料，覆盖 B2 与 C1、Mindset / Learning / Academic 主题
- 支持英文原文与中文翻译切换
- 文中重点词汇高亮，可直接收藏并同步到每日单词的收藏筛选
- 阅读理解测试，支持提交、自动判分、解析和重新测试
- 自动记录已读文章、平均成绩、测试次数和每篇最好成绩
- 阅读成绩持久化到 localStorage，刷新后保留

## 智能复习已完成

- 基于单词掌握状态和间隔复习时间生成复习队列
- 到期提醒：显示当前到期单词数量，并可直接进入到期队列
- 错词复习：集中查看和复习标记为“不认识”的单词
- 遗忘曲线：按 10 分钟、1-2 天、3-7 天、8-30 天、30 天以上统计复习阶段
- 掌握度统计：待复习、错词、已掌握和已掌握比例
- 复习卡支持发音、收藏、认识、不认识和已掌握操作
- 复习操作直接复用每日单词的本地进度数据，结果实时同步

## 学习统计已完成

- 学习天数与连续学习天数，按真实活动日期去重计算
- 累计学习词汇、已掌握词汇和词汇掌握状态分布
- 学习时长，按已完成学习计划估算
- 听力练习次数、平均正确率、完成篇数与逐篇成绩
- 阅读已读篇数、平均最好成绩、测试次数与逐篇成绩
- 近 14 天趋势图，可切换学习时长、单词学习和听力练习
- 近 14 天学习日历与活动强度

## 个人中心已完成

- 本地头像上传、预览与移除
- 昵称、每日计划任务数、每日专注分钟数
- 英式 / 美式发音偏好与学习提醒偏好
- 所有设置保存到 localStorage，刷新后保留
- 本地数据摘要：收藏词、已掌握、听力练习、阅读测试
- JSON 数据备份导出
- 二次确认清空学习数据，同时保留个人设置

## 数据说明

- 页面中的每日一词和推荐材料标记为“示例内容”，不冒充用户的真实学习成果。
- 学习统计从真实交互计算：完成计划、查看单词、收藏词、掌握词和连续天数。
- 每日单词页内置的 22 个词属于示例词库，但学习状态与复习记录均来自你的真实操作。
- 真实发音来自 `api.dictionaryapi.dev` 的公开词典音频；接口不可用时自动使用浏览器语音。
- 听力音频是项目内置的英文语音 WAV 文件，可离线播放，不依赖运行时 API 或网络。
- 阅读文章为内置示例材料，成绩与测试次数均来自真实提交。
- 本地存储键：`yufeng-english:learning:v1`
- 可在个人中心导出 JSON 备份，或二次确认后清空学习数据。

## 安全与隐私

- 项目不需要 API Key，不读取 `.env` 文件。
- 没有后端、账号系统或远程数据库，学习记录只保存在当前浏览器。
- 单词发音会请求公开词典 `api.dictionaryapi.dev`；听力音频是项目内置资源。
- `.env`、`.env.*`、`node_modules/`、`dist/`、日志和本地旧原型均已加入 `.gitignore`。

## 目录结构

```
src/
  components/
    dashboard/     首页业务组件
    layout/        侧边栏、顶部栏、公共布局
    ui/            按钮、卡片、徽标、进度、搜索等基础组件
    vocabulary/    单词学习卡与词库筛选
    listening/     听力播放器、原文、理解题与听写
    reading/       阅读理解测试
  context/         全局学习状态与 localStorage 持久化
  data/            导航、22 词词库、听力与阅读材料、学习任务数据
  hooks/           真实发音、浏览器语音等 hooks
  lib/             日期、复习调度、样式合并等工具函数
  pages/           七个主要页面与 404 页面
  types/           TypeScript 类型定义
  App.tsx          路由配置
  index.css        Tailwind 与设计系统
public/audio/      听力完整音频与逐句音频
scripts/           听力音频生成脚本
screenshots/       README 项目预览图
.github/           GitHub Pages 自动部署工作流
```

`legacy-static/` 是第一阶段迁移前的本地静态原型，保留在本机但不提交到 Git。

## 后续阶段

1. 第五阶段：全面测试、无障碍与性能优化

## 重新生成听力音频

听力音频来自 `scripts/generate-listening-audio.ps1`，使用 Windows 本地的英文 SAPI 语音生成。修改 `src/data/listening.json` 的句子后，可在 Windows 上重新运行：

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/generate-listening-audio.ps1
```

生成结果位于 `public/audio/`，包括三篇完整音频和全部逐句片段。

## 提交前检查

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
git status
git check-ignore -v node_modules dist .env
```

确认输出中没有 `.env`、API Key、`node_modules/` 或 `dist/` 后再提交。

## 部署到 GitHub Pages

项目已经包含 GitHub Actions 工作流：

```
.github/workflows/deploy-pages.yml
```

部署步骤：

1. 在 GitHub 创建一个空仓库，例如 `yufeng-english`。
2. 将本地代码推送到 `main` 分支。
3. 打开仓库 **Settings → Pages**。
4. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
5. 推送代码后，Actions 会自动构建并发布网站。

首次推送命令：

```bash
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git branch -M main
git push -u origin main
```

发布成功后的访问地址通常为：

```
https://<你的用户名>.github.io/<仓库名>/
```

项目使用 `HashRouter` 和相对资源路径，因此无需额外配置服务器重写规则，刷新子页面不会 404。
