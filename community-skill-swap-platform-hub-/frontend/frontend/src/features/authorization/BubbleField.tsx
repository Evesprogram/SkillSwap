import type { CSSProperties } from "react";
import { useMemo } from "react";

const BUBBLE_COUNT = 14;

type BubbleSpec = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
};

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function BubbleField({ seed = 7 }: { seed?: number }) {
  const bubbles = useMemo<BubbleSpec[]>(() => {
    const rand = mulberry(seed);
    return Array.from({ length: BUBBLE_COUNT }, (_, index) => ({
      id: index,
      left: rand() * 100,
      size: 14 + rand() * 66,
      duration: 9 + rand() * 10,
      delay: -(rand() * 18),
      drift: (rand() - 0.5) * 90,
      opacity: 0.25 + rand() * 0.55,
    }));
  }, [seed]);

  return (
    <div className="bubble-field" aria-hidden="true">
      {bubbles.map((bubble) => {
        const style = {
          left: `${bubble.left}%`,
          width: bubble.size,
          height: bubble.size,
          "--bubble-drift": `${bubble.drift}px`,
          "--bubble-opacity": `${bubble.opacity}`,
          animationDuration: `${bubble.duration}s`,
          animationDelay: `${bubble.delay}s`,
        } as CSSProperties;
        return (
          <span key={bubble.id} className="bubble" style={style}>
            <span className="bubble-shine" />
          </span>
        );
      })}
    </div>
  );
}
