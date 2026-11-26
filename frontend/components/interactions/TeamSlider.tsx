"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import type { TeamImage } from "@/types/home";
import { ContentImage } from "@/components/content/Blocks";

/** How long each photo stays up, from one change to the next. */
const INTERVAL_MS = 2500;
const SIZES = "(max-width: 760px) 100vw, 560px";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const getReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
const subscribeVisibility = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};
const getPageVisible = () => document.visibilityState === "visible";

/**
 * Team photos in the About section. One photo renders as a plain captioned
 * figure. Several rotate on their own (see TeamCarousel).
 */
export function TeamSlider({
  images,
  caption,
}: {
  images: TeamImage[];
  caption?: string;
}) {
  if (!images.length) return null;
  if (images.length > 1)
    return <TeamCarousel images={images} caption={caption} />;

  const img = images[0];
  return (
    <figure className="team-photo">
      <div className="team-slider-viewport">
        <ContentImage image={img} sizes={SIZES} />
      </div>
      <figcaption className="label">
        {caption ?? `${img.alt}, Nagpur`}
      </figcaption>
    </figure>
  );
}

/**
 * Rotating team photos: a new photo every 2.5 seconds, looping D to C and
 * back to D, with a soft crossfade. The incoming photo fades in over the
 * outgoing one, which stays fully visible underneath until it is covered,
 * so there is no dark dip between photos.
 *
 * Rotation pauses while the pointer is over the photos, while keyboard
 * focus is on its controls, while it is off screen and while the tab is
 * hidden. The pause/play button stops it for good (WCAG 2.2.2). With
 * prefers-reduced-motion it starts paused, and the sitewide rule in
 * 18-reduced-motion.css makes any change instant. The dots and the
 * Left/Right arrow keys pick a photo; every change restarts the 2.5 s wait.
 */
function TeamCarousel({
  images,
  caption,
}: {
  images: TeamImage[];
  caption?: string;
}) {
  const count = images.length;
  // `prev` stays visible under the incoming photo while it fades in.
  const [slide, setSlide] = useState({ index: 0, prev: -1 });
  // null: follow the visitor's motion preference; true/false: their choice.
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [hovering, setHovering] = useState(false);
  const [keyboardInside, setKeyboardInside] = useState(false);
  const [inView, setInView] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false
  );
  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    getPageVisible,
    () => true
  );
  const rootRef = useRef<HTMLDivElement>(null);
  // When the last automatic change fired (0 after a pause or a manual pick).
  const firedAt = useRef(0);

  const playing = userPaused === null ? !reducedMotion : !userPaused;
  const running =
    playing && !hovering && !keyboardInside && inView && pageVisible;

  const show = (to: number) => {
    firedAt.current = 0;
    setSlide((s) => {
      const index = ((to % count) + count) % count;
      return index === s.index ? s : { index, prev: s.index };
    });
  };

  // Rotation. Keyed on the current photo, so the wait restarts after every
  // change. After an automatic change the next 2.5 s is counted from when
  // the timer fired, not from when the new photo finished rendering, so
  // the rhythm stays exactly 2.5 s. A manual pick or a resume after a
  // pause gets the full 2.5 s.
  useEffect(() => {
    if (!running) {
      firedAt.current = 0;
      return;
    }
    const wait = firedAt.current
      ? Math.max(0, INTERVAL_MS - (performance.now() - firedAt.current))
      : INTERVAL_MS;
    firedAt.current = 0;
    const timer = window.setTimeout(() => {
      firedAt.current = performance.now();
      setSlide((s) => ({ index: (s.index + 1) % count, prev: s.index }));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [running, slide.index, count]);

  // Only rotate while the photos are actually on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointer = (e: PointerEvent<HTMLDivElement>, over: boolean) => {
    if (e.pointerType === "mouse") setHovering(over);
  };
  // Keyboard focus pauses; a mouse click on a control does not, so pressing
  // play with the mouse really plays.
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).matches(":focus-visible"))
      setKeyboardInside(true);
  };
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null))
      setKeyboardInside(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") show(slide.index + 1);
    else if (e.key === "ArrowLeft") show(slide.index - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      className="team-slider"
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos of the team"
      onPointerEnter={(e) => onPointer(e, true)}
      onPointerLeave={(e) => onPointer(e, false)}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <div className="team-slider-viewport">
        <div
          className="team-slider-stack"
          aria-live={running ? "off" : "polite"}
        >
          {images.map((img, i) => {
            const state =
              i === slide.index
                ? " is-active"
                : i === slide.prev
                  ? " is-prev"
                  : "";
            return (
              <div
                key={img.url}
                className={`team-slider-slide${state}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={i === slide.index ? undefined : true}
              >
                <Image src={img.url} alt={img.alt} fill sizes={SIZES} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="team-slider-bar">
        {caption ? <p className="label">{caption}</p> : null}
        <div className="team-slider-controls">
          <button
            type="button"
            className="team-slider-toggle"
            aria-label={playing ? "Pause team photos" : "Play team photos"}
            onClick={() => setUserPaused(playing)}
          >
            {playing ? (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <rect
                  x="6"
                  y="5"
                  width="4"
                  height="14"
                  rx="1"
                  fill="currentColor"
                />
                <rect
                  x="14"
                  y="5"
                  width="4"
                  height="14"
                  rx="1"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z"
                  fill="currentColor"
                />
              </svg>
            )}
          </button>
          <div className="team-slider-dots">
            {images.map((img, i) => (
              <button
                key={img.url}
                type="button"
                aria-label={`Show photo ${i + 1} of ${count}`}
                aria-current={i === slide.index ? "true" : undefined}
                className={i === slide.index ? "is-active" : undefined}
                onClick={() => show(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
