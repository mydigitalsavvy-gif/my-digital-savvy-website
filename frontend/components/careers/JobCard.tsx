import { isJobOpen, type JobModel } from "@/types/careers";
import { employmentTypeLabel, formatDeadline } from "@/lib/careers/format";

/**
 * One position. Open roles have a single action, "Apply now", which opens
 * the application popup on the careers page. The card no longer links to
 * the job's own page (/careers/<slug>/ still works for direct visits).
 */
export function JobCard({
  job,
  onApply,
}: {
  job: JobModel;
  onApply: (job: JobModel) => void;
}) {
  const open = isJobOpen(job);
  const deadline = formatDeadline(job.applicationDeadline);
  return (
    <li className={open ? "cy-job-card" : "cy-job-card is-closed"}>
      <div className="cy-job-card-body">
        <div className="cy-job-card-top">
          <span className="cy-job-status" data-status={job.status}>
            {open ? "Open" : job.status === "closed" ? "Closed" : "Unavailable"}
          </span>
          {job.category ? <span className="label">{job.category}</span> : null}
        </div>
        <h3 className="cy-job-title">{job.title}</h3>
        <ul className="cy-pills cy-pills-compact">
          <li className="cy-pill">{employmentTypeLabel(job.employmentType)}</li>
          <li className="cy-pill">{job.experienceRequired}</li>
          <li className="cy-pill">
            {job.vacancies} {job.vacancies === 1 ? "opening" : "openings"}
          </li>
        </ul>
        {job.summary ? <p className="cy-job-summary">{job.summary}</p> : null}
        {open ? (
          <button
            type="button"
            className="btn solid cy-job-apply"
            aria-haspopup="dialog"
            onClick={() => onApply(job)}
          >
            Apply now<span className="sr-only">: {job.title}</span>
          </button>
        ) : deadline ? (
          <span className="cy-job-closed-note">
            Applications closed {deadline}
          </span>
        ) : (
          <span className="cy-job-closed-note">Applications closed</span>
        )}
      </div>
    </li>
  );
}
