"use client";

import { useState } from "react";
import Link from "next/link";
import type { JobModel } from "@/types/careers";
import { JobCard } from "./JobCard";
import { ApplyModal } from "./ApplyModal";

/**
 * Every published position in one list (no filters), each with a single
 * "Apply now" action that opens the WhatsApp application popup on this
 * page. Closed roles stay listed, marked closed, without an Apply button.
 * Data comes from the server; this component only tracks which job's
 * popup is open.
 */
export function JobBoard({ jobs }: { jobs: JobModel[] }) {
  const visible = jobs.filter(
    (j) => j.status === "published" || j.status === "closed"
  );
  const [applying, setApplying] = useState<JobModel | null>(null);

  if (!visible.length) {
    return (
      <p className="cy-empty">
        No open positions right now. Check back soon, or reach out via the{" "}
        <Link href="/contact/">Contact page</Link> to introduce yourself anyway.
      </p>
    );
  }

  return (
    <div className="cy-board">
      <ul className="cy-job-grid">
        {visible.map((job) => (
          <JobCard job={job} key={job.id} onApply={setApplying} />
        ))}
      </ul>
      <ApplyModal
        key={applying?.id ?? "none"}
        job={applying}
        onClose={() => setApplying(null)}
      />
    </div>
  );
}
