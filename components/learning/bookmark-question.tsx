"use client";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/components/ui";
import { toggleQuestionBookmark } from "@/lib/state/actions";
import { useStore } from "@/lib/state/store";

/**
 * Bookmark toggle for one question. Bookmarked questions can be drawn into a
 * quiz from the Question Bank ("Bookmarked" under Questions).
 */
export function BookmarkQuestion({ questionId, className }: { questionId: string; className?: string }) {
  const on = useStore((s) => s.state.bookmarks.questions.includes(questionId));
  const apply = useStore((s) => s.apply);
  return (
    <button
      type="button"
      onClick={() => apply((s, now) => toggleQuestionBookmark(s, questionId, now))}
      aria-pressed={on}
      aria-label={on ? "Remove bookmark from this question" : "Bookmark this question"}
      title={on ? "Bookmarked. Click to remove." : "Bookmark this question"}
      data-testid="bookmark-question"
      className={cn("inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-text", on && "text-accent", className)}
    >
      {on ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
    </button>
  );
}
