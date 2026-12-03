import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SearchDialog } from "../ui/SearchDialog";
import { MobileSidebar, Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppLayout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const scrollTarget = (
    location.state as { scrollTo?: string } | null
  )?.scrollTo;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (scrollTarget) {
      const frame = window.requestAnimationFrame(() => {
        document
          .getElementById(scrollTarget)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, location.key, scrollTarget]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((current) => !current);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-dvh bg-canvas">
      <button
        type="button"
        onClick={() => document.getElementById("main-content")?.focus()}
        className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        跳到主要内容
      </button>

      <Sidebar />
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="min-h-dvh lg:pl-[260px]">
        <Topbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMenu={() => setMobileOpen(true)}
        />
        <main
          id="main-content"
          tabIndex={-1}
          key={location.pathname}
          className="page-enter mx-auto w-full max-w-[1560px] px-4 pb-12 pt-6 outline-none sm:px-6 sm:pt-7 xl:px-9 xl:pt-8"
        >
          <Outlet />
        </main>
        <footer className="mx-auto flex w-full max-w-[1560px] flex-wrap items-center justify-between gap-3 border-t border-line/80 px-4 py-6 text-[10px] text-muted sm:px-6 xl:px-9">
          <p>雨风英语 YUFENG ENGLISH · 为长期学习者而作</p>
          <p>数据仅保存在本机浏览器 · 本地优先</p>
        </footer>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
