"use client";

import { useEffect, useMemo, useState } from "react";
import type { RefObject } from "react";
import {
  fetchInteractions,
  fetchLessons,
  updateInteraction,
} from "@/features/lessons/api/lesson-api";
import {
  lessonCategories,
  type InteractionKind,
  type InteractionState,
  type Lesson,
  type LessonFeedCategory,
} from "@/features/lessons/types";

const feedCategories: LessonFeedCategory[] = ["For you", ...lessonCategories];

export function useLessonFeed(
  initialLessons: Lesson[],
  feedRef: RefObject<HTMLDivElement | null>,
) {
  const [lessons, setLessons] = useState(initialLessons);
  const [category, setCategory] = useState<LessonFeedCategory>("For you");
  const [saved, setSaved] = useState<Set<number>>(new Set());
  const [liked, setLiked] = useState<Set<number>>(new Set());
  const [activeId, setActiveId] = useState(initialLessons[0]?.id ?? 0);
  const [notice, setNotice] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pendingInteractions, setPendingInteractions] = useState<Set<string>>(new Set());
  const [savedOnly, setSavedOnly] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("view") === "saved",
  );

  const lessonsByCategory = useMemo(() => {
    const groups = Object.fromEntries(
      feedCategories.map((item) => [item, item === "For you" ? lessons : []]),
    ) as Record<LessonFeedCategory, Lesson[]>;

    for (const lesson of lessons) groups[lesson.category].push(lesson);
    return groups;
  }, [lessons]);

  const visibleLessons = savedOnly
    ? lessons.filter((lesson) => saved.has(lesson.id))
    : lessonsByCategory[category];
  const positionByLessonId = useMemo(
    () => new Map(visibleLessons.map((lesson, index) => [lesson.id, index])),
    [visibleLessons],
  );

  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];

        if (mostVisible) {
          setActiveId(Number((mostVisible.target as HTMLElement).dataset.lessonId));
        }
      },
      { root: feed, threshold: [0.25, 0.5, 0.75] },
    );

    feed.querySelectorAll<HTMLElement>("[data-lesson-id]").forEach((lesson) => observer.observe(lesson));
    return () => observer.disconnect();
  }, [category, feedRef, savedOnly, visibleLessons]);

  useEffect(() => {
    const controller = new AbortController();

    fetchInteractions(controller.signal)
      .then((state) => applyInteractionState(state))
      .catch((error) => {
        if (!controller.signal.aborted) {
          showNotice(error instanceof Error ? error.message : "Unable to load interactions.");
        }
      });

    return () => controller.abort();
  }, []);

  function applyInteractionState(state: InteractionState) {
    setLiked(new Set(state.likedLessonIds));
    setSaved(new Set(state.savedLessonIds));
  }

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2000);
  }

  function changeCategory(next: LessonFeedCategory) {
    setSavedOnly(false);
    const url = new URL(window.location.href);
    url.searchParams.delete("view");
    window.history.replaceState({}, "", url);
    setCategory(next);
    const firstLesson = lessonsByCategory[next][0];
    if (firstLesson) setActiveId(firstLesson.id);
    requestAnimationFrame(() => feedRef.current?.scrollTo({ top: 0, behavior: "smooth" }));
  }

  function moveToNext() {
    if (!visibleLessons.length) return;
    const currentIndex = positionByLessonId.get(activeId) ?? 0;
    const nextLesson = visibleLessons[(currentIndex + 1) % visibleLessons.length];
    document.getElementById(`lesson-${nextLesson.id}`)?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  async function share(lesson: Lesson) {
    const shareData = {
      title: lesson.title,
      text: `${lesson.summary} ${lesson.source}`,
      url: lesson.sourceUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(`${lesson.title}\n${lesson.sourceUrl}`);
      showNotice("Link copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      showNotice("Unable to share this lesson.");
    }
  }

  async function refresh() {
    setIsRefreshing(true);
    try {
      const refreshedLessons = await fetchLessons();
      setLessons(refreshedLessons);
      setActiveId(refreshedLessons[0]?.id ?? 0);
      setCategory("For you");
      setSavedOnly(false);
      window.history.replaceState({}, "", "/");
      showNotice("Fresh ideas loaded");
    } catch (error) {
      showNotice(error instanceof Error ? error.message : "Unable to load lessons.");
    } finally {
      setIsRefreshing(false);
    }
  }

  async function changeInteraction(id: number, kind: InteractionKind) {
    const key = `${kind}:${id}`;
    if (pendingInteractions.has(key)) return;

    const current = kind === "liked" ? liked : saved;
    const setter = kind === "liked" ? setLiked : setSaved;
    const active = !current.has(id);
    const previous = new Set(current);

    setPendingInteractions((pending) => new Set(pending).add(key));
    setter((values) => {
      const next = new Set(values);
      if (active) next.add(id);
      else next.delete(id);
      return next;
    });

    try {
      applyInteractionState(await updateInteraction(id, kind, active));
    } catch (error) {
      setter(previous);
      showNotice(error instanceof Error ? error.message : "Unable to update this lesson.");
    } finally {
      setPendingInteractions((pending) => {
        const next = new Set(pending);
        next.delete(key);
        return next;
      });
    }
  }

  function toggleSavedView() {
    const next = !savedOnly;
    setSavedOnly(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("view", "saved");
    else url.searchParams.delete("view");
    window.history.replaceState({}, "", url);
    const firstLesson = next
      ? lessons.find((lesson) => saved.has(lesson.id))
      : lessonsByCategory[category][0];
    if (firstLesson) setActiveId(firstLesson.id);
    requestAnimationFrame(() => feedRef.current?.scrollTo({ top: 0, behavior: "smooth" }));
  }

  return {
    activeId,
    categories: feedCategories,
    category,
    changeCategory,
    isRefreshing,
    liked,
    moveToNext,
    notice,
    pendingInteractions,
    positionByLessonId,
    refresh,
    saved,
    savedOnly,
    share,
    showNotice,
    toggleLiked: (id: number) => changeInteraction(id, "liked"),
    toggleSaved: (id: number) => changeInteraction(id, "saved"),
    toggleSavedView,
    visibleLessons,
  };
}
