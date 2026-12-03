import type { CSSProperties } from "react";
import type { Lesson } from "@/features/lessons/types";
import { LessonArt } from "@/features/lessons/components/lesson-art";
import {
  BookmarkIcon,
  ExternalIcon,
  HeartIcon,
  ShareIcon,
  SparkIcon,
} from "@/components/icons";

type LessonCardProps = {
  index: number;
  lesson: Lesson;
  liked: boolean;
  saved: boolean;
  likePending: boolean;
  savePending: boolean;
  onLike: () => void;
  onSave: () => void;
  onShare: () => void;
};

export function LessonCard({
  index,
  lesson,
  liked,
  saved,
  likePending,
  savePending,
  onLike,
  onSave,
  onShare,
}: LessonCardProps) {
  return (
    <article
      className="lesson"
      id={`lesson-${lesson.id}`}
      data-lesson-id={lesson.id}
      style={{ "--accent": lesson.accent } as CSSProperties}
    >
      <div className="lesson-number" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </div>
      <LessonArt type={lesson.illustration} />
      <div className="lesson-content">
        <div className="lesson-meta">
          <span>{lesson.category}</span>
          <span className="meta-dot" />
          <span>{lesson.readTime}</span>
        </div>
        <h1>{lesson.title}</h1>
        <p className="lesson-summary">{lesson.summary}</p>
        <div className="takeaway">
          <SparkIcon />
          <p><strong>Worth knowing:</strong> {lesson.takeaway}</p>
        </div>
        <a className="source-link" href={lesson.sourceUrl} target="_blank" rel="noreferrer">
          <span>Source: {lesson.source}</span>
          <ExternalIcon />
        </a>
      </div>
      <div className="lesson-actions">
        <button
          className={liked ? "round-action is-active" : "round-action"}
          type="button"
          onClick={onLike}
          disabled={likePending}
          aria-busy={likePending}
          aria-label={liked ? "Unlike lesson" : "Like lesson"}
        >
          <HeartIcon filled={liked} />
        </button>
        <button
          className={saved ? "round-action is-active" : "round-action"}
          type="button"
          onClick={onSave}
          disabled={savePending}
          aria-busy={savePending}
          aria-label={saved ? "Remove from saved lessons" : "Save lesson"}
        >
          <BookmarkIcon filled={saved} />
        </button>
        <button className="round-action" type="button" onClick={onShare} aria-label="Share lesson">
          <ShareIcon />
        </button>
      </div>
    </article>
  );
}
