"use client";

import Link from "next/link";
import { useState } from "react";
import {
  lessonCategories,
  type LessonDraft,
  type LessonValidationErrors,
} from "@/features/lessons/types";
import styles from "./lesson-admin.module.css";

const emptyLesson: LessonDraft = {
  category: "Science",
  readTime: "20 sec read",
  title: "",
  summary: "",
  takeaway: "",
  source: "",
  sourceUrl: "",
  accent: "#b7ed64",
  illustration: "orbit",
  status: "draft",
};

export function LessonAdmin({ initialLessons }: { initialLessons: LessonDraft[] }) {
  const [lessons, setLessons] = useState(initialLessons);
  const [form, setForm] = useState<LessonDraft>(emptyLesson);
  const [errors, setErrors] = useState<LessonValidationErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function updateField<K extends keyof LessonDraft>(key: K, value: LessonDraft[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function edit(lesson: LessonDraft) {
    setForm(lesson);
    setErrors({});
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(status: LessonDraft["status"]) {
    setPending(true);
    setErrors({});
    setMessage("");
    const payload = { ...form, status };

    try {
      const response = await fetch(
        form.id ? `/api/admin/lessons/${form.id}` : "/api/admin/lessons",
        {
          method: form.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body = await response.json() as {
        lesson?: LessonDraft;
        errors?: LessonValidationErrors;
        error?: string;
      };

      if (!response.ok || !body.lesson) {
        setErrors(body.errors ?? {});
        setMessage(body.error ?? "Review the highlighted fields.");
        return;
      }

      setLessons((current) => {
        const existing = current.some((lesson) => lesson.id === body.lesson?.id);
        return existing
          ? current.map((lesson) => lesson.id === body.lesson?.id ? body.lesson as LessonDraft : lesson)
          : [body.lesson as LessonDraft, ...current];
      });
      setForm(body.lesson);
      setMessage(status === "published" ? "Lesson published." : "Draft saved.");
    } catch {
      setMessage("Unable to save this lesson.");
    } finally {
      setPending(false);
    }
  }

  function newLesson() {
    setForm(emptyLesson);
    setErrors({});
    setMessage("");
  }

  return (
    <main className={styles["admin-shell"]}>
      <header className={styles["admin-header"]}>
        <div>
          <Link href="/" className={styles["admin-back"]}>← Back to feed</Link>
          <h1>Lesson curation</h1>
          <p>Create, review, and publish bite-sized lessons.</p>
        </div>
        <button className={styles["admin-new-button"]} type="button" onClick={newLesson}>New lesson</button>
      </header>

      <div className={styles["admin-layout"]}>
        <form className={styles["admin-form"]} onSubmit={(event) => {
          event.preventDefault();
          void save("draft");
        }}>
          <div className={styles["admin-form-heading"]}>
            <div>
              <span className={`${styles["status-badge"]} ${styles[`status-badge--${form.status}`]}`}>
                {form.status}
              </span>
              <h2>{form.id ? "Edit lesson" : "Create lesson"}</h2>
            </div>
          </div>

          <div className={styles["admin-field-grid"]}>
            <label className={styles["admin-field"]}>
              <span>Category</span>
              <select value={form.category} onChange={(event) => updateField("category", event.target.value as LessonDraft["category"])}>
                {lessonCategories.map((category) => <option key={category}>{category}</option>)}
              </select>
              {errors.category && <small>{errors.category}</small>}
            </label>
            <label className={styles["admin-field"]}>
              <span>Read time</span>
              <input value={form.readTime} maxLength={32} onChange={(event) => updateField("readTime", event.target.value)} />
              {errors.readTime && <small>{errors.readTime}</small>}
            </label>
          </div>

          <label className={styles["admin-field"]}>
            <span>Title</span>
            <input value={form.title} maxLength={160} onChange={(event) => updateField("title", event.target.value)} />
            {errors.title && <small>{errors.title}</small>}
          </label>
          <label className={styles["admin-field"]}>
            <span>Summary</span>
            <textarea rows={4} value={form.summary} maxLength={500} onChange={(event) => updateField("summary", event.target.value)} />
            {errors.summary && <small>{errors.summary}</small>}
          </label>
          <label className={styles["admin-field"]}>
            <span>Worth knowing</span>
            <textarea rows={3} value={form.takeaway} maxLength={300} onChange={(event) => updateField("takeaway", event.target.value)} />
            {errors.takeaway && <small>{errors.takeaway}</small>}
          </label>

          <div className={styles["admin-field-grid"]}>
            <label className={styles["admin-field"]}>
              <span>Source name</span>
              <input value={form.source} maxLength={120} onChange={(event) => updateField("source", event.target.value)} />
              {errors.source && <small>{errors.source}</small>}
            </label>
            <label className={styles["admin-field"]}>
              <span>Source URL</span>
              <input type="url" inputMode="url" value={form.sourceUrl} onChange={(event) => updateField("sourceUrl", event.target.value)} />
              {errors.sourceUrl && <small>{errors.sourceUrl}</small>}
            </label>
          </div>
          <div className={styles["admin-field-grid"]}>
            <label className={styles["admin-field"]}>
              <span>Accent color</span>
              <div className={styles["admin-color-field"]}>
                <input type="color" value={form.accent} onChange={(event) => updateField("accent", event.target.value)} />
                <input value={form.accent} maxLength={7} onChange={(event) => updateField("accent", event.target.value)} />
              </div>
              {errors.accent && <small>{errors.accent}</small>}
            </label>
            <label className={styles["admin-field"]}>
              <span>Illustration</span>
              <select value={form.illustration} onChange={(event) => updateField("illustration", event.target.value as LessonDraft["illustration"])}>
                {["orbit", "leaf", "brain", "network", "pulse"].map((illustration) => <option key={illustration}>{illustration}</option>)}
              </select>
              {errors.illustration && <small>{errors.illustration}</small>}
            </label>
          </div>

          <div className={styles["admin-form-actions"]}>
            <button className={styles["admin-secondary-button"]} type="submit" disabled={pending}>Save draft</button>
            <button
              className={styles["admin-primary-button"]}
              type="button"
              disabled={pending}
              onClick={() => void save("published")}
            >
              {pending ? "Saving…" : "Publish lesson"}
            </button>
          </div>
          {message && <p className={styles["admin-message"]} role="status">{message}</p>}
        </form>

        <aside className={styles["admin-list"]}>
          <div className={styles["admin-list-heading"]}>
            <h2>Library</h2>
            <span>{lessons.length} lessons</span>
          </div>
          <div className={styles["admin-lesson-list"]}>
            {lessons.map((lesson) => (
              <button
                type="button"
                className={form.id === lesson.id
                  ? `${styles["admin-lesson-row"]} ${styles["admin-lesson-row--active"]}`
                  : styles["admin-lesson-row"]}
                key={lesson.id}
                onClick={() => edit(lesson)}
              >
                <span className={`${styles["status-dot"]} ${styles[`status-dot--${lesson.status}`]}`} />
                <span>
                  <strong>{lesson.title}</strong>
                  <small>{lesson.category} · {lesson.status}</small>
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
