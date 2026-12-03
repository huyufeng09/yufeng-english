import { useState } from "react";
import {
  Check,
  CircleHelp,
  Lightbulb,
  RotateCcw,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { cn } from "../../lib/utils";
import type { ListeningTrack } from "../../types";
import { Badge } from "../ui/Badge";
import { buttonStyles } from "../ui/Button";

export function ComprehensionQuiz({ track }: { track: ListeningTrack }) {
  const { recordListeningAttempt, notify } = useApp();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === track.questions.length;

  const handleSubmit = () => {
    if (!allAnswered || submitted) return;

    const correctIds = track.questions
      .filter(
        (question) => answers[question.id] === question.correctIndex,
      )
      .map((question) => question.id);
    const nextScore = correctIds.length;

    setScore(nextScore);
    setSubmitted(true);
    recordListeningAttempt({
      trackId: track.id,
      mode: "comprehension",
      score: nextScore,
      total: track.questions.length,
      correctItemIds: correctIds,
    });
    notify(
      nextScore === track.questions.length
        ? `听力理解全部正确，${nextScore} / ${track.questions.length} 题。`
        : `答对 ${nextScore} / ${track.questions.length} 题，练习记录已保存。`,
    );
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  return (
    <section
      className="surface-card p-5 sm:p-6"
      aria-labelledby="comprehension-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-[10px] bg-sage-soft text-sage-deep">
            <CircleHelp className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="comprehension-title"
              className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
            >
              听力理解
            </h2>
            <p className="text-[9.5px] text-muted">
              再听一遍，然后完成选择题
            </p>
          </div>
        </div>
        <Badge tone="outline">{track.questions.length} 题</Badge>
      </div>

      <div className="mt-4 space-y-5">
        {track.questions.map((question, questionIndex) => (
          <fieldset key={question.id}>
            <legend className="text-[12px] font-semibold leading-relaxed text-ink">
              {questionIndex + 1}. {question.question}
            </legend>
            <div className="mt-2.5 space-y-1.5">
              {question.options.map((option, optionIndex) => {
                const selected = answers[question.id] === optionIndex;
                const isCorrect = optionIndex === question.correctIndex;
                const showCorrect = submitted && isCorrect;
                const showWrong = submitted && selected && !isCorrect;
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
                      name={`${track.id}-${question.id}`}
                      value={optionIndex}
                      checked={selected}
                      onChange={() =>
                        setAnswers((current) => ({
                          ...current,
                          [question.id]: optionIndex,
                        }))
                      }
                      disabled={submitted}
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
              tone={score === track.questions.length ? "sage" : "peach"}
              className="h-7 px-3"
            >
              本次答对 {score} / {track.questions.length}
            </Badge>
            <button
              type="button"
              onClick={handleRetry}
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
            onClick={handleSubmit}
            disabled={!allAnswered}
            className={buttonStyles({
              variant: "primary",
              size: "sm",
              className: "ml-auto",
            })}
          >
            提交答案
            <span className="font-mono text-[9px] opacity-60">
              {answeredCount}/{track.questions.length}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
