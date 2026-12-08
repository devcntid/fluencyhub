"use client";

import { useEffect, useRef, useState } from "react";

export type RevealVariant = "rise" | "tilt-up" | "slide-left" | "slide-right" | "zoom";

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  repeat?: boolean;
  immediate?: boolean;
  className?: string;
}

function getHiddenTransform(variant: RevealVariant): string {
  switch (variant) {
    case "tilt-up":
      return "perspective(1100px) translate3d(0, 44px, 0) rotateX(8deg) scale(0.96)";
    case "slide-left":
      return "translate3d(-36px, 0, 0) scale(0.98)";
    case "slide-right":
      return "translate3d(36px, 0, 0) scale(0.98)";
    case "zoom":
      return "translate3d(0, 20px, 0) scale(0.94)";
    case "rise":
    default:
      return "translate3d(0, 36px, 0) scale(0.98)";
  }
}

export function ScrollReveal({
  children,
  variant = "rise",
  delay = 0,
  duration = 720,
  repeat = true,
  immediate = false,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setVisible(true);
      return;
    }

    if (immediate) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setVisible(true);
          if (!repeat) {
            observer.unobserve(el);
          }
        } else if (repeat) {
          // Only reset when completely out of viewport so there is never jitter
          setVisible(false);
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate, repeat]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? "perspective(1100px) translate3d(0, 0, 0) rotateX(0deg) scale(1)"
          : getHiddenTransform(variant),
        filter: visible ? "blur(0px)" : variant === "zoom" ? "blur(5px)" : "blur(2px)",
        transitionProperty: "opacity, transform, filter",
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDelay: visible ? `${delay}ms` : "0ms",
        willChange: "opacity, transform",
      }}
    >
      {children}
    </div>
  );
}
