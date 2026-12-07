"use client";

import type { Job } from "@bljobsite/core";
import { useMemo, useState } from "react";
import { JobsListRow } from "./jobs-list-row";

function departmentOf(job: Job): string {
  return job.department?.trim() || "General";
}

function locationFilterOf(job: Job): "remote" | "hybrid" | "onsite" {
  return job.location.type;
}

export function JobsBoard({
  jobs,
  applyStepCounts,
}: {
  jobs: Job[];
  applyStepCounts?: Record<string, number>;
}) {
  const departments = useMemo(() => {
    const counts = new Map<string, number>();
    for (const job of jobs) {
      const key = departmentOf(job);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [jobs]);

  const [activeDept, setActiveDept] = useState<string | null>(null);
  const [activeLocation, setActiveLocation] = useState<"remote" | "hybrid" | "onsite" | null>(
    null,
  );

  const visible = jobs.filter((job) => {
    if (activeDept && departmentOf(job) !== activeDept) return false;
    if (activeLocation && locationFilterOf(job) !== activeLocation) return false;
    return true;
  });

  const chip = (selected: boolean) =>
    `inline-flex items-center gap-2 border px-3 py-1.5 text-xs tracking-widest uppercase transition-colors ${
      selected
        ? "border-red-600 bg-red-600 text-white"
        : "border-black/40 hover:border-red-600 hover:text-red-600"
    }`;

  return (
    <>
      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        {departments.length > 1 && (
          <div>
            <p className="mb-4 text-sm font-bold tracking-widest uppercase">Department</p>
            <ul className="flex flex-wrap gap-2">
              <li>
                <button
                  type="button"
                  aria-pressed={activeDept === null}
                  onClick={() => setActiveDept(null)}
                  className={chip(activeDept === null)}
                >
                  All
                  <span className="tabular-nums opacity-60">{jobs.length}</span>
                </button>
              </li>
              {departments.map(([name, count]) => (
                <li key={name}>
                  <button
                    type="button"
                    aria-pressed={activeDept === name}
                    onClick={() => setActiveDept(activeDept === name ? null : name)}
                    className={chip(activeDept === name)}
                  >
                    {name}
                    <span className="tabular-nums opacity-60">{count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className="mb-4 text-sm font-bold tracking-widest uppercase">Work style</p>
          <ul className="flex flex-wrap gap-2">
            {(
              [
                ["remote", "Remote"],
                ["hybrid", "Hybrid"],
                ["onsite", "On-site"],
              ] as const
            ).map(([key, label]) => {
              const count = jobs.filter((j) => j.location.type === key).length;
              if (count === 0) return null;
              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-pressed={activeLocation === key}
                    onClick={() => setActiveLocation(activeLocation === key ? null : key)}
                    className={chip(activeLocation === key)}
                  >
                    {label}
                    <span className="tabular-nums opacity-60">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <p className="mt-12 mb-2 text-sm font-bold tracking-widest text-red-600 uppercase">
        {activeDept ?? "All teams"}
        {activeLocation ? ` · ${activeLocation}` : ""}
      </p>

      <div className="border-b-2 border-black">
        {visible.map((job, index) => (
          <JobsListRow
            key={job._id}
            job={job}
            index={index + 1}
            applySteps={applyStepCounts?.[job.slug]}
          />
        ))}
      </div>

      {visible.length === 0 && (
        <p className="mt-12 text-black/60">No roles match these filters.</p>
      )}
    </>
  );
}