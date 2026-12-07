import type { Tenant } from "@bljobsite/core";
import { TenantRepository, getDb } from "@bljobsite/db";
import { headers } from "next/headers";
import { findMockTenant } from "./mock-store";
import { useMockData } from "./use-mock-data";

export const TENANT_HEADER = "x-bljobsite-tenant";

export async function getTenantSlug(): Promise<string> {
  const h = await headers();
  return h.get(TENANT_HEADER) ?? process.env.DEFAULT_TENANT_SLUG ?? "demo";
}

export async function getTenant(): Promise<Tenant | null> {
  const slug = await getTenantSlug();
  const h = await headers();
  const host = h.get("host");

  if (useMockData()) {
    return findMockTenant(slug, host);
  }

  const db = await getDb();
  const tenants = new TenantRepository(db);
  const bySlug = await tenants.findBySlug(slug);
  if (bySlug) return bySlug;

  if (host) {
    return tenants.findByDomain(host);
  }
  return null;
}

export function tenantJobsTag(tenantId: string): string {
  return `tenant:${tenantId}:jobs`;
}

export function tenantJobTag(tenantId: string, jobSlug: string): string {
  return `tenant:${tenantId}:job:${jobSlug}`;
}