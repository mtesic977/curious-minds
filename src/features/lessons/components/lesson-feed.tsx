"use client";

import { ArrowIcon, BookmarkIcon, SparkIcon } from "@/components/icons";
import { AccountMenu } from "@/features/auth/components/account-menu";
import { LessonCard } from "@/features/lessons/components/lesson-card";
import { useLessonFeed } from "@/features/lessons/hooks/use-lesson-feed";
import type { Lesson } from "@/features/lessons/types";

export function LessonFeed({
  initialLessons,
  authEnabled,
}: {
  initialLessons: Lesson[];
  authEnabled: boolean;
}) {
  const feed = useLessonFeed(initialLessons);

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Curious Minds home">
          <span className="brand-mark"><SparkIcon /></span>
          <span>curious minds</span>
        </a>
        <div className="header-actions">
          <button
            className="refresh-button"
            type="button"
            onClick={feed.refresh}
            disabled={feed.isRefreshing}
            aria-label={feed.isRefreshing ? "Refreshing lessons" : "Load fresh lessons"}
          >
            <span className="refresh-icon" aria-hidden="true">↻</span>
            <span className="refresh-label">{feed.isRefreshing ? "Loading…" : "Fresh ideas"}</span>
          </button>
          <button
            className="saved-button"
            type="button"
            aria-label={
              feed.saved.size
                ? `${feed.saved.size} saved ${feed.saved.size === 1 ? "lesson" : "lessons"}`
                : "Saved lessons"
            }
            onClick={() => feed.showNotice(
              feed.saved.size
                ? `${feed.saved.size} saved ${feed.saved.size === 1 ? "lesson" : "lessons"}`
                : "Save a lesson to find it here",
            )}
          >
            <BookmarkIcon filled={feed.saved.size > 0} />
            <span>Saved</span>
            {feed.saved.size > 0 && <span className="saved-count">{feed.saved.size}</span>}
          </button>
          <AccountMenu
            authEnabled={authEnabled}
            onUnavailable={() => feed.showNotice("GitHub sign-in is not configured yet.")}
          />
        </div>
      </header>

      <div className="category-bar" aria-label="Lesson categories">
        {feed.categories.map((item) => (
          <button
            className={item === feed.category ? "category category--active" : "category"}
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
        className="lesson-feed"
        ref={feed.feedRef}
        aria-label="Bite-sized lessons"
        aria-busy={feed.isRefreshing}
      >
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

      <div className="feed-footer">
        <span className="feed-position" aria-live="polite">
          {feed.visibleLessons.length
            ? `${(feed.positionByLessonId.get(feed.activeId) ?? 0) + 1} / ${feed.visibleLessons.length}`
            : "0 / 0"}
        </span>
        <button
          type="button"
          className="next-lesson"
          onClick={feed.moveToNext}
          disabled={!feed.visibleLessons.length}
        >
          Next idea
          <ArrowIcon />
        </button>
      </div>

      <aside className={feed.notice ? "toast toast--visible" : "toast"} role="status" aria-live="polite">
        {feed.notice}
      </aside>
    </main>
  );
}
