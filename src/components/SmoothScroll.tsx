"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

function hasNativeScrollableAncestor(node: HTMLElement): boolean {
  if (node.closest(".leaflet-container, [data-lenis-prevent]")) {
    return true;
  }

  let el: HTMLElement | null = node;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollableY = overflowY === "auto" || overflowY === "scroll";
    if (isScrollableY && el.scrollHeight > el.clientHeight + 1) {
      return true;
    }
    el = el.parentElement;
  }

  return false;
}

export function SmoothScroll() {
  const pathname = usePathname();
  const isAdmin = Boolean(pathname?.startsWith("/admin"));
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (isAdmin) {
      return;
    }

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq?.matches) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.09,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      anchors: {
        offset: -72,
      },
      prevent: (node) =>
        node instanceof HTMLElement ? hasNativeScrollableAncestor(node) : false,
    });

    lenisRef.current = lenis;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
    mq?.addEventListener?.("change", handleMotionChange);

    return () => {
      mq?.removeEventListener?.("change", handleMotionChange);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAdmin]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis || isAdmin) return;
    if (window.location.hash) {
      const target = document.querySelector<HTMLElement>(window.location.hash);
      if (target) {
        lenis.scrollTo(target, { offset: -72 });
        return;
      }
    }
    lenis.scrollTo(0, { immediate: true });
  }, [pathname, isAdmin]);

  return null;
}
