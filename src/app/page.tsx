import { LessonFeed } from "@/features/lessons/components/lesson-feed";
import { lessonService } from "@/features/lessons/services/lesson-service";
import { authEnabled } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { lessons } = await lessonService.getLessons();

  return <LessonFeed initialLessons={lessons} authEnabled={authEnabled} />;
}
