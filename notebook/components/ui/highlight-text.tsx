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
  const fill = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const { gsap, ScrollTrigger } = window as Window & {
      gsap?: HighlightMotion;
      ScrollTrigger?: unknown;
    };
    if (!gsap || !ScrollTrigger || !root.current || !fill.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let context: MotionContext | undefined;
    const setup = () => {
      context?.revert();
      context = undefined;
      if (reduced.matches) return;
      context = gsap.context(() => {
        gsap.fromTo(fill.current!, { scaleX: 0 }, {
          scaleX: 1,
          duration: 0.85,
          ease: "power3.out",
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
    <span ref={root} className="highlight-text relative inline-block">
      <span className={cn("highlight-stroke absolute inset-y-0 -skew-y-1 scale-y-90", className)} aria-hidden="true">
        <span ref={fill} className="highlight-fill absolute inset-0 origin-left bg-accent-green" />
      </span>
      <span className="relative">{children}</span>
    </span>
  );
}

export default HighlightText;
