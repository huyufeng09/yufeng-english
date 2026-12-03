import { useState } from "react";
import { Check, CircleHelp, Lightbulb, RotateCcw, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { cn } from "../../lib/utils";
import type { ReadingArticle } from "../../types";
import { Badge } from "../ui/Badge";
import { buttonStyles } from "../ui/Button";

export function ReadingQuiz({ article }: { article: ReadingArticle }) {
  const { recordReadingResult, notify } = useApp();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const answered = Object.keys(answers).length;

  const submit = () => {
    if (submitted || answered < article.questions.length) return;
    const nextScore = article.questions.filter(
      (question) => answers[question.id] === question.correctIndex,
    ).length;
    setScore(nextScore);
    setSubmitted(true);
    recordReadingResult(article.id, nextScore, article.questions.length);
    notify(
      `阅读测试答对 ${nextScore} / ${article.questions.length} 题，成绩已保存。`,
    );
  };

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  return (
    <section
      className="surface-card p-5 sm:p-6"
      aria-labelledby="reading-quiz-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-[10px] bg-sage-soft text-sage-deep">
            <CircleHelp className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="reading-quiz-title"
              className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
            >
              阅读理解测试
            </h2>
            <p className="text-[9.5px] text-muted">
              完成后成绩会记录在本机
            </p>
          </div>
        </div>
        <Badge tone="outline">{article.questions.length} 题</Badge>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        {article.questions.map((question, questionIndex) => (
          <fieldset key={question.id}>
            <legend className="text-[12px] font-semibold leading-relaxed text-ink">
              {questionIndex + 1}. {question.question}
            </legend>
            <div className="mt-2.5 space-y-1.5">
              {question.options.map((option, optionIndex) => {
                const selected = answers[question.id] === optionIndex;
                const correct = optionIndex === question.correctIndex;
                const showCorrect = submitted && correct;
                const showWrong = submitted && selected && !correct;
                return (
                  <label
                    key={option}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-[11px] border px-3 py-2.5 transition-colors",
                      !submitted && selected
                        ? "border-sage bg-sage-soft/55"
                        : "border-line bg-surface hover:border-line-strong hover:bg-canvas/55",
                      showCorrect &&
                        "border-sage bg-sage-soft/70 text-sage-deep",
                      showWrong &&
                        "border-peach bg-peach-soft/55 text-peach-deep",
                      submitted && !showCorrect && !showWrong && "opacity-55",
                    )}
                  >
                    <input
                      type="radio"
                      name={`${article.id}-${question.id}`}
                      checked={selected}
                      disabled={submitted}
                      onChange={() =>
                        setAnswers((current) => ({
                          ...current,
                          [question.id]: optionIndex,
                        }))
                      }
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border text-[8px] font-semibold",
                        showCorrect
                          ? "border-sage bg-sage text-white"
                          : showWrong
                            ? "border-peach bg-peach text-ink"
                            : selected
                              ? "border-sage bg-sage text-white"
                              : "border-line-strong text-muted",
                      )}
                      aria-hidden="true"
                    >
                      {showCorrect ? (
                        <Check className="size-2.5" strokeWidth={3} />
                      ) : showWrong ? (
                        <X className="size-2.5" strokeWidth={3} />
                      ) : (
                        String.fromCharCode(65 + optionIndex)
                      )}
                    </span>
                    <span className="text-[11px] leading-[1.65]">
                      {option}
                    </span>
                  </label>
                );
              })}
            </div>
            {submitted ? (
              <p className="mt-2 flex items-start gap-1.5 text-[9.5px] leading-relaxed text-muted">
                <Lightbulb
                  className="mt-0.5 size-3 shrink-0 text-sage-deep"
                  aria-hidden="true"
                />
                {question.explanation}
              </p>
            ) : null}
          </fieldset>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        {submitted ? (
          <>
            <Badge
              tone={score === article.questions.length ? "sage" : "peach"}
              className="h-7 px-3"
            >
              本次答对 {score} / {article.questions.length}
            </Badge>
            <button
              type="button"
              onClick={retry}
              className={buttonStyles({
                variant: "secondary",
                size: "sm",
                className: "ml-auto",
              })}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              再做一次
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={answered < article.questions.length}
            className={buttonStyles({
              variant: "primary",
              size: "sm",
              className: "ml-auto",
            })}
          >
            提交答案
            <span className="font-mono text-[9px] opacity-60">
              {answered}/{article.questions.length}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
