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
import styles from "./lesson-card.module.css";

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
      className={styles.lesson}
      id={`lesson-${lesson.id}`}
      data-lesson-id={lesson.id}
      style={{ "--accent": lesson.accent } as CSSProperties}
    >
      <div className={styles["lesson-number"]} aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </div>
      <LessonArt type={lesson.illustration} />
      <div className={styles["lesson-content"]}>
        <div className={styles["lesson-meta"]}>
          <span>{lesson.category}</span>
          <span className={styles["meta-dot"]} />
          <span>{lesson.readTime}</span>
        </div>
        <h1>{lesson.title}</h1>
        <p className={styles["lesson-summary"]}>{lesson.summary}</p>
        <div className={styles.takeaway}>
          <SparkIcon />
          <p><strong>Worth knowing:</strong> {lesson.takeaway}</p>
        </div>
        <a className={styles["source-link"]} href={lesson.sourceUrl} target="_blank" rel="noreferrer">
          <span>Source: {lesson.source}</span>
          <ExternalIcon />
        </a>
      </div>
      <div className={styles["lesson-actions"]}>
        <button
          className={liked ? `${styles["round-action"]} ${styles["is-active"]}` : styles["round-action"]}
          type="button"
          onClick={onLike}
          disabled={likePending}
          aria-busy={likePending}
          aria-label={liked ? "Unlike lesson" : "Like lesson"}
        >
          <HeartIcon filled={liked} />
        </button>
        <button
          className={saved ? `${styles["round-action"]} ${styles["is-active"]}` : styles["round-action"]}
          type="button"
          onClick={onSave}
          disabled={savePending}
          aria-busy={savePending}
          aria-label={saved ? "Remove from saved lessons" : "Save lesson"}
        >
          <BookmarkIcon filled={saved} />
        </button>
        <button className={styles["round-action"]} type="button" onClick={onShare} aria-label="Share lesson">
          <ShareIcon />
        </button>
      </div>
    </article>
  );
}
