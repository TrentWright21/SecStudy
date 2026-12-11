import { notFound } from "next/navigation";
import { LESSONS, LESSON_BY_ID } from "@/lib/content";
import { LessonPageClient } from "./client";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/modules/[lessonId]">) {
  const { lessonId } = await params;
  return { title: LESSON_BY_ID.get(lessonId)?.title ?? "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/modules/[lessonId]">) {
  const { lessonId } = await params;
  if (!LESSON_BY_ID.has(lessonId)) notFound();
  return <LessonPageClient lessonId={lessonId} />;
}
