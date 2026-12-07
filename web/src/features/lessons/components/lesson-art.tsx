import type { Lesson } from "@/features/lessons/types";
import styles from "./lesson-art.module.css";

export function LessonArt({
  type,
  active = false,
  category,
}: {
  type: Lesson["illustration"];
  active?: boolean;
  category: Lesson["category"];
}) {
  const prompt = {
    Science: "Observe",
    Nature: "Discover",
    Mind: "Think",
    Technology: "Decode",
    Health: "Feel better",
  }[category];

  return (
    <div
      className={`${styles["lesson-art"]} ${active ? styles["lesson-art--active"] : ""}`}
      aria-hidden="true"
      data-motion={type}
    >
      <div className={styles["curiosity-sequence"]}>
        <span className={styles["sequence-kicker"]}>{prompt}</span>
        <span className={styles["sequence-line"]} />
        <span className={styles["sequence-word"]}>A new idea</span>
        <span className={`${styles.particle} ${styles["particle--one"]}`} />
        <span className={`${styles.particle} ${styles["particle--two"]}`} />
        <span className={`${styles.particle} ${styles["particle--three"]}`} />
      </div>
      {type === "orbit" && (
        <>
          <span className={`${styles.planet} ${styles["planet--large"]}`} />
          <span className={`${styles.planet} ${styles["planet--small"]}`} />
          <span className={styles.orbit} />
          <span className={`${styles.orbit} ${styles["orbit--two"]}`} />
        </>
      )}
      {type === "leaf" && (
        <>
          <span className={`${styles.leaf} ${styles["leaf--one"]}`} />
          <span className={`${styles.leaf} ${styles["leaf--two"]}`} />
          <span className={`${styles.leaf} ${styles["leaf--three"]}`} />
          <span className={styles.stem} />
        </>
      )}
      {type === "brain" && (
        <>
          <span className={`${styles["brain-half"]} ${styles["brain-half--left"]}`} />
          <span className={`${styles["brain-half"]} ${styles["brain-half--right"]}`} />
          <span className={`${styles["brain-line"]} ${styles["brain-line--one"]}`} />
          <span className={`${styles["brain-line"]} ${styles["brain-line--two"]}`} />
          <span className={`${styles["brain-line"]} ${styles["brain-line--three"]}`} />
        </>
      )}
      {type === "network" && (
        <>
          {[1, 2, 3, 4, 5, 6].map((node) => (
            <span
              key={node}
              className={`${styles["network-node"]} ${styles[`network-node--${node}`]}`}
            />
          ))}
          <span className={`${styles["network-line"]} ${styles["network-line--one"]}`} />
          <span className={`${styles["network-line"]} ${styles["network-line--two"]}`} />
          <span className={`${styles["network-line"]} ${styles["network-line--three"]}`} />
        </>
      )}
      {type === "pulse" && (
        <>
          <span className={`${styles["pulse-ring"]} ${styles["pulse-ring--one"]}`} />
          <span className={`${styles["pulse-ring"]} ${styles["pulse-ring--two"]}`} />
          <span className={styles["pulse-heart"]}>♥</span>
        </>
      )}
    </div>
  );
}
