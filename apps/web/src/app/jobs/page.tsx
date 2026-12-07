import { demoApplicationForms } from "@bljobsite/core";
import { BrandWordmark } from "@/components/brand-wordmark";
import { JobsBoard } from "@/components/jobs-board";
import { JobsListHero } from "@/components/jobs-list-hero";
import { SiteShell } from "@/components/site-shell";
import { listOpenJobs } from "@/lib/jobs";
import { getTenant } from "@/lib/tenant";
import { notFound } from "next/navigation";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const tenant = await getTenant();
  if (!tenant) notFound();

  const { q } = await searchParams;
  const data = await listOpenJobs(q);
  const jobs = data?.jobs ?? [];
  const applyStepCounts = Object.fromEntries(
    jobs.map((job) => [job.slug, demoApplicationForms[job.slug]?.steps?.length ?? 0]),
  );

  return (
    <SiteShell tenant={tenant}>
      <JobsListHero tenant={tenant} jobs={jobs} query={q} />

      <section className="container mx-auto px-4 py-16 md:px-8">
        {tenant.features.search && (
          <form
            action="/jobs"
            method="get"
            className="border-2 border-black bg-neutral-50 p-6 md:p-8"
          >
            <label
              className="mb-3 block text-sm font-bold tracking-widest uppercase"
              htmlFor="job-search"
            >
              Search openings
            </label>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <input
                id="job-search"
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Role title, team, location…"
                className="min-w-0 flex-1 border-2 border-black bg-white px-4 py-3 text-sm focus:ring-2 focus:ring-red-600 focus:outline-none"
              />
              <button type="submit" className="btn-primary shrink-0">
                Search
              </button>
            </div>
          </form>
        )}

        {jobs.length > 0 ? (
          <JobsBoard jobs={jobs} applyStepCounts={applyStepCounts} />
        ) : (
          <p className="mt-16 text-center text-black/60">
            No open roles right now. Check back soon.
          </p>
        )}
      </section>

      <section className="border-t-8 border-red-600 bg-black px-4 py-16 text-white md:px-8">
        <div className="container mx-auto flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="text-sm tracking-widest text-white/50 uppercase">Stay close</p>
            <p className="mt-2 max-w-md text-2xl font-bold tracking-tighter">
              Every role on this page supports on-site application — multistep where it helps.
            </p>
          </div>
          <p className="font-display text-lg font-bold tracking-tighter md:text-xl">
            <BrandWordmark className="text-white" />
          </p>
        </div>
      </section>
    </SiteShell>
  );
}

export async function generateMetadata() {
  const tenant = await getTenant();
  return { title: `Open roles · ${tenant?.branding.siteName ?? "busy little jobsite"}` };
}