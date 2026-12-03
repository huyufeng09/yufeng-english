import { useState } from "react";
import {
  ArrowRight,
  BookMarked,
  Bookmark,
  CheckCircle2,
  Clock3,
  Languages,
  Target,
} from "lucide-react";
import { ReadingQuiz } from "../components/reading/ReadingQuiz";
import { StatCard } from "../components/dashboard/StatCard";
import { Badge } from "../components/ui/Badge";
import { buttonStyles } from "../components/ui/Button";
import { ProgressBar } from "../components/ui/ProgressBar";
import { useApp } from "../context/AppContext";
import { readingArticles } from "../data/reading";
import { getWordById } from "../data/vocabulary";
import { cn } from "../lib/utils";

export function ReadingPage() {
  const {
    state,
    readingRecords,
    isWordSaved,
    toggleSavedWord,
    notify,
  } = useApp();
  const [selectedArticleId, setSelectedArticleId] = useState(
    readingArticles[0].id,
  );
  const [showTranslation, setShowTranslation] = useState(false);

  const article =
    readingArticles.find((item) => item.id === selectedArticleId) ??
    readingArticles[0];
  const record = readingRecords[article.id];
  const records = Object.values(readingRecords);
  const completedArticles = records.filter((item) => item.completed).length;
  const averageScore =
    records.length > 0
      ? Math.round(
          records.reduce(
            (sum, item) =>
              sum + (item.total > 0 ? item.bestScore / item.total : 0),
            0,
          ) /
            records.length *
            100,
        )
      : null;
  const totalAttempts = records.reduce(
    (sum, item) => sum + item.attempts,
    0,
  );

  const selectArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    setShowTranslation(false);
  };

  const nextArticle = () => {
    const index = readingArticles.findIndex((item) => item.id === article.id);
    selectArticle(readingArticles[(index + 1) % readingArticles.length].id);
  };

  const toggleWord = (wordId: string) => {
    const word = getWordById(wordId);
    const saved = isWordSaved(wordId);
    toggleSavedWord(wordId);
    notify(
      saved
        ? `已取消收藏 “${word?.word ?? wordId}”`
        : `已收藏 “${word?.word ?? wordId}”，可在每日单词中复习`,
    );
  };

  const renderParagraph = (english: string) =>
    english.split(/(\{\{[a-z-]+\}\})/g).map((part, index) => {
      const match = part.match(/^\{\{([a-z-]+)\}\}$/);
      if (!match) return <span key={`${part}-${index}`}>{part}</span>;
      const wordId = match[1];
      const word = getWordById(wordId);
      const saved = isWordSaved(wordId);
      return (
        <button
          key={`${wordId}-${index}`}
          type="button"
          onClick={() => toggleWord(wordId)}
          className={cn(
            "mx-0.5 rounded-sm border-b px-0.5 font-semibold transition-colors",
            saved
              ? "border-peach bg-peach-soft/75 text-ink"
              : "border-peach/80 text-ink hover:bg-peach-soft/55",
          )}
          title={word ? `${word.chineseDefinition} · 点击${saved ? "取消收藏" : "收藏"}` : ""}
        >
          {word?.word ?? match[1]}
        </button>
      );
    });

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Yufeng / Reading</p>
          <h1 className="mt-2.5 font-serif text-[34px] font-semibold tracking-[-0.035em] text-ink sm:text-[40px]">
            阅读训练
          </h1>
          <p className="mt-2 max-w-[650px] text-[12.5px] leading-relaxed text-muted">
            读慢一点，让句子在心里落脚。点击高亮词可直接收藏，读完后用小测确认理解。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sage">第三阶段 · 已开放</Badge>
          <Badge tone="outline">本地成绩记录</Badge>
        </div>
      </header>

      <section
        aria-label="阅读学习数据"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        <StatCard
          icon={BookMarked}
          label="已读文章"
          value={completedArticles}
          unit={`/ ${readingArticles.length}`}
          hint="完成阅读测试后记为已读"
          tone="sage"
          delay={0}
        />
        <StatCard
          icon={Target}
          label="平均成绩"
          value={averageScore ?? 0}
          unit="%"
          hint={averageScore === null ? "完成测试后生成" : "按各篇最好成绩计算"}
          tone="peach"
          delay={60}
        />
        <StatCard
          icon={Bookmark}
          label="收藏生词"
          value={state.savedWords.length}
          unit="词"
          hint="与每日单词收藏同步"
          tone="mist"
          delay={120}
        />
        <StatCard
          icon={CheckCircle2}
          label="测试次数"
          value={totalAttempts}
          unit="次"
          hint="每次提交都会记录"
          tone="sand"
          delay={180}
        />
      </section>

      <section aria-labelledby="article-selector-title">
        <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
          <div>
            <h2
              id="article-selector-title"
              className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
            >
              选择阅读材料
            </h2>
            <p className="mt-0.5 text-[10px] text-muted">
              按难度与主题选择，阅读记录独立保存
            </p>
          </div>
          <Badge tone="outline">{readingArticles.length} 篇</Badge>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {readingArticles.map((item) => {
            const itemRecord = readingRecords[item.id];
            const progress = itemRecord
              ? Math.round(
                  (itemRecord.bestScore / itemRecord.total) * 100,
                )
              : 0;
            const active = item.id === article.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectArticle(item.id)}
                className={cn(
                  "group flex flex-col rounded-card border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft",
                  active
                    ? "border-ink bg-surface shadow-card"
                    : "border-line bg-surface/65 hover:border-line-strong",
                )}
                aria-pressed={active}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge
                      tone={active ? "sage" : "outline"}
                      className="h-5 px-2 text-[8.5px]"
                    >
                      {item.category}
                    </Badge>
                    <span className="font-mono text-[8.5px] text-muted">
                      {item.level}
                    </span>
                  </div>
                  <span className="text-[8.5px] text-muted">
                    {item.readMinutes} min
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-[17px] font-semibold leading-snug tracking-[-0.02em] text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-[9.5px] leading-[1.65] text-muted">
                  {item.description}
                </p>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[8.5px] text-muted">
                    <span>
                      {itemRecord?.completed
                        ? `最好成绩 ${itemRecord.bestScore}/${itemRecord.total}`
                        : "尚未测试"}
                    </span>
                    <span className="font-mono">{progress}%</span>
                  </div>
                  <ProgressBar
                    value={progress}
                    label={`${item.title} 最好成绩`}
                    className="mt-1.5 h-1 bg-canvas"
                    barClassName={itemRecord?.completed ? "bg-sage" : "bg-peach"}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-12 xl:gap-5">
        <article className="surface-card min-w-0 p-5 sm:p-7 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="sage">{article.category}</Badge>
              <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[8.5px] text-muted">
                {article.level}
              </span>
              <span className="flex items-center gap-1 text-[9px] text-muted">
                <Clock3 className="size-3" aria-hidden="true" />
                {article.readMinutes} 分钟
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowTranslation((value) => !value)}
              className={buttonStyles({
                variant: showTranslation ? "soft" : "secondary",
                size: "sm",
                className: "h-8 text-[10px]",
              })}
              aria-pressed={showTranslation}
            >
              <Languages className="size-3.5" aria-hidden="true" />
              {showTranslation ? "隐藏中文" : "显示中文翻译"}
            </button>
          </div>

          <h2 className="mt-5 font-serif text-[clamp(30px,4vw,48px)] font-semibold leading-[1.12] tracking-[-0.04em] text-ink">
            {article.title}
          </h2>
          <p className="mt-2 border-b border-line pb-4 text-[10.5px] text-muted">
            {article.description}
          </p>

          <div className="mt-5 space-y-5">
            {article.paragraphs.map((paragraph, index) => (
              <div key={`${article.id}-${index}`}>
                <p className="font-serif text-[16px] leading-[1.95] text-ink-soft sm:text-[17px]">
                  {renderParagraph(paragraph.english)}
                </p>
                {showTranslation ? (
                  <p className="mt-2 rounded-[10px] bg-canvas/75 px-3 py-2 text-[11px] leading-[1.8] text-muted">
                    {paragraph.chinese}
                  </p>
                ) : null}
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-[9.5px] text-muted">
              点击文中高亮词可直接收藏或取消收藏
            </p>
            <button
              type="button"
              onClick={nextArticle}
              className="flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold text-ink/70 transition-colors hover:text-ink"
            >
              下一篇
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>

        <aside className="space-y-4 xl:col-span-4">
          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                  本篇成绩
                </h2>
                <p className="mt-0.5 text-[9.5px] text-muted">
                  完成测试后自动更新
                </p>
              </div>
              <Badge tone={record?.completed ? "sage" : "outline"}>
                {record?.completed ? "已读" : "未测试"}
              </Badge>
            </div>
            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <p className="font-serif text-[38px] font-semibold leading-none text-ink">
                  {record ? `${record.bestScore}/${record.total}` : "—"}
                </p>
                <p className="mt-1.5 text-[9px] text-muted">
                  最好成绩 · 共测试 {record?.attempts ?? 0} 次
                </p>
              </div>
              <span className="text-[10px] text-muted">
                {record
                  ? new Date(record.lastReadAt).toLocaleDateString("zh-CN", {
                      month: "numeric",
                      day: "numeric",
                    })
                  : "尚未提交"}
              </span>
            </div>
            <ProgressBar
              value={record?.bestScore ?? 0}
              max={record?.total ?? article.questions.length}
              label="本篇阅读测试最好成绩"
              className="mt-4 h-1.5 bg-canvas"
              barClassName="bg-sage"
            />
          </section>

          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                  重点词汇
                </h2>
                <p className="mt-0.5 text-[9.5px] text-muted">
                  与每日单词词库同步
                </p>
              </div>
              <Badge tone="outline">{article.words.length} 词</Badge>
            </div>
            <ul className="mt-3 space-y-1">
              {article.words.map((wordId) => {
                const word = getWordById(wordId);
                if (!word) return null;
                const saved = isWordSaved(wordId);
                return (
                  <li key={wordId}>
                    <div className="flex items-start gap-2 rounded-[11px] px-1 py-2 transition-colors hover:bg-canvas/65">
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-[15px] font-semibold text-ink">
                          {word.word}
                          <span className="ml-1.5 font-sans text-[8.5px] font-normal text-muted">
                            {word.phoneticUs}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[9.5px] leading-relaxed text-muted">
                          {word.chineseDefinition}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWord(wordId)}
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-full border transition-colors",
                          saved
                            ? "border-peach bg-peach-soft text-peach-deep"
                            : "border-line text-muted hover:border-line-strong hover:text-ink",
                        )}
                        aria-label={
                          saved
                            ? `取消收藏 ${word.word}`
                            : `收藏 ${word.word}`
                        }
                        aria-pressed={saved}
                      >
                        <Bookmark
                          className={cn("size-3", saved && "fill-current")}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 border-t border-line pt-3 text-[9px] leading-relaxed text-muted">
              收藏的单词会出现在每日单词的「收藏」筛选中，可继续查看例句和发音。
            </p>
          </section>
        </aside>
      </div>

      <ReadingQuiz key={article.id} article={article} />

      <p className="px-1 text-[9.5px] leading-relaxed text-muted">
        当前为三篇内置示例文章，难度分为 B2 与 C1。阅读测试成绩、测试次数和最好成绩保存在本机浏览器，不依赖后端。
      </p>
    </div>
  );
}
