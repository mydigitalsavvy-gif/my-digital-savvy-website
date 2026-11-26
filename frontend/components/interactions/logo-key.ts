/**
 * Frame geometry and background key for the animated logo, shared by
 * AnimatedLogo and by the script that made its static stand-ins
 * (/logo-mds-light.png, /logo-mds-dark.png), so the still and the live
 * canvas are drawn by the same code.
 *
 * The supplied animation (/videos/MDS_Logo_Ba.mp4, kept unchanged) is
 * 3840×932 at 60 fps, 7.8 MB: the logo on a light vertical gradient (each
 * row is one colour, top (194,212,216) to bottom (181,182,185)). Measured
 * over the whole 15.4 s loop, the artwork spans x 383–3446, y 96–917 (the
 * low end only during two fast swings); the settled logo spans x 383–3174,
 * y 96–619. Those coordinates (the original's pixel grid) define the crop.
 *
 * The site plays an optimized copy of it (MDS_Logo_Ba-web.mp4): the same
 * frames resized to 1278×310 and every second frame (30 fps, same 15.4 s),
 * H.264 with fast start, 1.2 MB. drawLogoFrame scales the crop to whichever
 * file is playing, so the drawn logo is the same either way.
 */

export const LOGO_VIDEO = {
  src: "/videos/MDS_Logo_Ba-web.mp4",
  /** the original's size: the coordinate grid of LOGO_CROP */
  width: 3840,
  height: 932,
} as const;

/** Canvas (and static stand-in) resolution: about 2x the largest display. */
export const LOGO_CANVAS = { width: 568, height: 168 } as const;

/**
 * The part of the frame the canvas shows, in the original's pixels (scaled
 * to the file actually playing). It holds every
 * frame of the loop, and is placed so the settled logo lands exactly where
 * the previous logo's settled frame sat in its box: same left edge, same
 * height, same vertical position (see LOGO SIZE in 32-visuals.css for the
 * box). It starts 9.4px above the frame; that strip stays transparent.
 */
export const LOGO_CROP = {
  x: 311.3,
  y: -9.4,
  w: 3140.7,
  h: (3140.7 * LOGO_CANVAS.height) / LOGO_CANVAS.width, // 928.9
} as const;

/** colour distance from the row's background: clear below, solid above */
const KEY_CLEAR = 24;
const KEY_SOLID = 72;

/**
 * Draws the cropped, downscaled frame into `target` (W×H). The crop runs
 * past the top of the frame, so the source is clipped to the frame and the
 * destination in the same proportion.
 */
export function drawLogoFrame(
  target: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  W: number,
  H: number
) {
  const vw = video.videoWidth || LOGO_VIDEO.width;
  const vh = video.videoHeight || LOGO_VIDEO.height;
  const fx = vw / LOGO_VIDEO.width;
  const fy = vh / LOGO_VIDEO.height;
  const sx = LOGO_CROP.x * fx;
  const sw = LOGO_CROP.w * fx;
  const sy = LOGO_CROP.y * fy;
  const sh = LOGO_CROP.h * fy;
  const top = Math.max(sy, 0);
  const bottom = Math.min(sy + sh, vh);
  target.clearRect(0, 0, W, H);
  target.drawImage(
    video,
    sx,
    top,
    sw,
    bottom - top,
    0,
    ((top - sy) / sh) * H,
    W,
    ((bottom - top) / sh) * H
  );
}

/**
 * Keys the background out of an RGBA frame in place. Each row's background
 * colour is read from its first four pixels (the crop's left edge, which
 * the artwork never reaches), so the key follows the gradient and any
 * colour conversion a browser applies to the video. Pixels close to it
 * become transparent, with a short feathered band for anti-aliased edges.
 *
 * `onDark` draws the reversed logo for dark backgrounds: every pixel's
 * lightness is inverted with its hue kept (navy wordmark → pale blue-white,
 * black outlines → white, the white plate → charcoal), so the cyan and the
 * small coloured icons stay as they are.
 */
export function keyLogoPixels(
  d: Uint8ClampedArray,
  W: number,
  H: number,
  onDark: boolean
) {
  for (let y = 0; y < H; y++) {
    const row = y * W * 4;
    let br = 0,
      bg = 0,
      bb = 0;
    for (let k = 0; k < 16; k += 4) {
      br += d[row + k];
      bg += d[row + k + 1];
      bb += d[row + k + 2];
    }
    br /= 4;
    bg /= 4;
    bb /= 4;
    for (let i = row, end = row + W * 4; i < end; i += 4) {
      if (d[i + 3] === 0) continue;
      const r = d[i],
        g = d[i + 1],
        b = d[i + 2];
      const dist = Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb);
      if (dist <= KEY_CLEAR) {
        d[i + 3] = 0;
        continue;
      }
      if (dist < KEY_SOLID)
        d[i + 3] = Math.round(
          (d[i + 3] * (dist - KEY_CLEAR)) / (KEY_SOLID - KEY_CLEAR)
        );
      if (onDark) {
        // HSL lightness L → 1 − L with hue and saturation kept: one shift
        // of all three channels (clamped by the array)
        const s = 255 - Math.max(r, g, b) - Math.min(r, g, b);
        d[i] = r + s;
        d[i + 1] = g + s;
        d[i + 2] = b + s;
      }
    }
  }
}
