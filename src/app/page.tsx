import { LessonFeed } from "@/features/lessons/components/lesson-feed";
import { lessonService } from "@/features/lessons/services/lesson-service";
import { authEnabled } from "@/lib/auth";
import { lessonCategories, type LessonFeedCategory } from "@/features/lessons/types";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lessons } = await lessonService.getLessons();
  const params = await searchParams;
  const requestedView = Array.isArray(params.view) ? params.view[0] : params.view;
  const requestedCategory = Array.isArray(params.category) ? params.category[0] : params.category;
  const requestedQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const category: LessonFeedCategory = requestedCategory &&
    ["For you", ...lessonCategories].includes(requestedCategory as LessonFeedCategory)
    ? requestedCategory as LessonFeedCategory
    : "For you";

  return <LessonFeed
    initialLessons={lessons}
    authEnabled={authEnabled}
    initialFilter={{
      view: requestedView === "saved" || requestedView === "liked" ? requestedView : "all",
      category,
      query: requestedQuery?.trim() ?? "",
    }}
  />;
}
