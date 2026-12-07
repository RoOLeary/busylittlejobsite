import type { ApplicationFormDefinition, Job, Tenant } from "@bljobsite/core";
import Link from "next/link";
import { showsExternalApply } from "@/lib/application-form";
import { JobApplyForm } from "./job-apply-form";

export function JobApplySection({
  tenant,
  job,
  form,
}: {
  tenant: Tenant;
  job: Job;
  form: ApplicationFormDefinition;
}) {
  return (
    <section id="apply" className="scroll-mt-24 border-t-8 border-red-600 bg-black text-white">
      <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2">
        <div className="px-4 py-16 md:px-8 md:py-20">
          <p className="text-sm font-bold tracking-widest text-red-500 uppercase">Apply</p>
          <h2 className="mt-4 text-4xl font-bold tracking-tighter uppercase md:text-5xl">
            {job.title}
          </h2>
          <p className="mt-6 max-w-lg text-lg text-white/80">
            Complete the form — responses go straight to the ATS. We don&apos;t store applications on
            this site beyond the submission request.
          </p>
          {showsExternalApply(tenant) && job.applyUrl && (
            <p className="mt-8 text-sm tracking-widest text-white/55 uppercase">
              Prefer Greenhouse?{" "}
              <Link
                href={job.applyUrl}
                className="font-bold text-white underline underline-offset-4 hover:text-red-500"
                target="_blank"
                rel="noopener noreferrer"
              >
                External application
              </Link>
            </p>
          )}
        </div>

        <div className="border-t border-white/15 px-4 py-16 md:px-8 md:py-20 lg:border-t-0 lg:border-l">
          <p className="mb-8 text-sm font-bold tracking-widest text-white/45 uppercase">
            Your application
          </p>
          <JobApplyForm jobSlug={job.slug} jobTitle={job.title} form={form} />
        </div>
      </div>
    </section>
  );
}