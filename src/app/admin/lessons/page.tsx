import { notFound } from "next/navigation";
import { LessonAdmin } from "@/features/admin/components/lesson-admin";
import { getAdminLessons } from "@/features/admin/admin-lesson-service";
import { isAdminSession } from "@/features/admin/authorization";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLessonsPage() {
  const session = await auth();
  if (!isAdminSession(session)) notFound();

  return <LessonAdmin initialLessons={await getAdminLessons()} />;
}
