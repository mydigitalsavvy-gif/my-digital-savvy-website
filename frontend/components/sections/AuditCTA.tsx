import type { AuditContent } from "@/types/home";
import { Crimson } from "@/components/ui/rich-text";
import { LottieVisual } from "@/components/interactions/LottieVisual";

/**
 * The free-audit call to action. `lead` is an optional supporting sentence
 * shown just above the button (the services overview passes its CMS
 * closing line); without it the box renders exactly as before.
 */
export function AuditCTA({
  audit,
  lead,
}: {
  audit: AuditContent;
  lead?: string;
}) {
  return (
    <section className="wrap" id="audit" aria-labelledby="audit-heading">
      <div className="audit-box reveal">
        {/* "what's leaking": leads leak from the funnel until the audit
            finds and patches both holes. */}
        <LottieVisual
          className="audit-visual"
          name="audit-funnel"
          still={170}
          width={320}
          height={250}
        />
        <span className="label">{audit.label}</span>
        <h2 id="audit-heading" className="display">
          {audit.heading}
          <Crimson />
        </h2>
        <p className="audit-copy">{audit.copy}</p>
        {lead ? <p className="audit-lead">{lead}</p> : null}
        <a href={audit.cta.href} className="btn solid">
          {audit.cta.label}
        </a>
      </div>
    </section>
  );
}
