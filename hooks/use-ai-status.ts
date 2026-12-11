"use client";
import { useEffect, useState } from "react";
import { fetchAiStatus, type AiStatusDto } from "@/lib/ai/client";

export function useAiStatus(): AiStatusDto | null {
  const [s, setS] = useState<AiStatusDto | null>(null);
  useEffect(() => {
    let live = true;
    void fetchAiStatus().then((x) => live && setS(x));
    return () => {
      live = false;
    };
  }, []);
  return s;
}
