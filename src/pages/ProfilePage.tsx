import { useRef, useState } from "react";
import {
  Bell,
  Camera,
  Check,
  Database,
  Download,
  HardDrive,
  Headphones,
  Trash2,
  UserRound,
} from "lucide-react";
import { Badge } from "../components/ui/Badge";
import { buttonStyles } from "../components/ui/Button";
import { useApp } from "../context/AppContext";
import { cn, toDateKey } from "../lib/utils";

const inputClass =
  "mt-1.5 h-11 w-full rounded-[11px] border border-line bg-surface px-3.5 text-[13px] text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-sage";

export function ProfilePage() {
  const { state, updateProfile, resetProgress, notify } = useApp();
  const [name, setName] = useState(state.profile.name);
  const [avatar, setAvatar] = useState(state.profile.avatarUrl ?? "");
  const [dailyGoal, setDailyGoal] = useState(state.profile.dailyGoal);
  const [focusMinutes, setFocusMinutes] = useState(
    state.profile.focusMinutes,
  );
  const [pronunciation, setPronunciation] = useState(
    state.profile.pronunciation,
  );
  const [reminder, setReminder] = useState(state.profile.reminder);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const savedWords = state.savedWords.length;
  const mastered = state.masteredWords.length;
  const listening = state.listeningAttempts.length;
  const reading = Object.values(state.readingRecords).reduce(
    (sum, record) => sum + record.attempts,
    0,
  );
  const storageKb = Math.max(
    1,
    Math.round((JSON.stringify(state).length / 1024) * 10) / 10,
  );

  const save = () => {
    updateProfile({
      name: name.trim() || "胡裕丰",
      avatarUrl: avatar || undefined,
      dailyGoal,
      focusMinutes: Math.min(
        180,
        Math.max(10, Number.isFinite(focusMinutes) ? focusMinutes : 30),
      ),
      pronunciation,
      reminder,
    });
    notify("个人设置已保存到本机。");
  };

  const handleAvatar = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      notify("头像请控制在 1.5MB 以内，以免占满本地存储。");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
  };

  const exportData = () => {
    const payload = {
      app: "yufeng-english",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `yufeng-backup-${toDateKey(new Date())}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    notify("学习数据备份已导出。");
  };

  const clearData = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetProgress();
    setConfirmReset(false);
    notify("学习数据已清空，个人设置已保留。");
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Yufeng / Profile</p>
          <h1 className="mt-2.5 font-serif text-[34px] font-semibold tracking-[-0.035em] text-ink sm:text-[40px]">
            个人中心
          </h1>
          <p className="mt-2 max-w-[650px] text-[12.5px] leading-relaxed text-muted">
            管理你的学习目标和偏好。无需登录，设置与头像只保存在这台设备。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sage">本地设置</Badge>
          <Badge tone="outline">
            <Database className="mr-1 size-3" aria-hidden="true" />
            {storageKb} KB
          </Badge>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-12 xl:gap-5">
        <section className="surface-card p-5 sm:p-7 xl:col-span-8">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-[10px] bg-sage-soft text-sage-deep">
              <UserRound className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold text-ink">个人资料</h2>
              <p className="text-[9.5px] text-muted">
                头像、昵称与学习目标
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5 rounded-[16px] bg-canvas/70 p-4">
            <div className="relative">
              {avatar ? (
                <img
                  src={avatar}
                  alt="当前头像预览"
                  className="size-20 rounded-full border-4 border-surface object-cover shadow-soft"
                />
              ) : (
                <span className="grid size-20 place-items-center rounded-full bg-peach-soft font-serif text-[30px] font-semibold text-ink">
                  {name.slice(-1) || "裕"}
                </span>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full border-2 border-surface bg-ink text-white"
                aria-label="上传头像"
              >
                <Camera className="size-3" aria-hidden="true" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) =>
                  handleAvatar(event.target.files?.[0])
                }
              />
            </div>
            <div>
              <p className="font-serif text-[22px] font-semibold text-ink">
                {name || "胡裕丰"}
              </p>
              <p className="mt-1 text-[10px] text-muted">
                支持 JPG、PNG、WebP，建议小于 1.5MB
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className={buttonStyles({
                    variant: "secondary",
                    size: "sm",
                    className: "h-8 text-[10px]",
                  })}
                >
                  更换头像
                </button>
                {avatar ? (
                  <button
                    type="button"
                    onClick={() => setAvatar("")}
                    className="rounded-full px-2 text-[10px] text-muted hover:text-ink"
                  >
                    移除
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-[10px] font-semibold text-ink">
              昵称
              <input
                value={name}
                maxLength={20}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
                placeholder="你的昵称"
              />
            </label>
            <label className="text-[10px] font-semibold text-ink">
              每日目标（计划任务数）
              <select
                value={dailyGoal}
                onChange={(event) =>
                  setDailyGoal(Number(event.target.value))
                }
                className={inputClass}
              >
                {[1, 2, 3, 4].map((value) => (
                  <option key={value} value={value}>
                    {value} 项
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[10px] font-semibold text-ink">
              每日专注目标（分钟）
              <input
                type="number"
                min={10}
                max={180}
                step={5}
                value={focusMinutes}
                onChange={(event) =>
                  setFocusMinutes(Number(event.target.value))
                }
                className={inputClass}
              />
            </label>
            <div>
              <p className="text-[10px] font-semibold text-ink">
                发音偏好
              </p>
              <div className="mt-1.5 flex h-11 rounded-[11px] border border-line bg-canvas p-1">
                {[
                  { id: "uk" as const, label: "英式 UK" },
                  { id: "us" as const, label: "美式 US" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPronunciation(item.id)}
                    className={cn(
                      "flex-1 rounded-[8px] text-[10px] font-semibold transition-colors",
                      pronunciation === item.id
                        ? "bg-surface text-ink shadow-soft"
                        : "text-muted hover:text-ink",
                    )}
                    aria-pressed={pronunciation === item.id}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-canvas/70 px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-sage-deep" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-semibold text-ink">
                  学习提醒偏好
                </p>
                <p className="text-[8.5px] text-muted">
                  当前仅保存偏好，浏览器通知将在后续接入
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReminder((value) => !value)}
              role="switch"
              aria-checked={reminder}
              className={cn(
                "relative h-7 w-12 rounded-full transition-colors",
                reminder ? "bg-sage" : "bg-line-strong",
              )}
              style={{ width: 48, height: 28 }}
              aria-label="学习提醒"
            >
              <span
                className={cn(
                  "absolute top-1 size-5 rounded-full bg-white shadow-sm transition-transform",
                  reminder ? "left-6" : "left-1",
                )}
              />
            </button>
          </div>

          <div className="mt-5 flex justify-end border-t border-line pt-4">
            <button
              type="button"
              onClick={save}
              className={buttonStyles({ size: "md" })}
            >
              <Check className="size-4" aria-hidden="true" />
              保存设置
            </button>
          </div>
        </section>

        <aside className="space-y-4 xl:col-span-4">
          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-[10px] bg-peach-soft text-peach-deep">
                <HardDrive className="size-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-ink">
                  本地数据
                </h2>
                <p className="text-[9.5px] text-muted">
                  学习记录仅保存在此设备
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                { label: "收藏词", value: savedWords },
                { label: "已掌握", value: mastered },
                { label: "听力练习", value: listening },
                { label: "阅读测试", value: reading },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[11px] bg-canvas px-3 py-2.5"
                >
                  <p className="text-[8.5px] text-muted">{item.label}</p>
                  <p className="mt-0.5 font-serif text-[21px] font-semibold text-ink">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={exportData}
              className={buttonStyles({
                variant: "secondary",
                size: "sm",
                className: "mt-4 w-full",
              })}
            >
              <Download className="size-3.5" aria-hidden="true" />
              导出 JSON 备份
            </button>
          </section>

          <section className="surface-card p-5 sm:p-6">
            <h2 className="text-[15px] font-semibold text-ink">数据管理</h2>
            <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
              清空会删除计划、单词、听力和阅读记录，但保留昵称、头像和偏好。
            </p>
            {confirmReset ? (
              <div className="mt-4 rounded-[11px] border border-danger/25 bg-danger/5 p-3">
                <p className="text-[10px] leading-relaxed text-danger">
                  确认清空全部学习数据？此操作无法撤销。
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={clearData}
                    className={buttonStyles({
                      variant: "danger",
                      size: "sm",
                      className: "h-8 flex-1 text-[10px]",
                    })}
                  >
                    确认清空
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 rounded-full border border-line text-[10px] text-muted hover:text-ink"
                  >
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={clearData}
                className={buttonStyles({
                  variant: "danger",
                  size: "sm",
                  className: "mt-4 w-full",
                })}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                清空学习数据
              </button>
            )}
          </section>

          <p className="px-2 text-[9px] leading-relaxed text-muted">
            <Headphones className="mr-1 inline size-3" aria-hidden="true" />
            所有设置使用现有的 `yufeng-english:learning:v1` 本地存储键，不会上传到服务器。
          </p>
        </aside>
      </div>
    </div>
  );
}
