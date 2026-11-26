import type { AccentSlot, ProofContent, Testimonial } from "@/types/home";
import { RichText } from "@/components/ui/rich-text";
import { accentStyle } from "@/components/ui/accent";

/** Cycles the same dot/green/blue/magenta rhythm used elsewhere (mega menu, industries). */
const VOICE_COLORS: AccentSlot[] = ["green", "blue", "magenta", "dot"];

/** "Vinisha Ahuja" → "VA". Derived from the reviewer's own name, never invented. */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

function Attribution({ t }: { t: Testimonial }) {
  return (
    <figcaption className="pq-who">
      <span className="pq-mono" aria-hidden="true">
        {initials(t.name)}
      </span>
      <span>
        <cite>{t.name}</cite>
        <span className="pq-source">{t.source}</span>
      </span>
    </figcaption>
  );
}

/**
 * What clients say: an editorial layout of the genuine Google reviews.
 * One lead quote, the rating as a quiet aside that links to the real
 * listing, and the other voices set at different sizes so they read as
 * distinct people rather than a row of identical cards. The scrolling
 * reviewer-name strip (the old "Google review carousel") is gone.
 */
export function Proof({ proof }: { proof: ProofContent }) {
  const [first, ...rest] = proof.voices;
  return (
    <section className="wrap" id="proof" aria-labelledby="proof-heading">
      <div className="head reveal">
        <h2 id="proof-heading">{proof.heading}</h2>
        <span className="label">{proof.label}</span>
      </div>

      <div className="pq reveal-group">
        <figure className="pq-lead">
          <blockquote>
            <p>
              <RichText value={proof.featured.quote} />
            </p>
          </blockquote>
          <Attribution t={proof.featured} />
        </figure>

        <a
          href={proof.rating.href}
          target="_blank"
          rel="noopener noreferrer"
          className="pq-rating"
          aria-label={`${proof.rating.ariaLabel} (opens in a new tab)`}
        >
          <span className="pq-rating-num">{proof.rating.value}</span>
          <span className="pq-rating-stars" aria-hidden="true">
            ★★★★★
          </span>
          <span className="pq-rating-text">
            {proof.rating.textBefore}
            <strong>{proof.rating.reviewCount}</strong>
            {proof.rating.textAfter}
          </span>
          <span className="pq-rating-link">
            Read them on Google <span aria-hidden="true">↗</span>
          </span>
        </a>

        {first ? (
          <figure
            className="pq-voice pq-voice--wide"
            style={accentStyle("dot")}
          >
            <blockquote>
              <p>
                <RichText value={first.quote} />
              </p>
            </blockquote>
            <Attribution t={first} />
          </figure>
        ) : null}

        {rest.map((v, i) => (
          <figure
            key={v.name}
            className={i === 0 ? "pq-voice pq-voice--side" : "pq-voice"}
            style={accentStyle(VOICE_COLORS[i % VOICE_COLORS.length])}
          >
            <blockquote>
              <p>
                <RichText value={v.quote} />
              </p>
            </blockquote>
            <Attribution t={v} />
          </figure>
        ))}
      </div>
    </section>
  );
}
