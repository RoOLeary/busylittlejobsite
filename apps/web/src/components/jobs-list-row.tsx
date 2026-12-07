import type { Job } from "@bljobsite/core";
import Link from "next/link";

function locationLabel(job: Job): string {
  const places = job.location.places.join(" · ");
  if (job.location.type === "remote") return places ? `Remote · ${places}` : "Remote";
  if (job.location.type === "hybrid") return places ? `Hybrid · ${places}` : "Hybrid";
  return places || "On-site";
}

function formatPosted(date?: Date): string {
  if (!date) return "";
  return date.toLocaleDateString("en-IE", { month: "short", year: "numeric" });
}

export function JobsListRow({
  job,
  index,
  applySteps,
}: {
  job: Job;
  index: number;
  applySteps?: number;
}) {
  return (
    <article className="border-t-2 border-black">
      <Link
        href={`/jobs/${job.slug}`}
        className="group grid grid-cols-12 gap-y-6 py-10 transition-colors md:gap-x-6 md:py-14"
      >
        <span className="font-display col-span-12 text-6xl leading-[0.8] font-bold text-red-600 tabular-nums transition-colors group-hover:text-black md:col-span-2 md:text-7xl">
          {String(index).padStart(2, "0")}
        </span>
        <div className="col-span-12 md:col-span-7">
          <p className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs tracking-widest uppercase">
            {job.department && (
              <span className="font-bold text-red-600">{job.department}</span>
            )}
            <span className="text-black/45">{locationLabel(job)}</span>
            {job.publishedAt && (
              <time className="text-black/45" dateTime={job.publishedAt.toISOString()}>
                Posted {formatPosted(job.publishedAt)}
              </time>
            )}
          </p>
          <h2 className="text-3xl leading-tight font-bold tracking-tighter transition-colors group-hover:text-red-600 md:text-4xl">
            {job.title}
          </h2>
          <p className="mt-3 flex flex-wrap gap-3 text-sm tracking-wide uppercase">
            {job.employmentType && (
              <span className="text-black/50">{job.employmentType.replace("_", "-")}</span>
            )}
            {applySteps && applySteps > 1 && (
              <span className="font-bold text-red-600">{applySteps}-step apply</span>
            )}
          </p>
        </div>
        <div className="col-span-12 flex items-center md:col-span-3 md:justify-end">
          <span className="border-2 border-black px-5 py-2.5 text-xs tracking-widest uppercase transition-colors group-hover:border-red-600 group-hover:bg-red-600 group-hover:text-white">
            View & apply
          </span>
        </div>
      </Link>
    </article>
  );
}