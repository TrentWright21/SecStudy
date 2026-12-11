"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/state/store";
import { checkpointSession } from "@/lib/state/actions";

/**
 * Loads persisted state on first mount, applies the theme, sends new users to
 * onboarding, keeps the session timer checkpointed, and flushes on page hide.
 */
export function StoreProvider({ children }: { children: ReactNode }) {
  const init = useStore((s) => s.init);
  const status = useStore((s) => s.status);
  const error = useStore((s) => s.error);
  const theme = useStore((s) => s.state.settings.theme);
  const onboarded = useStore((s) => s.state.profile.onboardedAt);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("dark", theme === "dark");
    el.classList.toggle("light", theme === "light");
  }, [theme]);

  useEffect(() => {
    if (status === "ready" && !onboarded && pathname !== "/onboarding") router.replace("/onboarding");
  }, [status, onboarded, pathname, router]);

  useEffect(() => {
    const flush = () => {
      useStore.getState().apply((s, now) => checkpointSession(s, now));
      void useStore.getState().flush();
    };
    const onVis = () => document.visibilityState === "hidden" && flush();
    const id = setInterval(() => useStore.getState().apply((s, now) => checkpointSession(s, now)), 15_000);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", flush);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted" aria-busy="true">
        Loading your progress…
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="mx-auto max-w-lg p-8 text-sm">
        <h1 className="text-lg font-semibold">Your saved progress could not be loaded</h1>
        <p className="mt-2 text-muted">{error}</p>
        <p className="mt-2 text-muted">
          Nothing has been deleted. If you have an exported backup you can restore it from Settings after resetting, or open the browser
          devtools to inspect the <code>security-plus-academy</code> IndexedDB database.
        </p>
      </div>
    );
  }
  if (!onboarded && pathname !== "/onboarding") return null;
  return <>{children}</>;
}
