import { demoJobs, demoTenant, type Job, type Tenant } from "@bljobsite/core";

function hostMatchesTenant(host: string, tenant: Tenant): boolean {
  const hostname = host.split(":")[0].toLowerCase();
  return tenant.domains.some((domain) => domain.toLowerCase() === hostname);
}

export function findMockTenant(slug: string, host?: string | null): Tenant | null {
  if (demoTenant.slug === slug) return demoTenant;
  if (host && hostMatchesTenant(host, demoTenant)) return demoTenant;
  return null;
}

export function listMockOpenJobs(tenantId: string, q?: string): Job[] {
  const term = q?.trim().toLowerCase();
  return demoJobs
    .filter((job) => job.tenantId === tenantId && job.status === "open")
    .filter((job) => {
      if (!term) return true;
      return (
        job.title.toLowerCase().includes(term) ||
        job.searchText.toLowerCase().includes(term) ||
        (job.department?.toLowerCase().includes(term) ?? false)
      );
    })
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
}

export function findMockJobBySlug(tenantId: string, slug: string): Job | null {
  return (
    demoJobs.find(
      (job) => job.tenantId === tenantId && job.slug === slug && job.status !== "archived",
    ) ?? null
  );
}