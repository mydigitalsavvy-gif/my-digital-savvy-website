"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  LOGO_CANVAS,
  LOGO_VIDEO,
  drawLogoFrame,
  keyLogoPixels,
} from "./logo-key";

/**
 * The animated logo (an optimized copy of /videos/MDS_Logo_Ba.mp4, see
 * logo-key.ts). The video plays on a light
 * gradient, so every frame is drawn to a canvas and the background is
 * keyed out live (logo-key.ts), leaving the logo alone on the header glass
 * or the dark footer. The <video> is visually hidden (never display:none,
 * which stops decoding), muted, inline and looping; it starts by itself
 * as soon as the logo is on screen.
 *
 * A static, pre-keyed copy of the settled frame (/logo-mds-light.png,
 * /logo-mds-dark.png — same crop, same key, same 568×168) is
 * server-rendered in the canvas's place and stays until the video is
 * actually playing, so there is never an empty or black box. Mobile
 * browsers don't always deliver frames (iOS Low Power Mode, autoplay
 * blocked, a slow download); if the canvas can't read the video's pixels,
 * the static logo simply stays. Under reduced motion it is all there is:
 * the video is never loaded.
 * Off screen (IntersectionObserver), the loop and the video pause, so the
 * header and footer logos only cost anything while they can be seen, and
 * the footer's video isn't downloaded until it is scrolled near.
 *
 * Only the band of the frame the logo ever occupies (LOGO_CROP) is drawn,
 * so the canvas holds the logo alone, with no empty margins.
 *
 * Each frame is cropped and scaled down on the GPU first (a plain canvas),
 * so only the small result is read back for the key (reading a full frame
 * back cost ~4x as much with the 3840px original). A frame is only keyed
 * when the video has moved on (not on every display refresh), and at most
 * ~30 times a second: the played copy is 30 fps, and the cap keeps any
 * faster source from doubling the main-thread work for no visible gain at
 * logo size.
 *
 * PERFORMANCE NOTE: while visible, per-frame getImageData on the main
 * thread is still the heaviest thing it does. The visually identical
 * fix is a pre-keyed transparent asset.
 */

const CANVAS_W = LOGO_CANVAS.width;
const CANVAS_H = LOGO_CANVAS.height;
/** at most ~30 keyed frames a second (the played copy's own frame rate) */
const MIN_FRAME_MS = 31;

