import { ProductHeroHeadline } from "@/components/product-hero-headline";
import { isProductBrand, PRODUCT_NAME } from "@/components/brand-wordmark";
import { CareersHighlights } from "@/components/careers-highlights";
import { JobCard } from "@/components/job-card";
import { SiteShell } from "@/components/site-shell";
import { getTenant } from "@/lib/tenant";
import { listOpenJobs } from "@/lib/jobs";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function HomePage() {
  const tenant = await getTenant();
  if (!tenant) notFound();

  const data = await listOpenJobs();
  const jobs = data?.jobs.slice(0, 5) ?? [];
  const product = isProductBrand(tenant.branding.siteName);

  return (
    <SiteShell tenant={tenant}>
      <section className="relative overflow-clip border-b-8 border-red-600 bg-black text-white">
        <div className="container mx-auto px-4 pt-28 pb-12 md:px-8 md:pt-32 md:pb-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-8">
            <div className="@container lg:col-span-7">
              <p className="text-sm tracking-widest text-white/55 uppercase">Careers platform</p>
              {product ? (
                <ProductHeroHeadline />
              ) : (
                <h1 className="mt-4 text-5xl leading-[0.9] font-bold tracking-tighter md:text-7xl">
                  {tenant.branding.siteName}
                </h1>
              )}
            </div>
            <div className="flex flex-col justify-end gap-8 lg:col-span-5 lg:pb-2">
              <p className="max-w-xl text-lg text-white/85 md:text-2xl">
                Tenant-branded careers sites — open roles, multistep apply, and ATS sync without the
                reposting grind.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/jobs" className="btn-primary">
                  View open roles
                </Link>
                {jobs[0] && (
                  <Link
                    href={`/jobs/${jobs[0].slug}#apply`}
                    className="border-2 border-white px-6 py-3 text-sm tracking-widest text-white uppercase transition-colors hover:border-red-600 hover:bg-white hover:text-black"
                  >
                    Apply to latest role
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="container mx-auto flex-1 px-4 py-16 md:px-8">
        {jobs.length > 0 && (
          <section>
            <h2 className="text-4xl font-bold tracking-tighter uppercase md:text-5xl">Openings</h2>
            <ul className="mt-8 grid gap-4">
              {jobs.map((job, index) => (
                <li key={job._id}>
                  <JobCard job={job} index={index + 1} />
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <Link href="/jobs" className="btn-outline">
                All roles
              </Link>
            </div>
          </section>
        )}
      </main>

      <CareersHighlights />
    </SiteShell>
  );
}

export async function generateMetadata() {
  const tenant = await getTenant();
  return {
    title: tenant?.branding.siteName ?? PRODUCT_NAME,
  };
}