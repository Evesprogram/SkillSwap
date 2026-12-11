import { useEffect, useMemo, useRef } from "react";
import type { CSSProperties } from "react";
import "./MotionBackground.css";

type Particle = {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
};

type MotionBackgroundProps = {
  /** Visual intensity — calm for forms, vivid for landing pages. */
  variant?: "calm" | "vivid";
  particleCount?: number;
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

export function MotionBackground({
  variant = "vivid",
  particleCount = 26,
}: MotionBackgroundProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  const particles = useMemo<Particle[]>(() => {
    const rand = mulberry(variant === "calm" ? 42 : 7);
    return Array.from({ length: particleCount }, (_, index) => ({
      id: index,
      left: rand() * 100,
      top: rand() * 100,
      size: 3 + rand() * 7,
      duration: 10 + rand() * 14,
      delay: -(rand() * 20),
      drift: (rand() - 0.5) * 120,
      opacity: 0.25 + rand() * 0.55,
    }));
  }, [particleCount, variant]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (event: PointerEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 2;
      const y = (event.clientY / window.innerHeight - 0.5) * 2;
      target.current = { x, y };
    };

    const tick = () => {
      // Smooth-follow mouse for buttery parallax (lerp).
      current.current.x += (target.current.x - current.current.x) * 0.06;
      current.current.y += (target.current.y - current.current.y) * 0.06;
      root.style.setProperty("--mx", current.current.x.toFixed(3));
      root.style.setProperty("--my", current.current.y.toFixed(3));
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`motion-bg motion-bg--${variant}`}
      aria-hidden="true"
    >
      <div className="motion-bg__aurora" />
      <div className="motion-bg__grid" />
      <div className="motion-bg__orbs">
        <span className="motion-orb motion-orb--1" />
        <span className="motion-orb motion-orb--2" />
        <span className="motion-orb motion-orb--3" />
        <span className="motion-orb motion-orb--4" />
        <span className="motion-orb motion-orb--5" />
      </div>
      <div className="motion-bg__rings">
        <span className="motion-ring motion-ring--1" />
        <span className="motion-ring motion-ring--2" />
        <span className="motion-ring motion-ring--3" />
      </div>
      <div className="motion-bg__cubes">
        <span className="motion-cube motion-cube--1">
          <i className="face face--front" />
          <i className="face face--back" />
          <i className="face face--left" />
          <i className="face face--right" />
          <i className="face face--top" />
          <i className="face face--bottom" />
        </span>
        <span className="motion-cube motion-cube--2">
          <i className="face face--front" />
          <i className="face face--back" />
          <i className="face face--left" />
          <i className="face face--right" />
          <i className="face face--top" />
          <i className="face face--bottom" />
        </span>
        <span className="motion-cube motion-cube--3">
          <i className="face face--front" />
          <i className="face face--back" />
          <i className="face face--left" />
          <i className="face face--right" />
          <i className="face face--top" />
          <i className="face face--bottom" />
        </span>
      </div>
      <div className="motion-bg__particles">
        {particles.map((p) => {
          const style = {
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            "--p-drift": `${p.drift}px`,
            "--p-opacity": `${p.opacity}`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          } as CSSProperties;
          return <span key={p.id} className="motion-particle" style={style} />;
        })}
      </div>
      <div className="motion-bg__vignette" />
    </div>
  );
}

export default MotionBackground;
