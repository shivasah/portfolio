import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface HighlightTextProps {
  children: ReactNode;
  className?: string;
}

// Use the site's existing GSAP runtime rather than bundling a second copy.
type MotionContext = { revert(): void };
type HighlightMotion = {
  registerPlugin(plugin: unknown): void;
  context(setup: () => void, scope: Element): MotionContext;
  fromTo(target: Element, from: Record<string, unknown>, to: Record<string, unknown>): unknown;
};

export function HighlightText({ children, className }: HighlightTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const stroke = useRef<SVGPathElement>(null);

  useLayoutEffect(() => {
    const { gsap, ScrollTrigger } = window as Window & {
      gsap?: HighlightMotion;
      ScrollTrigger?: unknown;
    };
    if (!gsap || !ScrollTrigger || !root.current || !stroke.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let context: MotionContext | undefined;
    const setup = () => {
      context?.revert();
      context = undefined;
      if (reduced.matches) return;
      context = gsap.context(() => {
        gsap.fromTo(stroke.current!, { strokeDashoffset: 1 }, {
          strokeDashoffset: 0,
          duration: 1.05,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: root.current,
            start: "top 88%",
            toggleActions: "play none none none",
            once: true,
          },
        });
      }, root.current!);
    };
    setup();
    reduced.addEventListener("change", setup);
    return () => {
      reduced.removeEventListener("change", setup);
      context?.revert();
    };
  }, []);

  return (
    <span ref={root} className={cn("highlight-text", className)}>
      <span className="highlight-label">{children}</span>
      <svg className="highlight-underline" viewBox="0 0 320 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path ref={stroke} className="highlight-path" pathLength="1" d="M5 13 C55 6 104 15 164 10 S264 6 315 11 M12 20 C93 16 196 21 301 16" />
      </svg>
    </span>
  );
}

export default HighlightText;
