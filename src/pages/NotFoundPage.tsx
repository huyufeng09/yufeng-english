import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { buttonStyles } from "../components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[62vh] items-center justify-center">
      <div className="max-w-[480px] text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-[18px] bg-sage-soft text-sage-deep">
          <Compass className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-6 font-mono text-[10px] tracking-[0.2em] text-muted">
          404 · PAGE NOT FOUND
        </p>
        <h1 className="mt-3 font-serif text-[36px] font-semibold tracking-[-0.035em] text-ink">
          这条路暂时没有延伸到这里。
        </h1>
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
          页面可能已经移动，或者还在建设中。回到学习中心，继续今天的学习。
        </p>
        <Link
          to="/"
          className={buttonStyles({ className: "mt-7" })}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          返回学习中心
        </Link>
      </div>
    </div>
  );
}
