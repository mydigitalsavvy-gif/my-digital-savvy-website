import type { CSSProperties } from "react";
import Image from "next/image";
import {
  CLIENT_LOGOS,
  CLIENT_LOGO_CANVAS,
  type ClientLogo,
} from "@/content/client-logos";

/**
 * Card width at each breakpoint. Mirrors --clm-card-w in
 * styles/mds/36-client-logos.css (keep the two in sync). Used only to give
 * every image an exact `sizes`, so the browser downloads a rendition no
 * larger than the logo is actually drawn.
 */
const CARD_W = { xs: 132, sm: 152, md: 192, lg: 216, xl: 240 } as const;

/** The logo area inside a card: 80% of the card's width, half as tall. */
const ART_W = 0.8;
const ART_RATIO = 0.5;

/**
 * Optical balance. Each logo is sized to cover about this share of the logo
 * area, then capped so it always fits inside it. Without this, wide
 * wordmarks (Suzuki, Chandra) fill the card edge to edge while square marks
 * (Tattva, Garbha Sanskar) look half their size.
 */
const ART_FILL = 0.45;

/**
 * How one logo sits in its card. `--s` is the canvas size as a multiple of
 * the logo area's width; `--cx` / `--cy` are the centre of the artwork box on
 * the canvas. The CSS draws the canvas at that size and offsets it so the
 * artwork box is centred in the card. The box always fits inside the logo
 * area, so the whole logo is visible and only blank canvas is clipped.
 */
function frame(logo: ClientLogo) {
  const [left, top, right, bottom] = logo.art.map((v) => v / 100);
  const w = right - left;
  const h = bottom - top;
  const scale = Math.min(
    1 / w,
    ART_RATIO / h,
    Math.sqrt((ART_FILL * ART_RATIO) / (w * h))
  );
  const drawn = (cardW: number) => Math.ceil(cardW * ART_W * scale);
  return {
    style: {
      "--s": scale.toFixed(4),
      "--cx": ((left + right) / 2).toFixed(4),
      "--cy": ((top + bottom) / 2).toFixed(4),
    } as CSSProperties,
    sizes:
      `(max-width: 380px) ${drawn(CARD_W.xs)}px, ` +
      `(max-width: 760px) ${drawn(CARD_W.sm)}px, ` +
      `(max-width: 1100px) ${drawn(CARD_W.md)}px, ` +
      `(max-width: 1599px) ${drawn(CARD_W.lg)}px, ` +
      `${drawn(CARD_W.xl)}px`,
  };
}

const FRAMED = CLIENT_LOGOS.map((logo) => ({ logo, ...frame(logo) }));

/**
 * One full run of the logos. The marquee renders it twice back to back so
 * the -50% loop is seamless; the second run is a visual copy only, hidden
 * from assistive tech (and given empty alt text) so screen readers hear
 * each brand once. Both runs request identical URLs, so every logo is
 * downloaded once.
 */
function LogoSet({ copy = false }: { copy?: boolean }) {
  return (
    <ul className="clm-set" role="list" aria-hidden={copy ? "true" : undefined}>
      {FRAMED.map(({ logo, style, sizes }) => (
        <li className="clm-card" key={logo.src}>
          <Image
            className="clm-logo"
            src={logo.src}
            alt={copy ? "" : logo.name}
            width={CLIENT_LOGO_CANVAS}
            height={CLIENT_LOGO_CANVAS}
            sizes={sizes}
            // Fetched up front at low priority: the cards slide in from
            // beyond the right edge, where lazy loading would show them
            // empty for a moment. Low priority keeps them behind the hero.
            loading="eager"
            fetchPriority="low"
            draggable={false}
            style={style}
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * Infinite client-logo marquee, placed directly after the homepage hero.
 * Pure CSS motion (styles/mds/36-client-logos.css): it pauses on hover and
 * on keyboard focus, and under reduced motion it stops and becomes a row the
 * visitor can scroll. Server-rendered with no client JavaScript.
 */
export function ClientLogoMarquee() {
  return (
    <div className="client-logos reveal">
      <p className="label wrap client-logos-label" id="client-logos-label">
        Our clients
      </p>
      <div className="clm">
        {/* Focusable so keyboard users can pause the motion (and scroll the
            row when motion is reduced); named by the label above. */}
        <div
          className="clm-viewport"
          role="region"
          aria-labelledby="client-logos-label"
          tabIndex={0}
        >
          <div className="clm-track">
            <LogoSet />
            <LogoSet copy />
          </div>
        </div>
      </div>
    </div>
  );
}
