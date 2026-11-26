"use client";

import { useEffect } from "react";

/** Dwell time per card: slow enough to read, not a distraction. */
const AUTOPLAY_MS = 5000;
/** After a manual move (arrow, key, swipe, wheel), wait this long before autoplay resumes. */
const RESUME_AFTER_MS = 9000;

/**
 * Native horizontal scroll-snap does the moving; this keeps the "NN / 12"
 * counter in sync, wires the arrow buttons and Left/Right keys, and adds
 * a gentle autoplay.
 *
 * Autoplay advances one card at a time and only while ALL of these hold:
 *  - reduced motion isn't requested (then it never starts)
 *  - the carousel is on screen (IntersectionObserver) and the tab is visible
 *  - the pointer isn't over it and focus isn't inside it
 *  - nobody has moved it by hand in the last RESUME_AFTER_MS
 * so it never pulls a card away from someone reading or navigating.
 * Manual navigation (buttons, keys, swipe/drag) uses the same goTo path.
 */
export function WhyCarousel() {
  useEffect(() => {
    const track = document.getElementById("whyTrack");
    const list = document.getElementById("whyList");
    if (!track || !list) return;
    const shell = track.closest<HTMLElement>(".why-shell") ?? track;
    const cards = Array.from(list.children) as HTMLElement[];
    const countEl = document.getElementById("whyCount");
    const prevBtn = document.getElementById("whyPrev");
    const nextBtn = document.getElementById("whyNext");
    const n = cards.length;
    if (!n) return;

    const currentIndex = () => {
      const scrollLeft = track.scrollLeft;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((c, i) => {
        const dist = Math.abs(c.offsetLeft - list.offsetLeft - scrollLeft);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      return best;
    };

    const atEnd = () =>
      track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;

    const paint = () => {
      const i = currentIndex();
      if (countEl)
        countEl.textContent = (i + 1 < 10 ? "0" : "") + (i + 1) + " / " + n;
    };

    /** wrap=true loops past the last card to the first, for autoplay. */
    const goTo = (i: number, wrap = false) => {
      i = wrap ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i));
      const card = cards[i];
      track.scrollTo({
        left: card.offsetLeft - list.offsetLeft,
        behavior: "smooth",
      });
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          paint();
          ticking = false;
        });
      }
    };

    // ── autoplay with pause conditions
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let inView = false;
    let hovered = false;
    let focused = false;
    let holdUntil = 0;
    let timer = 0;

    const canAdvance = () =>
      !reduce &&
      inView &&
      !hovered &&
      !focused &&
      !document.hidden &&
      Date.now() >= holdUntil;

    const tick = () => {
      if (!canAdvance()) return;
      // at the last visible position, return to the first card
      if (atEnd()) goTo(0);
      else goTo(currentIndex() + 1, true);
    };
    if (!reduce) timer = window.setInterval(tick, AUTOPLAY_MS);

    const hold = () => {
      holdUntil = Date.now() + RESUME_AFTER_MS;
    };

    const onPrev = () => {
      hold();
      goTo(currentIndex() - 1);
    };
    const onNext = () => {
      hold();
      goTo(currentIndex() + 1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        hold();
        goTo(currentIndex() + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        hold();
        goTo(currentIndex() - 1);
      }
    };
    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
      hold();
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!shell.contains(e.relatedTarget as Node | null)) {
        focused = false;
        hold();
      }
    };

    let io: IntersectionObserver | null = null;
    if (!reduce) {
      io = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          // a fresh look at the section gets a full dwell before moving
          if (inView) hold();
        },
        { threshold: 0.4 }
      );
      io.observe(track);
    }

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("pointerdown", hold, { passive: true });
    track.addEventListener("touchstart", hold, { passive: true });
    track.addEventListener("wheel", hold, { passive: true });
    track.addEventListener("keydown", onKey);
    shell.addEventListener("pointerenter", onEnter);
    shell.addEventListener("pointerleave", onLeave);
    shell.addEventListener("focusin", onFocusIn);
    shell.addEventListener("focusout", onFocusOut);
    prevBtn?.addEventListener("click", onPrev);
    nextBtn?.addEventListener("click", onNext);
    paint();

    return () => {
      window.clearInterval(timer);
      io?.disconnect();
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("pointerdown", hold);
      track.removeEventListener("touchstart", hold);
      track.removeEventListener("wheel", hold);
      track.removeEventListener("keydown", onKey);
      shell.removeEventListener("pointerenter", onEnter);
      shell.removeEventListener("pointerleave", onLeave);
      shell.removeEventListener("focusin", onFocusIn);
      shell.removeEventListener("focusout", onFocusOut);
      prevBtn?.removeEventListener("click", onPrev);
      nextBtn?.removeEventListener("click", onNext);
    };
  }, []);

  return null;
}
