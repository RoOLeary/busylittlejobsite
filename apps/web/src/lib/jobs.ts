import type { Job } from "@bljobsite/core";
import { JobRepository, getDb } from "@bljobsite/db";
import { unstable_cache } from "next/cache";
import { findMockJobBySlug, listMockOpenJobs } from "./mock-store";
import { getTenant, tenantJobsTag, tenantJobTag } from "./tenant";
import { useMockData } from "./use-mock-data";

export async function listOpenJobs(q?: string): Promise<{ tenantId: string; jobs: Job[] } | null> {
  const tenant = await getTenant();
  if (!tenant) return null;

  if (useMockData()) {
    return { tenantId: tenant._id, jobs: listMockOpenJobs(tenant._id, q) };
  }

  const jobs = await unstable_cache(
    async () => {
      const db = await getDb();
      const repo = new JobRepository(db);
      return repo.listOpen(tenant._id, { q, limit: 100 });
    },
    [`list-jobs`, tenant._id, q ?? ""],
    { tags: [tenantJobsTag(tenant._id)], revalidate: 300 },
  )();

  return { tenantId: tenant._id, jobs };
}

export async function getJobBySlug(slug: string): Promise<{ job: Job; tenantId: string } | null> {
  const tenant = await getTenant();
  if (!tenant) return null;

  if (useMockData()) {
    const job = findMockJobBySlug(tenant._id, slug);
    if (!job || job.status !== "open") return null;
    return { job, tenantId: tenant._id };
  }

  const job = await unstable_cache(
    async () => {
      const db = await getDb();
      const repo = new JobRepository(db);
      return repo.findBySlug(tenant._id, slug);
    },
    [`job`, tenant._id, slug],
    { tags: [tenantJobsTag(tenant._id), tenantJobTag(tenant._id, slug)], revalidate: 300 },
  )();

  if (!job || job.status !== "open") return null;

  return { job, tenantId: tenant._id };
}

export { tenantJobsTag, tenantJobTag };