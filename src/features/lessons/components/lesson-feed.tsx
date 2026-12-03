"use client";

import { useRef } from "react";
import { ArrowIcon, BookmarkIcon, SparkIcon } from "@/components/icons";
import { AccountMenu } from "@/features/auth/components/account-menu";
import { LessonCard } from "@/features/lessons/components/lesson-card";
import { useLessonFeed } from "@/features/lessons/hooks/use-lesson-feed";
import type { Lesson } from "@/features/lessons/types";
import styles from "./lesson-feed.module.css";

export function LessonFeed({
  initialLessons,
  authEnabled,
}: {
  initialLessons: Lesson[];
  authEnabled: boolean;
}) {
  const feedRef = useRef<HTMLDivElement>(null);
  const feed = useLessonFeed(initialLessons, feedRef);

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Curious Minds home">
          <span className="brand-mark"><SparkIcon /></span>
          <span>curious minds</span>
        </a>
        <div className={styles["header-actions"]}>
          <button
            className={styles["refresh-button"]}
            type="button"
            onClick={feed.refresh}
            disabled={feed.isRefreshing}
            aria-label={feed.isRefreshing ? "Refreshing lessons" : "Load fresh lessons"}
          >
            <span className={styles["refresh-icon"]} aria-hidden="true">↻</span>
            <span className={styles["refresh-label"]}>{feed.isRefreshing ? "Loading…" : "Fresh ideas"}</span>
          </button>
          <button
            className={feed.savedOnly
              ? `${styles["saved-button"]} ${styles["saved-button--active"]}`
              : styles["saved-button"]}
            type="button"
            aria-label={
              feed.saved.size
                ? `${feed.saved.size} saved ${feed.saved.size === 1 ? "lesson" : "lessons"}`
                : "Saved lessons"
            }
            aria-pressed={feed.savedOnly}
            onClick={feed.toggleSavedView}
          >
            <BookmarkIcon filled={feed.saved.size > 0} />
            <span>Saved</span>
            {feed.saved.size > 0 && <span className={styles["saved-count"]}>{feed.saved.size}</span>}
          </button>
          <AccountMenu
            authEnabled={authEnabled}
            onUnavailable={() => feed.showNotice("GitHub sign-in is not configured yet.")}
          />
        </div>
      </header>

      <div className={styles["category-bar"]} aria-label="Lesson categories">
        {feed.categories.map((item) => (
          <button
            className={item === feed.category
              ? `${styles.category} ${styles["category--active"]}`
              : styles.category}
            key={item}
            type="button"
            aria-pressed={item === feed.category}
            onClick={() => feed.changeCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <section
        className={styles["lesson-feed"]}
        ref={feedRef}
        aria-label="Bite-sized lessons"
        aria-busy={feed.isRefreshing}
      >
        {feed.savedOnly && feed.visibleLessons.length === 0 && (
          <div className={styles["empty-feed"]}>
            <BookmarkIcon />
            <h1>No saved lessons yet</h1>
            <p>Use the bookmark on any idea you want to return to later.</p>
            <button type="button" onClick={feed.toggleSavedView}>Explore lessons</button>
          </div>
        )}
        {feed.visibleLessons.map((lesson, index) => (
          <LessonCard
            key={lesson.id}
            index={index}
            lesson={lesson}
            liked={feed.liked.has(lesson.id)}
            saved={feed.saved.has(lesson.id)}
            likePending={feed.pendingInteractions.has(`liked:${lesson.id}`)}
            savePending={feed.pendingInteractions.has(`saved:${lesson.id}`)}
            onLike={() => feed.toggleLiked(lesson.id)}
            onSave={() => feed.toggleSaved(lesson.id)}
            onShare={() => feed.share(lesson)}
          />
        ))}
      </section>

      <div className={styles["feed-footer"]}>
        <span aria-live="polite">
          {feed.visibleLessons.length
            ? `${(feed.positionByLessonId.get(feed.activeId) ?? 0) + 1} / ${feed.visibleLessons.length}`
            : "0 / 0"}
        </span>
        <button
          type="button"
          className={styles["next-lesson"]}
          onClick={feed.moveToNext}
          disabled={!feed.visibleLessons.length}
        >
          Next idea
          <ArrowIcon />
        </button>
      </div>

      <aside
        className={feed.notice ? `${styles.toast} ${styles["toast--visible"]}` : styles.toast}
        role="status"
        aria-live="polite"
      >
        {feed.notice}
      </aside>
    </main>
  );
}
