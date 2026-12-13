import type { Lesson } from "@/features/lessons/types";

export function variedLessonOrder(
  lessons: Lesson[],
  random: () => number = Math.random,
): Lesson[] {
  const byCategory = new Map<string, Lesson[]>();

  for (const lesson of lessons) {
    const category = byCategory.get(lesson.category) ?? [];
    category.push(lesson);
    byCategory.set(lesson.category, category);
  }

  const queues = [...byCategory.entries()].map(([category, values]) => {
    const shuffled = [...values];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return { category, values: shuffled };
  });

  for (let index = queues.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [queues[index], queues[swapIndex]] = [queues[swapIndex], queues[index]];
  }

  const ordered: Lesson[] = [];
  let position = 0;
  while (ordered.length < lessons.length) {
    for (const queue of queues) {
      const lesson = queue.values[position];
      if (lesson) ordered.push(lesson);
    }
    position += 1;
  }

  return ordered;
}
