"use client";

import { useRef } from "react";
import { ArrowIcon, BookmarkIcon, HeartIcon, SparkIcon } from "@/components/icons";
import { AccountMenu } from "@/features/auth/components/account-menu";
import { LessonCard } from "@/features/lessons/components/lesson-card";
import { useLessonFeed } from "@/features/lessons/hooks/use-lesson-feed";
import type { Lesson } from "@/features/lessons/types";
import styles from "./lesson-feed.module.css";

export function LessonFeed({
  initialLessons,
  authEnabled,
  initialFilter,
}: {
  initialLessons: Lesson[];
  authEnabled: boolean;
  initialFilter: {
    view: "all" | "saved" | "liked";
    category: Lesson["category"] | "For you";
    query: string;
  };
}) {
  const feedRef = useRef<HTMLDivElement>(null);
  const feed = useLessonFeed(initialLessons, feedRef, initialFilter);

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Curious Minds home">
          <span className="brand-mark"><SparkIcon /></span>
          <span>curious minds</span>
        </a>
        <div className={styles["header-actions"]}>
          <label className={styles["search-box"]}>
            <span className={styles["sr-only"]}>Search lessons</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 5 5" />
            </svg>
            <input
              type="search"
              value={feed.query}
              onChange={(event) => feed.changeQuery(event.target.value)}
              placeholder="Search ideas"
            />
          </label>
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
            className={feed.view === "saved"
              ? `${styles["saved-button"]} ${styles["saved-button--active"]}`
              : styles["saved-button"]}
            type="button"
            aria-label={
              feed.saved.size
                ? `${feed.saved.size} saved ${feed.saved.size === 1 ? "lesson" : "lessons"}`
                : "Saved lessons"
            }
            aria-pressed={feed.view === "saved"}
            onClick={() => feed.changeView(feed.view === "saved" ? "all" : "saved")}
          >
            <BookmarkIcon filled={feed.saved.size > 0} />
            <span>Saved</span>
            {feed.saved.size > 0 && <span className={styles["saved-count"]}>{feed.saved.size}</span>}
          </button>
          <button
            className={feed.view === "liked"
              ? `${styles["liked-button"]} ${styles["saved-button--active"]}`
              : styles["liked-button"]}
            type="button"
            aria-label={
              feed.liked.size
                ? `${feed.liked.size} liked ${feed.liked.size === 1 ? "lesson" : "lessons"}`
                : "Liked lessons"
            }
            aria-pressed={feed.view === "liked"}
            onClick={() => feed.changeView(feed.view === "liked" ? "all" : "liked")}
          >
            <HeartIcon filled={feed.view === "liked"} />
            <span>Liked</span>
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
        {feed.visibleLessons.length === 0 && (
          <div className={styles["empty-feed"]}>
            {feed.view === "liked" ? <HeartIcon /> : <BookmarkIcon />}
            <h1>
              {feed.query
                ? "No lessons match your search"
                : feed.view === "saved"
                  ? "No saved lessons yet"
                  : feed.view === "liked"
                    ? "No liked lessons yet"
                    : "No lessons found"}
            </h1>
            <p>
              {feed.query
                ? "Try another phrase or clear one of the active filters."
                : feed.view === "saved"
                  ? "Use the bookmark on any idea you want to return to later."
                  : feed.view === "liked"
                    ? "Like an idea and it will appear here."
                    : "Try another category or refresh the ideas."}
            </p>
            <button
              type="button"
              onClick={() => {
                feed.changeQuery("");
                feed.changeView("all");
                feed.changeCategory("For you");
              }}
            >
              Explore all lessons
            </button>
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
            active={feed.activeId === lesson.id}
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
