import type { Job, Tenant } from "@bljobsite/core";
import { isProductBrand } from "./brand-wordmark";
import { ProductHeroHeadline } from "./product-hero-headline";

export function JobsListHero({
  tenant,
  jobs,
  query,
}: {
  tenant: Tenant;
  jobs: Job[];
  query?: string;
}) {
  const departments = new Set(jobs.map((j) => j.department).filter(Boolean));
  const remoteCount = jobs.filter((j) => j.location.type === "remote").length;
  const product = isProductBrand(tenant.branding.siteName);

  return (
    <header className="relative overflow-clip border-b-8 border-red-600 bg-black text-white">
      <div className="container mx-auto px-4 pt-28 pb-12 md:px-8 md:pt-36 md:pb-16">
        <p className="text-sm tracking-widest text-white/55 uppercase">Open roles</p>
        <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="@container lg:col-span-7">
            {product ? (
              <ProductHeroHeadline compact />
            ) : (
              <h1 className="mt-2 text-[clamp(3rem,18cqw,9rem)] leading-[0.85] font-bold tracking-tighter">
                {tenant.name}
              </h1>
            )}
          </div>
          <div className="flex flex-col justify-end gap-6 lg:col-span-5">
            <p className="text-lg text-white/85 md:text-xl">
              {jobs.length} open {jobs.length === 1 ? "role" : "roles"}
              {query ? (
                <>
                  {" "}
                  matching <span className="font-bold text-white">“{query}”</span>
                </>
              ) : product ? (
                <> — careers pages that stay synced with your ATS.</>
              ) : (
                <> — apply on-site, synced from your ATS.</>
              )}
            </p>
            <dl className="grid grid-cols-3 gap-4 border-t border-white/20 pt-6 text-sm">
              <div>
                <dt className="tracking-widest text-white/45 uppercase">Teams</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums">{departments.size || 1}</dd>
              </div>
              <div>
                <dt className="tracking-widest text-white/45 uppercase">Remote</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums">{remoteCount}</dd>
              </div>
              <div>
                <dt className="tracking-widest text-white/45 uppercase">On-site</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums">
                  {jobs.length - remoteCount}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </header>
  );
}