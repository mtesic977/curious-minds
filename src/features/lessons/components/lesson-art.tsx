import type { Lesson } from "@/features/lessons/types";

export function LessonArt({ type }: { type: Lesson["illustration"] }) {
  return (
    <div className={`lesson-art lesson-art--${type}`} aria-hidden="true">
      {type === "orbit" && (
        <>
          <span className="planet planet--large" />
          <span className="planet planet--small" />
          <span className="orbit orbit--one" />
          <span className="orbit orbit--two" />
        </>
      )}
      {type === "leaf" && (
        <>
          <span className="leaf leaf--one" />
          <span className="leaf leaf--two" />
          <span className="leaf leaf--three" />
          <span className="stem" />
        </>
      )}
      {type === "brain" && (
        <>
          <span className="brain-half brain-half--left" />
          <span className="brain-half brain-half--right" />
          <span className="brain-line brain-line--one" />
          <span className="brain-line brain-line--two" />
          <span className="brain-line brain-line--three" />
        </>
      )}
      {type === "network" && (
        <>
          {[1, 2, 3, 4, 5, 6].map((node) => (
            <span key={node} className={`network-node network-node--${node}`} />
          ))}
          <span className="network-line network-line--one" />
          <span className="network-line network-line--two" />
          <span className="network-line network-line--three" />
        </>
      )}
      {type === "pulse" && (
        <>
          <span className="pulse-ring pulse-ring--one" />
          <span className="pulse-ring pulse-ring--two" />
          <span className="pulse-heart">♥</span>
        </>
      )}
    </div>
  );
}
