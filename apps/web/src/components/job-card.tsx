import type { Job } from "@bljobsite/core";
import Link from "next/link";

function locationLabel(job: Job): string {
  const places = job.location.places.join(" · ");
  if (job.location.type === "remote") return places ? `Remote · ${places}` : "Remote";
  return places || job.location.type;
}

export function JobCard({ job, index }: { job: Job; index?: number }) {
  return (
    <Link
      href={`/jobs/${job.slug}`}
      className="group grid grid-cols-1 gap-3 border-2 border-black bg-white p-5 transition-colors duration-300 hover:bg-red-600 hover:text-white focus-visible:bg-red-600 focus-visible:text-white focus-visible:outline-none md:grid-cols-[4rem_1fr]"
    >
      {index !== undefined && (
        <span className="font-display text-4xl leading-none font-bold text-red-600 tabular-nums transition-colors group-hover:text-white md:text-5xl">
          {String(index).padStart(2, "0")}
        </span>
      )}
      <div>
        <h2 className="text-lg font-bold tracking-tight md:text-xl">{job.title}</h2>
        <p className="mt-1 text-sm tracking-wide text-black/60 uppercase group-hover:text-white/80">
          {[job.department, locationLabel(job)].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
}