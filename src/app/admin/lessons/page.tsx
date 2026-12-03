import { LessonAdmin } from "@/features/admin/components/lesson-admin";
import { getAdminLessons } from "@/features/admin/admin-lesson-service";
import { requireAdminPageSession } from "@/features/admin/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminLessonsPage() {
  await requireAdminPageSession();

  return <LessonAdmin initialLessons={await getAdminLessons()} />;
}
