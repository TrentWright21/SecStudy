"use client";
import { useEffect, useState } from "react";
import { fetchAiStatus, onAiStatus, type AiStatusDto } from "@/lib/ai/client";

/** The tutor's status and usage figures; null while the first answer is on its way. Updates after each tutor request. */
export function useAiStatus(): AiStatusDto | null {
  const [s, setS] = useState<AiStatusDto | null>(null);
  useEffect(() => {
    let live = true;
    void fetchAiStatus().then((x) => live && setS(x));
    const off = onAiStatus((x) => live && setS(x));
    return () => {
      live = false;
      off();
    };
  }, []);
  return s;
}
