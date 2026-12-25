import { useLayoutEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// CTA extracted and adapted from the Meadow Rise Footer supplied by the owner.
// Native anchors keep destinations, download attributes and delegated sheet behavior.
export function MeadowCtaContents({ children, icon = "arrow" }: { children: ReactNode; icon?: "arrow" | "close" }) {
  const content = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const control = content.current?.parentElement;
    if (!control) return;
    control.classList.add("meadow-cta");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const reset = () => {
      control.style.setProperty("--mx", "0px");
      control.style.setProperty("--my", "0px");
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduced.matches) return;
      const r = control.getBoundingClientRect();
      const x = event.clientX - r.left;
      const y = event.clientY - r.top;
      control.style.setProperty("--fx", `${x}px`);
      control.style.setProperty("--fy", `${y}px`);
      control.style.setProperty("--cta-spread", `${Math.hypot(r.width, r.height) * 2.2}px`);
      control.style.setProperty("--mx", `${(x / r.width - 0.5) * 10}px`);
      control.style.setProperty("--my", `${(y / r.height - 0.5) * 8}px`);
    };
    control.addEventListener("pointermove", move);
    control.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", reset);
    return () => {
      control.removeEventListener("pointermove", move);
      control.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", reset);
      reset();
    };
  }, []);
  const arrow = (className: string) => (
    <svg className={className} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d={icon === "close" ? "M4.5 4.5l7 7M11.5 4.5l-7 7" : "M4.5 11.5l7-7M5.5 4.5h6v6"} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return <span ref={content} className="meadow-cta-content">
    <span className="meadow-cta-label">{children}</span>
    <span className={cn("meadow-cta-arrow", icon === "close" && "meadow-cta-close")} aria-hidden="true">{arrow("meadow-a1")}{icon === "arrow" && arrow("meadow-a2")}</span>
  </span>;
}

export function MeadowCta({ children, className, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} className={cn("meadow-cta", className)}><MeadowCtaContents>{children}</MeadowCtaContents></a>;
}
export default MeadowCta;
