import Link from "next/link";
import type { AboutContent } from "@/types/home";
import { RichText } from "@/components/ui/rich-text";
import { TeamSlider } from "@/components/interactions/TeamSlider";

/**
 * Who we are: what the agency does, how it works, and the team photo.
 * Text-led on purpose; the unverified satisfaction pull-stat that used to
 * sit in the right column is gone, so the team photo takes that column.
 */
export function About({ about }: { about: AboutContent }) {
  return (
    <section className="wrap" id="about" aria-labelledby="about-heading">
      <div className="head reveal">
        <h2 id="about-heading">{about.heading}</h2>
        <span className="label">{about.label}</span>
      </div>
      <div
        className={
          about.team.length
            ? "about-layout about-layout--photo reveal-group"
            : "about-layout reveal-group"
        }
      >
        <div className="about-copy">
          <p className="about-lead">{about.lead}</p>
          <p className="about-approach">{about.approach}</p>
          <p className="about-note">
            <RichText value={about.note} />
          </p>
          {about.links.length ? (
            <ul className="about-links">
              {about.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>
                    {l.label} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {about.team.length ? (
          <div className="about-team">
            <TeamSlider images={about.team} caption={about.teamCaption} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
