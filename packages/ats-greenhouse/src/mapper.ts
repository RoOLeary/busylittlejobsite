import type { AtsJobMapper, RawAtsJob } from "@bljobsite/core";
import type { GreenhouseJob } from "./client.js";

function inferLocationType(name: string): "remote" | "hybrid" | "onsite" {
  const lower = name.toLowerCase();
  if (lower.includes("remote")) return "remote";
  if (lower.includes("hybrid")) return "hybrid";
  return "onsite";
}

export const greenhouseMapper: AtsJobMapper<{ tenantId: string }> = {
  provider: "greenhouse",
  map(raw: RawAtsJob, ctx) {
    const job = raw as unknown as GreenhouseJob;
    const locationName = job.location?.name ?? "Unspecified";
    const department = job.departments?.[0]?.name;

    return {
      external: {
        provider: "greenhouse",
        externalId: String(job.id),
        url: job.absolute_url,
      },
      title: job.title,
      department,
      location: {
        type: inferLocationType(locationName),
        places: [locationName],
      },
      descriptionHtml: job.content ?? "<p></p>",
      applyUrl: job.absolute_url,
      status: "open",
      publishedAt: job.updated_at ? new Date(job.updated_at) : new Date(),
      updatedAtSource: job.updated_at ? new Date(job.updated_at) : undefined,
      metadata: { greenhouse: { offices: job.offices } },
    };
  },
};