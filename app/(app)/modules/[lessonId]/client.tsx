"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LESSON_BY_ID } from "@/lib/content";
import { LessonView } from "@/components/learning/lesson-view";
import { QuestionSet } from "@/components/learning/question-set";
import { Button, Card, CardBody, CardHeader } from "@/components/ui";

export function LessonPageClient({ lessonId }: { lessonId: string }) {
  const lesson = LESSON_BY_ID.get(lessonId)!;
  const [quiz, setQuiz] = useState(false);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/modules" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-text">
        <ArrowLeft className="h-4 w-4" /> All modules
      </Link>
      <LessonView lesson={lesson} />
      <Card className="mt-10">
        <CardHeader title="Knowledge check" description={`${lesson.checks.length} questions with immediate feedback`} />
        <CardBody>
          {quiz ? (
            <QuestionSet questionIds={lesson.checks.map((c) => c.questionId)} mode="feedback" context="lesson" />
          ) : (
            <Button onClick={() => setQuiz(true)}>Start knowledge check</Button>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
