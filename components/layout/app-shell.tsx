"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ChevronsLeft, ChevronsRight, Menu, Moon, Search, ShieldCheck, Sun, X } from "lucide-react";
import { NAV } from "./nav";
import { cn, Kbd } from "@/components/ui";
import { useStore } from "@/lib/state/store";
import { SearchDialog } from "./search-dialog";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const theme = useStore((s) => s.state.settings.theme);
  const apply = useStore((s) => s.apply);
  const saving = useStore((s) => s.saving);
  const lastSavedAt = useStore((s) => s.lastSavedAt);

  useEffect(() => {
    setCollapsed(localStorage.getItem("spa.sidebar") === "1");
  }, []);
  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      localStorage.setItem("spa.sidebar", c ? "0" : "1");
      return !c;
    });
  };
  const toggleTheme = () =>
    apply((s, now) => ({ ...s, updatedAt: now.toISOString(), settings: { ...s.settings, theme: s.settings.theme === "dark" ? "light" : "dark" } }));

  const groups = ["Study", "Practice", "Insights", "Library", "App"] as const;

  const nav = (compact: boolean) => (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-2 py-3">
      {groups.map((g) => (
        <div key={g} className="mb-3">
          {!compact && <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted">{g}</div>}
          <ul>
            {NAV.filter((n) => n.group === g).map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              const Icon = n.icon;
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    title={compact ? n.label : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors",
                      active ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-2/60 hover:text-text",
                      compact && "justify-center",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden />
                    {!compact && <span className="truncate">{n.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-accent-solid focus:px-3 focus:py-2 focus:text-accent-fg">
        Skip to content
      </a>
      {/* Desktop sidebar */}
      <aside className={cn("sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface md:flex", collapsed ? "w-16" : "w-60")}>
        <div className={cn("flex h-14 items-center gap-2 border-b border-border px-4", collapsed && "justify-center px-0")}>
          <ShieldCheck className="h-5 w-5 text-accent" aria-hidden />
          {!collapsed && <span className="text-sm font-semibold tracking-tight">Security+ Academy</span>}
        </div>
        {nav(collapsed)}
        <button
          onClick={toggleCollapsed}
          className="flex h-10 items-center justify-center border-t border-border text-muted hover:text-text"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
        </button>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-border bg-surface">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <span className="text-sm font-semibold">Security+ Academy</span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close navigation" className="text-muted hover:text-text">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav(false)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col" data-shell-content>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-bg/85 px-4 backdrop-blur">
          <button className="text-muted hover:text-text md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </button>
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-full max-w-sm items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm text-muted hover:text-text"
          >
            <Search className="h-4 w-4" aria-hidden />
            <span className="flex-1 text-left">Search objectives, lessons, cards…</span>
            <Kbd>Ctrl K</Kbd>
          </button>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs text-muted sm:inline" aria-live="polite">
              {saving ? "Saving…" : lastSavedAt ? "Saved locally" : ""}
            </span>
            <button onClick={toggleTheme} className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-text" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none md:px-8 md:py-8">
          {children}
        </main>
      </div>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
