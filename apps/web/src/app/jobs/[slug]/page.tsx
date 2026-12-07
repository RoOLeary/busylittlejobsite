import { JobApplySection } from "@/components/job-apply-section";
import { SiteShell } from "@/components/site-shell";
import { getJobApplicationForm, showsEmbeddedApply, showsExternalApply } from "@/lib/application-form";
import { getJobBySlug } from "@/lib/jobs";
import { getTenant } from "@/lib/tenant";
import sanitizeHtml from "sanitize-html";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tenant = await getTenant();
  if (!tenant) notFound();

  const result = await getJobBySlug(slug);
  if (!result) notFound();

  const { job } = result;
  const applicationForm = await getJobApplicationForm(tenant, job);
  const safeHtml = sanitizeHtml(job.descriptionHtml, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2", "h3", "code"]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ["src", "alt", "width", "height"],
      a: ["href", "name", "target", "rel"],
    },
  });

  const location = [
    job.location.type === "remote" ? "Remote" : job.location.type,
    ...job.location.places,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <SiteShell tenant={tenant}>
      <main className="container mx-auto flex-1 px-4 pt-28 pb-16 md:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <Link
              href="/jobs"
              className="text-sm tracking-widest uppercase transition-colors hover:text-red-600"
            >
              ← All roles
            </Link>
            <h1 className="mt-6 text-4xl leading-tight font-bold tracking-tighter md:text-5xl">
              {job.title}
            </h1>
            <article className="job-prose mt-10" dangerouslySetInnerHTML={{ __html: safeHtml }} />
          </div>

          <aside className="lg:col-span-4 lg:pt-14">
            <div className="sticky top-24 border-2 border-black p-6">
              <h2 className="text-sm font-bold tracking-widest uppercase">Role details</h2>
              <dl className="mt-6 space-y-4 text-sm">
                {job.department && (
                  <div className="border-t-2 border-black pt-4">
                    <dt className="tracking-widest text-black/50 uppercase">Department</dt>
                    <dd className="mt-1 font-bold">{job.department}</dd>
                  </div>
                )}
                {location && (
                  <div className="border-t-2 border-black pt-4">
                    <dt className="tracking-widest text-black/50 uppercase">Location</dt>
                    <dd className="mt-1 font-bold">{location}</dd>
                  </div>
                )}
                {job.employmentType && (
                  <div className="border-t-2 border-black pt-4">
                    <dt className="tracking-widest text-black/50 uppercase">Type</dt>
                    <dd className="mt-1 font-bold">{job.employmentType.replace("_", " ")}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-8 flex flex-col gap-3">
                {applicationForm && showsEmbeddedApply(tenant) && (
                  <Link href="#apply" className="btn-primary text-center">
                    Apply on this site
                  </Link>
                )}
                {showsExternalApply(tenant) && job.applyUrl && (
                  <a
                    href={job.applyUrl}
                    className="btn-outline text-center"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Apply on Greenhouse
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {applicationForm && <JobApplySection tenant={tenant} job={job} form={applicationForm} />}
    </SiteShell>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getJobBySlug(slug);
  if (!result) return { title: "Role not found" };
  return {
    title: result.job.title,
    description: result.job.searchText.slice(0, 160),
  };
}