export function AnimatedLogo({
  canvasClassName,
  videoId,
  canvasId,
  onDark = false,
}: {
  canvasClassName: string;
  videoId: string;
  canvasId: string;
  onDark?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // true once the canvas holds real keyed frames; until then the static logo shows
  const [live, setLive] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    // the GPU-side crop and downscale of the 3840px frame
    const scratch = document.createElement("canvas");
    scratch.width = canvas.width;
    scratch.height = canvas.height;
    const sctx = scratch.getContext("2d");
    if (!ctx || !sctx) return;

    // Reduced motion: the static settled logo is the whole logo, and the
    // video is never loaded (preload="none", never played).
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const W = canvas.width;
    const H = canvas.height;
    let failed = false;
    let raf: number | null = null;
    let lastTime = -1;
    let lastKeyedAt = -Infinity;
    video.muted = true; // React doesn't reliably reflect `muted`; play() needs it.

    function fallbackToStatic() {
      if (failed) return;
      failed = true;
      setLive(false);
    }

    /** true when a new frame was keyed into the canvas */
    function keyFrame() {
      if (failed || !video || !ctx || !sctx) return false;
      // nothing new to draw: no frame yet, the same frame as last time, or
      // too soon after the last one
      const now = performance.now();
      if (
        video.readyState < 2 ||
        video.currentTime === lastTime ||
        now - lastKeyedAt < MIN_FRAME_MS
      )
        return false;
      try {
        drawLogoFrame(sctx, video, W, H);
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(scratch, 0, 0);
        const frame = ctx.getImageData(0, 0, W, H);
        keyLogoPixels(frame.data, W, H, onDark);
        ctx.putImageData(frame, 0, 0);
        lastTime = video.currentTime;
        lastKeyedAt = now;
        return true;
      } catch {
        fallbackToStatic();
        return false;
      }
    }

    // only runs while the video plays, so its first keyed frame is the
    // moment the canvas replaces the static logo
    let shown = false;
    const loop = () => {
      if (keyFrame() && !shown) {
        shown = true;
        setLive(true);
      }
      if (!failed) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf) loop();
    };
    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = null;
      }
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (video.paused) tryPlay();
      else start();
    };
    // Only animate while the logo is (nearly) on screen: off screen, the
    // per-frame pixel work and the video decode are both paused. The
    // wrapper is observed, not the canvas, because the canvas stays
    // display:none (never intersecting) until it has a frame to show.
    // Without IntersectionObserver it simply always runs, as before.
    const canObserve = "IntersectionObserver" in window;
    let onScreen = !canObserve;
    // play() is called as soon as the logo is on screen, never after
    // waiting for data: iOS Safari loads no video data until play() is
    // called (it treats preload="auto" as "metadata"), so waiting for
    // loadeddata first meant the animation never started on iPhones. If
    // autoplay itself is refused (iOS Low Power Mode, or a browser set to
    // block it), the first tap, click or key press on the page retries.
    const GESTURES = ["touchend", "click", "keydown"] as const;
    let awaitingGesture = false;
    function onGesture() {
      awaitingGesture = false;
      GESTURES.forEach((t) => document.removeEventListener(t, onGesture));
      tryPlay();
    }
    function tryPlay() {
      if (!video || !onScreen || !video.paused) return;
      video.play().catch((err: unknown) => {
        if (awaitingGesture) return;
        if (!(err instanceof DOMException) || err.name !== "NotAllowedError")
          return;
        awaitingGesture = true;
        GESTURES.forEach((t) =>
          document.addEventListener(t, onGesture, { passive: true })
        );
      });
    }
    const io = canObserve
      ? new IntersectionObserver(
          ([entry]) => {
            onScreen = entry.isIntersecting;
            if (!onScreen) {
              stop();
              video.pause();
            } else if (video.paused) tryPlay();
            else if (!document.hidden) start();
          },
          { rootMargin: "120px 0px" }
        )
      : null;
    io?.observe(canvas.parentElement ?? canvas);
    // one keyed frame as soon as the video has data, even off screen, so
    // the canvas is never empty when a fast scroll brings it into view
    const prime = () => keyFrame();

    video.addEventListener("playing", start);
    document.addEventListener("visibilitychange", onVisibility);
    if (video.readyState >= 2) prime();
    else video.addEventListener("loadeddata", prime, { once: true });
    tryPlay();

    return () => {
      stop();
      io?.disconnect();
      video.removeEventListener("playing", start);
      video.removeEventListener("loadeddata", prime);
      document.removeEventListener("visibilitychange", onVisibility);
      GESTURES.forEach((t) => document.removeEventListener(t, onGesture));
    };
  }, [onDark]);

  return (
    <>
      {/* loaded only when it is about to play (on screen, motion allowed) */}
      <video
        ref={videoRef}
        id={videoId}
        className="logo-source-video"
        src={LOGO_VIDEO.src}
        muted
        loop
        playsInline
        preload="none"
      />
      {live ? null : (
        <Image
          src={onDark ? "/logo-mds-dark.png" : "/logo-mds-light.png"}
          alt="My Digital Savvy"
          className={canvasClassName}
          width={CANVAS_W}
          height={CANVAS_H}
          priority={!onDark}
          unoptimized
        />
      )}
      <canvas
        ref={canvasRef}
        id={canvasId}
        className={canvasClassName}
        width={CANVAS_W}
        height={CANVAS_H}
        aria-hidden="true"
        style={live ? undefined : { display: "none" }}
      />
    </>
  );
}
