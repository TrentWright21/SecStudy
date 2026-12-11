import { Suspense } from "react";
import { SessionRunner } from "@/components/learning/session-runner";

export const metadata = { title: "Today's Session" };

export default function TodayPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading session…</p>}>
      <SessionRunner />
    </Suspense>
  );
}
